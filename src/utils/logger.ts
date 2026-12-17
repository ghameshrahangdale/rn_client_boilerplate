const SENSITIVE_KEYS = new Set([
  'password',
  'token',
  'accessToken',
  'refreshToken',
  'idToken',
  'authorization',
  'secret',
  'apiKey',
]);

const redact = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(redact);
  }
  if (value && typeof value === 'object') {
    const output: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      output[key] = SENSITIVE_KEYS.has(key.toLowerCase()) || SENSITIVE_KEYS.has(key)
        ? '[REDACTED]'
        : redact(val);
    }
    return output;
  }
  return value;
};

const isTestEnv = () => {
  const proc = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process;
  return Boolean(proc?.env?.JEST_WORKER_ID);
};

const shouldLog = () => __DEV__ && !isTestEnv();

export const logger = {
  info(message: string, context?: unknown) {
    if (shouldLog()) {
      if (context !== undefined) {
        console.log(`[INFO] ${message}`, redact(context));
      } else {
        console.log(`[INFO] ${message}`);
      }
    }
  },

  warn(message: string, context?: unknown) {
    if (shouldLog()) {
      if (context !== undefined) {
        console.warn(`[WARN] ${message}`, redact(context));
      } else {
        console.warn(`[WARN] ${message}`);
      }
    }
  },

  error(message: string, error?: unknown) {
    if (shouldLog()) {
      console.error(`[ERROR] ${message}`, redact(error));
    }
  },
};
