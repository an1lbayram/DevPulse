import axios from 'axios';
import { TOOLS } from '../config/tools.js';
import * as cache from './cache.js';
import logger from './logger.js';

async function getLatestVersion(toolId) {
  const tool = TOOLS.find(t => t.id === toolId);
  if (!tool || !tool.latestVersionApi) return null;

  const cacheKey = `latest_version_${toolId}`;
  try {
    const cached = cache.getCache(cacheKey);
    if (typeof cached === 'string' && cached.trim()) {
      logger.info(`Using cached latest version for ${toolId}: ${cached}`);
      return cached;
    }

    logger.info(`Fetching latest version for ${toolId} from API...`);
    const options = {
      timeout: 10_000,
      headers: {
        'User-Agent': 'DevPulse/1.0.0 (Windows)'
      }
    };
    if (tool.isTextApi) {
      options.responseType = 'text';
    }
    const response = await axios.get(tool.latestVersionApi, options);
    const data = response.data;
    const parsed = tool.parseLatest(data);
    const latestVersion = typeof parsed === 'string' ? parsed.trim() : '';
    
    if (latestVersion) {
      cache.setCache(cacheKey, latestVersion);
      return latestVersion;
    }
    return null;
  } catch (error) {
    logger.error(`Failed to fetch latest version for ${toolId}: ${error.message}`);
    return null;
  }
}

async function getAllLatestVersions() {
  const entries = await Promise.all(TOOLS.map(async (tool) => [
    tool.id,
    tool.latestVersionApi ? await getLatestVersion(tool.id) : null
  ]));
  const versions = Object.fromEntries(entries);
  return versions;
}

export { getLatestVersion, getAllLatestVersions };
