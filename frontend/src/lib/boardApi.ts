import { Platform } from 'react-native';

export type BoardReply = {
  id: string;
  author: string;
  body: string;
  created_at: string;
};

export type BoardPost = {
  id: string;
  author: string;
  title: string;
  location: string;
  body: string;
  created_at: string;
  replies: BoardReply[];
};

export function boardApiBase() {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, '');
  if (Platform.OS === 'web') return 'http://127.0.0.1:8000';
  return '';
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const base = boardApiBase();
  if (!base) {
    throw new Error('The board server address is not set for this phone build.');
  }

  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Board request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}

export function listBoardPosts() {
  return request<BoardPost[]>('/api/board');
}

export function getBoardPost(id: string) {
  return request<BoardPost>(`/api/board/${id}`);
}

export function createBoardPost(input: { author: string; title: string; location: string; body: string }) {
  return request<BoardPost>('/api/board', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function replyToBoardPost(id: string, input: { author: string; body: string }) {
  return request<BoardPost>(`/api/board/${id}/replies`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
