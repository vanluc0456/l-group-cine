try {
  process.loadEnvFile?.();
} catch {
  // .env optional
}

export const config = {
  port: Number(process.env.PORT || 4000),
  jwtSecret: process.env.JWT_SECRET || 'cineflow-dev-secret-2026',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  tmdbApiKey: process.env.TMDB_API_KEY || '',
  omdbApiKey: process.env.OMDB_API_KEY || '',
  tastediveApiKey: process.env.TASTEDIVE_API_KEY || '',
  databaseUrl: process.env.DATABASE_URL || 'file:./dev.db',
};
