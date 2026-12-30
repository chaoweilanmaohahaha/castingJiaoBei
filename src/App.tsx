import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { AltarScreen } from './components/AltarScreen';
import { HistoryDrawer } from './components/HistoryDrawer';
import { SettingsDrawer } from './components/SettingsDrawer';
import { SetupScreen } from './components/SetupScreen';
import { setSfxEnabled } from './audio/sfx';
import { useGame } from './game/store';
import { useEffectiveMotion } from './hooks/useEffectiveMotion';

export default function App() {
  const screen = useGame((s) => s.screen);
  const session = useGame((s) => s.session);
  const sound = useGame((s) => s.settings.sound);
  const motionOn = useEffectiveMotion();
  const [historyOpen, setHistoryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    setSfxEnabled(sound);
  }, [sound]);

  const openHistory = () => {
    setSettingsOpen(false);
    setHistoryOpen(true);
  };

  const openSettings = () => {
    setHistoryOpen(false);
    setSettingsOpen(true);
  };

  const showAltar = screen === 'altar' && session !== null;

  return (
    <MotionConfig reducedMotion={motionOn ? 'never' : 'always'}>
      <div className={`app ${motionOn ? '' : 'app--calm'}`}>
        <div className="app__bg" aria-hidden="true" />
        <div className="shell">
          {showAltar ? (
            <AltarScreen onOpenHistory={openHistory} onOpenSettings={openSettings} />
          ) : (
            <SetupScreen onOpenHistory={openHistory} onOpenSettings={openSettings} />
          )}
        </div>
        <AnimatePresence>
          {historyOpen ? <HistoryDrawer key="history" onClose={() => setHistoryOpen(false)} /> : null}
          {settingsOpen ? <SettingsDrawer key="settings" onClose={() => setSettingsOpen(false)} /> : null}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
