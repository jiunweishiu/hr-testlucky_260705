import React, { useState } from "react";
import { Participant, Group } from "../types";
import { shuffleArray, divideByGroupSize, divideByGroupsCount } from "../utils";
import { Shuffle, Users, CheckCircle, Copy, Check, Grid, Sparkles, Download, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface GroupingProps {
  participants: Participant[];
}

export default function Grouping({ participants }: GroupingProps) {
  const [groupingType, setGroupingType] = useState<"size" | "count">("size");
  const [targetSize, setTargetSize] = useState(4);
  const [targetCount, setTargetCount] = useState(4);
  const [mixDepartments, setMixDepartments] = useState(true); // Attempt to mix departments inside groups
  
  const [generatedGroups, setGeneratedGroups] = useState<Group[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  // Quick preset adjustment
  const handleSizeChange = (val: number) => {
    setTargetSize(Math.max(2, val));
  };

  const handleCountChange = (val: number) => {
    setTargetCount(Math.max(2, val));
  };

  // Perform grouping with potential department mixing
  const generateGroups = () => {
    if (participants.length === 0) return;
    setIsGenerating(true);
    setCopied(false);

    // Simulate sorting/shuffling effect
    setTimeout(() => {
      let finalPool = [...participants];

      if (mixDepartments) {
        // Advanced: Mix Departments Round-Robin Shuffling
        // 1. Group by department
        const deptsMap: Record<string, Participant[]> = {};
        finalPool.forEach((p) => {
          const dept = p.department || "未指定部門";
          if (!deptsMap[dept]) deptsMap[dept] = [];
          deptsMap[dept].push(p);
        });

        // 2. Shuffle each department group
        const shuffledDepts = Object.keys(deptsMap).map((dept) => {
          return shuffleArray(deptsMap[dept]);
        });

        // 3. Staggered Round-Robin assembly
        const staggeredPool: Participant[] = [];
        let hasMore = true;
        let index = 0;
        while (hasMore) {
          hasMore = false;
          shuffledDepts.forEach((deptList) => {
            if (index < deptList.length) {
              staggeredPool.push(deptList[index]);
              hasMore = true;
            }
          });
          index++;
        }
        finalPool = staggeredPool;
      } else {
        // Standard shuffle
        finalPool = shuffleArray(finalPool);
      }

      // Grouping process
      let groups: Group[] = [];
      if (groupingType === "size") {
        // Group by group size (e.g. 4 people per group)
        groups = divideByGroupSize(finalPool, targetSize, true);
      } else {
        // Group by total group count (e.g. 5 groups in total)
        groups = divideByGroupsCount(finalPool, targetCount);
      }

      setGeneratedGroups(groups);
      setIsGenerating(false);
    }, 600); // Short delay for satisfying shuffle feel
  };

  // Format the output results into clean text
  const getFormattedResultsText = (): string => {
    if (generatedGroups.length === 0) return "";
    let text = `🎉 【活動分組結果】 🎉\n總共分組：${generatedGroups.length} 組 | 總人數：${participants.length} 人\n\n`;
    
    generatedGroups.forEach((group) => {
      text += `👥 ${group.name} (${group.members.length} 人)：\n`;
      group.members.forEach((member, mIdx) => {
        const deptStr = member.department ? ` [${member.department}]` : "";
        text += `   ${mIdx + 1}. ${member.name}${deptStr}\n`;
      });
      text += `\n`;
    });
    
    return text.trim();
  };

  const handleCopyText = () => {
    const text = getFormattedResultsText();
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="grouping-container">
      {/* Settings Column (Left) */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white rounded-[28px] border border-indigo-100/60 p-6 shadow-xl shadow-indigo-100/40">
          <h3 className="font-sans font-extrabold text-lg text-slate-900 mb-5 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            分組規則設定
          </h3>

          {participants.length === 0 ? (
            <div className="bg-orange-50 border border-orange-100 rounded-2xl p-5 text-center">
              <Users className="w-8 h-8 text-orange-500 mx-auto mb-2 animate-pulse" />
              <p className="text-xs font-bold text-orange-900">尚未匯入名單</p>
              <p className="text-[11px] text-orange-700 mt-1 leading-relaxed">請先到「名單來源」載入同仁名單後，再進行自動分組功能。</p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Type toggle */}
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">
                  1. 選擇分組條件
                </label>
                <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-2xl border border-indigo-50/40 shadow-inner">
                  <button
                    type="button"
                    onClick={() => setGroupingType("size")}
                    className={`py-2 rounded-xl text-xs font-bold transition-all ${
                      groupingType === "size"
                        ? "bg-white text-indigo-700 shadow-sm border border-indigo-100/30 font-black"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                    id="grouping-type-size-btn"
                  >
                    按人數分組
                  </button>
                  <button
                    type="button"
                    onClick={() => setGroupingType("count")}
                    className={`py-2 rounded-xl text-xs font-bold transition-all ${
                      groupingType === "count"
                        ? "bg-white text-indigo-700 shadow-sm border border-indigo-100/30 font-black"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                    id="grouping-type-count-btn"
                  >
                    按組數分組
                  </button>
                </div>
              </div>

              {/* Slider / Counters */}
              {groupingType === "size" ? (
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                      2. 設定每組人數
                    </label>
                    <span className="text-xs font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100/50">
                      {targetSize} 人 / 組
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={Math.min(15, participants.length)}
                    value={targetSize}
                    onChange={(e) => handleSizeChange(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-indigo-50 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    id="grouping-size-range"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-1.5">
                    <span>2 人</span>
                    <span className="text-orange-600">預估分成 {Math.ceil(participants.length / targetSize)} 組</span>
                    <span>{Math.min(15, participants.length)} 人</span>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
                      2. 設定分成幾組
                    </label>
                    <span className="text-xs font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100/50">
                      {targetCount} 組
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={Math.min(12, participants.length)}
                    value={targetCount}
                    onChange={(e) => handleCountChange(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-indigo-50 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    id="grouping-count-range"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-1.5">
                    <span>2 組</span>
                    <span className="text-orange-600">每組約 {Math.round(participants.length / targetCount)} 人</span>
                    <span>{Math.min(12, participants.length)} 組</span>
                  </div>
                </div>
              )}

              {/* Department Mix balance toggle */}
              <div className="border-t border-indigo-50 pt-4">
                <div className="flex items-start gap-3 bg-gradient-to-br from-indigo-50/40 to-indigo-50/10 p-3.5 rounded-2xl border border-indigo-100/30">
                  <input
                    type="checkbox"
                    id="mix-depts-checkbox"
                    checked={mixDepartments}
                    onChange={(e) => setMixDepartments(e.target.checked)}
                    className="mt-1 h-4.5 w-4.5 rounded-lg border-indigo-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                  <div>
                    <label htmlFor="mix-depts-checkbox" className="text-xs font-extrabold text-slate-800 flex items-center gap-1 cursor-pointer">
                      跨部門多元平衡分組
                      <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                    </label>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-normal font-medium">
                      啟用後，系統將自動進行「部門多樣性分配」，盡可能讓每組成員來自不同的部門，促進團隊跨部門互動！
                    </p>
                  </div>
                </div>
              </div>

              {/* Call-to-action generate button */}
              <button
                type="button"
                disabled={isGenerating}
                onClick={generateGroups}
                className={`w-full py-3.5 font-bold text-sm rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 ${
                  isGenerating
                    ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                    : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200/50 hover:-translate-y-0.5 active:translate-y-0"
                }`}
                id="generate-groups-btn"
              >
                <Shuffle className={`w-4 h-4 ${isGenerating ? "animate-spin" : ""}`} />
                {isGenerating ? "正在進行智慧配對分組..." : "開始自動隨機分組"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Visualized Results Column (Right) */}
      <div className="lg:col-span-8 space-y-6">
        <div className="bg-white rounded-[28px] border border-indigo-100/60 p-6 shadow-xl shadow-indigo-100/40 flex flex-col min-h-[460px]" id="grouping-results-board">
          {/* Header of results panel */}
          <div className="flex items-center justify-between pb-4 border-b border-indigo-50 mb-5">
            <h3 className="font-sans font-extrabold text-base text-slate-900 flex items-center gap-2">
              <Grid className="w-5 h-5 text-indigo-600" />
              分組結果視覺化
            </h3>
            {generatedGroups.length > 0 && (
              <button
                onClick={handleCopyText}
                className="text-xs font-bold text-indigo-600 hover:text-white border border-indigo-100 hover:bg-indigo-600 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all shadow-xs"
                id="copy-grouping-results-btn"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    已複製結果！
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    複製分組文字
                  </>
                )}
              </button>
            )}
          </div>

          {/* Results display */}
          {generatedGroups.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-400 rounded-3xl flex items-center justify-center mb-4">
                <Shuffle className="w-8 h-8 stroke-1" />
              </div>
              <h4 className="font-sans font-extrabold text-slate-850 mb-1">等待分組指令</h4>
              <p className="text-xs text-slate-450 max-w-sm leading-relaxed font-medium">
                請在左側設定分組條件（每組人數或組數）後，點擊「開始自動隨機分組」按鈕。
              </p>
            </div>
          ) : (
            <div className="flex-1 space-y-6">
              {/* Grid of groups */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AnimatePresence>
                  {generatedGroups.map((group, gIdx) => (
                    <motion.div
                      key={group.id}
                      initial={{ opacity: 0, scale: 0.95, y: 15 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: gIdx * 0.05 }}
                      className="bg-gradient-to-br from-indigo-50/20 to-indigo-50/5 border border-indigo-100/50 rounded-2xl p-5 shadow-xs flex flex-col hover:border-indigo-200 transition-colors"
                    >
                      {/* Group title bar */}
                      <div className="flex items-center justify-between mb-3.5">
                        <span className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 bg-indigo-600 rounded-full inline-block" />
                          {group.name}
                        </span>
                        <span className="text-[11px] font-black text-indigo-700 bg-indigo-100 px-2.5 py-0.5 rounded-full">
                          {group.members.length} 人
                        </span>
                      </div>

                      {/* Members list inside group */}
                      <div className="space-y-2 flex-1">
                        {group.members.map((member) => (
                          <div
                            key={member.id}
                            className="flex items-center justify-between bg-white px-3.5 py-2.5 rounded-xl border border-indigo-100/30 hover:border-indigo-300 transition-colors shadow-2xs"
                          >
                            <span className="text-sm font-bold text-slate-800">
                              {member.name}
                            </span>
                            {member.department && (
                              <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100/40">
                                {member.department}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Quick stats & Tip for HR */}
              <div className="border-t border-indigo-50 pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-slate-400 font-bold">
                <p className="flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                  分組成功！共 {generatedGroups.length} 個小組，每組成員已打散，無任何剩餘同仁。
                </p>
                {mixDepartments && (
                  <span className="inline-flex items-center gap-1 bg-teal-50 text-teal-700 px-3 py-1 rounded-full border border-teal-100">
                    ✨ 跨部門多元比例優化完成
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
