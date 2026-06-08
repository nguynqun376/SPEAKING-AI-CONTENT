import React from "react";
import { HistoryItem } from "../types";
import { 
  FileVideo, 
  Trash2, 
  Calendar, 
  ChevronRight, 
  Layers, 
  Target
} from "lucide-react";

interface Props {
  items: HistoryItem[];
  activeItemId: string | null;
  onSelect: (item: HistoryItem) => void;
  onDelete: (itemId: string) => void;
}

export default function HistoryLog({ items, activeItemId, onSelect, onDelete }: Props) {
  
  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return "Vừa xong";
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-white/5 border border-dashed border-white/10 rounded-xl p-8 text-center text-white/50 backdrop-blur-md">
        <FileVideo className="w-8 h-8 text-purple-400/50 mx-auto mb-2 animate-pulse" />
        <p className="text-sm">Chưa có lịch sử tạo kịch bản nào.</p>
        <p className="text-xs text-white/40 mt-1">Thông tin kịch bản tạo ra sẽ được lưu tại đây khi bạn đăng nhập!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold uppercase tracking-wider text-white/60 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-purple-400" />
          <span>Lịch sử sáng tạo ({items.length})</span>
        </h4>
      </div>

      <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
        {items.map((item) => {
          const isActive = item.id === activeItemId;

          return (
            <div
              key={item.id}
              className={`group/item border rounded-xl p-3.5 transition-all text-left flex justify-between items-start gap-2 relative backdrop-blur-sm ${
                isActive
                  ? "bg-purple-600/30 border-purple-400 ring-1 ring-purple-400/30 shadow-md"
                  : "bg-white/5 border-white/10 hover:border-white/25 hover:bg-white/10"
              }`}
            >
              <button
                id={`history-item-btn-${item.id}`}
                onClick={() => onSelect(item)}
                className="flex-1 min-w-0 text-left cursor-pointer"
              >
                <div className="font-semibold text-xs text-white truncate">
                  {item.productName}
                </div>
                
                <div className="flex items-center gap-2 mt-1 text-[10px] text-white/40">
                  <div className="flex items-center gap-0.5 truncate max-w-[120px]">
                    <Target className="w-3 h-3 text-purple-400 shrink-0" />
                    <span className="truncate">{item.videoGoal}</span>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <Calendar className="w-3 h-3 text-white/30 shrink-0" />
                    <span>{formatDate(item.createdAt)}</span>
                  </div>
                </div>

                <div className="mt-2 flex gap-1.5 flex-wrap">
                  <span className="bg-white/5 group-hover/item:bg-white/10 text-[8px] font-bold text-white/60 px-1.5 py-0.5 rounded uppercase border border-white/5">
                    Model: SPEAKING
                  </span>
                  {item.scripts && item.scripts.length > 0 && (
                    <span className="bg-purple-500/20 text-[8px] font-bold text-purple-200 px-1.5 py-0.5 rounded border border-purple-500/10">
                      Có 3 kịch bản
                    </span>
                  )}
                </div>
              </button>

              <div className="flex items-center shrink-0">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm("Bạn có thật sự muốn xóa kịch bản này khỏi lịch sử lưu trữ?")) {
                      onDelete(item.id);
                    }
                  }}
                  id={`history-delete-btn-${item.id}`}
                  className="p-1 text-white/40 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer shadow-none"
                  title="Xóa kịch bản"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}
