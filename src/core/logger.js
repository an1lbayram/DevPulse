import winston from 'winston';
import path from 'path';
import { app } from 'electron';
import fs from 'node:fs';

const getLogDir = () => {
  try {
    if (app && typeof app.getPath === 'function') {
      return path.join(app.getPath('userData'), 'logs');
    }
  } catch {
    // Fallback if app is not initialized
  }
  return path.join(process.cwd(), '.logs');
};

let logDir = getLogDir();
try {
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }
} catch (error) {
  console.error(`Could not create log directory "${logDir}": ${error.message}. Falling back to console-only logging.`);
  logDir = null;
}

const fileTransports = logDir
  ? [
      new winston.transports.File({ filename: path.join(logDir, 'error.log'), level: 'error' }),
      new winston.transports.File({ filename: path.join(logDir, 'scan.log'), level: 'info' })
    ]
  : [];

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.printf(({ timestamp, level, message }) => {
      return `[${timestamp}] ${level.toUpperCase()}: ${message}`;
    })
  ),
  transports: [
    ...fileTransports,
    new winston.transports.Console()
  ],
  exitOnError: false
});

for (const transport of fileTransports) {
  transport.on('error', (error) => {
    console.error(`Logger file transport error: ${error.message}`);
  });
}

export default logger;
