const SENSITIVE_KEYWORDS = [
  'password',
  'token',
  'secret',
  'authorization',
  'creditcard',
  'credit_card',
  'card',
  'apikey',
  'api_key',
  'cookie',
  'cvv',
  'pin',
  'ssn',
  'database_url',
];

export function redactSensitiveData<T>(obj: T, depth = 0): T {
  if (depth > 5 || obj === null || obj === undefined) {
    return obj;
  }

  if (typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => redactSensitiveData(item, depth + 1)) as unknown as T;
  }

  const redacted: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    const lowerKey = key.toLowerCase();
    const isSensitive = SENSITIVE_KEYWORDS.some((kw) => lowerKey.includes(kw));

    if (isSensitive) {
      redacted[key] = '[REDACTED]';
    } else if (typeof value === 'object' && value !== null) {
      redacted[key] = redactSensitiveData(value, depth + 1);
    } else {
      redacted[key] = value;
    }
  }

  return redacted as T;
}

export interface StructuredLog {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  requestId?: string;
  [key: string]: unknown;
}

function writeLog(log: StructuredLog): void {
  if (process.env.NODE_ENV === 'test') {
    return;
  }
  const serialized = JSON.stringify(redactSensitiveData(log));
  if (log.level === 'error') {
    console.error(serialized);
  } else if (log.level === 'warn') {
    console.warn(serialized);
  } else {
    console.log(serialized);
  }
}

export const logger = {
  info: (message: string, context: Record<string, unknown> = {}, requestId?: string): void => {
    writeLog({
      timestamp: new Date().toISOString(),
      level: 'info',
      message,
      requestId,
      ...context,
    });
  },
  warn: (message: string, context: Record<string, unknown> = {}, requestId?: string): void => {
    writeLog({
      timestamp: new Date().toISOString(),
      level: 'warn',
      message,
      requestId,
      ...context,
    });
  },
  error: (message: string, context: Record<string, unknown> = {}, requestId?: string): void => {
    writeLog({
      timestamp: new Date().toISOString(),
      level: 'error',
      message,
      requestId,
      ...context,
    });
  },
  debug: (message: string, context: Record<string, unknown> = {}, requestId?: string): void => {
    writeLog({
      timestamp: new Date().toISOString(),
      level: 'debug',
      message,
      requestId,
      ...context,
    });
  },
};
