import React, { useState, useRef } from "react";
import { Participant } from "../types";
import { parseParticipants } from "../utils";
import { Upload, Clipboard, Users, Trash2, Plus, RefreshCw, AlertCircle, CheckCircle2, UserX } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ParticipantInputProps {
  participants: Participant[];
  onChange: (list: Participant[]) => void;
}

// Sample roster to make it instant to try out
const SAMPLE_PARTICIPANTS: Omit<Participant, "id">[] = [
  { name: "王小明", department: "研發部", email: "xiaoming.wang@company.com" },
  { name: "李美玲", department: "行銷部", email: "meiling.li@company.com" },
  { name: "張家豪", department: "人事部", email: "jiahao.zhang@company.com" },
  { name: "陳雅婷", department: "行銷部", email: "yating.chen@company.com" },
  { name: "林建國", department: "研發部", email: "jianguo.lin@company.com" },
  { name: "黃淑芬", department: "財務部", email: "shufen.huang@company.com" },
  { name: "曾志偉", department: "業務部", email: "zhiwei.zeng@company.com" },
  { name: "吳怡君", department: "研發部", email: "yijun.wu@company.com" },
  { name: "劉冠宇", department: "客服部", email: "guanyu.liu@company.com" },
  { name: "蔡佳穎", department: "財務部", email: "jiaying.cai@company.com" },
  { name: "鄭宇軒", department: "業務部", email: "yuxuan.zheng@company.com" },
  { name: "謝欣妤", department: "人事部", email: "xinyu.xie@company.com" },
  { name: "洪智傑", department: "研發部", email: "zhijie.hong@company.com" },
  { name: "邱品妤", department: "業務部", email: "pinyu.qiu@company.com" },
  { name: "郭俊宏", department: "客服部", email: "junhong.guo@company.com" },
  { name: "鄧紫琪", department: "行銷部", email: "gem.deng@company.com" },
  { name: "徐太宇", department: "業務部", email: "taiyu.xu@company.com" },
  { name: "林真心", department: "人事部", email: "zhenxin.lin@company.com" },
  { name: "蘇打綠", department: "設計部", email: "soda.green@company.com" },
  { name: "周杰倫", department: "設計部", email: "jay.chou@company.com" },
];

export default function ParticipantInput({ participants, onChange }: ParticipantInputProps) {
  const [activeTab, setActiveTab] = useState<"paste" | "upload">("paste");
  const [pastedText, setPastedText] = useState("");
  const [newName, setNewName] = useState("");
  const [newDept, setNewDept] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pastedText.trim()) {
      showNotification("error", "請貼上姓名或名單內容");
      return;
    }
    const parsed = parseParticipants(pastedText);
    if (parsed.length === 0) {
      showNotification("error", "未能成功解析任何名單項目，請檢查格式");
      return;
    }
    onChange([...participants, ...parsed]);
    setPastedText("");
    showNotification("success", `成功匯入 ${parsed.length} 位同仁！`);
  };

  const handleFileUpload = (file: File) => {
    if (!file.name.endsWith(".csv") && !file.name.endsWith(".txt")) {
      showNotification("error", "目前僅支援 .csv 或 .txt 格式文字檔");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const parsed = parseParticipants(text);
      if (parsed.length === 0) {
        showNotification("error", "CSV 檔案解析失敗，請確保有包含姓名欄位");
        return;
      }
      onChange([...participants, ...parsed]);
      showNotification("success", `成功從 CSV 匯入 ${parsed.length} 位同仁！`);
    };
    reader.onerror = () => {
      showNotification("error", "讀取檔案時發生錯誤");
    };
    reader.readAsText(file, "UTF-8");
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      showNotification("error", "請輸入姓名");
      return;
    }
    const newParticipant: Participant = {
      id: `p-manual-${Date.now()}`,
      name: newName.trim(),
      department: newDept.trim() || undefined,
      email: newEmail.trim() || undefined,
    };
    onChange([...participants, newParticipant]);
    setNewName("");
    setNewDept("");
    setNewEmail("");
    showNotification("success", `已手動新增同仁：${newParticipant.name}`);
  };

  const handleRemove = (id: string) => {
    const item = participants.find(p => p.id === id);
    onChange(participants.filter((p) => p.id !== id));
    if (item) {
      showNotification("success", `已移除 ${item.name}`);
    }
  };

  const handleClearAll = () => {
    if (window.confirm("確定要清空所有名單嗎？此動作無法復原。")) {
      onChange([]);
      showNotification("success", "已清空所有同仁名單");
    }
  };

  const loadSamples = () => {
    const samplesWithIds = SAMPLE_PARTICIPANTS.map((p, idx) => ({
      ...p,
      id: `p-sample-${idx}-${Date.now()}`,
    }));
    onChange(samplesWithIds);
    showNotification("success", `已載入 ${samplesWithIds.length} 位測試同仁名單！`);
  };

  // Group stats
  const departmentStats = participants.reduce((acc, p) => {
    const dept = p.department || "未分類部門";
    acc[dept] = (acc[dept] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="participant-source-container">
      {/* Input Panel */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white rounded-[28px] border border-indigo-100/60 p-6 shadow-xl shadow-indigo-100/40">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-sans font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" />
              名單來源匯入
            </h3>
            <button
              onClick={loadSamples}
              className="text-xs font-bold text-indigo-600 hover:text-white bg-indigo-50 hover:bg-indigo-600 border border-indigo-100/60 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all shadow-xs"
              id="load-sample-btn"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              載入測試名單
            </button>
          </div>

          {/* Import Method Tabs */}
          <div className="flex border-b border-indigo-50 mb-6 bg-slate-50 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab("paste")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === "paste"
                  ? "bg-white text-indigo-600 shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              }`}
              id="import-tab-paste"
            >
              貼上姓名/名單
            </button>
            <button
              onClick={() => setActiveTab("upload")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === "upload"
                  ? "bg-white text-indigo-600 shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              }`}
              id="import-tab-upload"
            >
              上傳 CSV 檔案
            </button>
          </div>

          {/* Tab Contents */}
          {activeTab === "paste" ? (
            <form onSubmit={handleTextSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">
                  可以直接輸入姓名（一行一人），或貼上 CSV 格式內容
                </label>
                <textarea
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="例如：&#10;張美麗,人事部,mary@company.com&#10;陳智遠,研發部,alan@company.com&#10;林真心&#10;黃大達,行銷部"
                  rows={8}
                  className="w-full rounded-2xl border border-indigo-100/80 p-4 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100/50 focus:outline-none font-mono transition-all bg-slate-50/30"
                  id="paste-textarea"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-2xl transition-all shadow-lg shadow-indigo-200/60 hover:scale-101 flex items-center justify-center gap-2"
                id="paste-submit-btn"
              >
                <Clipboard className="w-4 h-4" />
                解析並匯入名單
              </button>
            </form>
          ) : (
            <div
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all ${
                isDragging
                  ? "border-indigo-600 bg-indigo-50/50"
                  : "border-indigo-100 hover:border-indigo-400 hover:bg-indigo-50/20"
              }`}
              id="dropzone-container"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.txt"
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                className="hidden"
              />
              <Upload className={`w-10 h-10 mx-auto mb-4 transition-transform ${isDragging ? "scale-110 text-indigo-600" : "text-indigo-400"}`} />
              <p className="text-sm font-bold text-slate-800 mb-1">
                拖曳 CSV 檔案至此處，或 <span className="text-indigo-600 hover:underline">點擊瀏覽</span>
              </p>
              <p className="text-xs text-slate-400">
                支援 .csv 與 .txt 格式文字檔 (自動識別姓名與部門)
              </p>
            </div>
          )}
        </div>

        {/* Manual Add Single Roster */}
        <div className="bg-white rounded-[28px] border border-indigo-100/60 p-6 shadow-xl shadow-indigo-100/40">
          <h3 className="font-sans font-extrabold text-base text-slate-900 mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-indigo-600" />
            單筆手動新增
          </h3>
          <form onSubmit={handleManualAdd} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">姓名 *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="陳同仁"
                  className="w-full rounded-xl border border-indigo-100 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                  id="add-name-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">部門 (選填)</label>
                <input
                  type="text"
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  placeholder="研發部"
                  className="w-full rounded-xl border border-indigo-100 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                  id="add-dept-input"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Email (選填)</label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="colleague@company.com"
                className="w-full rounded-xl border border-indigo-100 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                id="add-email-input"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-indigo-100 flex items-center justify-center gap-2"
              id="add-submit-btn"
            >
              <Plus className="w-4 h-4" />
              確認加入名單
            </button>
          </form>
        </div>
      </div>

      {/* Roster Table / Stats Panel */}
      <div className="lg:col-span-7 space-y-6">
        {/* Statistics Widgets */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-indigo-600 rounded-3xl p-5 text-white flex items-center gap-4 shadow-lg shadow-indigo-100/50">
            <div className="p-2.5 bg-white/10 rounded-2xl">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold opacity-80 uppercase tracking-widest">總人數</p>
              <p className="text-3xl font-black" id="stats-total-count">{participants.length}</p>
            </div>
          </div>
          <div className="bg-white rounded-3xl border border-indigo-100 p-5 shadow-sm flex items-center gap-4">
            <div className="p-2.5 bg-orange-50 text-orange-600 rounded-2xl">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">已分類部門</p>
              <p className="text-2xl font-black text-slate-800" id="stats-dept-count">
                {Object.keys(departmentStats).filter(d => d !== "未分類部門").length}
              </p>
            </div>
          </div>
          <div className="bg-white rounded-3xl border border-indigo-100 p-5 shadow-sm flex items-center gap-4">
            <div className="p-2.5 bg-teal-50 text-teal-600 rounded-2xl">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">活動狀態</p>
              <p className="text-sm font-extrabold text-teal-600" id="stats-status-text">
                {participants.length > 0 ? "名單已就緒" : "等待名單"}
              </p>
            </div>
          </div>
        </div>

        {/* Table list */}
        <div className="bg-white rounded-[28px] border border-indigo-100/60 shadow-xl shadow-indigo-100/40 overflow-hidden flex flex-col h-[520px]">
          <div className="p-5 border-b border-indigo-50 flex items-center justify-between bg-white sticky top-0 z-10">
            <div className="flex items-center gap-2">
              <h3 className="font-sans font-extrabold text-base text-slate-900">
                活動名單列表 ({participants.length} 人)
              </h3>
            </div>
            {participants.length > 0 && (
              <button
                onClick={handleClearAll}
                className="text-xs font-bold text-rose-600 hover:text-white border border-rose-100 hover:bg-rose-600 px-3.5 py-2 rounded-xl flex items-center gap-1 transition-all"
                id="clear-all-btn"
              >
                <Trash2 className="w-3.5 h-3.5" />
                清空名單
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto">
            {participants.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-12 px-4 text-center">
                <div className="p-4.5 bg-indigo-50 text-indigo-400 rounded-3xl mb-4">
                  <UserX className="w-10 h-10 stroke-1" />
                </div>
                <h4 className="font-sans font-extrabold text-slate-900 mb-1">目前名單尚無同仁</h4>
                <p className="text-xs text-slate-400 max-w-xs mb-4 leading-relaxed">
                  請貼上名單、上傳 CSV 檔案，或點擊「載入測試名單」快速開始。
                </p>
                <button
                  onClick={loadSamples}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-indigo-100"
                  id="empty-load-samples-btn"
                >
                  直接使用 20 人測試名單
                </button>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 text-xs font-bold text-slate-400 uppercase sticky top-0 z-10 border-b border-indigo-50">
                  <tr>
                    <th className="px-6 py-3.5">#</th>
                    <th className="px-6 py-3.5">姓名</th>
                    <th className="px-6 py-3.5">部門</th>
                    <th className="px-6 py-3.5">Email</th>
                    <th className="px-6 py-3.5 text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-50/50 text-sm">
                  <AnimatePresence initial={false}>
                    {participants.map((p, idx) => (
                      <motion.tr
                        key={p.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -30 }}
                        transition={{ duration: 0.2 }}
                        className="hover:bg-indigo-50/10 transition-colors"
                      >
                        <td className="px-6 py-3.5 text-xs text-slate-300 font-mono font-bold">{idx + 1}</td>
                        <td className="px-6 py-3.5 font-bold text-slate-800">{p.name}</td>
                        <td className="px-6 py-3.5">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${
                            p.department 
                              ? "bg-indigo-50 text-indigo-700 border border-indigo-100/50" 
                              : "bg-slate-100 text-slate-400"
                          }`}>
                            {p.department || "未指定"}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-xs text-slate-500 max-w-[150px] truncate">
                          {p.email || "-"}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <button
                            onClick={() => handleRemove(p.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                            title="刪除"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Global Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-6 right-6 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium z-50 flex items-center gap-2 ${
              notification.type === "success"
                ? "bg-emerald-50 text-emerald-800 border-emerald-100"
                : "bg-rose-50 text-rose-800 border-rose-100"
            }`}
            id="toast-notification"
          >
            {notification.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600" />
            )}
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
