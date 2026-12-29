import { useState, useEffect, useRef, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { TabId } from './types';
import { useProgressStorage } from './hooks/useLocalStorage';
import { Header } from './components/layout/Header';
import { BottomNav } from './components/layout/BottomNav';
import { TodayPage } from './pages/TodayPage';
import { VideosPage } from './pages/VideosPage';
import { StudyPage } from './pages/StudyPage';
import { ExamPage } from './pages/ExamPage';
import { WrongNotesPage } from './pages/WrongNotesPage';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [tabHistory, setTabHistory] = useState<TabId[]>(['today']);
  const [exitToast, setExitToast] = useState(false);
  const lastBackPressRef = useRef<number>(0);

  const {
    progress,
    setCurrentDay,
    toggleDayChecklist,
    toggleWatchedVideo,
    setVideoNote,
    toggleMasteredCard,
    addWrongNote,
    removeWrongNote,
    updateSettings,
    exportJson,
    importJson,
    resetProgress,
  } = useProgressStorage();

  const navigateTab = useCallback((nextTab: TabId) => {
    setActiveTab((prev) => {
      if (prev === nextTab) return prev;
      setTabHistory((hist) => [...hist.slice(-15), nextTab]);
      return nextTab;
    });
  }, []);

  // 안드로이드 하드웨어/제스처 뒤로가기 버튼 처리
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const listenerPromise = CapacitorApp.addListener('backButton', () => {
      if (tabHistory.length > 1) {
        const nextHistory = tabHistory.slice(0, -1);
        const prevTab = nextHistory[nextHistory.length - 1];
        setTabHistory(nextHistory);
        setActiveTab(prevTab);
        return;
      }

      if (activeTab !== 'today') {
        setTabHistory(['today']);
        setActiveTab('today');
        return;
      }

      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        CapacitorApp.exitApp();
      } else {
        lastBackPressRef.current = now;
        setExitToast(true);
        window.setTimeout(() => setExitToast(false), 2000);
      }
    });

    return () => {
      listenerPromise.then((h) => h.remove()).catch(() => {});
    };
  }, [activeTab, tabHistory]);

  return (
    <div className="min-h-screen bg-slate-200/70 flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-slate-50 flex flex-col shadow-xl relative">
        <Header progress={progress} />

        <main className="flex-1 px-4 pt-4 pb-24">
          {activeTab === 'today' && (
            <TodayPage
              progress={progress}
              onSelectDay={setCurrentDay}
              onToggleChecklist={toggleDayChecklist}
              onNavigateTab={navigateTab}
            />
          )}
          {activeTab === 'videos' && (
            <VideosPage
              progress={progress}
              onToggleWatched={toggleWatchedVideo}
              onChangeNote={setVideoNote}
            />
          )}
          {activeTab === 'study' && (
            <StudyPage
              progress={progress}
              onToggleMastered={toggleMasteredCard}
              onAddWrongNote={addWrongNote}
            />
          )}
          {activeTab === 'exam' && (
            <ExamPage
              onAddWrongNote={addWrongNote}
              onRemoveWrongNote={removeWrongNote}
            />
          )}
          {activeTab === 'wrong' && (
            <WrongNotesPage
              progress={progress}
              onRemoveWrongNote={removeWrongNote}
              onAddWrongNote={addWrongNote}
              onUpdateSettings={updateSettings}
              onExportJson={exportJson}
              onImportJson={importJson}
              onReset={resetProgress}
            />
          )}
        </main>

        {exitToast && (
          <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 rounded-full bg-slate-900/90 px-4 py-2 text-xs font-bold text-white shadow-lg">
            뒤로가기를 한 번 더 누르면 종료됩니다
          </div>
        )}

        <BottomNav
          activeTab={activeTab}
          onChange={navigateTab}
          wrongCount={progress.wrongNotes.length}
        />
      </div>
    </div>
  );
}
