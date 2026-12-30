import { REGION_ORDER, REGIONS, regionSummary } from '../game/terms';
import { useGame } from '../game/store';
import { playSfx } from '../audio/sfx';
import { Drawer } from './Drawer';

interface SettingsDrawerProps {
  onClose: () => void;
}

interface SettingRowProps {
  title: string;
  desc: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

function SettingRow({ title, desc, checked, onChange }: SettingRowProps) {
  return (
    <div className="setting-row">
      <div className="setting-row__text">
        <span className="setting-row__title">{title}</span>
        <span className="setting-row__desc">{desc}</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        className={`switch ${checked ? 'switch--on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span className="switch__dot" />
      </button>
    </div>
  );
}

export function SettingsDrawer({ onClose }: SettingsDrawerProps) {
  const settings = useGame((s) => s.settings);
  const updateSettings = useGame((s) => s.updateSettings);
  const terms = REGIONS[settings.region];

  return (
    <Drawer title="设置" onClose={onClose}>
      <section className="setting-group">
        <h3 className="setting-group__title">地区叫法</h3>
        <div className="segmented" role="radiogroup" aria-label="地区叫法">
          {REGION_ORDER.map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={settings.region === r}
              className={`segmented__btn ${settings.region === r ? 'segmented__btn--on' : ''}`}
              onClick={() => {
                playSfx('ui');
                updateSettings({ region: r });
              }}
            >
              {REGIONS[r].label}
            </button>
          ))}
        </div>
        <p className="setting-hint">
          {regionSummary(terms)}。{terms.vessel}即两片月牙形竹木块，一面平、一面凸。
        </p>
      </section>

      <section className="setting-group">
        <h3 className="setting-group__title">玩法</h3>
        <SettingRow
          title="立杯彩蛋"
          desc="开启后极小概率（约千分之一）掷出立杯，视为异象。"
          checked={settings.liEnabled}
          onChange={(v) => {
            playSfx('ui');
            updateSettings({ liEnabled: v });
          }}
        />
        <SettingRow
          title="音效"
          desc="木杯落地与揭晓提示音，由浏览器实时合成。"
          checked={settings.sound}
          onChange={(v) => {
            updateSettings({ sound: v });
            if (v) playSfx('ui');
          }}
        />
        <SettingRow
          title="动效"
          desc="关闭后减少掷杯飞行与揭晓动画。"
          checked={settings.motion}
          onChange={(v) => {
            playSfx('ui');
            updateSettings({ motion: v });
          }}
        />
      </section>

      <section className="setting-group">
        <h3 className="setting-group__title">玩法说明</h3>
        <ul className="rules">
          <li>一平一凸为{terms.sheng}，神明允许。</li>
          <li>两平朝天为{terms.xiao}，笑而不答，宜修正问法。</li>
          <li>
            两凸朝上为{terms.yin}
            {terms.yinAlias ? `（亦称${terms.yinAlias}）` : ''}，不允，宜止步或改日再问。
          </li>
          <li>
            三{terms.sheng}模式须连得三{terms.sheng}方为允杯，连三不成则止；掷前净手，一事一问。
          </li>
        </ul>
      </section>
    </Drawer>
  );
}
