import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Student, DrawRecord } from '../types';
import { playTick, playWinnerCelebration, playSuspenseAccent } from '../utils/audio';
import { 
  Sparkles, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  History, 
  CheckCircle2, 
  Users, 
  AlertCircle,
  Play,
  Shuffle,
  Undo2
} from 'lucide-react';

interface RandomPickerProps {
  students: Student[];
  drawRecords: DrawRecord[];
  onAddRecord: (record: DrawRecord) => void;
  onResetRecords: () => void;
  onRemoveRecord: (recordId: string) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenRosterTab: () => void;
}

export const RandomPicker: React.FC<RandomPickerProps> = ({
  students,
  drawRecords,
  onAddRecord,
  onResetRecords,
  onRemoveRecord,
  soundEnabled,
  onToggleSound,
  onOpenRosterTab,
}) => {
  // Settings
  const [allowRepeat, setAllowRepeat] = useState<boolean>(false);
  const [durationPreset, setDurationPreset] = useState<number>(3000); // 3 seconds standard
  const [volume, setVolume] = useState<number>(0.6);

  // Animation states
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [displayedName, setDisplayedName] = useState<string>('');
  const [displayedSeat, setDisplayedSeat] = useState<number | string | undefined>();
  const [currentWinner, setCurrentWinner] = useState<Student | null>(null);

  // Available candidate pool depending on allowRepeat
  const drawnStudentIds = new Set(drawRecords.map((r) => r.student.id));
  const availableCandidates = allowRepeat
    ? students
    : students.filter((s) => !drawnStudentIds.has(s.id));

  const isExhausted = !allowRepeat && availableCandidates.length === 0 && students.length > 0;

  // Animation timer ref
  const animTimeoutRef = useRef<number | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animTimeoutRef.current) clearTimeout(animTimeoutRef.current);
    };
  }, []);

  // Keyboard shortcut: Spacebar to draw
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input/textarea
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (!isDrawing && availableCandidates.length > 0) {
          startDraw();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDrawing, availableCandidates, allowRepeat, durationPreset, soundEnabled, volume]);

  const triggerConfetti = () => {
    try {
      // Confetti burst from center and two sides
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'],
      });
      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
        });
      }, 150);
    } catch (e) {
      console.debug('Confetti error', e);
    }
  };

  const startDraw = () => {
    if (availableCandidates.length === 0 || isDrawing) return;

    setIsDrawing(true);
    setCurrentWinner(null);

    const startTime = Date.now();
    const duration = durationPreset;
    const pool = availableCandidates;

    // Pick winning student up-front so we can land on it reliably
    const winnerIndex = Math.floor(Math.random() * pool.length);
    const selectedWinner = pool[winnerIndex];

    if (soundEnabled) {
      playSuspenseAccent(volume);
    }

    let lastTickTime = 0;

    const animateStep = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out quartic for natural slowing down of roulette
      // At start, interval is ~50ms; towards end, interval slows to ~350ms
      const currentInterval = 40 + Math.pow(progress, 3) * 350;

      if (elapsed >= duration) {
        // Finished! Reveal winner
        setDisplayedName(selectedWinner.name);
        setDisplayedSeat(selectedWinner.seatNumber);
        setCurrentWinner(selectedWinner);
        setIsDrawing(false);

        // Sound celebration & confetti
        if (soundEnabled) {
          playWinnerCelebration(volume);
        }
        triggerConfetti();

        // Record history
        onAddRecord({
          id: `draw_${Date.now()}`,
          student: selectedWinner,
          drawnAt: Date.now(),
          round: drawRecords.length + 1,
        });
      } else {
        // Pick random temporary name for visual thrill
        const randomCandidate = pool[Math.floor(Math.random() * pool.length)];
        setDisplayedName(randomCandidate.name);
        setDisplayedSeat(randomCandidate.seatNumber);

        // Sound tick synchronized with speed
        if (soundEnabled && Date.now() - lastTickTime > currentInterval * 0.8) {
          // Pitch increases slightly as we build suspense
          const pitch = 500 + progress * 350;
          playTick(pitch, volume);
          lastTickTime = Date.now();
        }

        animTimeoutRef.current = window.setTimeout(animateStep, currentInterval);
      }
    };

    animateStep();
  };

  return (
    <div id="random-picker-container" className="space-y-6">
      {/* Settings Bar */}
      <div id="picker-settings-card" className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Mode: Repeat vs No Repeat */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              抽籤模式：
            </span>
            <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                id="btn-mode-norepeat"
                type="button"
                onClick={() => setAllowRepeat(false)}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  !allowRepeat
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                不重複抽取 (抽過即排除)
              </button>
              <button
                id="btn-mode-repeat"
                type="button"
                onClick={() => setAllowRepeat(true)}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  allowRepeat
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                可重複抽取 (全員常駐)
              </button>
            </div>
          </div>

          {/* Controls: Duration & Sound */}
          <div className="flex items-center gap-4 flex-wrap">
            {/* Speed duration */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">轉動時間:</span>
              <div className="flex gap-1">
                {[
                  { label: '快速 (1.5s)', ms: 1500 },
                  { label: '標準 (3s)', ms: 3000 },
                  { label: '懸疑 (4.5s)', ms: 4500 },
                ].map((preset) => (
                  <button
                    key={preset.ms}
                    type="button"
                    onClick={() => setDurationPreset(preset.ms)}
                    className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors ${
                      durationPreset === preset.ms
                        ? 'bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200'
                        : 'text-slate-600 hover:bg-slate-100 border border-transparent'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sound toggle & volume */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <button
                id="btn-toggle-sound"
                type="button"
                onClick={onToggleSound}
                title={soundEnabled ? '點擊靜音' : '點擊開啟音效'}
                className={`p-2 rounded-xl border transition-colors ${
                  soundEnabled
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-600'
                    : 'bg-slate-100 border-slate-200 text-slate-400'
                }`}
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              {soundEnabled && (
                <input
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  title={`音量: ${Math.round(volume * 100)}%`}
                  className="w-16 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Drawing Stage */}
      <div
        id="picker-stage-card"
        className="relative bg-gradient-to-b from-white to-slate-50/80 rounded-3xl p-8 sm:p-12 shadow-sm border border-slate-200/80 text-center overflow-hidden min-h-[420px] flex flex-col items-center justify-center"
      >
        {/* Decorative background aura */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-100/60 rounded-full blur-3xl opacity-50" />
          <div className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-100/50 rounded-full blur-3xl opacity-50" />
        </div>

        {/* Top Status Badges */}
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 mb-6">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 flex items-center gap-1.5 border border-slate-200/60">
            <Users className="w-3.5 h-3.5 text-indigo-500" />
            名單總數: {students.length} 人
          </span>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border ${
              allowRepeat
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {allowRepeat
              ? '可重複抽取模式（候選人數無限制）'
              : `待抽剩餘：${availableCandidates.length} 人 / 已抽出：${drawRecords.length} 人`}
          </span>
        </div>

        {/* Center Display / Stage */}
        <div className="relative z-10 w-full max-w-xl my-4">
          {students.length === 0 ? (
            <div className="py-8">
              <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-xl font-bold text-slate-700">尚未加入學生名單</h3>
              <p className="text-sm text-slate-400 mt-1 mb-6">
                請先前往名單管理貼上姓名、上傳 CSV 或載入範例。
              </p>
              <button
                type="button"
                onClick={onOpenRosterTab}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow transition-colors inline-flex items-center gap-2"
              >
                <Users className="w-4 h-4" /> 前往名單設定
              </button>
            </div>
          ) : isExhausted ? (
            <div className="py-8 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto shadow-sm">
                <RotateCcw className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-black text-slate-800">
                本輪名單已全數抽出！
              </h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                全部 {students.length} 位學生都已經抽過一次。點擊下方按鈕重置抽籤名額以開始新的一輪。
              </p>
              <div className="pt-2">
                <button
                  id="btn-reset-pool-exhausted"
                  type="button"
                  onClick={onResetRecords}
                  className="px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-2xl shadow-md transition-all flex items-center gap-2 mx-auto"
                >
                  <RotateCcw className="w-5 h-5" /> 重置抽籤名單
                </button>
              </div>
            </div>
          ) : (
            <div className="min-h-[190px] flex flex-col items-center justify-center">
              {/* Dynamic Name Display */}
              <AnimatePresence mode="wait">
                {isDrawing ? (
                  <motion.div
                    key="drawing"
                    initial={{ opacity: 0.6, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="space-y-2 py-4"
                  >
                    <div className="text-sm font-mono font-bold text-indigo-500 tracking-wider">
                      {displayedSeat ? `座號 ${displayedSeat}` : '隨機候選中...'}
                    </div>
                    <div className="text-5xl sm:text-6xl font-black text-slate-900 tracking-wider">
                      {displayedName || '???'}
                    </div>
                    <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
                      <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
                      轉動抽選中...
                    </div>
                  </motion.div>
                ) : currentWinner ? (
                  <motion.div
                    key={`winner-${currentWinner.id}`}
                    initial={{ scale: 0.8, opacity: 0, y: 15 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                    className="space-y-3 py-2"
                  >
                    <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 shadow-sm">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      幸運中選
                    </div>
                    <div className="text-6xl sm:text-7xl font-black text-slate-950 tracking-wider drop-shadow-sm">
                      {currentWinner.name}
                    </div>
                    {currentWinner.seatNumber && (
                      <div className="text-base font-semibold text-slate-500">
                        座號：{currentWinner.seatNumber}
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-3 py-6"
                  >
                    <div className="text-6xl font-black text-slate-300 tracking-widest select-none">
                      ？？？
                    </div>
                    <p className="text-sm font-medium text-slate-500">
                      準備就緒，點擊下方「開始抽籤」或按下 <kbd className="px-2 py-0.5 text-xs font-mono font-bold bg-slate-100 text-slate-700 border border-slate-300 rounded shadow-xs">空白鍵</kbd>
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Main Action Trigger Button */}
        <div className="relative z-10 mt-6">
          <button
            id="btn-trigger-draw"
            type="button"
            disabled={isDrawing || availableCandidates.length === 0}
            onClick={startDraw}
            className={`px-10 py-4 rounded-2xl font-extrabold text-lg sm:text-xl shadow-lg transition-all transform active:scale-95 flex items-center gap-3 ${
              isDrawing
                ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                : availableCandidates.length === 0
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200 hover:shadow-indigo-300 hover:-translate-y-0.5'
            }`}
          >
            {isDrawing ? (
              <>
                <Shuffle className="w-6 h-6 animate-spin" />
                正在抽籤中...
              </>
            ) : currentWinner ? (
              <>
                <Play className="w-6 h-6 fill-current" />
                抽取下一位 (空白鍵)
              </>
            ) : (
              <>
                <Play className="w-6 h-6 fill-current" />
                開始抽籤 (空白鍵)
              </>
            )}
          </button>
        </div>
      </div>

      {/* Draw Records / History Panel (Especially useful for no-repeat mode) */}
      <div id="draw-history-card" className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-indigo-600" />
            <h3 className="text-base font-bold text-slate-900">
              抽籤歷史紀錄
            </h3>
            <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-slate-100 text-slate-600">
              已抽出 {drawRecords.length} 次
            </span>
          </div>

          {drawRecords.length > 0 && (
            <button
              id="btn-reset-history"
              type="button"
              onClick={() => {
                if (window.confirm('確定要清除所有抽籤紀錄並重置名單狀態嗎？')) {
                  onResetRecords();
                  setCurrentWinner(null);
                }
              }}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:underline flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 重置抽籤紀錄與候選名額
            </button>
          )}
        </div>

        <div className="mt-4">
          {drawRecords.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">
              目前尚無抽籤紀錄，抽出名單將即時顯示於此。
            </p>
          ) : (
            <div className="flex flex-wrap gap-2.5 max-h-48 overflow-y-auto pr-1">
              {drawRecords.map((record, idx) => (
                <div
                  key={record.id}
                  id={`history-item-${record.id}`}
                  className="group flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-indigo-200 hover:bg-indigo-50/40 text-sm transition-all"
                >
                  <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="font-semibold text-slate-800">
                    {record.student.name}
                  </span>
                  {record.student.seatNumber && (
                    <span className="text-xs text-slate-400">
                      (座號 {record.student.seatNumber})
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemoveRecord(record.id)}
                    title="將此學生移出紀錄並放回候選池"
                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-600 transition-opacity p-0.5 ml-1"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
