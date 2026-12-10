import { exec } from 'child_process';
import util from 'util';
import logger from './logger.js';

const execAsync = util.promisify(exec);
const DETECTION_TIMEOUT_MS = 5_000;

async function checkToolStatus(tool) {
  try {
    if (!tool || typeof tool.detectCmd !== 'string' || !(tool.versionRegex instanceof RegExp)) {
      throw new TypeError('Invalid tool detection configuration');
    }

    const { stdout = '', stderr = '' } = await execAsync(tool.detectCmd, {
      timeout: DETECTION_TIMEOUT_MS,
      windowsHide: true,
      maxBuffer: 1024 * 1024
    });
    const output = (stdout + ' ' + stderr).trim();
    const match = output.match(tool.versionRegex);
    
    if (match) {
      const version = match.slice(1).find(g => g !== undefined) || match[0];
      return { installed: true, version };
    } else {
      logger.warn(`Could not parse version for ${tool.id}. Output: ${output}`);
      // Fallback
      return { installed: true, version: 'Unknown' };
    }
  } catch (error) {
    const toolId = tool?.id || 'unknown tool';
    if (error?.code === 'ETIMEDOUT' || error?.killed) {
      logger.warn(`${toolId} detection timed out after ${DETECTION_TIMEOUT_MS}ms`);
    } else {
      logger.info(`${toolId} not found or error executing: ${error?.message || error}`);
    }
    return { installed: false, version: null };
  }
}

export { checkToolStatus };
