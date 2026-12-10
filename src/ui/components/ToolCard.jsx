import { useState } from 'react';
import { RefreshCw, Download, ExternalLink, AlertCircle, Terminal, Copy, Check } from 'lucide-react';
import { TOOLS } from '../../config/tools';

import compareVersions from 'semver/functions/compare';
import valid from 'semver/functions/valid';
import coerce from 'semver/functions/coerce';

export default function ToolCard({ toolId, data, isUpdating, onUpdate }) {
  const { name, icon, category } = getToolMeta(toolId);
  const [showTooltip, setShowTooltip] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!data) {
    return (
      <article className="tool-card skeleton">
        <div className="card-header">
          <div className="tool-title">
             <span className="tool-icon" aria-hidden="true">{icon}</span>
             <h2 className="tool-name">{name}</h2>
          </div>
        </div>
        <div className="version-info" style={{ alignItems: 'center', justifyContent: 'center' }}>
          Loading status...
        </div>
      </article>
    );
  }

  const { installed, version, latestVersion, canUpdate, manualUpdateUrl, adminCmd } = data;

  let status = 'not_installed';
  let isUpToDate = false;

  if (installed) {
    status = 'installed';
    const v1 = valid(coerce(version));
    const v2 = valid(coerce(latestVersion));

    if (v1 && v2) {
      if (compareVersions(v1, v2) >= 0) {
        status = 'up_to_date';
        isUpToDate = true;
      } else {
        status = 'update_available';
      }
    } else if (!latestVersion) {
      status = 'installed';
    } else if (version === latestVersion) {
      status = 'up_to_date';
      isUpToDate = true;
    } else {
      status = 'update_available';
    }
  }

  const badgeMap = {
    not_installed:    { cls: 'status-not-installed',   text: 'Not Installed' },
    up_to_date:       { cls: 'status-up-to-date',      text: 'Up to date' },
    update_available: { cls: 'status-update-available', text: 'Update Available' },
    installed:        { cls: 'status-installed',        text: 'Installed' }
  };
  const { cls: badgeClass, text: badgeText } = badgeMap[status] || badgeMap.not_installed;

  const isManual = installed && !canUpdate;
  const isDisabled = !installed || isUpToDate || isUpdating || isManual;

  let btnClass = 'update-btn';
  let btnLabel = 'Update Tool';

  if (!installed)       { btnClass += ' btn-disabled'; btnLabel = 'Not Installed'; }
  else if (isUpToDate)  { btnClass += ' btn-disabled'; btnLabel = 'Up to date ✓'; }
  else if (isManual)    { btnClass += ' btn-disabled'; btnLabel = 'Manual Update'; }
  if (isUpdating)       { btnLabel = 'Updating...'; }

  const tooltipText = !installed
    ? 'Bu araç sisteminizde kurulu değil.'
    : isUpToDate
    ? 'Araç zaten en güncel sürümde.'
    : isManual
    ? adminCmd
      ? 'Yönetici (Admin) yetkisi gerekiyor. Komutu kopyalayın ve yönetici olarak çalıştırın.'
      : 'Bu araç sadece manuel olarak güncellenebilir.'
    : '';

  const handleCopy = () => {
    if (window.devpulse?.copyToClipboard) {
      window.devpulse.copyToClipboard(adminCmd);
    } else {
      navigator.clipboard.writeText(adminCmd);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenUrl = () => {
    const url = (manualUpdateUrl || '').trim();
    if (!url) return;
    if (window.devpulse?.openExternal) {
      window.devpulse.openExternal(url).catch(() => {
        window.open(url, '_blank', 'noopener,noreferrer');
      });
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const categoryLabel = category === 'language' ? 'Language' : 'Package Manager';

  return (
    <article className={`tool-card ${status}`}>
      <div className="card-header">
        <div className="tool-title">
          <span className="tool-icon" aria-hidden="true">{icon}</span>
          <div className="tool-header-text">
            <h2 className="tool-name">{name}</h2>
            <span className="tool-category">{categoryLabel}</span>
          </div>
        </div>
        <span className={`status-badge ${badgeClass}`}>{badgeText}</span>
      </div>

      <div className="version-info">
        <div className="version-row">
          <span className="version-label">Current:</span>
          <span className="version-value">{installed ? version : 'N/A'}</span>
        </div>
        <div className="version-row">
          <span className="version-label">Latest:</span>
          <span className="version-value highlight">{latestVersion || 'Unknown'}</span>
        </div>
      </div>

      {/* Admin command box */}
      {isManual && installed && adminCmd && (
        <div className="admin-cmd-info">
          <div className="admin-cmd-header">
            <Terminal size={13} />
            <span>Run in Administrator Terminal:</span>
          </div>
          <div className="admin-cmd-row">
            <code className="admin-cmd-code">{adminCmd}</code>
            <button className="copy-btn" type="button" onClick={handleCopy} title="Copy Command" aria-label="Copy administrator command">
              {copied ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
            </button>
          </div>
        </div>
      )}

      {/* Manual update link */}
      {isManual && installed && !adminCmd && manualUpdateUrl && (
        <div className="manual-update-info">
          <AlertCircle size={14} aria-hidden="true" />
          <span>
            Auto-update unavailable.{' '}
            <button type="button" className="manual-update-link" onClick={handleOpenUrl}>
              Official Site <ExternalLink size={11} aria-hidden="true" style={{ display: 'inline', verticalAlign: 'middle' }} />
            </button>
          </span>
        </div>
      )}

      <div className="card-actions">
        <div
          className="btn-wrapper"
          onMouseEnter={() => isDisabled && setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          <button
            className={btnClass}
            disabled={isDisabled}
            type="button"
            title={tooltipText || undefined}
            onClick={() => !isDisabled ? onUpdate(toolId) : null}
          >
            {isUpdating ? <RefreshCw className="spinning" size={16} /> : <Download size={16} />}
            {btnLabel}
          </button>

          {showTooltip && isDisabled && tooltipText && (
            <div className="btn-tooltip">{tooltipText}</div>
          )}
        </div>
      </div>
    </article>
  );
}

function getToolMeta(id) {
  const toolDef = TOOLS.find(t => t.id === id);
  const map = {
    python:     { name: 'Python',      icon: '🐍' },
    nodejs:     { name: 'Node.js',     icon: '🟢' },
    java:       { name: 'Java (JDK)',  icon: '☕' },
    cpp:        { name: 'C++ (g++)',   icon: '⚙️' },
    dotnet:     { name: '.NET SDK',    icon: '🟣' },
    npm:        { name: 'npm',         icon: '📦' },
    yarn:       { name: 'yarn',        icon: '🧶' },
    pip:        { name: 'pip',         icon: '🔧' },
    pipx:       { name: 'pipx',        icon: '🧰' },
    chocolatey: { name: 'Chocolatey', icon: '🍫' },
    winget:     { name: 'winget',      icon: '🪟' }
  };
  const meta = map[id] || { name: id, icon: '🔧' };
  return {
    ...meta,
    category: toolDef?.category || 'tool'
  };
}
