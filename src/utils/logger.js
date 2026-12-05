import log from 'loglevel';

const level = import.meta.env.VITE_LOG_LEVEL || (import.meta.env.DEV ? 'debug' : 'silent');
log.setLevel(level);

const originalFactory = log.methodFactory;
log.methodFactory = (methodName, logLevel, loggerName) => {
  const rawMethod = originalFactory(methodName, logLevel, loggerName);
  return (...args) => {
    const ts = new Date().toISOString().slice(11, 23);
    rawMethod(`[${ts}]`, ...args);
  };
};
log.rebuild();

function formatPayload(p) {
  if (p instanceof FormData) {
    const obj = {};
    p.forEach((v, k) => { obj[k] = v instanceof File ? `[File ${v.name}]` : v; });
    return obj;
  }
  return p;
}

export const logger = {
  ...log,
  api: (method, table, params, response, duration) => {
    log.info(`[API] ${table}.${method}`, formatPayload(params), '→', response, duration ? `${duration.toFixed(0)}ms` : '');
  },
  action: (name, payload, result) => {
    log.debug(`[ACTION] ${name}`, formatPayload(payload), '→', result);
  },
  error: (...args) => log.error(...args),
  warn: (...args) => log.warn(...args),
  info: (...args) => log.info(...args),
  debug: (...args) => log.debug(...args),
};

export default logger;
