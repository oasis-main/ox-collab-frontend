export interface Record {
  id: number;
  source: string;
  source_id: string;
  title: string;
  body: string;
  extra: Record_Extra;
  score: number;
  comment_count: number;
  created_at: string;
}

export type Record_Extra = { [key: string]: unknown };

export interface Comment {
  id: number;
  record_id: number;
  parent_id: number | null;
  user_name: string;
  body: string;
  created_at: string;
  children: Comment[];
}

export interface VoteOut {
  record_id: number;
  value: number;
  score: number;
}

export interface EmbeddingPoint {
  record_id: number;
  title: string;
  coords: number[];
  snapshot_ts: string;
  color_label: string | null;
}

export interface User {
  id: number;
  name: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface Health {
  status: string;
  auth_required: string;
  version: string;
}
