import React, { useState } from "react";
import { 
  FileText, 
  Copy, 
  Check, 
  Download, 
  Tv, 
  Video, 
  Compass, 
  BookOpen, 
  User, 
  Sparkles,
  Award,
  Flame,
  UserCheck,
  Heart
} from "lucide-react";
import { GeneratedScript } from "../types";

interface Props {
  masterPrompt: string;
  scripts: GeneratedScript[];
  selectedScriptIndex: number;
  onSelectScript: (index: number) => void;
  onSaveFavoriteScript: (script: GeneratedScript) => void;
  isFavorited: (script: GeneratedScript) => boolean;
}

export default function ScriptPreview({ masterPrompt, scripts, selectedScriptIndex, onSelectScript, onSaveFavoriteScript, isFavorited }: Props) {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);
  const [copiedScript, setCopiedScript] = useState<boolean>(false);

  // Tab configurations matching model categories
  const scriptStyles = [
    {
      title: "TikTok Trending",
      icon: Flame,
      sub: "Thu hút & Nhịp điệu nhanh",
      color: "from-orange-500 to-red-500"
    },
    {
      title: "Storytelling",
      icon: Compass,
      sub: "Kể chuyện cảm xúc kết nối",
      color: "from-indigo-500 to-purple-500"
    },
    {
      title: "Expert Review",
      icon: Award,
      sub: "Chuyên gia phân tích uy tín",
      color: "from-emerald-500 to-teal-500"
    }
  ];

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(masterPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const handleCopyScript = (script: GeneratedScript) => {
    const fullText = `Tiêu đề: ${script.title}\n\n[HOOK - 3s đầu]:\n${script.hook}\n\n[NỘI DUNG CHI TIẾT]:\n${script.body}\n\n[KÊU GỌI HÀNH ĐỘNG]:\n${script.callToAction}\n\n[HƯỚNG DẪN HÌNH ẢNH / CUES]:\n${script.visualCues}`;
    navigator.clipboard.writeText(fullText);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  const handleDownloadScript = (script: GeneratedScript) => {
    const fullText = `KỊCH BẢN VIDEO MARKETING (PHONG CÁCH ${script.type})\nTiêu đề: ${script.title}\n\n=======\n1. HOOK (3 GIÂY ĐẦU)\n=======\n${script.hook}\n\n=======\n2. NỘI DUNG CHI TIẾT (SPEAKING)\n=======\n${script.body}\n\n=======\n3. KÊU GỌI HÀNH ĐỘNG (CALL TO ACTION)\n=======\n${script.callToAction}\n\n=======\n4. HƯỚNG DẪN QUAY DỰNG HÌNH ẢNH (VISUAL CUES & B-ROLL)\n=======\n${script.visualCues}\n\n\n------- \nĐược tạo bởi Speak Content AI.`;
    
    const element = document.createElement("a");
    const file = new Blob([fullText], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = `${script.title.replace(/\s+/g, "_")}_kich_ban.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const activeScript = scripts[activeTab];

  return (
    <div className="space-y-6">
      
      {/* DELL HYMES SPEAKING COMPREHENSIVE PROMPT DISPLAY */}
      <div className="bg-white/5 text-white rounded-2xl border border-white/10 overflow-hidden shadow-xl backdrop-blur-md">
        <div className="bg-white/5 p-4 border-b border-white/10 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded">
              Hymes SPEAKING
            </span>
            <h4 className="font-semibold text-sm text-white/90">Bản Master Prompt Việt Hoá</h4>
          </div>
          <button
            onClick={handleCopyPrompt}
            id="copy-prompt-btn"
            className="p-1 px-3 py-1.5 text-xs bg-purple-600 hover:bg-purple-700 active:bg-purple-800 rounded-lg text-white font-medium flex items-center gap-1.5 transition cursor-pointer shadow-md shadow-purple-600/20"
          >
            {copiedPrompt ? (
              <>
                <Check className="w-3.5 h-3.5 text-green-400" />
                <span>Đã sao chép</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Sao chép Prompt</span>
              </>
            )}
          </button>
        </div>
        <div className="p-5">
          <p className="text-xs text-white/60 leading-relaxed mb-3">
            Đây là bản Master Prompt được sinh ra tự động dựa trên nghiên cứu Dell Hymes. Bạn có thể sử dụng Prompt đầy đủ này để paste vào các AI Generator khác (như Gemini Web, ChatGPT) để tiếp tục phát triển:
          </p>
          <div className="bg-black/40 border border-white/10 rounded-xl p-4 max-h-[160px] overflow-y-auto font-mono text-xs text-indigo-200 leading-relaxed">
            {masterPrompt}
          </div>
        </div>
      </div>

      {/* 3 SCRIPT OPTION TAB SELECTOR */}
      <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden shadow-xl backdrop-blur-md">
        <div className="border-b border-white/10 bg-white/5 p-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {scripts.map((script, idx) => {
            const config = scriptStyles[idx] || scriptStyles[0];
            const TabIcon = config.icon;
            const isTabActive = activeTab === idx;

            return (
              <button
                key={script.id || idx}
                id={`script-tab-${idx}`}
                onClick={() => setActiveTab(idx)}
                className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  isTabActive
                    ? "bg-purple-600/30 border-purple-400 shadow-md ring-2 ring-purple-400/35 text-white"
                    : "bg-transparent border-transparent text-white/50 hover:bg-white/5 hover:border-white/10 hover:text-white"
                }`}
              >
                <div className={`p-2 rounded-lg bg-gradient-to-br ${config.color} text-white shrink-0 shadow-sm`}>
                  <TabIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className={`block text-xs font-semibold truncate leading-snug ${isTabActive ? "text-white" : "text-white/80"}`}>{script.type || config.title}</span>
                  <span className="block text-[10px] text-white/40 truncate mt-0.5">{config.sub}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* ACTIVE SCRIPT DETAILS LAYOUT */}
        {activeScript && (
          <div className="p-6 space-y-6">
            
            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
              <div>
                <span className="text-[10px] uppercase font-bold text-white/40">Đang hiển thị</span>
                <h3 className="text-lg font-bold text-white mt-0.5">{activeScript.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                
                {/* Choose / Save in Firebases Button */}
                <button
                  onClick={() => onSelectScript(activeTab)}
                  id="select-script-index-btn"
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                    selectedScriptIndex === activeTab
                      ? "bg-green-500/20 text-green-300 border border-green-500/30"
                      : "bg-white/5 hover:bg-white/10 text-white border border-white/10"
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>{selectedScriptIndex === activeTab ? "Đã Chọn Kịch Bản Này" : "Chọn Kịch Bản Này"}</span>
                </button>

                {/* Save favorite button */}
                <button
                  onClick={() => onSaveFavoriteScript(activeScript)}
                  id="save-favorite-script-btn"
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                    isFavorited(activeScript)
                      ? "bg-rose-500/20 text-rose-300 border border-rose-500/30 font-medium"
                      : "bg-white/5 hover:bg-rose-500/15 text-white hover:text-rose-200 border border-white/10 hover:border-rose-500/20"
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isFavorited(activeScript) ? "fill-rose-400 text-rose-400" : "text-white/60"}`} />
                  <span>{isFavorited(activeScript) ? "Ưng ý (Đã Lưu) ❤️" : "Lưu Ưng Ý"}</span>
                </button>

                <button
                  onClick={() => handleCopyScript(activeScript)}
                  id="copy-script-details-btn"
                  className="p-1 px-3 py-1.5 bg-purple-600 text-white rounded-lg text-xs hover:bg-purple-700 transition flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedScript ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>Sao chép kịch bản</span>
                </button>

                <button
                  onClick={() => handleDownloadScript(activeScript)}
                  id="download-script-file-btn"
                  className="p-1 px-3 py-1.5 border border-white/10 bg-white/5 rounded-lg text-xs hover:bg-white/10 transition text-white/80 flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-purple-400" />
                  <span>Tải File .txt</span>
                </button>

              </div>
            </div>

            {/* Structured Content segments */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Voice and Script Text columns */}
              <div className="lg:col-span-7 space-y-5">
                
                {/* HOOK block */}
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
                  <div className="flex items-center gap-1.5 text-amber-300 font-bold text-xs mb-2 uppercase tracking-wide">
                    <span className="bg-amber-500/20 px-1.5 py-0.5 rounded text-[10px] text-amber-200">0 - 3 giây</span>
                    <span>Hook mở đầu lôi cuốn</span>
                  </div>
                  <p className="text-sm text-amber-100 leading-relaxed font-medium italic">
                    "{activeScript.hook}"
                  </p>
                </div>

                {/* SCRIPT BODY block */}
                <div className="space-y-3 font-sans text-sm text-white/70 leading-relaxed">
                  <div className="flex items-center gap-1.5 text-white/50 font-bold text-xs uppercase tracking-wide">
                    <BookOpen className="w-4 h-4 text-purple-400" />
                    <span>Nội dung lời thoại chi tiết</span>
                  </div>
                  <div className="bg-black/30 border border-white/10 rounded-xl p-5 shadow-inner whitespace-pre-wrap leading-relaxed text-white">
                    {activeScript.body}
                  </div>
                </div>

                {/* CTA call to action */}
                <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4">
                  <div className="flex items-center gap-1.5 text-indigo-300 font-bold text-xs mb-2 uppercase tracking-wide">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                    <span>Lời kêu gọi hành động (CTA)</span>
                  </div>
                  <p className="text-sm text-indigo-100 font-bold font-sans">
                    {activeScript.callToAction}
                  </p>
                </div>

              </div>

              {/* Visual cues right sidebar column */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white/5 border border-white/10 rounded-xl p-5 space-y-3">
                  <div className="flex items-center gap-1.5 text-white/80 font-bold text-xs uppercase tracking-wide border-b border-white/10 pb-2">
                    <Video className="w-4 h-4 text-purple-400" />
                    <span>Hướng dẫn Quay phim & Visual cues</span>
                  </div>
                  
                  <p className="text-xs text-white/70 leading-relaxed whitespace-pre-wrap">
                    {activeScript.visualCues}
                  </p>
                  
                  <div className="bg-purple-950/40 border border-purple-500/20 rounded-lg p-3 text-[11px] text-purple-200 mt-2">
                    <strong>💡 Gợi ý thêm:</strong> Tuân thủ đúng sắc thái <strong>Không khí tâm lý</strong> và phong cách <strong>Thể loại kịch bản</strong> bạn đã đăng ký để đồng bộ cảm xúc trong từng góc máy và nhạc cốt!
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

      </div>

    </div>
  );
}
