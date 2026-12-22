export const DEFAULT_PRODUCTION_API_ORIGIN = 'https://api.aleyaxel.life';
export const ENV_API_ORIGIN =
  (import.meta.env.PUBLIC_API_URL as string | undefined)?.replace(/\/+$/, '') || '';

const API_ORIGIN_STORAGE_KEY = 'boda_aa_api_origin';
const TOKEN_STORAGE_KEY = 'boda_aa_admin_token';

/**
 * Resolves the backend API origin:
 * 1. Explicit override saved in localStorage (optional from /admin)
 * 2. PUBLIC_API_URL build-time env var
 * 3. In local Astro dev (localhost:4321), points to http://localhost:8000
 * 4. In production (https://aleyaxel.life), points to https://api.aleyaxel.life
 */
export function getApiOrigin(): string {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(API_ORIGIN_STORAGE_KEY);
      if (saved && saved.trim()) {
        return saved.trim().replace(/\/+$/, '');
      }
    } catch {
      // ignore private browsing errors
    }

    if (ENV_API_ORIGIN) {
      return ENV_API_ORIGIN;
    }

    const host = window.location.hostname;
    const port = window.location.port;
    if ((host === 'localhost' || host === '127.0.0.1') && port === '4321') {
      return 'http://localhost:8000';
    }
    return DEFAULT_PRODUCTION_API_ORIGIN;
  }
  return ENV_API_ORIGIN || DEFAULT_PRODUCTION_API_ORIGIN;
}

export function setApiOrigin(origin: string): void {
  const clean = origin.trim().replace(/\/+$/, '');
  try {
    if (!clean || clean === (ENV_API_ORIGIN || DEFAULT_PRODUCTION_API_ORIGIN)) {
      localStorage.removeItem(API_ORIGIN_STORAGE_KEY);
    } else {
      localStorage.setItem(API_ORIGIN_STORAGE_KEY, clean);
    }
  } catch {
    // ignore storage errors
  }
}

export function getApiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const origin = getApiOrigin();
  return `${origin}/api/v1${normalized}`;
}

export function resolveMediaUrl(src?: string | null): string {
  if (!src) return '';
  if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:')) {
    return src;
  }
  if (src.startsWith('/api/')) {
    const origin = getApiOrigin();
    return origin ? `${origin}${src}` : src;
  }
  return src;
}

export function getAdminToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // ignore storage errors
  }
}

export function clearAdminToken(): void {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  const { auth = false, headers: customHeaders, ...rest } = options;
  const headers = new Headers(customHeaders || {});

  if (!(rest.body instanceof FormData) && !(rest.body instanceof URLSearchParams) && rest.body) {
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
  }

  if (auth) {
    const token = getAdminToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const res = await fetch(getApiUrl(path), {
    ...rest,
    headers,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  let data: any = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { detail: text };
    }
  }

  if (!res.ok) {
    const msg =
      (typeof data?.detail === 'string' && data.detail) ||
      (Array.isArray(data?.detail) && data.detail[0]?.msg) ||
      data?.message ||
      `Error HTTP ${res.status}`;
    throw new ApiError(msg, res.status, data?.details);
  }

  return data as T;
}

export interface FamilyMemberApi {
  id: string;
  family_id?: string;
  full_name: string;
  is_child: boolean;
  is_attending: boolean | null;
  dietary_restrictions: string | null;
  display_order?: number;
}

export interface PublicInvitationApi {
  slug: string;
  family_name: string;
  assigned_tickets: number;
  confirmed_tickets: number;
  rsvp_status: 'pending' | 'confirmed' | 'partial' | 'declined';
  personal_message: string | null;
  rsvp_note: string | null;
  rsvp_responded_at: string | null;
  members: FamilyMemberApi[];
  member_names: string[];
  max_selectable_tickets: number;
  rsvp_deadline: string | null;
  is_rsvp_open: boolean;
}

export interface PublicFamilySummaryApi {
  slug: string;
  family_name: string;
  assigned_tickets: number;
  confirmed_tickets: number;
  rsvp_status: 'pending' | 'confirmed' | 'partial' | 'declined';
  members?: FamilyMemberApi[];
  member_names?: string[];
}

export interface FamilyAdminApi {
  id: string;
  slug: string;
  family_name: string;
  side: 'novia' | 'novio' | 'ambos' | 'amigos';
  table_number: string | null;
  assigned_tickets: number;
  confirmed_tickets: number;
  rsvp_status: 'pending' | 'confirmed' | 'partial' | 'declined';
  personal_message: string | null;
  rsvp_note: string | null;
  contact_phone: string | null;
  invitation_sent: boolean;
  invitation_opened_at: string | null;
  rsvp_responded_at: string | null;
  internal_notes: string | null;
  members: FamilyMemberApi[];
  invitation_path: string;
  invitation_url: string;
  member_names: string[];
  created_at: string;
  updated_at: string;
}

export interface SongSuggestionApi {
  id: string;
  family_id: string | null;
  title: string;
  artist: string;
  suggested_by: string;
  artwork_url: string | null;
  created_at: string;
}

export interface WeddingSettingsApi {
  config: Record<string, any>;
  updated_at: string;
}
