// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts
import { contextBridge, ipcRenderer, shell, clipboard } from 'electron';
import CHANNELS from './utils/ipcChannels.js';

contextBridge.exposeInMainWorld('devpulse', {
  scanSystem: () => ipcRenderer.invoke(CHANNELS.SCAN_SYSTEM),
  getToolStatus: (toolId) => typeof toolId === 'string' ? ipcRenderer.invoke(CHANNELS.GET_TOOL_STATUS, toolId) : Promise.resolve({ success: false, error: 'Invalid tool id' }),
  updateTool: (toolId) => ipcRenderer.invoke(CHANNELS.UPDATE_TOOL, toolId),
  updateAll: () => ipcRenderer.invoke(CHANNELS.UPDATE_ALL),
  
  onScanProgress: (callback) => {
    if (typeof callback !== 'function') return;
    const listener = (_event, value) => callback(value);
    ipcRenderer.on(CHANNELS.SCAN_PROGRESS, listener);
  },
  onUpdateProgress: (callback) => {
    if (typeof callback !== 'function') return;
    const listener = (_event, data) => callback(data);
    ipcRenderer.on(CHANNELS.UPDATE_PROGRESS, listener);
  },
  onLogMessage: (callback) => {
    if (typeof callback !== 'function') return;
    const listener = (_event, message) => callback(message);
    ipcRenderer.on(CHANNELS.LOG_MESSAGE, listener);
  },
  
  // Settings
  getSettings: () => ipcRenderer.invoke(CHANNELS.GET_SETTINGS),
  saveSettings: (settings) => ipcRenderer.invoke(CHANNELS.SAVE_SETTINGS, settings),
  
  // Open external links in default browser
  openExternal: async (url) => {
    let parsed;
    if (typeof url !== 'string') throw new Error('Invalid URL');
    try { parsed = new URL(url.trim()); } catch { throw new Error('Invalid URL'); }
    if (!['https:', 'http:'].includes(parsed.protocol) || parsed.username || parsed.password) {
      throw new Error('Invalid URL');
    }
    return shell.openExternal(url.trim());
  },
  
  // Copy text to clipboard
  copyToClipboard: (text) => {
    if (typeof text === 'string') clipboard.writeText(text);
  },
  
  // Cleanup listeners
  removeAllListeners: () => {
    ipcRenderer.removeAllListeners(CHANNELS.SCAN_PROGRESS);
    ipcRenderer.removeAllListeners(CHANNELS.UPDATE_PROGRESS);
    ipcRenderer.removeAllListeners(CHANNELS.LOG_MESSAGE);
  }
});
