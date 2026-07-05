import React, { useState, useEffect } from "react";
import { Participant } from "./types";
import ParticipantInput from "./components/ParticipantInput";
import LuckyDraw from "./components/LuckyDraw";
import Grouping from "./components/Grouping";
import { Users, Award, Shuffle, HelpCircle, Briefcase, Sparkles, Star, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [activeTab, setActiveTab] = useState<"participants" | "luckydraw" | "grouping">("participants");

  // Load participants from localStorage on initial render
  useEffect(() => {
    const saved = localStorage.getItem("hr_assistant_participants");
    if (saved) {
      try {
        setParticipants(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved participants:", e);
      }
    }
  }, []);

  // Save participants to localStorage whenever they change
  const handleParticipantsChange = (newList: Participant[]) => {
    setParticipants(newList);
    localStorage.setItem("hr_assistant_participants", JSON.stringify(newList));
  };

  return (
    <div className="min-h-screen bg-indigo-50/40 flex flex-col font-sans selection:bg-indigo-200 selection:text-indigo-900" id="app-root">
      {/* Top Professional Header */}
      <header className="bg-white border-b border-indigo-100 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center font-bold text-lg shadow-lg shadow-indigo-200/50">
              HR
            </div>
            <div>
              <h1 className="font-sans font-extrabold text-xl text-slate-900 flex items-center gap-1.5 tracking-tight">
                StaffJoy <span className="text-indigo-600">Event Hub</span>
                <span className="text-[10px] font-bold bg-orange-500 text-white px-2 py-0.5 rounded-full uppercase tracking-wider">PRO</span>
              </h1>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                專為企業活動、尾牙、教育訓練設計的抽籤與分組工具
              </p>
            </div>
          </div>

          {/* Core Feature Tabs */}
          <nav className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-2xl border border-indigo-50 shadow-inner">
            <button
              onClick={() => setActiveTab("participants")}
              className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === "participants"
                  ? "bg-white text-indigo-700 shadow-md border border-indigo-100/50"
                  : "text-slate-500 hover:text-slate-900"
              }`}
              id="tab-btn-participants"
            >
              <Users className="w-4 h-4" />
              1. 名單管理
              {participants.length > 0 && (
                <span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-700 rounded-lg text-[10px] font-black">
                  {participants.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("luckydraw")}
              className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === "luckydraw"
                  ? "bg-white text-indigo-700 shadow-md border border-indigo-100/50"
                  : "text-slate-500 hover:text-indigo-700"
              }`}
              id="tab-btn-luckydraw"
            >
              <Award className="w-4 h-4" />
              2. 獎品抽籤
            </button>

            <button
              onClick={() => setActiveTab("grouping")}
              className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === "grouping"
                  ? "bg-white text-indigo-700 shadow-md border border-indigo-100/50"
                  : "text-slate-500 hover:text-indigo-700"
              }`}
              id="tab-btn-grouping"
            >
              <Shuffle className="w-4 h-4" />
              3. 團隊分組
            </button>
          </nav>
        </div>
      </header>

      {/* Main Container Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Step Workflow Guide (Only visible when list is empty) */}
        {participants.length === 0 && activeTab !== "participants" && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-orange-50 border border-orange-100 rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm"
            id="empty-state-notice"
          >
            <div className="flex gap-3">
              <div className="p-3 bg-orange-100 text-orange-600 rounded-2xl shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-orange-900 font-sans font-extrabold text-sm">請先在名單管理中建立名單！</h4>
                <p className="text-xs text-orange-700 mt-1 leading-relaxed">
                  目前尚未匯入任何同仁姓名。您必須先匯入名單（或點擊載入測試名單）才能使用抽籤與自動分組功能。
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab("participants")}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-200 transition-colors flex items-center gap-1.5 shrink-0 self-end sm:self-auto"
            >
              前往匯入名單
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}

        {/* Multi-Tab Render Router */}
        <div className="min-h-[500px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              {activeTab === "participants" && (
                <ParticipantInput
                  participants={participants}
                  onChange={handleParticipantsChange}
                />
              )}
              {activeTab === "luckydraw" && (
                <LuckyDraw participants={participants} />
              )}
              {activeTab === "grouping" && (
                <Grouping participants={participants} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Helpful HR Event Suggestions Widget (Footer Bento Box) */}
        <section className="bg-white rounded-[28px] border border-indigo-50 p-7 shadow-xl shadow-indigo-100/40 grid grid-cols-1 md:grid-cols-3 gap-6" id="hr-pro-tips-grid">
          <div className="bg-gradient-to-br from-indigo-50/40 to-transparent p-5 rounded-2xl border border-indigo-50/50">
            <h4 className="font-sans font-extrabold text-sm text-slate-900 flex items-center gap-2 mb-2">
              <Star className="w-4.5 h-4.5 text-orange-500 fill-orange-200" />
              名單相容小技巧
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              上傳 CSV 或文字檔時，第一列將自動識別標題（如「姓名」、「部門」、「Email」）。若無標題，系統會將每行直接辨識為同仁姓名，非常彈性！
            </p>
          </div>
          <div className="bg-gradient-to-br from-orange-50/40 to-transparent p-5 rounded-2xl border border-orange-50/30">
            <h4 className="font-sans font-extrabold text-sm text-slate-900 flex items-center gap-2 mb-2">
              <Award className="w-4.5 h-4.5 text-orange-500" />
              公平尾牙抽獎
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              使用「不重複抽籤」模式可以確保中獎同仁在後續的抽獎中被暫時移出，將機會讓給其他人。而遇到特別加碼獎時，可切換為「可重複抽籤」讓氣氛High到最高點！
            </p>
          </div>
          <div className="bg-gradient-to-br from-indigo-50/40 to-transparent p-5 rounded-2xl border border-indigo-50/50">
            <h4 className="font-sans font-extrabold text-sm text-slate-900 flex items-center gap-2 mb-2">
              <Shuffle className="w-4.5 h-4.5 text-indigo-500" />
              完美的破冰分組
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              推薦開啟「跨部門多元平衡分組」。系統會自動將同部門的同仁打散到不同的小組中，非常適合教育訓練、腦力激盪與跨部門交誼破冰活動！
            </p>
          </div>
        </section>
      </main>

      {/* Humble professional footer */}
      <footer className="bg-white border-t border-indigo-100 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-400 font-medium">
          <p>© 2026 StaffJoy Event Hub. 所有同仁資料皆於瀏覽器本機端進行運算與儲存，保障企業資訊安全無虞。</p>
        </div>
      </footer>
    </div>
  );
}
