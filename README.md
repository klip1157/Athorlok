# AETHERLOCK (Athorlok)

AETHERLOCK is a steampunk-themed paranormal investigation app built with Expo and React Native. It runs on iOS, Android, and the web. The main screen shows an AR-style camera viewport, analog sensor dials, a spirit box, and a session archive.

The Expo app is self-contained. Session logs are stored on the device with AsyncStorage. A small FastAPI backend is included for optional MongoDB status checks; the investigation UI does not call it.

## Requirements

- Node.js 20.19.4 or newer
- Yarn 1.22 (the frontend `packageManager` field pins Yarn)
- A modern browser for the web build
- Optional: Python 3.12 and MongoDB if you want to run the backend

Camera, microphone, and motion sensors work best on a phone. In the browser, grant camera access when the viewport asks for it. Phone browsers can drive the motion dials after you engage a session. Desktop browsers often have no magnetometer, so Aether Density may stay at rest.

## Run the app locally

From the repository root:

```bash
cd frontend
yarn install
yarn web
```

Then open [http://localhost:8081](http://localhost:8081).

`yarn start` launches the Expo dev server for a device or emulator. Press `w` to open web, or scan the QR code with Expo Go.

### npm

```bash
cd frontend
npm install
npx expo start --web
```

## Build the web app

```bash
cd frontend
yarn install
yarn typecheck
yarn build
```

The static export is written to `frontend/dist`.

## Optional backend

The backend is not required to use AETHERLOCK. If you want to run it:

```bash
cd backend
python3 -m pip install -r requirements.txt
cp .env.example .env
# Edit .env if your MongoDB URL or database name is different
python3 -m uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

- `GET /api/` starts even when MongoDB is not configured and reports whether the database is available.
- `POST /api/status` and `GET /api/status` need `MONGO_URL` and `DB_NAME`. If those are missing, the API returns HTTP 503 with a message that names the missing settings.

See `backend/.env.example` for the variable names. Do not commit a real `.env` file.

## What you need to provide

- Nothing extra to open the Expo app
- Camera permission in the browser or on the device
- Motion permission on phones that ask for it, if you want the sensor dials to move
- For the optional backend: a MongoDB instance, plus `MONGO_URL` and `DB_NAME` in `backend/.env`
