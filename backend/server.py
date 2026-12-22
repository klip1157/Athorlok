from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import Dict, List, Optional
import uuid
from datetime import datetime


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection (optional so the API can start and explain missing config)
mongo_url = os.environ.get('MONGO_URL')
db_name = os.environ.get('DB_NAME')
client: Optional[AsyncIOMotorClient] = None
db = None

if mongo_url and db_name:
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
else:
    missing = [name for name, value in (('MONGO_URL', mongo_url), ('DB_NAME', db_name)) if not value]
    logging.warning(
        'MongoDB is not configured. Missing %s. Copy backend/.env.example to backend/.env and set the values. '
        'Status routes that need the database will return HTTP 503 until then.',
        ', '.join(missing),
    )

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


def require_db():
    if db is None:
        raise HTTPException(
            status_code=503,
            detail='MongoDB is not configured. Set MONGO_URL and DB_NAME in backend/.env (see backend/.env.example).',
        )
    return db


# Define Models
class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str

class BoardReplyCreate(BaseModel):
    author: str
    body: str

class BoardPostCreate(BaseModel):
    author: str
    title: str
    location: str = ""
    body: str

class BoardReply(BaseModel):
    id: str
    author: str
    body: str
    created_at: datetime

class BoardPost(BaseModel):
    id: str
    author: str
    title: str
    location: str
    body: str
    created_at: datetime
    replies: List[BoardReply] = []

# Used when MongoDB is not configured, so the board can still be tried locally.
memory_posts: List[Dict] = []


def serialize_post(document: Dict) -> BoardPost:
    replies = [
        BoardReply(
            id=reply["id"],
            author=reply["author"],
            body=reply["body"],
            created_at=reply["created_at"],
        )
        for reply in document.get("replies", [])
    ]
    return BoardPost(
        id=document["id"],
        author=document["author"],
        title=document["title"],
        location=document.get("location", ""),
        body=document["body"],
        created_at=document["created_at"],
        replies=replies,
    )


async def load_posts() -> List[Dict]:
    if db is None:
        return list(memory_posts)
    documents = await db.board_posts.find({}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return documents


async def save_post(document: Dict) -> None:
    if db is None:
        memory_posts.insert(0, document)
        return
    await db.board_posts.insert_one(document)


async def find_post(post_id: str) -> Optional[Dict]:
    if db is None:
        return next((post for post in memory_posts if post["id"] == post_id), None)
    return await db.board_posts.find_one({"id": post_id}, {"_id": 0})


async def replace_post(document: Dict) -> None:
    if db is None:
        for index, post in enumerate(memory_posts):
            if post["id"] == document["id"]:
                memory_posts[index] = document
                return
        memory_posts.insert(0, document)
        return
    await db.board_posts.replace_one({"id": document["id"]}, document, upsert=True)

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {
        "message": "Hello World",
        "mongodb_configured": db is not None,
    }

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    database = require_db()
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    _ = await database.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    database = require_db()
    status_checks = await database.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

@api_router.get("/board", response_model=List[BoardPost])
async def list_board_posts():
    posts = await load_posts()
    posts.sort(key=lambda post: post["created_at"], reverse=True)
    return [serialize_post(post) for post in posts]

@api_router.post("/board", response_model=BoardPost)
async def create_board_post(input: BoardPostCreate):
    title = input.title.strip()
    body = input.body.strip()
    author = input.author.strip() or "Investigator"
    if not title or not body:
        raise HTTPException(status_code=400, detail="A post needs a title and notes.")
    document = {
        "id": str(uuid.uuid4()),
        "author": author,
        "title": title,
        "location": input.location.strip(),
        "body": body,
        "created_at": datetime.utcnow(),
        "replies": [],
    }
    await save_post(document)
    return serialize_post(document)

@api_router.get("/board/{post_id}", response_model=BoardPost)
async def get_board_post(post_id: str):
    document = await find_post(post_id)
    if document is None:
        raise HTTPException(status_code=404, detail="That board post was not found.")
    return serialize_post(document)

@api_router.post("/board/{post_id}/replies", response_model=BoardPost)
async def reply_to_board_post(post_id: str, input: BoardReplyCreate):
    document = await find_post(post_id)
    if document is None:
        raise HTTPException(status_code=404, detail="That board post was not found.")
    body = input.body.strip()
    if not body:
        raise HTTPException(status_code=400, detail="A reply needs notes.")
    document = dict(document)
    document["replies"] = list(document.get("replies", []))
    document["replies"].append(
        {
            "id": str(uuid.uuid4()),
            "author": input.author.strip() or "Investigator",
            "body": body,
            "created_at": datetime.utcnow(),
        }
    )
    await replace_post(document)
    return serialize_post(document)

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    if client is not None:
        client.close()
