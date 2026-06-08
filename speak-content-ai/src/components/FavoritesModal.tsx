import React, { useState } from "react";
import { 
  X, 
  Trash2, 
  Copy, 
  Check, 
  Download, 
  Search, 
  Calendar, 
  FileText, 
  ChevronRight, 
  MessageSquare,
  Sparkles
} from "lucide-react";
import { FavoriteScript } from "../types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  favorites: FavoriteScript[];
  onRemoveFavorite: (id: string) => void;
}

export default function FavoritesModal({ isOpen, onClose, favorites, onRemoveFavorite }: Props) {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedFavId, setSelectedFavId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  // Filter list based on search term
  const filtered = favorites.filter(fav => {
    const text = `${fav.productName} ${fav.videoGoal} ${fav.targetAudience} ${fav.script.title} ${fav.script.body}`.toLowerCase();
    return text.includes(searchTerm.toLowerCase());
  });

  const activeFav = favorites.find(f => f.id === selectedFavId) || (filtered.length > 0 ? filtered[0] : null);

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadText = (fav: FavoriteScript) => {
    const content = `=========================================
KỊCH BẢN ƯNG Ý: ${fav.script.title}
Sản phẩm: ${fav.productName}
Mục tiêu video: ${fav.videoGoal}
Đối tượng: ${fav.targetAudience}
Ngày lưu: ${new Date(fav.savedAt).toLocaleString("vi-VN")}
=========================================

1. TIÊU ĐỀ VIDEO MONG ĐỢI:
${fav.script.title}

2. NỘI DUNG CHI TIẾT KỊCH BẢN:
${fav.script.body}

3. MÔ TẢ ĐỘNG THÁC / Cử CHỈ VÀ HÌNH ẢNH MINH HỌA:
${fav.script.visualCues || "Không có"}

-----------------------------------------
Được tạo bởi Speak Content AI
`;

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kich-ban-ung-y-${fav.productName.toLowerCase().replace(/[^a-z0-9]/g, "-")}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-slate-900/90 border border-white/10 rounded-2xl w-full max-w-5xl h-[85vh] flex flex-col shadow-2xl overflow-hidden backdrop-blur-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/5 shrink-0">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2.5 bg-rose-500/10 text-rose-300 text-xs rounded-full font-bold border border-rose-500/20">❤️</span>
            <h2 className="text-base font-bold text-white">Danh Sách Kịch Bản Ưng Ý Đã Lưu</h2>
            <span className="text-xs text-white/40 font-mono">({favorites.length} bản ghi)</span>
          </div>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-white/10 text-white/60 hover:text-white rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex overflow-hidden min-h-0">
          
          {/* Left Panel: Search & List */}
          <div className="w-full md:w-2/5 border-r border-white/10 flex flex-col min-h-0 bg-black/20">
            
            {/* Search inputs */}
            <div className="p-4 border-b border-white/10 shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-white/30" />
                <input 
                  type="text" 
                  placeholder="Tìm kiếm theo sản phẩm, tiêu đề..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {filtered.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center p-8 text-center text-white/30">
                  <FileText className="w-8 h-8 opacity-20 mb-2" />
                  <p className="text-xs">Không tìm thấy kịch bản thích hợp</p>
                </div>
              ) : (
                filtered.map((fav) => {
                  const isActive = activeFav?.id === fav.id;
                  return (
                    <button
                      key={fav.id}
                      onClick={() => setSelectedFavId(fav.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition flex flex-col gap-1.5 cursor-pointer ${
                        isActive 
                          ? "bg-purple-500/15 border-purple-500/30 text-white" 
                          : "bg-white/5 border-white/5 hover:bg-white/10 text-white/80"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1 w-full">
                        <span className="text-[10px] font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-md uppercase tracking-wider">
                          {fav.script.title.split(" (")[0] || "Kịch bản"}
                        </span>
                        <span className="text-[9px] text-white/30 flex items-center gap-1">
                          <Calendar className="w-2.5 h-2.5" />
                          {new Date(fav.savedAt).toLocaleDateString("vi-VN")}
                        </span>
                      </div>
                      
                      <h4 className="text-sm font-bold truncate leading-tight w-full">
                        {fav.productName}
                      </h4>
                      
                      <p className="text-xs text-white/50 line-clamp-2 leading-relaxed">
                        Mục tiêu: {fav.videoGoal}
                      </p>
                    </button>
                  );
                })
              )}
            </div>

          </div>

          {/* Right Panel: Content Display */}
          <div className="hidden md:flex flex-1 flex-col min-h-0 bg-slate-900/30">
            {activeFav ? (
              <div className="flex-1 flex flex-col min-h-0">
                
                {/* Meta details */}
                <div className="p-6 border-b border-white/10 bg-white/5 shrink-0">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] bg-rose-500/20 text-rose-300 font-bold px-2 py-0.5 rounded-full border border-rose-500/30">
                        ĐÃ LƯU ƯNG Ý
                      </span>
                      <h3 className="text-lg font-bold text-white mt-1">{activeFav.productName}</h3>
                      <p className="text-xs text-white/40 mt-1">
                        Mục tiêu: <span className="text-white/70 font-medium">{activeFav.videoGoal}</span>
                        {activeFav.targetAudience && <> • Đối tượng: <span className="text-white/70 font-medium">{activeFav.targetAudience}</span></>}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopyText(activeFav.script.body, activeFav.id)}
                        className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        {copiedId === activeFav.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>Sao chép</span>
                      </button>

                      <button
                        onClick={() => handleDownloadText(activeFav)}
                        className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-purple-400" />
                        <span>Tải về .txt</span>
                      </button>

                      <button
                        onClick={() => {
                          if (confirm("Bạn có chắc chắn muốn bỏ lưu kịch bản ưng ý này?")) {
                            onRemoveFavorite(activeFav.id);
                          }
                        }}
                        className="p-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-lg transition cursor-pointer"
                        title="Bỏ lưu khỏi danh sách"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Main Script Text */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  
                  {/* Title Segment */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-bold text-purple-400 font-mono">Tiêu đề đề xuất</span>
                    <h4 className="text-md font-bold text-purple-200">{activeFav.script.title}</h4>
                  </div>

                  {/* Body Segment */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold text-purple-400 font-mono">Lời thoại kịch bản</span>
                      <span className="text-[10px] text-white/30">({activeFav.script.body.trim().split(/\s+/).length} từ)</span>
                    </div>
                    <div className="bg-white/5 border border-white/5 rounded-xl p-4.5 text-slate-250 leading-relaxed font-sans text-sm whitespace-pre-wrap selection:bg-purple-550/30">
                      {activeFav.script.body}
                    </div>
                  </div>

                  {/* Visuals Segment */}
                  {activeFav.script.visualCues && (
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase font-bold text-purple-400 font-mono">Cử chỉ & Mô tả hình ảnh</span>
                      <div className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-4.5 text-slate-300 leading-relaxed font-sans text-xs italic whitespace-pre-wrap">
                        {activeFav.script.visualCues}
                      </div>
                    </div>
                  )}

                  {/* Date details */}
                  <p className="text-[10px] text-white/30 italic text-right pt-4 border-t border-white/5">
                    Đã lưu vào bộ nhớ lúc {new Date(activeFav.savedAt).toLocaleString("vi-VN")}
                  </p>

                </div>

              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-white/30 space-y-2">
                <Sparkles className="w-10 h-10 text-white/10 animate-pulse" />
                <h4 className="font-bold text-sm text-white/50">Chưa có kịch bản chọn xem</h4>
                <p className="text-xs text-white/30 max-w-sm leading-relaxed">
                  Bấm nút Lưu Ưng Ý ở các kịch bản bạn tạo ra để lưu trữ chúng vĩnh viễn và xem lại chúng tại đây bất cứ lúc nào.
                </p>
              </div>
            )}
          </div>

        </div>

        {/* Footer for Mobile view support (simple dropdown reader if activeFav) */}
        {activeFav && (
          <div className="md:hidden p-4 border-t border-white/10 bg-white/5 shrink-0 flex items-center justify-between gap-1">
            <span className="text-xs truncate font-bold text-white max-w-[180px]">
              {activeFav.productName}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleCopyText(activeFav.script.body, activeFav.id)}
                className="p-1 px-2 py-1 bg-purple-600 text-white rounded text-[10px] font-semibold flex items-center gap-1 transition"
              >
                {copiedId === activeFav.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedId === activeFav.id ? "Đã chép" : "Chép"}</span>
              </button>
              <button
                onClick={() => handleDownloadText(activeFav)}
                className="p-1 px-2 py-1 bg-white/5 border border-white/10 text-white rounded text-[10px]"
              >
                Tải
              </button>
              <button
                onClick={() => onRemoveFavorite(activeFav.id)}
                className="p-1 px-1.5 bg-red-500/20 text-red-300 rounded text-[10px]"
              >
                Xóa
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
