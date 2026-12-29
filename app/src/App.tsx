import { useState } from 'react';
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
              onNavigateTab={setActiveTab}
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

        <BottomNav
          activeTab={activeTab}
          onChange={setActiveTab}
          wrongCount={progress.wrongNotes.length}
        />
      </div>
    </div>
  );
}
