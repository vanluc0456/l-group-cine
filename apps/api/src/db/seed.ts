import bcrypt from 'bcryptjs';
import { prisma } from './prisma';
import { syncProviderById } from '../modules/aggregator/syncService';

export async function ensureSeeded() {
  const adminEmail = 'admin@cineflow.app';
  const adminExists = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!adminExists) {
    const hash = await bcrypt.hash('admin123', 10);
    await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash: hash,
        role: 'ADMIN',
        profiles: {
          create: [
            { name: 'Admin', avatarColor: '#E50914', isKids: false },
            { name: 'Trẻ em', avatarColor: '#00A8E8', isKids: true },
          ],
        },
      },
    });
  }

  const demoEmail = 'demo@cineflow.app';
  const demoExists = await prisma.user.findUnique({ where: { email: demoEmail } });
  if (!demoExists) {
    const hash = await bcrypt.hash('demo123', 10);
    await prisma.user.create({
      data: {
        email: demoEmail,
        passwordHash: hash,
        role: 'USER',
        profiles: {
          create: [
            { name: 'Gia đình', avatarColor: '#F59E0B', isKids: false },
            { name: 'Bé yêu', avatarColor: '#10B981', isKids: true },
          ],
        },
      },
    });
  }

  const builtin = await prisma.sourceProvider.upsert({
    where: { name: 'Builtin 4K Open Movies' },
    create: {
      name: 'Builtin 4K Open Movies',
      adapterType: 'builtin_4k',
      priority: 1,
      enabled: true,
    },
    update: {},
  });

  const vnProviders = [
    {
      name: 'IPTV-org Truyền Hình Việt Nam',
      adapterType: 'iptv_m3u',
      baseUrl: 'https://iptv-org.github.io/iptv/countries/vn.m3u',
      priority: 10,
    },
    {
      name: 'IPTV-org Tiếng Việt Toàn Cầu',
      adapterType: 'iptv_m3u',
      baseUrl: 'https://iptv-org.github.io/iptv/languages/vie.m3u',
      priority: 11,
    },
    {
      name: 'THVL Phim Chính Chủ (YouTube)',
      adapterType: 'youtube_rss',
      baseUrl: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCrS7tv883mVqv07HKgVuwAA',
      priority: 5,
    },
    {
      name: 'POPS Anime Chính Chủ (YouTube)',
      adapterType: 'youtube_rss',
      baseUrl: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCkgdDBHO7zl3tWIjldQeK7g',
      priority: 6,
    },
    {
      name: 'VTV Giải Trí Chính Chủ (YouTube)',
      adapterType: 'youtube_rss',
      baseUrl: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCuJ5k3GndbHnXLYyiIR6Z8Q',
      priority: 7,
    },
  ];

  const syncedProviders = [];
  for (const pl of vnProviders) {
    const rec = await prisma.sourceProvider.upsert({
      where: { name: pl.name },
      create: {
        name: pl.name,
        adapterType: pl.adapterType,
        baseUrl: pl.baseUrl,
        priority: pl.priority,
        enabled: true,
      },
      update: {},
    });
    syncedProviders.push(rec);
  }

  const mediaCount = await prisma.mediaItem.count();
  if (mediaCount === 0) {
    await syncProviderById(builtin.id);
  }

  if (process.env.NODE_ENV !== 'test') {
    for (const p of syncedProviders) {
      if (!p.lastSyncedAt) {
        try {
          await syncProviderById(p.id);
        } catch (err) {
          console.warn(`Background IPTV sync (${p.name}) skipped:`, err);
        }
      }
    }
  }
}

if (require.main === module) {
  ensureSeeded()
    .then(() => {
      console.log('Seed completed.');
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
