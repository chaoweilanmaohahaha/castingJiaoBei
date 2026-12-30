import { IconBack, IconHistory, IconSettings } from './icons';

interface TopBarProps {
  onBack?: () => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

export function TopBar({ onBack, onOpenHistory, onOpenSettings }: TopBarProps) {
  return (
    <header className="topbar">
      <div className="topbar__left">
        {onBack ? (
          <button type="button" className="icon-btn" onClick={onBack} aria-label="返回首页">
            <IconBack />
          </button>
        ) : null}
        <div className="brand">
          <span className="brand__seal" aria-hidden="true">
            杯
          </span>
          <span className="brand__name">丢圣杯</span>
        </div>
      </div>
      <div className="topbar__actions">
        <button type="button" className="icon-btn" onClick={onOpenHistory} aria-label="问杯记录">
          <IconHistory />
        </button>
        <button type="button" className="icon-btn" onClick={onOpenSettings} aria-label="设置">
          <IconSettings />
        </button>
      </div>
    </header>
  );
}
