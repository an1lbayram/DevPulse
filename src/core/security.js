import { execFile } from 'child_process';
import os from 'os';
import logger from './logger.js';
import { TOOLS } from '../config/tools.js';

// Derived directly from TOOLS[].update so this allowlist can never drift out of
// sync with the commands config/tools.js actually declares as auto-updatable.
const ALLOWED_ARGUMENTS = new Map();
for (const tool of TOOLS) {
  if (!tool.update) continue;
  const { cmd, args } = tool.update;
  const patterns = ALLOWED_ARGUMENTS.get(cmd) || [];
  patterns.push(args);
  ALLOWED_ARGUMENTS.set(cmd, patterns);
}

const isWindows = os.platform() === 'win32';

function validateCommand(cmdString) {
  if (typeof cmdString !== 'string' || !cmdString.trim() || !isWindows) return false;
  // This compatibility parser accepts only the literal, known commands and arguments.
  const parts = cmdString.trim().split(/\s+/);
  return validateCommandParts(parts[0], parts.slice(1));
}

function validateCommandParts(cmd, args = []) {
  if (!isWindows || typeof cmd !== 'string' || !Array.isArray(args)) return false;
  const allowed = ALLOWED_ARGUMENTS.get(cmd);
  if (!allowed || !args.every(arg => typeof arg === 'string')) return false;
  const valid = allowed.some(pattern => pattern.length === args.length && pattern.every((part, i) => part === args[i]));
  if (!valid) logger.warn(`Security Blocked: Command or arguments are not explicitly allowed: ${cmd}`);
  return valid;
}

function isRunningAsAdmin() {
  return new Promise(resolve => {
    if (!isWindows) return resolve(false);
    execFile('net', ['session'], { windowsHide: true, timeout: 5000 }, err => resolve(!err));
  });
}

export { validateCommand, validateCommandParts, isRunningAsAdmin };
