export function validateEnvironment(config: Record<string, unknown>) {
  const required = ['DATABASE_URL', 'AUTH_SECRET'];

  for (const key of required) {
    const val = config[key];
    if (typeof val !== 'string' || !val.trim()) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
  }

  const nodeEnv = String(config.NODE_ENV || 'development');
  const authSecret = String(config.AUTH_SECRET);
  if (nodeEnv === 'production' && authSecret.length < 32) {
    throw new Error(
      'AUTH_SECRET must be at least 32 characters long in production',
    );
  }

  return config;
}
