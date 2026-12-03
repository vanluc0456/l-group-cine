import { buildApp } from './app';
import { config } from './config';
import { ensureSeeded } from './db/seed';

async function main() {
  await ensureSeeded();
  const app = await buildApp();
  await app.listen({ port: config.port, host: '0.0.0.0' });
  console.log(`CineFlow API listening on http://localhost:${config.port}`);
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
