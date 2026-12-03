import Fastify, { type FastifyReply, type FastifyRequest } from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import { config } from './config';
import { authRoutes } from './routes/auth';
import { catalogRoutes } from './routes/catalog';
import { syncRoutes } from './routes/sync';
import { adminRoutes } from './routes/admin';
import { vsmovRoutes } from './routes/vsmov';

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
    requireAdmin: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

const proxyBuckets = new Map<string, { count: number; resetAt: number }>();

function checkProxyRateLimit(ip: string, maxPerMinute = 240): boolean {
  const now = Date.now();
  const bucket = proxyBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    proxyBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (bucket.count >= maxPerMinute) return false;
  bucket.count += 1;
  return true;
}

function isSafePublicHttpUrl(rawUrl?: string): rawUrl is string {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.startsWith('127.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function buildApp() {
  const app = Fastify({ logger: process.env.NODE_ENV !== 'test' });

  app.addHook('onSend', async (_request, reply, payload) => {
    reply
      .header('X-Content-Type-Options', 'nosniff')
      .header('Referrer-Policy', 'strict-origin-when-cross-origin')
      .header('X-Frame-Options', 'SAMEORIGIN');
    return payload;
  });

  await app.register(cors, {
    origin: config.corsOrigin === '*' ? true : config.corsOrigin.split(','),
    credentials: true,
  });

  await app.register(jwt, {
    secret: config.jwtSecret,
  });

  app.decorate('authenticate', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      await request.jwtVerify();
    } catch {
      return reply.status(401).send({ error: 'Vui lòng đăng nhập để tiếp tục.' });
    }
  });

  app.decorate('requireAdmin', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      await request.jwtVerify();
      const user = request.user as { role?: string };
      if (user.role !== 'ADMIN') {
        return reply.status(403).send({ error: 'Chỉ quản trị viên mới có quyền thao tác.' });
      }
    } catch {
      return reply.status(401).send({ error: 'Unauthorized' });
    }
  });

  app.get('/health', async () => ({ ok: true, service: 'cineflow-api' }));

  app.get('/api/app/version', async () => ({
    version: '1.2.0',
    buildNumber: 12,
    releaseDate: '2026-12-01',
    autoUpdateSupported: true,
    changelog: [
      'Giao diện L Cine Android TV mới với thanh điều hướng dọc',
      'Tích hợp đầy đủ danh mục VSMOV: Thể loại, Quốc gia, Phim Lẻ, Phim Bộ, Subteam',
      'Hỗ trợ kiểm tra và tự động cập nhật phiên bản mới',
    ],
    downloadUrl: 'https://drive.google.com/uc?export=download&id=1BikGJOyv3F4Naz1SwSQVhTemDHstBrC0',
  }));

  // Proxy ảnh poster/backdrop để tránh lỗi ERR_BLOCKED_BY_ORB từ host bên thứ ba
  app.get('/api/proxy/image', async (request, reply) => {
    if (!checkProxyRateLimit(request.ip)) {
      return reply.status(429).send({ error: 'Quá nhiều yêu cầu proxy ảnh, vui lòng thử lại sau.' });
    }
    const { url } = request.query as { url?: string };
    if (!isSafePublicHttpUrl(url)) {
      return reply.status(400).send({ error: 'Invalid image URL' });
    }
    try {
      const res = await fetch(url!, { signal: AbortSignal.timeout(6000) });
      if (!res.ok) return reply.status(404).send({ error: 'Image not found' });
      const contentType = res.headers.get('content-type') || 'image/jpeg';
      if (!contentType.startsWith('image/')) {
        return reply.status(400).send({ error: 'Not an image' });
      }
      const buffer = Buffer.from(await res.arrayBuffer());
      return reply
        .header('Content-Type', contentType)
        .header('Cross-Origin-Resource-Policy', 'cross-origin')
        .header('Cache-Control', 'public, max-age=86400')
        .send(buffer);
    } catch {
      return reply.status(502).send({ error: 'Failed to fetch image' });
    }
  });

  // Proxy HLS (.m3u8 và .ts) để vượt lỗi CORS khi phát các kênh truyền hình trực tuyến
  app.get('/api/proxy/hls', async (request, reply) => {
    if (!checkProxyRateLimit(request.ip, 360)) {
      return reply.status(429).send({ error: 'Quá nhiều yêu cầu phát luồng, vui lòng thử lại sau.' });
    }
    const { url } = request.query as { url?: string };
    if (!isSafePublicHttpUrl(url)) {
      return reply.status(400).send({ error: 'Invalid HLS URL' });
    }
    try {
      const res = await fetch(url!, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        },
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) {
        return reply.status(res.status).send({ error: `Upstream HTTP ${res.status}` });
      }
      const contentType = res.headers.get('content-type') || 'application/octet-stream';
      const isPlaylist =
        url.includes('.m3u8') ||
        contentType.toLowerCase().includes('mpegurl') ||
        contentType.toLowerCase().includes('text/plain');

      if (isPlaylist) {
        const text = await res.text();
        const base = new URL(res.url || url);
        const rewritten = text
          .split(/\r?\n/)
          .map((line) => {
            const trimmed = line.trim();
            if (!trimmed) return line;
            if (trimmed.startsWith('#')) {
              return line.replace(/URI="([^"]+)"/g, (_m, uri: string) => {
                const abs = new URL(uri, base).toString();
                return `URI="/api/proxy/hls?url=${encodeURIComponent(abs)}"`;
              });
            }
            const abs = new URL(trimmed, base).toString();
            return `/api/proxy/hls?url=${encodeURIComponent(abs)}`;
          })
          .join('\n');

        return reply
          .header('Content-Type', 'application/vnd.apple.mpegurl; charset=utf-8')
          .header('Access-Control-Allow-Origin', '*')
          .header('Cache-Control', 'no-cache')
          .send(rewritten);
      }

      const buffer = Buffer.from(await res.arrayBuffer());
      return reply
        .header('Content-Type', contentType)
        .header('Access-Control-Allow-Origin', '*')
        .send(buffer);
    } catch {
      return reply.status(502).send({ error: 'Failed to proxy HLS stream' });
    }
  });

  await app.register(authRoutes);
  await app.register(catalogRoutes);
  await app.register(syncRoutes);
  await app.register(adminRoutes);
  await app.register(vsmovRoutes);

  return app;
}
