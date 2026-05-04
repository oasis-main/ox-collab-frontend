import type {
  Comment,
  EmbeddingPoint,
  Health,
  LoginResponse,
  Record,
  VoteOut,
} from "../types/api";

const API_BASE = "/api";

function getAnonName(): string {
  return localStorage.getItem("ox_anon_name") || "anon";
}

function getToken(): string | null {
  return localStorage.getItem("ox_token");
}

function headers(): HeadersInit {
  const h: HeadersInit = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) h["Authorization"] = `Bearer ${token}`;
  else h["X-Anon-Name"] = getAnonName();
  return h;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { ...headers(), ...(init?.headers || {}) },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

export const api = {
  health: () => request<Health>("/health"),

  listRecords: (source?: string, limit = 50, offset = 0) => {
    const params = new URLSearchParams();
    if (source) params.set("source", source);
    params.set("limit", String(limit));
    params.set("offset", String(offset));
    return request<Record[]>(`/records?${params}`);
  },

  getRecord: (id: number) => request<Record>(`/records/${id}`),

  vote: (recordId: number, value: -1 | 0 | 1) =>
    request<VoteOut>(`/records/${recordId}/vote`, {
      method: "POST",
      body: JSON.stringify({ value }),
    }),

  listComments: (recordId: number) =>
    request<Comment[]>(`/records/${recordId}/comments`),

  createComment: (recordId: number, body: string, parentId?: number) =>
    request<Comment>(`/records/${recordId}/comments`, {
      method: "POST",
      body: JSON.stringify({ body, parent_id: parentId ?? null }),
    }),

  refreshEmbeddings: () =>
    request<{ embedded: number }>(`/embeddings/refresh`, { method: "POST" }),

  projection: (dim: 1 | 2 | 3, source?: string, includeHistory = false) => {
    const params = new URLSearchParams({
      dim: String(dim),
      include_history: String(includeHistory),
    });
    if (source) params.set("source", source);
    return request<EmbeddingPoint[]>(`/embeddings/projection?${params}`);
  },

  register: (name: string, password: string) =>
    request<LoginResponse>(`/auth/register`, {
      method: "POST",
      body: JSON.stringify({ name, password }),
    }),

  login: (name: string, password: string) =>
    request<LoginResponse>(`/auth/login`, {
      method: "POST",
      body: JSON.stringify({ name, password }),
    }),
};

export function setAnonName(name: string) {
  localStorage.setItem("ox_anon_name", name);
}
export function setToken(token: string | null) {
  if (token) localStorage.setItem("ox_token", token);
  else localStorage.removeItem("ox_token");
}
