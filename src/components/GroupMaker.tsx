import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Student, StudentGroup, GroupMode } from '../types';
import { GROUP_THEMES } from '../utils/groupColors';
import { playShuffleSound } from '../utils/audio';
import { 
  Users, 
  Shuffle, 
  Copy, 
  Check, 
  Crown, 
  Sliders, 
  Sparkles, 
  Printer, 
  ArrowRightLeft,
  AlertCircle
} from 'lucide-react';

interface GroupMakerProps {
  students: Student[];
  soundEnabled: boolean;
  onOpenRosterTab: () => void;
}

export const GroupMaker: React.FC<GroupMakerProps> = ({
  students,
  soundEnabled,
  onOpenRosterTab,
}) => {
  // Settings
  const [groupMode, setGroupMode] = useState<GroupMode>('bySize');
  const [groupSize, setGroupSize] = useState<number>(4); // default 4 students per group
  const [groupCount, setGroupCount] = useState<number>(4); // default 4 groups
  const [assignLeader, setAssignLeader] = useState<boolean>(false);
  const [remainderStrategy, setRemainderStrategy] = useState<'distribute' | 'newGroup'>('distribute');

  // Groups output state
  const [groups, setGroups] = useState<StudentGroup[]>([]);
  const [copied, setCopied] = useState<boolean>(false);
  const [isShuffling, setIsShuffling] = useState<boolean>(false);

  // Selected student for quick transfer/swap between groups
  const [selectedStudentForMove, setSelectedStudentForMove] = useState<{
    student: Student;
    fromGroupId: number;
  } | null>(null);

  // Auto-generate initial groups when students change or first load if we don't have any
  useEffect(() => {
    if (students.length > 0 && groups.length === 0) {
      performGrouping();
    }
  }, [students.length]);

  // Fisher-Yates unbiased shuffle
  const shuffleStudents = (array: Student[]): Student[] => {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const performGrouping = () => {
    if (students.length === 0) return;

    setIsShuffling(true);
    if (soundEnabled) {
      playShuffleSound(0.4);
    }

    const shuffled: Student[] = shuffleStudents(students);
    const newGroups: StudentGroup[] = [];

    if (groupMode === 'bySize') {
      const size = Math.max(1, Math.min(groupSize, students.length));
      const totalStudents = shuffled.length;
      const numFullGroups = Math.floor(totalStudents / size);
      const remainder = totalStudents % size;

      let currentIndex = 0;

      if (remainder === 0 || remainderStrategy === 'newGroup' || numFullGroups === 0) {
        // Simple slicing
        let groupIdx = 0;
        while (currentIndex < totalStudents) {
          const members = shuffled.slice(currentIndex, currentIndex + size);
          const theme = GROUP_THEMES[groupIdx % GROUP_THEMES.length];
          newGroups.push({
            id: groupIdx + 1,
            name: `第 ${groupIdx + 1} 組 (${theme.name})`,
            color: theme.accent,
            themeClass: {
              bg: theme.bg,
              border: theme.border,
              badge: theme.badge,
              text: theme.badgeText,
              chipBg: theme.chipBg,
            },
            members,
            leaderId: assignLeader && members.length > 0 ? members[0].id : undefined,
          });
          currentIndex += size;
          groupIdx++;
        }
      } else {
        // Distribute remainder students evenly into the full groups
        for (let g = 0; g < numFullGroups; g++) {
          const members = shuffled.slice(currentIndex, currentIndex + size);
          const theme = GROUP_THEMES[g % GROUP_THEMES.length];
          newGroups.push({
            id: g + 1,
            name: `第 ${g + 1} 組 (${theme.name})`,
            color: theme.accent,
            themeClass: {
              bg: theme.bg,
              border: theme.border,
              badge: theme.badge,
              text: theme.badgeText,
              chipBg: theme.chipBg,
            },
            members,
            leaderId: assignLeader && members.length > 0 ? members[0].id : undefined,
          });
          currentIndex += size;
        }

        // Distribute the remaining students one by one
        let remainderIdx = currentIndex;
        let gTarget = 0;
        while (remainderIdx < totalStudents) {
          newGroups[gTarget % newGroups.length].members.push(shuffled[remainderIdx]);
          remainderIdx++;
          gTarget++;
        }
      }
    } else {
      // By total group count
      const count = Math.max(1, Math.min(groupCount, students.length));
      for (let i = 0; i < count; i++) {
        const theme = GROUP_THEMES[i % GROUP_THEMES.length];
        newGroups.push({
          id: i + 1,
          name: `第 ${i + 1} 組 (${theme.name})`,
          color: theme.accent,
          themeClass: {
            bg: theme.bg,
            border: theme.border,
            badge: theme.badge,
            text: theme.badgeText,
            chipBg: theme.chipBg,
          },
          members: [],
        });
      }

      // Deal cards one by one to ensure even distribution
      shuffled.forEach((student, index) => {
        newGroups[index % count].members.push(student);
      });

      if (assignLeader) {
        newGroups.forEach((g) => {
          if (g.members.length > 0) {
            g.leaderId = g.members[0].id;
          }
        });
      }
    }

    setTimeout(() => {
      setGroups(newGroups);
      setIsShuffling(false);
      setSelectedStudentForMove(null);
    }, 250);
  };

  // Toggle leader assignment on an existing group
  const handleToggleLeader = (groupId: number, studentId: string) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        return {
          ...g,
          leaderId: g.leaderId === studentId ? undefined : studentId,
        };
      })
    );
  };

  // Move student to another group
  const handleMoveToGroup = (targetGroupId: number) => {
    if (!selectedStudentForMove) return;
    const { student, fromGroupId } = selectedStudentForMove;
    if (fromGroupId === targetGroupId) {
      setSelectedStudentForMove(null);
      return;
    }

    setGroups((prev) => {
      return prev.map((g) => {
        if (g.id === fromGroupId) {
          return {
            ...g,
            members: g.members.filter((m) => m.id !== student.id),
            leaderId: g.leaderId === student.id ? undefined : g.leaderId,
          };
        }
        if (g.id === targetGroupId) {
          return {
            ...g,
            members: [...g.members, student],
          };
        }
        return g;
      });
    });

    setSelectedStudentForMove(null);
  };

  // Copy formatted text
  const handleCopyResults = () => {
    if (groups.length === 0) return;

    let output = `【分組名單】共 ${students.length} 位學生，分成 ${groups.length} 組\n`;
    output += `分組時間：${new Date().toLocaleString()}\n`;
    output += `------------------------------------\n`;

    groups.forEach((g) => {
      output += `\n📌 ${g.name} (共 ${g.members.length} 人)\n`;
      const memberNames = g.members.map((m) => {
        const isLeader = m.id === g.leaderId;
        const seat = m.seatNumber ? `[${m.seatNumber}] ` : '';
        return `${seat}${m.name}${isLeader ? ' (組長⭐)' : ''}`;
      });
      output += memberNames.join('、 ') + '\n';
    });

    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Print view
  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="group-maker-container" className="space-y-6">
      {/* Grouping Configuration Panel */}
      <div id="grouping-config-card" className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" />
              自動分組設定
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              設定每組人數或總組數，一鍵隨機洗牌並以視覺化卡片呈現各組名冊。
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full border border-indigo-100">
              參與分組人數: {students.length} 人
            </span>
          </div>
        </div>

        {students.length === 0 ? (
          <div className="text-center py-10">
            <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-base font-semibold text-slate-700">目前尚無學生名單</p>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              請先前往學生名單匯入名冊後，即可進行自動分組。
            </p>
            <button
              type="button"
              onClick={onOpenRosterTab}
              className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl"
            >
              前往名單管理
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {/* Mode selection & size setting */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Setting 1: Mode & Target number */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
                  分組方式：
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
                  <button
                    id="btn-mode-by-size"
                    type="button"
                    onClick={() => setGroupMode('bySize')}
                    className={`py-2 text-xs font-bold rounded-lg transition-all ${
                      groupMode === 'bySize'
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    幾個人一組 (每組人數)
                  </button>
                  <button
                    id="btn-mode-by-count"
                    type="button"
                    onClick={() => setGroupMode('byCount')}
                    className={`py-2 text-xs font-bold rounded-lg transition-all ${
                      groupMode === 'byCount'
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    分成幾組 (總組數)
                  </button>
                </div>

                {/* Number selector */}
                <div className="pt-2">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-slate-700">
                      {groupMode === 'bySize' ? '設定每組人數：' : '設定總共組數：'}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (groupMode === 'bySize') {
                            setGroupSize((prev) => Math.max(2, prev - 1));
                          } else {
                            setGroupCount((prev) => Math.max(2, prev - 1));
                          }
                        }}
                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 flex items-center justify-center transition-colors"
                      >
                        -
                      </button>
                      <input
                        id="input-group-number"
                        type="number"
                        min="2"
                        max={students.length}
                        value={groupMode === 'bySize' ? groupSize : groupCount}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 2;
                          if (groupMode === 'bySize') {
                            setGroupSize(Math.max(1, Math.min(val, students.length)));
                          } else {
                            setGroupCount(Math.max(1, Math.min(val, students.length)));
                          }
                        }}
                        className="w-16 py-1 text-center font-bold text-base rounded-lg border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (groupMode === 'bySize') {
                            setGroupSize((prev) => Math.min(students.length, prev + 1));
                          } else {
                            setGroupCount((prev) => Math.min(students.length, prev + 1));
                          }
                        }}
                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 flex items-center justify-center transition-colors"
                      >
                        +
                      </button>
                    </div>

                    {/* Quick Presets */}
                    <div className="flex gap-1.5 ml-2">
                      {[2, 3, 4, 5, 6].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => {
                            if (groupMode === 'bySize') setGroupSize(num);
                            else setGroupCount(num);
                          }}
                          className={`px-2.5 py-1 text-xs rounded-md font-semibold transition-colors ${
                            (groupMode === 'bySize' ? groupSize : groupCount) === num
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {num}{groupMode === 'bySize' ? '人' : '組'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Setting 2: Options (Leader & Remainder handling) */}
              <div className="space-y-4 md:border-l md:border-slate-100 md:pl-6">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
                  額外輔助選項：
                </label>

                <div className="space-y-3">
                  {/* Leader toggle */}
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      id="checkbox-assign-leader"
                      type="checkbox"
                      checked={assignLeader}
                      onChange={(e) => setAssignLeader(e.target.checked)}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                    />
                    <span className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                      <Crown className="w-4 h-4 text-amber-500" />
                      每組自動指定一位組長 (可後續點擊頭像更換)
                    </span>
                  </label>

                  {/* Remainder distribution mode when bySize */}
                  {groupMode === 'bySize' && (
                    <div className="text-xs space-y-1 pt-1">
                      <span className="font-semibold text-slate-600">無法整除時的零星人數：</span>
                      <div className="flex gap-4 pt-1">
                        <label className="flex items-center gap-1.5 cursor-pointer text-slate-700">
                          <input
                            type="radio"
                            name="remainder"
                            checked={remainderStrategy === 'distribute'}
                            onChange={() => setRemainderStrategy('distribute')}
                            className="text-indigo-600"
                          />
                          平均分配到現有各組 (推薦)
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer text-slate-700">
                          <input
                            type="radio"
                            name="remainder"
                            checked={remainderStrategy === 'newGroup'}
                            onChange={() => setRemainderStrategy('newGroup')}
                            className="text-indigo-600"
                          />
                          多開一組容納剩餘學生
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
              <div className="text-xs text-slate-500">
                預估分組：約可分為{' '}
                <span className="font-bold text-indigo-600">
                  {groupMode === 'bySize'
                    ? remainderStrategy === 'distribute'
                      ? Math.floor(students.length / groupSize) || 1
                      : Math.ceil(students.length / groupSize)
                    : groupCount}{' '}
                  組
                </span>
                ，每組約{' '}
                <span className="font-bold text-indigo-600">
                  {groupMode === 'bySize' ? groupSize : Math.round(students.length / groupCount)}{' '}
                  人
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  id="btn-do-grouping"
                  type="button"
                  onClick={performGrouping}
                  disabled={isShuffling}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-sm rounded-xl shadow-md shadow-indigo-100 transition-all flex items-center gap-2"
                >
                  <Shuffle className={`w-4 h-4 ${isShuffling ? 'animate-spin' : ''}`} />
                  {groups.length > 0 ? '重新隨機洗牌分組' : '開始自動分組'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Visualized Groups Output */}
      {groups.length > 0 && (
        <div id="group-results-section" className="space-y-4">
          {/* Output Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm print:hidden">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-800">
                分組結果總覽
              </span>
              <span className="text-xs text-slate-500">
                (已分為 {groups.length} 組，共 {students.length} 位學生)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedStudentForMove && (
                <span className="text-xs font-medium text-amber-700 bg-amber-50 px-3 py-1 rounded-lg border border-amber-200 animate-pulse">
                  已選中「{selectedStudentForMove.student.name}」，點擊其他組別以調換/移入！
                </span>
              )}
              <button
                id="btn-copy-group-results"
                type="button"
                onClick={handleCopyResults}
                className="px-3.5 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors flex items-center gap-1.5"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    已複製名冊！
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    複製名單文字 (貼至 Line / 簡報)
                  </>
                )}
              </button>
              <button
                id="btn-print-group"
                type="button"
                onClick={handlePrint}
                className="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> 列印 / PDF
              </button>
            </div>
          </div>

          {/* Group Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {groups.map((group, groupIdx) => {
              const isTargetForMove =
                selectedStudentForMove && selectedStudentForMove.fromGroupId !== group.id;

              return (
                <div
                  key={group.id}
                  id={`group-card-${group.id}`}
                  className={`rounded-2xl border transition-all overflow-hidden ${group.themeClass.bg} ${group.themeClass.border} ${
                    isTargetForMove
                      ? 'ring-2 ring-indigo-500 ring-offset-2 cursor-pointer shadow-md'
                      : 'shadow-xs hover:shadow-sm'
                  }`}
                  onClick={() => {
                    if (isTargetForMove) {
                      handleMoveToGroup(group.id);
                    }
                  }}
                >
                  {/* Card Header */}
                  <div className="p-4 border-b border-slate-200/60 bg-white/60 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-7 h-7 rounded-xl ${group.themeClass.badge} ${group.themeClass.text} font-bold text-xs flex items-center justify-center shadow-xs`}
                      >
                        {group.id}
                      </span>
                      <span className="font-bold text-slate-800 text-base">
                        {group.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200/80 shadow-xs">
                        {group.members.length} 人
                      </span>
                      {isTargetForMove && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-indigo-600 text-white">
                          點擊移入此組
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Members Container */}
                  <div className="p-4">
                    {group.members.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-6">此組尚無成員</p>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        {group.members.map((member) => {
                          const isLeader = member.id === group.leaderId;
                          const isSelected =
                            selectedStudentForMove?.student.id === member.id;

                          return (
                            <div
                              key={member.id}
                              id={`group-${group.id}-member-${member.id}`}
                              className={`group relative flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                                isSelected
                                  ? 'bg-amber-100 border-amber-400 shadow-xs'
                                  : group.themeClass.chipBg
                              }`}
                            >
                              <div className="flex items-center gap-2 truncate">
                                {/* Leader star badge */}
                                <button
                                  type="button"
                                  title={isLeader ? '組長 (點擊取消)' : '點擊設為組長'}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleLeader(group.id, member.id);
                                  }}
                                  className={`p-0.5 rounded transition-transform active:scale-125 ${
                                    isLeader
                                      ? 'text-amber-500 scale-110'
                                      : 'text-slate-300 hover:text-amber-400'
                                  }`}
                                >
                                  <Crown className="w-3.5 h-3.5 fill-current" />
                                </button>

                                <div className="truncate">
                                  <span className="text-xs font-bold truncate block">
                                    {member.name}
                                  </span>
                                  {member.seatNumber && (
                                    <span className="text-[10px] text-slate-400 block -mt-0.5">
                                      座號 {member.seatNumber}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Transfer / Move button */}
                              <button
                                type="button"
                                title={isSelected ? '取消選取' : '調換/移動到其他組'}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (isSelected) {
                                    setSelectedStudentForMove(null);
                                  } else {
                                    setSelectedStudentForMove({
                                      student: member,
                                      fromGroupId: group.id,
                                    });
                                  }
                                }}
                                className={`p-1 rounded-lg transition-colors print:hidden ${
                                  isSelected
                                    ? 'bg-amber-500 text-white'
                                    : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-100'
                                }`}
                              >
                                <ArrowRightLeft className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
