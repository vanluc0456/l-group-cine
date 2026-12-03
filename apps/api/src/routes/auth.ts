import type { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../db/prisma';
import { qrStore } from '../lib/qrStore';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1).max(40).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function authRoutes(app: FastifyInstance) {
  app.post('/api/auth/register', async (request, reply) => {
    const parsed = registerSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Email hoặc mật khẩu không hợp lệ (tối thiểu 6 ký tự).' });
    }

    const email = parsed.data.email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return reply.status(409).send({ error: 'Email này đã được đăng ký.' });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: 'USER',
        profiles: {
          create: [
            { name: parsed.data.name || email.split('@')[0], avatarColor: '#E50914', isKids: false },
            { name: 'Trẻ em', avatarColor: '#00A8E8', isKids: true },
          ],
        },
      },
      include: { profiles: true },
    });

    const token = app.jwt.sign({ sub: user.id, role: user.role });
    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        profiles: user.profiles.map((p) => ({
          id: p.id,
          name: p.name,
          avatarColor: p.avatarColor,
          isKids: p.isKids,
        })),
      },
    };
  });

  app.post('/api/auth/login', async (request, reply) => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Vui lòng nhập đúng email và mật khẩu.' });
    }

    const email = parsed.data.email.toLowerCase().trim();
    const user = await prisma.user.findUnique({
      where: { email },
      include: { profiles: true },
    });
    if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
      return reply.status(401).send({ error: 'Sai email hoặc mật khẩu.' });
    }

    const token = app.jwt.sign({ sub: user.id, role: user.role });
    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        profiles: user.profiles.map((p) => ({
          id: p.id,
          name: p.name,
          avatarColor: p.avatarColor,
          isKids: p.isKids,
        })),
      },
    };
  });

  app.get('/api/auth/me', { preHandler: [app.authenticate] }, async (request, reply) => {
    const payload = request.user as { sub: string };
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { profiles: true },
    });
    if (!user) return reply.status(404).send({ error: 'User not found' });

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      profiles: user.profiles.map((p) => ({
        id: p.id,
        name: p.name,
        avatarColor: p.avatarColor,
        isKids: p.isKids,
      })),
    };
  });

  app.post('/api/auth/profiles', { preHandler: [app.authenticate] }, async (request, reply) => {
    const body = z
      .object({ name: z.string().min(1).max(30), isKids: z.boolean().default(false) })
      .safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: 'Tên hồ sơ không hợp lệ.' });

    const payload = request.user as { sub: string };
    const profile = await prisma.profile.create({
      data: {
        userId: payload.sub,
        name: body.data.name.trim(),
        isKids: body.data.isKids,
        avatarColor: body.data.isKids ? '#00A8E8' : '#E50914',
      },
    });
    return {
      id: profile.id,
      name: profile.name,
      avatarColor: profile.avatarColor,
      isKids: profile.isKids,
    };
  });

  // TV QR Login
  app.post('/api/auth/qr/create', async () => {
    const { sessionId, expiresInSeconds } = qrStore.create();
    return {
      sessionId,
      qrPayload: `cineflow://qr-login?session=${sessionId}`,
      expiresInSeconds,
    };
  });

  app.get('/api/auth/qr/poll/:sessionId', async (request) => {
    const { sessionId } = request.params as { sessionId: string };
    return qrStore.poll(sessionId);
  });

  app.post('/api/auth/qr/confirm', { preHandler: [app.authenticate] }, async (request, reply) => {
    const body = z.object({ sessionId: z.string().min(1) }).safeParse(request.body);
    if (!body.success) return reply.status(400).send({ error: 'Missing sessionId' });

    const payload = request.user as { sub: string };
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { profiles: true },
    });
    if (!user) return reply.status(404).send({ error: 'User not found' });

    const tvToken = app.jwt.sign({ sub: user.id, role: user.role });
    const ok = qrStore.confirm(body.data.sessionId, tvToken, {
      id: user.id,
      email: user.email,
      role: user.role,
      profiles: user.profiles.map((p) => ({
        id: p.id,
        name: p.name,
        avatarColor: p.avatarColor,
        isKids: p.isKids,
      })),
    });

    if (!ok) return reply.status(410).send({ error: 'Mã QR đã hết hạn hoặc không tồn tại.' });
    return { ok: true };
  });
}
