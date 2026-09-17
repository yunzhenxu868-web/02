import React, { useState, useRef } from 'react';
import { Student } from '../types';
import { parseRosterInput, generateSampleCsv } from '../utils/csvParser';
import { SAMPLE_ROSTER_CLASSES, getSampleStudents } from '../data/sampleStudents';
import { 
  Upload, 
  FileText, 
  UserPlus, 
  Trash2, 
  Download, 
  Users, 
  AlertCircle, 
  Check, 
  Search, 
  Sparkles,
  RefreshCw
} from 'lucide-react';

interface RosterManagerProps {
  students: Student[];
  onUpdateStudents: (students: Student[]) => void;
  onResetDraws: () => void;
}

export const RosterManager: React.FC<RosterManagerProps> = ({
  students,
  onUpdateStudents,
  onResetDraws,
}) => {
  const [activeInputMode, setActiveInputMode] = useState<'upload' | 'paste'>('paste');
  const [pastedText, setPastedText] = useState('');
  const [singleName, setSingleName] = useState('');
  const [singleSeat, setSingleSeat] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'warning' | 'error'; message: string } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Parse and preview from paste
  const handleParseAndApplyPaste = () => {
    if (!pastedText.trim()) {
      setImportStatus({ type: 'warning', message: '請先輸入或貼上學生姓名。' });
      return;
    }
    const { students: parsed, warnings } = parseRosterInput(pastedText);
    if (parsed.length === 0) {
      setImportStatus({ type: 'error', message: '未能辨識出任何學生姓名，請確認格式。' });
      return;
    }

    onUpdateStudents(parsed);
    onResetDraws();
    setImportStatus({
      type: warnings.length > 0 ? 'warning' : 'success',
      message: `成功匯入 ${parsed.length} 位學生！${warnings.length > 0 ? ' (' + warnings[0] + ')' : ''}`,
    });
    setPastedText('');
  };

  // Handle CSV / text file upload
  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (!content) {
        setImportStatus({ type: 'error', message: '檔案讀取為空或失敗。' });
        return;
      }
      const { students: parsed, warnings } = parseRosterInput(content);
      if (parsed.length === 0) {
        setImportStatus({ type: 'error', message: '檔案中未發現有效學生資料。' });
        return;
      }
      onUpdateStudents(parsed);
      onResetDraws();
      setImportStatus({
        type: warnings.length > 0 ? 'warning' : 'success',
        message: `成功由「${file.name}」匯入 ${parsed.length} 位學生！`,
      });
    };
    reader.onerror = () => {
      setImportStatus({ type: 'error', message: '讀取檔案時發生錯誤。' });
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  // Load sample dataset
  const handleLoadSample = (index: number) => {
    const samples = getSampleStudents(index);
    onUpdateStudents(samples);
    onResetDraws();
    setImportStatus({
      type: 'success',
      message: `已載入範例名單：${SAMPLE_ROSTER_CLASSES[index].name}，共 ${samples.length} 位學生！`,
    });
  };

  // Add individual student
  const handleAddSingleStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = singleName.trim();
    if (!trimmedName) return;

    const newStudent: Student = {
      id: `std_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: trimmedName,
      seatNumber: singleSeat.trim() || students.length + 1,
    };

    onUpdateStudents([...students, newStudent]);
    setSingleName('');
    setSingleSeat('');
    setImportStatus({ type: 'success', message: `已新增「${trimmedName}」！` });
  };

  // Remove individual student
  const handleRemoveStudent = (id: string) => {
    onUpdateStudents(students.filter((s) => s.id !== id));
  };

  // Download current list as CSV
  const handleDownloadCsv = () => {
    if (students.length === 0) return;
    const header = '座號,姓名\n';
    const body = students.map((s, idx) => `${s.seatNumber ?? idx + 1},${s.name}`).join('\n');
    const blob = new Blob(['\uFEFF' + header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `學生名單_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Download template CSV
  const handleDownloadTemplate = () => {
    const csvContent = generateSampleCsv();
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '學生名單範本.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredStudents = students.filter((s) =>
    s.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
    (s.seatNumber !== undefined && String(s.seatNumber).includes(searchKeyword))
  );

  return (
    <div id="roster-manager-container" className="space-y-6">
      {/* Import & Data Source Card */}
      <div id="roster-import-card" className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" />
              學生名單管理
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              支援貼上姓名、上傳 CSV/Excel 匯出文字檔，或載入預設範例以迅速體驗。
            </p>
          </div>

          {/* Quick preset loaders */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> 快速載入範例：
            </span>
            {SAMPLE_ROSTER_CLASSES.map((sample, idx) => (
              <button
                key={sample.name}
                id={`btn-sample-${idx}`}
                type="button"
                onClick={() => handleLoadSample(idx)}
                className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
              >
                {sample.name}
              </button>
            ))}
          </div>
        </div>

        {/* Input Mode Selector */}
        <div className="mt-5">
          <div className="flex border-b border-slate-200 gap-6">
            <button
              id="tab-paste-mode"
              type="button"
              onClick={() => setActiveInputMode('paste')}
              className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
                activeInputMode === 'paste'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <FileText className="w-4 h-4" />
              文字直接貼上名單
            </button>
            <button
              id="tab-upload-mode"
              type="button"
              onClick={() => setActiveInputMode('upload')}
              className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
                activeInputMode === 'upload'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Upload className="w-4 h-4" />
              上傳 CSV / TXT 檔案
            </button>
          </div>

          {/* Mode 1: Paste Text */}
          {activeInputMode === 'paste' && (
            <div className="mt-4 space-y-3">
              <label htmlFor="roster-paste-textarea" className="block text-xs font-medium text-slate-600">
                請直接貼上學生姓名（每行一個，亦支援「座號 姓名」或逗號隔開）：
              </label>
              <textarea
                id="roster-paste-textarea"
                rows={5}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder={"例如：\n陳冠宇\n林子軒\n黃柏翰\n張家豪\n李宗翰..."}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm font-mono text-slate-800 bg-slate-50/50 outline-none transition-all placeholder:text-slate-400"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  提示：可直接從 Excel 或 Google Sheets 選取整欄姓名複製貼上！
                </span>
                <button
                  id="btn-apply-paste"
                  type="button"
                  onClick={handleParseAndApplyPaste}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow transition-all flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  確認匯入名單
                </button>
              </div>
            </div>
          )}

          {/* Mode 2: CSV Upload */}
          {activeInputMode === 'upload' && (
            <div className="mt-4 space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.txt,.tsv"
                onChange={handleFileChange}
                className="hidden"
                id="roster-file-input"
              />
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-indigo-500 bg-indigo-50/60'
                    : 'border-slate-300 hover:border-indigo-400 bg-slate-50/60'
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-slate-800">
                  點擊選擇 CSV / TXT 檔案，或拖曳檔案至此處
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  支援 UTF-8 編碼之 .csv 或 .txt（包含座號與姓名欄位均可辨識）
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  id="btn-download-template"
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" /> 下載 CSV 範本檔案
                </button>
              </div>
            </div>
          )}

          {/* Status Message */}
          {importStatus && (
            <div
              className={`mt-4 p-3.5 rounded-xl text-sm flex items-start gap-2.5 ${
                importStatus.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : importStatus.type === 'warning'
                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="flex-1">{importStatus.message}</div>
              <button
                type="button"
                onClick={() => setImportStatus(null)}
                className="text-xs font-semibold underline opacity-70 hover:opacity-100"
              >
                關閉
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Current Roster Display & Quick Edit */}
      <div id="roster-list-card" className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-bold text-slate-900">
              目前班級名冊
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700">
              共 {students.length} 位學生
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {students.length > 0 && (
              <>
                <button
                  id="btn-export-roster"
                  type="button"
                  onClick={handleDownloadCsv}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" /> 匯出名單
                </button>
                <button
                  id="btn-clear-roster"
                  type="button"
                  onClick={() => {
                    if (window.confirm('確定要清空所有學生名單嗎？')) {
                      onUpdateStudents([]);
                      onResetDraws();
                    }
                  }}
                  className="px-3 py-1.5 text-xs font-medium text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> 清空名單
                </button>
              </>
            )}
          </div>
        </div>

        {/* Quick Add Single Student Bar */}
        <form onSubmit={handleAddSingleStudent} className="mt-4 flex flex-wrap gap-2.5">
          <input
            id="input-quick-seat"
            type="text"
            value={singleSeat}
            onChange={(e) => setSingleSeat(e.target.value)}
            placeholder="座號 (選填)"
            className="w-24 px-3 py-2 text-sm rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
          />
          <input
            id="input-quick-name"
            type="text"
            value={singleName}
            onChange={(e) => setSingleName(e.target.value)}
            placeholder="學生姓名 (例: 王小明)"
            className="flex-1 min-w-[140px] px-3 py-2 text-sm rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
          />
          <button
            id="btn-quick-add"
            type="submit"
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white text-sm font-semibold rounded-xl flex items-center gap-1.5 transition-colors shrink-0"
          >
            <UserPlus className="w-4 h-4" /> 新增學生
          </button>
        </form>

        {/* Search and Student Grid */}
        <div className="mt-5">
          {students.length > 8 && (
            <div className="relative mb-4">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="roster-search-input"
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="搜尋姓名或座號..."
                className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 outline-none transition-all"
              />
            </div>
          )}

          {students.length === 0 ? (
            <div className="text-center py-12 px-4 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
              <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-600">目前尚無學生名單</p>
              <p className="text-xs text-slate-400 mt-1">
                請在上方貼上姓名、上傳 CSV，或點選右上角「快速載入範例」立即體驗！
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
              {filteredStudents.map((student, idx) => (
                <div
                  key={student.id}
                  id={`student-chip-${student.id}`}
                  className="group relative flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 hover:bg-indigo-50/60 border border-slate-200 hover:border-indigo-200 transition-all"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-[11px] font-mono font-bold text-slate-400 group-hover:text-indigo-600 shrink-0">
                      {student.seatNumber ?? idx + 1}
                    </span>
                    <span className="text-sm font-semibold text-slate-800 truncate">
                      {student.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveStudent(student.id)}
                    title="移除"
                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-600 transition-opacity p-1 ml-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
