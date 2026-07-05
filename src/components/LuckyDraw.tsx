import React, { useState, useEffect, useRef } from "react";
import { Participant, DrawHistoryItem } from "../types";
import { shuffleArray } from "../utils";
import { Award, Trophy, Play, CheckCircle, RefreshCw, Trash2, ShieldAlert, History, UserCheck, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import confetti from "canvas-confetti";

interface LuckyDrawProps {
  participants: Participant[];
}

export default function LuckyDraw({ participants }: LuckyDrawProps) {
  const [prizeName, setPrizeName] = useState("一等獎 🌟");
  const [drawCount, setDrawCount] = useState(1);
  const [allowDuplicates, setAllowDuplicates] = useState(false); // false = 不重複, true = 重複抽取
  const [drawHistory, setDrawHistory] = useState<DrawHistoryItem[]>([]);
  
  // Animation states
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentFlashedNames, setCurrentFlashedNames] = useState<string[]>([]);
  const [latestWinners, setLatestWinners] = useState<Participant[]>([]);
  const [showWinnerModal, setShowWinnerModal] = useState(false);
  
  // Refs for tracking animation loops
  const timerRefs = useRef<number[]>([]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      timerRefs.current.forEach(timer => window.clearInterval(timer));
    };
  }, []);

  // Compute eligible participants based on settings
  const getEligibleCandidates = (): Participant[] => {
    if (allowDuplicates) {
      return participants;
    }
    // Filter out participants who are already in history
    const winnerIds = new Set(drawHistory.map((h) => h.participant.id));
    return participants.filter((p) => !winnerIds.has(p.id));
  };

  const eligibleCandidates = getEligibleCandidates();

  // Run the shuffler animation and draw winners
  const startDraw = () => {
    if (participants.length === 0) return;
    const candidates = getEligibleCandidates();
    
    if (candidates.length === 0) {
      alert("沒有可抽籤的人選！若為「不重複」抽籤，可能所有人皆已中獎。請調整設定或清空歷史紀錄。");
      return;
    }

    const actualDrawCount = Math.min(drawCount, candidates.length);
    if (actualDrawCount <= 0) return;

    setIsDrawing(true);
    setLatestWinners([]);
    
    // Choose winners immediately (but keep hidden until animation finishes)
    const shuffledCandidates = shuffleArray(candidates);
    const selectedWinners = shuffledCandidates.slice(0, actualDrawCount);

    // We simulate rapid flashing of names
    let flashTicks = 0;
    const maxTicks = 25; // number of cycles before stopping
    let intervalTime = 60; // flash interval in ms

    const runFlash = () => {
      // Pick random names from total participants for visual effect
      const randomNames: string[] = [];
      for (let i = 0; i < actualDrawCount; i++) {
        const randomP = participants[Math.floor(Math.random() * participants.length)];
        randomNames.push(randomP ? randomP.name : "???");
      }
      setCurrentFlashedNames(randomNames);

      flashTicks++;
      if (flashTicks < maxTicks) {
        // Continue flashing, slow down gradually
        if (flashTicks > maxTicks * 0.7) {
          intervalTime += 40; // Decelerate
        } else if (flashTicks > maxTicks * 0.4) {
          intervalTime += 15;
        }
        
        // Schedule next flash with updated speed
        const timer = window.setTimeout(runFlash, intervalTime);
        timerRefs.current.push(timer);
      } else {
        // Animation finished, show actual winners!
        setIsDrawing(false);
        setLatestWinners(selectedWinners);
        setCurrentFlashedNames(selectedWinners.map((w) => w.name));
        
        // Add winners to history
        const newHistoryItems: DrawHistoryItem[] = selectedWinners.map((w) => ({
          id: `history-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          participant: w,
          prizeName: prizeName.trim() || "未命名獎項",
          drawnAt: new Date(),
        }));
        
        setDrawHistory((prev) => [ ...newHistoryItems, ...prev]);
        setShowWinnerModal(true);

        // Burst confetti!
        triggerConfetti(actualDrawCount);
      }
    };

    runFlash();
  };

  const triggerConfetti = (winnerCount: number) => {
    // Fire confetti burst
    const duration = 2.5 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: winnerCount > 3 ? 5 : 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#6366f1", "#a855f7", "#ec4899"]
      });
      confetti({
        particleCount: winnerCount > 3 ? 5 : 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#6366f1", "#a855f7", "#ec4899"]
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  };

  const handleRemoveHistoryItem = (id: string) => {
    setDrawHistory(drawHistory.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    if (window.confirm("確定要清除所有中獎歷史紀錄嗎？這會釋放所有已中獎的人選。")) {
      setDrawHistory([]);
      setLatestWinners([]);
      setShowWinnerModal(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="lucky-draw-container">
      {/* Configuration Column (Left) */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white rounded-[28px] border border-indigo-100/60 p-6 shadow-xl shadow-indigo-100/40">
          <h3 className="font-sans font-extrabold text-lg text-slate-900 mb-5 flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-600" />
            抽籤規則設定
          </h3>

          <div className="space-y-5">
            {/* Prize Label */}
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
                1. 設定目前獎項
              </label>
              <input
                type="text"
                value={prizeName}
                onChange={(e) => setPrizeName(e.target.value)}
                placeholder="例如：特等獎 ✈️、iPad Pro"
                className="w-full rounded-2xl border border-indigo-100/80 px-4 py-3.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-100/50 bg-slate-50/50"
                id="prize-name-input"
              />
            </div>

            {/* Winner counts per draw */}
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
                2. 每次抽取人數
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 5, 10].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setDrawCount(num)}
                    className={`py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                      drawCount === num
                        ? "bg-orange-500 text-white shadow-lg shadow-orange-200"
                        : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-100"
                    }`}
                    id={`draw-count-btn-${num}`}
                  >
                    {num} 人
                  </button>
                ))}
              </div>
              <div className="mt-3.5 flex items-center gap-2.5">
                <span className="text-xs font-bold text-slate-400">自訂人數:</span>
                <input
                  type="number"
                  min={1}
                  max={participants.length || 1}
                  value={drawCount}
                  onChange={(e) => setDrawCount(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-16 px-2.5 py-1.5 text-xs font-bold border border-indigo-100 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-center"
                  id="draw-count-custom-input"
                />
              </div>
            </div>

            {/* Duplicates setting */}
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">
                3. 重複中獎規則
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setAllowDuplicates(false)}
                  className={`py-3 px-4 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                    !allowDuplicates
                      ? "border-orange-500 bg-orange-50/20 text-orange-950 ring-2 ring-orange-100"
                      : "border-slate-100 hover:border-slate-200 text-slate-600 bg-slate-50"
                  }`}
                  id="rule-no-repeat"
                >
                  <span className="text-xs font-black">不重複抽籤</span>
                  <span className="text-[9px] text-slate-400 mt-1 leading-normal">中獎者被移出，每人限中獎一次</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAllowDuplicates(true)}
                  className={`py-3 px-4 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                    allowDuplicates
                      ? "border-orange-500 bg-orange-50/20 text-orange-950 ring-2 ring-orange-100"
                      : "border-slate-100 hover:border-slate-200 text-slate-600 bg-slate-50"
                  }`}
                  id="rule-allow-repeat"
                >
                  <span className="text-xs font-black">可重複抽籤</span>
                  <span className="text-[9px] text-slate-400 mt-1 leading-normal">中獎者不移除，可重疊獲獎</span>
                </button>
              </div>
            </div>

            {/* Candidacy Stats Box */}
            <div className="bg-gradient-to-br from-indigo-50/50 to-indigo-50/10 rounded-2xl p-4 border border-indigo-100/50">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                <span>總同仁數：</span>
                <span className="font-extrabold text-slate-800">{participants.length} 人</span>
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                <span>已被移出 (中獎)：</span>
                <span className="font-extrabold text-rose-600">
                  {allowDuplicates ? 0 : drawHistory.length} 人
                </span>
              </div>
              <div className="flex items-center justify-between text-xs font-extrabold text-slate-700 border-t border-indigo-100/40 pt-2">
                <span>具抽獎資格人數：</span>
                <span className="font-black text-indigo-600 text-sm">
                  {eligibleCandidates.length} 人
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Draw Display Column (Middle / Right) */}
      <div className="lg:col-span-8 space-y-6">
        {/* Draw Board Card */}
        <div className="bg-white rounded-[32px] border border-indigo-100 p-8 shadow-2xl shadow-indigo-100/50 flex flex-col items-center justify-center min-h-[380px] relative overflow-hidden" id="draw-board">
          {/* Subtle geometric grid background */}
          <div className="absolute inset-0 bg-[radial-gradient(#818cf8_0.8px,transparent_0.8px)] [background-size:16px_16px] opacity-15 pointer-events-none" />

          {/* Header information on the board */}
          <div className="z-10 text-center mb-6">
            <span className="inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100/40 mb-2 shadow-xs">
              🏆 {prizeName || "目前獎項"}
            </span>
            <p className="text-xs text-slate-400 font-medium tracking-wide">
              每次抽 {drawCount} 位 • {allowDuplicates ? "允許重複" : "不重複抽取"}
            </p>
          </div>

          {/* Flash Slots Container */}
          <div className="z-10 w-full max-w-xl flex flex-col items-center justify-center gap-4 my-6">
            {participants.length === 0 ? (
              <div className="text-center py-6">
                <ShieldAlert className="w-12 h-12 text-amber-500 mx-auto mb-3 animate-pulse" />
                <h4 className="text-slate-800 font-sans font-extrabold mb-1">
                  請先在「名單來源」匯入同仁名單
                </h4>
                <p className="text-xs text-slate-400">
                  名單列表為空，無法進行抽籤。
                </p>
              </div>
            ) : eligibleCandidates.length === 0 ? (
              <div className="text-center py-6">
                <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
                <h4 className="text-slate-800 font-sans font-extrabold mb-1">
                  符合資格候選人不足
                </h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                  當前為不重複抽籤模式，而所有名單中的人都已出現在中獎歷史中。您可以切換為可重複抽取，或在右下角清空中獎紀錄重新開始。
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-4 w-full">
                {/* Flashing screen for each slots to draw */}
                {Array.from({ length: drawCount }).map((_, index) => {
                  const val = currentFlashedNames[index] || "???";
                  const winner = latestWinners[index];
                  
                  return (
                    <motion.div
                      key={index}
                      layout
                      className={`relative px-6 py-5 rounded-2xl border text-center transition-all min-w-[160px] md:min-w-[190px] flex-1 flex flex-col justify-center items-center shadow-sm ${
                        isDrawing
                          ? "border-indigo-400 bg-indigo-50/20 scale-102 ring-4 ring-indigo-100"
                          : winner
                          ? "border-emerald-500 bg-emerald-50/30 text-emerald-950"
                          : "border-indigo-100/40 bg-slate-50/50"
                      }`}
                    >
                      {/* Name flashing/winner display */}
                      <span className={`font-sans font-black text-2xl md:text-3xl tracking-wide block ${isDrawing ? "text-indigo-600 animate-pulse" : winner ? "text-emerald-700" : "text-slate-600"}`}>
                        {val}
                      </span>
                      
                      {/* Sub-label department info if winner declared */}
                      {winner && (
                        <span className="text-[11px] font-bold text-emerald-600 mt-1.5 bg-emerald-100 px-2.5 py-0.5 rounded-lg border border-emerald-200/50">
                          {winner.department || "無部門資訊"}
                        </span>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Action trigger button */}
          {participants.length > 0 && eligibleCandidates.length > 0 && (
            <div className="z-10 mt-6 flex flex-col items-center">
              <button
                type="button"
                disabled={isDrawing}
                onClick={startDraw}
                className={`group px-8 py-4 font-extrabold text-base rounded-full shadow-lg hover:shadow-xl hover:scale-101 active:scale-99 transition-all flex items-center gap-2.5 ${
                  isDrawing
                    ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                    : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200"
                }`}
                id="draw-trigger-btn"
              >
                {isDrawing ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    正在開獎中...
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 fill-current text-white" />
                    立即抽 {drawCount} 位幸運兒
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* History of Winners (Bento Box below) */}
        <div className="bg-white rounded-[28px] border border-indigo-100/60 p-6 shadow-xl shadow-indigo-100/40">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-sans font-extrabold text-base text-slate-900 flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-600" />
              中獎歷史名單 ({drawHistory.length} 位)
            </h3>
            {drawHistory.length > 0 && (
              <button
                onClick={handleClearHistory}
                className="text-xs font-bold text-rose-600 hover:text-white border border-rose-100 hover:bg-rose-600 px-3.5 py-2 rounded-xl flex items-center gap-1 transition-all"
                id="clear-history-btn"
              >
                <Trash2 className="w-3.5 h-3.5" />
                清空歷史紀錄
              </button>
            )}
          </div>

          {drawHistory.length === 0 ? (
            <div className="text-center py-10 text-slate-400 border border-dashed border-indigo-100/40 rounded-2xl bg-indigo-50/10">
              <Trophy className="w-8 h-8 text-indigo-300 mx-auto mb-2 stroke-1" />
              <p className="text-xs font-bold">尚未抽出任何獎項，快按下「立即抽」吧！</p>
            </div>
          ) : (
            <div className="overflow-y-auto max-h-[300px]">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 text-xs font-bold text-slate-400 uppercase sticky top-0 z-10 border-b border-indigo-50">
                  <tr>
                    <th className="px-5 py-3">獎項</th>
                    <th className="px-5 py-3">姓名</th>
                    <th className="px-5 py-3">部門</th>
                    <th className="px-5 py-3">中獎時間</th>
                    <th className="px-5 py-3 text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-50/50 text-sm">
                  {drawHistory.map((item) => (
                    <tr key={item.id} className="hover:bg-indigo-50/10 transition-colors">
                      <td className="px-5 py-3 font-extrabold text-indigo-600">{item.prizeName}</td>
                      <td className="px-5 py-3 font-bold text-slate-800">{item.participant.name}</td>
                      <td className="px-5 py-3">
                        <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-lg border border-indigo-100/40">
                          {item.participant.department || "-"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-400 font-mono font-medium">
                        {item.drawnAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => handleRemoveHistoryItem(item.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                          title="移回候選池"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Winner Overlay Modal (Big dramatic congratulations dialog) */}
      <AnimatePresence>
        {showWinnerModal && latestWinners.length > 0 && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs" id="winner-modal">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="bg-white rounded-[32px] border border-indigo-100 shadow-2xl p-8 max-w-md w-full text-center relative overflow-hidden"
            >
              {/* Decorative sparkles */}
              <div className="absolute top-0 left-0 right-0 h-2.5 bg-gradient-to-r from-orange-500 via-indigo-500 to-pink-500" />
              
              <div className="w-16 h-16 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce shadow-md shadow-orange-100">
                <Trophy className="w-8 h-8 fill-orange-100" />
              </div>

              <span className="text-xs font-black text-indigo-700 uppercase tracking-widest bg-indigo-50 px-3.5 py-1.5 rounded-full border border-indigo-100/50">
                恭喜得獎 🏆 {prizeName}
              </span>

              <h4 className="text-slate-800 font-sans font-black text-xl mt-5 mb-2">幸運得主名單</h4>

              {/* Stack of winners */}
              <div className="my-6 space-y-3 max-h-[220px] overflow-y-auto px-2">
                {latestWinners.map((w, idx) => (
                  <motion.div
                    key={w.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0, transition: { delay: idx * 0.15 } }}
                    className="flex items-center justify-between p-3.5 bg-indigo-50/40 border border-indigo-100/30 rounded-2xl"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-indigo-600 text-white text-sm font-black rounded-xl flex items-center justify-center shadow-sm">
                        {idx + 1}
                      </div>
                      <div className="text-left">
                        <p className="font-extrabold text-slate-800 text-base">{w.name}</p>
                        {w.email && <p className="text-[10px] text-slate-400 font-mono font-semibold">{w.email}</p>}
                      </div>
                    </div>
                    {w.department && (
                      <span className="text-xs font-extrabold bg-white text-indigo-600 px-2.5 py-1 rounded-lg border border-indigo-100/40 shadow-xs">
                        {w.department}
                      </span>
                    )}
                  </motion.div>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    // Quick redraw button
                    setShowWinnerModal(false);
                    startDraw();
                  }}
                  className="flex-1 py-3.5 border-2 border-indigo-100 text-indigo-600 hover:bg-indigo-50 text-sm font-bold rounded-2xl transition-colors"
                >
                  再抽一次
                </button>
                <button
                  type="button"
                  onClick={() => setShowWinnerModal(false)}
                  className="flex-1 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-2xl transition-all shadow-md shadow-indigo-200 flex items-center justify-center gap-1.5"
                >
                  <UserCheck className="w-4 h-4" />
                  確認領獎
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
