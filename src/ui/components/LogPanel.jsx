import { useRef, useEffect, useState } from 'react';
import { Terminal, Copy, Trash2, Check } from 'lucide-react';

export default function LogPanel({ logs = [], onClearLogs }) {
  const logEndRef = useRef(null);
  const [filterType, setFilterType] = useState('all');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (logEndRef.current) {
      const behavior = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      logEndRef.current.scrollIntoView({ behavior });
    }
  }, [logs]);

  const handleCopy = () => {
    const text = filteredLogs.map(l => `[${l.timestamp || ''}] [${l.type.toUpperCase()}] ${l.text}`).join('\n');
    if (window.devpulse?.copyToClipboard) {
      window.devpulse.copyToClipboard(text);
    } else {
      navigator.clipboard.writeText(text);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredLogs = logs.filter(l => filterType === 'all' || l.type === filterType);

  return (
    <section className="log-panel" aria-label="Console output">
      <div className="log-header">
        <div className="log-header-title">
          <Terminal size={16} color="#6366f1" aria-hidden="true" />
          <span>Console Output</span>
          <span className="log-badge">{logs.length} entries</span>
        </div>

        <div className="log-filters" role="group" aria-label="Filter console output">
          <button 
            className={`log-filter-btn ${filterType === 'all' ? 'active' : ''}`}
            aria-pressed={filterType === 'all'}
            onClick={() => setFilterType('all')}
          >
            All
          </button>
          <button 
            className={`log-filter-btn ${filterType === 'info' ? 'active' : ''}`}
            aria-pressed={filterType === 'info'}
            onClick={() => setFilterType('info')}
          >
            Info
          </button>
          <button 
            className={`log-filter-btn ${filterType === 'success' ? 'active' : ''}`}
            aria-pressed={filterType === 'success'}
            onClick={() => setFilterType('success')}
          >
            Success
          </button>
          <button 
            className={`log-filter-btn ${filterType === 'error' ? 'active' : ''}`}
            aria-pressed={filterType === 'error'}
            onClick={() => setFilterType('error')}
          >
            Error
          </button>
        </div>

        <div className="log-actions">
          <button className="log-action-btn" type="button" onClick={handleCopy} title="Copy Logs" aria-label={copied ? 'Logs copied' : 'Copy logs'}>
            {copied ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          {onClearLogs && (
            <button className="log-action-btn danger" type="button" onClick={onClearLogs} title="Clear Logs">
              <Trash2 size={14} />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      <div className="log-content" role="log" aria-label="Console entries" aria-live="polite" aria-relevant="additions text">
        {filteredLogs.length === 0 ? (
          <div className="log-empty">
            <span>Ready. Waiting for operations...</span>
          </div>
        ) : (
          filteredLogs.map((log, index) => (
            <div key={index} className={`log-entry ${log.type}`}>
              {log.timestamp && <span className="log-timestamp">[{log.timestamp}]</span>}
              <span className="log-text">{log.text}</span>
            </div>
          ))
        )}
        <div ref={logEndRef} />
      </div>
    </section>
  );
}
