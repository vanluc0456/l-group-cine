import { randomUUID } from 'node:crypto';
import type { UserDTO } from '@cineflow/shared-types';

interface QrSessionRecord {
  status: 'pending' | 'confirmed';
  expiresAt: number;
  token?: string;
  user?: UserDTO;
}

const TTL_MS = 5 * 60 * 1000;

class QrSessionStore {
  private sessions = new Map<string, QrSessionRecord>();

  create(): { sessionId: string; expiresInSeconds: number } {
    this.cleanup();
    const sessionId = randomUUID();
    this.sessions.set(sessionId, {
      status: 'pending',
      expiresAt: Date.now() + TTL_MS,
    });
    return { sessionId, expiresInSeconds: TTL_MS / 1000 };
  }

  confirm(sessionId: string, token: string, user: UserDTO): boolean {
    const rec = this.sessions.get(sessionId);
    if (!rec || rec.expiresAt < Date.now()) {
      this.sessions.delete(sessionId);
      return false;
    }
    rec.status = 'confirmed';
    rec.token = token;
    rec.user = user;
    return true;
  }

  poll(sessionId: string): { status: 'pending' | 'confirmed' | 'expired'; token?: string; user?: UserDTO } {
    const rec = this.sessions.get(sessionId);
    if (!rec || rec.expiresAt < Date.now()) {
      this.sessions.delete(sessionId);
      return { status: 'expired' };
    }
    if (rec.status === 'confirmed') {
      const result = { status: 'confirmed' as const, token: rec.token, user: rec.user };
      this.sessions.delete(sessionId);
      return result;
    }
    return { status: 'pending' };
  }

  private cleanup() {
    const now = Date.now();
    for (const [key, val] of this.sessions.entries()) {
      if (val.expiresAt < now) this.sessions.delete(key);
    }
  }
}

export const qrStore = new QrSessionStore();
