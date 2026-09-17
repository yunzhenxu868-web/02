import React, { useState, useEffect } from 'react';
import { Student, DrawRecord } from './types';
import { getSampleStudents } from './data/sampleStudents';
import { RosterManager } from './components/RosterManager';
import { RandomPicker } from './components/RandomPicker';
import { GroupMaker } from './components/GroupMaker';
import { 
  Sparkles, 
  Users, 
  Dices, 
  FileSpreadsheet, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  Minimize2,
  GraduationCap
} from 'lucide-react';

const LOCAL_STORAGE_KEY_STUDENTS = 'classroom_roster_students';
const LOCAL_STORAGE_KEY_SOUND = 'classroom_sound_enabled';

export default function App() {
  // Initialize roster from localStorage or pre-load sample class
  const [students, setStudents] = useState<Student[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_STUDENTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to read from localStorage', e);
    }
    return getSampleStudents(0);
  });

  const [drawRecords, setDrawRecords] = useState<DrawRecord[]>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_SOUND);
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const [activeTab, setActiveTab] = useState<'picker' | 'grouping' | 'roster'>('picker');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Sync students to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_STUDENTS, JSON.stringify(students));
    } catch (e) {
      console.warn('Failed to save to localStorage', e);
    }
  }, [students]);

  // Sync sound to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_SOUND, JSON.stringify(soundEnabled));
    } catch (e) {
      console.warn('Failed to save sound preference', e);
    }
  }, [soundEnabled]);

  // Fullscreen toggle for classroom smartboard / projector
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
      }
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const handleAddRecord = (record: DrawRecord) => {
    setDrawRecords((prev) => [record, ...prev]);
  };

  const handleResetRecords = () => {
    setDrawRecords([]);
  };

  const handleRemoveRecord = (recordId: string) => {
    setDrawRecords((prev) => prev.filter((r) => r.id !== recordId));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      {/* Navigation Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                課堂學生抽籤與分組系統
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                教師專用教學輔助工具 · 隨機點名抽籤 & 自動分組
              </p>
            </div>
          </div>

          {/* Center Tabs */}
          <nav className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200/80">
            <button
              id="nav-tab-picker"
              type="button"
              onClick={() => setActiveTab('picker')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'picker'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Dices className="w-3.5 h-3.5" />
              隨機抽籤
            </button>
            <button
              id="nav-tab-grouping"
              type="button"
              onClick={() => setActiveTab('grouping')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'grouping'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              自動分組
            </button>
            <button
              id="nav-tab-roster"
              type="button"
              onClick={() => setActiveTab('roster')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'roster'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              學生名冊
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-200/70 text-slate-700 font-mono">
                {students.length}
              </span>
            </button>
          </nav>

          {/* Quick Utility Controls */}
          <div className="flex items-center gap-2">
            <button
              id="btn-header-sound"
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              title={soundEnabled ? '音效已開啟 (點擊靜音)' : '音效已關閉 (點擊開啟)'}
              className={`p-2 rounded-xl border transition-colors ${
                soundEnabled
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-600'
                  : 'bg-slate-100 border-slate-200 text-slate-400'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              id="btn-header-fullscreen"
              type="button"
              onClick={toggleFullscreen}
              title={isFullscreen ? '退出全螢幕' : '切換為課堂全螢幕投影模式'}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors hidden sm:flex items-center justify-center"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Tab 1: Random Student Picker */}
        {activeTab === 'picker' && (
          <RandomPicker
            students={students}
            drawRecords={drawRecords}
            onAddRecord={handleAddRecord}
            onResetRecords={handleResetRecords}
            onRemoveRecord={handleRemoveRecord}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled((prev) => !prev)}
            onOpenRosterTab={() => setActiveTab('roster')}
          />
        )}

        {/* Tab 2: Auto Grouping */}
        {activeTab === 'grouping' && (
          <GroupMaker
            students={students}
            soundEnabled={soundEnabled}
            onOpenRosterTab={() => setActiveTab('roster')}
          />
        )}

        {/* Tab 3: Roster Management */}
        {activeTab === 'roster' && (
          <RosterManager
            students={students}
            onUpdateStudents={setStudents}
            onResetDraws={handleResetRecords}
          />
        )}
      </main>

      {/* Simple Footer */}
      <footer className="border-t border-slate-200 py-4 bg-white text-center text-xs text-slate-500 print:hidden">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            課堂學生隨機抽籤與分組系統 · 支援 CSV 上傳、即時音效與視覺化分組
          </span>
          <span className="text-slate-400">
            名單於本機瀏覽器自動儲存，離線皆可流暢運作
          </span>
        </div>
      </footer>
    </div>
  );
}
