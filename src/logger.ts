type LogLevel = "info" | "warn" | "error";

interface LogContext {
  [key: string]: unknown;
}

const formatLog = (level: LogLevel, message: string, context?: LogContext): string => {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    level,
    message,
    ...context,
  };
  return JSON.stringify(logEntry);
};

export const logger = {
  info: (message: string, context?: LogContext) => {
    console.log(formatLog("info", message, context));
  },
  warn: (message: string, context?: LogContext) => {
    console.warn(formatLog("warn", message, context));
  },
  error: (message: string, context?: LogContext) => {
    console.error(formatLog("error", message, context));
  },
};
