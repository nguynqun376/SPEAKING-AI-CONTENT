import React, { useState } from "react";
import { 
  MapPin, 
  Users, 
  Target, 
  ListOrdered, 
  Volume2, 
  Smartphone, 
  MessageSquare, 
  Film, 
  Sparkles,
  CheckCircle2,
  HelpCircle,
  Lightbulb
} from "lucide-react";
import { SpeakingModel } from "../types";

interface Props {
  value: SpeakingModel;
  onChange: (value: SpeakingModel) => void;
}

interface QuickTemplate {
  title: string;
  fields: Record<string, string>;
}

export default function SpeakingBento({ value, onChange }: Props) {
  const [activeLetter, setActiveLetter] = useState<string>("S");

  const updateSubField = (parent: keyof SpeakingModel, child: string, newVal: string) => {
    onChange({
      ...value,
      [parent]: {
        ...(value[parent] as Record<string, string>),
        [child]: newVal
      }
    });
  };

  const applyTemplate = (parent: keyof SpeakingModel, data: Record<string, string>) => {
    onChange({
      ...value,
      [parent]: {
        ...(value[parent] as Record<string, string>),
        ...data
      }
    });
  };

  // 8 Cards configuration
  const specList = [
    {
      letter: "S",
      title: "Setting & Scene",
      sub: "Bối cảnh & Không khí",
      icon: MapPin,
      color: "bg-red-50 text-red-600 border-red-100",
      activeColor: "ring-2 ring-red-500",
      desc: "Nơi diễn ra câu chuyện (Setting) và trạng thái tinh thần/không khí tâm lý của video (Scene).",
      templates: [
        {
          title: "Văn phòng tối giản thời thượng",
          fields: { description: "Góc làm việc cá nhân setup tối giản, đèn led vàng dịu, máy tính laptop hiện đại", atmosphere: "Năng lượng tập trung, hiện đại, tối giản định hướng tương lai" }
        },
        {
          title: "Bếp gia đình ấm cúng",
          fields: { description: "Căn bếp sáng rộng, đầy đủ nguyên liệu làm bánh tươi mới", atmosphere: "Gần gũi, tràn ngập tình yêu thương gia đình, thoải mái và thư giãn" }
        },
        {
          title: "Đường phố nhộn nhịp",
          fields: { description: "Quán cà phê vỉa hè thành phố đông đúc xôm tụ vào buổi chiều", atmosphere: "Trẻ trung, năng động, nhịp sống vội vã, thực tế" }
        }
      ],
      renderForm: () => (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-red-400" /> Địa điểm cụ thể (Setting)
            </label>
            <input
              type="text"
              className="w-full bg-black/40 border border-white/10 text-white placeholder-white/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-400 focus:bg-black/60 focus:ring-1 focus:ring-red-400 transition-all"
              placeholder="e.g., Phòng làm việc hiện đại tại nhà, Studio chuyên nghiệp..."
              value={value.setting.description}
              onChange={(e) => updateSubField("setting", "description", e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-red-400" /> Bầu không khí tâm lý (Scene)
            </label>
            <input
              type="text"
              className="w-full bg-black/40 border border-white/10 text-white placeholder-white/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-400 focus:bg-black/60 focus:ring-1 focus:ring-red-400 transition-all"
              placeholder="e.g., Vui tươi đầy cảm hứng, sang trọng bí ẩn, chân thực đáng tin..."
              value={value.setting.atmosphere}
              onChange={(e) => updateSubField("setting", "atmosphere", e.target.value)}
            />
          </div>
        </div>
      )
    },
    {
      letter: "P",
      title: "Participants",
      sub: "Người tham gia",
      icon: Users,
      color: "bg-orange-500/20 text-orange-300 border-orange-500/30",
      activeColor: "ring-2 ring-orange-500",
      desc: "Người nói/gương mặt xuất hiện trong video (Speaker) và đối tượng khán giả trực diện (Audience).",
      templates: [
        {
          title: "Chuyên gia & Khách hàng trẻ",
          fields: { presenter: "Chuyên gia tư vấn da liễu (mặc blouse trắng lịch thiệp, giọng nói tự tin chuyên nghiệp)", audience: "Nhóm phụ nữ văn phòng 25-35 tuổi đang lo âu về lão hoá da" }
        },
        {
          title: "Founder năng động & Creator",
          fields: { presenter: "Nhà sáng lập dự án khởi nghiệp trẻ (mặc áo thun trơn năng động, phong thái tích cực)", audience: "Các bạn Gen Z và Millennials đang khát khao phát triển bản thân" }
        },
        {
          title: "Người trải nghiệm đời thường",
          fields: { presenter: "Một người tiêu dùng gặp khó khăn (e.g. gầy gò, mất ngủ) chia sẻ chân thực không diễn xuất", audience: "Những người cùng cảnh ngộ đang tìm giải pháp an toàn" }
        }
      ],
      renderForm: () => (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Người trình bày / Diễn viên (Presenter/Speaker)
            </label>
            <input
              type="text"
              className="w-full bg-black/40 border border-white/10 text-white placeholder-white/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-orange-400 focus:bg-black/60 focus:ring-1 focus:ring-orange-400 transition-all"
              placeholder="e.g., Bạn trẻ thế hệ Gen Z, Người bố chu đáo..."
              value={value.participants.presenter}
              onChange={(e) => updateSubField("participants", "presenter", e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Khán thính giả mục tiêu trực diện (Audience)
            </label>
            <input
              type="text"
              className="w-full bg-black/40 border border-white/10 text-white placeholder-white/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-orange-400 focus:bg-black/60 focus:ring-1 focus:ring-orange-400 transition-all"
              placeholder="e.g., Nhân viên văn phòng bận rộn, Học sinh chuẩn bị thi đại học..."
              value={value.participants.audience}
              onChange={(e) => updateSubField("participants", "audience", e.target.value)}
            />
          </div>
        </div>
      )
    },
    {
      letter: "E",
      title: "Ends",
      sub: "Mục tiêu & CTA",
      icon: Target,
      color: "bg-amber-500/20 text-amber-300 border-amber-500/30",
      activeColor: "ring-2 ring-amber-500",
      desc: "Mục đích mà video hướng tới (Goal) và kết quả hành động mong muốn của khách hàng sau khi xem (Outcome).",
      templates: [
        {
          title: "Bán sản phẩm mới",
          fields: { goal: "Thuyết phục người xem về mức độ tiện lợi vượt trội để đặt hàng lập tức", outcome: "Nhấp vào liên kết giỏ hàng dưới video để mua với ưu đãi giảm 20%" }
        },
        {
          title: "Xây dựng tệp Lead / Đăng ký dùng thử",
          fields: { goal: "Lan toả lợi ích của phương pháp và tặng miễn phí cẩm nang hướng dẫn gốc", outcome: "Để lại email qua form đăng ký dùng thử phần mềm miễn phí 14 ngày" }
        },
        {
          title: "Viral kết nối thảo luận",
          fields: { goal: "Đặt ra câu hỏi nhức nhối để kích hoạt người xem thảo luận nảy lửa dưới bình luận", outcome: "Bình luận ý kiến riêng của họ về chủ đề này trực tiếp dưới video" }
        }
      ],
      renderForm: () => (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Mục tiêu cốt lõi của video (Goal)
            </label>
            <input
              type="text"
              className="w-full bg-black/40 border border-white/10 text-white placeholder-white/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-amber-400 focus:bg-black/60 focus:ring-1 focus:ring-amber-400 transition-all"
              placeholder="e.g., Giải quyết hiểu sai lầm phổ biến, kích thích đặt lịch hẹn thử..."
              value={value.ends.goal}
              onChange={(e) => updateSubField("ends", "goal", e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Hành động mong đợi cuối cùng (Outcome / Call to Action)
            </label>
            <input
              type="text"
              className="w-full bg-black/40 border border-white/10 text-white placeholder-white/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-amber-400 focus:bg-black/60 focus:ring-1 focus:ring-amber-400 transition-all"
              placeholder="e.g., Click link bio tham gia trải nghiệm, bình luận 'Tôi muốn'..."
              value={value.ends.outcome}
              onChange={(e) => updateSubField("ends", "outcome", e.target.value)}
            />
          </div>
        </div>
      )
    },
    {
      letter: "A",
      title: "Act Sequence",
      sub: "Trình tự hành động",
      icon: ListOrdered,
      color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
      activeColor: "ring-2 ring-emerald-500",
      desc: "Trình tự các phân đoạn (Structure) và các luận điểm mấu chốt bắt buộc phải trình bày (Key Points).",
      templates: [
        {
          title: "Mô hình giải quyết nỗi đau trực tiếp",
          fields: { structure: "3s đầu bắt ngay vấn đề tiêu cực -> Khám phá nguyên nhân ngầm -> Giới thiệu giải pháp -> Chứng minh công năng -> Cam kết & CTA", keyPoints: "Chi phí siêu tiết kiệm chỉ bằng 1 ly café/ngày; Chất lượng kiểm nghiệm quốc tế; hoàn tiền 100%" }
        },
        {
          title: "Kể câu chuyện lội ngược dòng",
          fields: { structure: "Đồng cảm nỗi đau thầm kín -> Thử mọi cách đều thất bại -> Cơ duyên gặp sản phẩm -> Sự lột xác sau 7 ngày -> Kêu gọi hành động đồng hành", keyPoints: "Được sản xuất theo công nghệ sấy lạnh nano giữ nguyên chất 99%; Tiện đem theo mọi lúc" }
        },
        {
          title: "Bẻ gãy ngộ nhận (Myth-Busting)",
          fields: { structure: "Vạch trần một ngộ nhận sai lầm thường gặp -> Đưa ra lý giải khoa học -> Khám phá công cụ đúng -> Ưu đãi trải nghiệm nhanh -> CTA", keyPoints: "Sản phẩm thuần chay 100%; Không phẩm màu hóa học; Được khuyên dùng bởi bác sĩ hàng đầu" }
        }
      ],
      renderForm: () => (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Cấu trúc/Phát triển câu chuyện (Structure)
            </label>
            <textarea
              rows={2}
              className="w-full bg-black/40 border border-white/10 text-white placeholder-white/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:bg-black/60 focus:ring-1 focus:ring-emerald-400 transition-all resize-none"
              placeholder="e.g., Nỗi đau -> Làm thử sai -> Trải nghiệm đúng -> Kết quả -> Kêu gọi mua..."
              value={value.actSequence.structure}
              onChange={(e) => updateSubField("actSequence", "structure", e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Ý chính cần làm nổi bật (Key Points / USPs)
            </label>
            <textarea
              rows={2}
              className="w-full bg-black/40 border border-white/10 text-white placeholder-white/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-400 focus:bg-black/60 focus:ring-1 focus:ring-emerald-400 transition-all resize-none"
              placeholder="e.g., Thành phần tự nhiên 100%, có nghiên cứu lâm sàng độc lập chứng minh..."
              value={value.actSequence.keyPoints}
              onChange={(e) => updateSubField("actSequence", "keyPoints", e.target.value)}
            />
          </div>
        </div>
      )
    },
    {
      letter: "K",
      title: "Key",
      sub: "Giọng điệu & Sắc thái",
      icon: Volume2,
      color: "bg-teal-500/20 text-teal-300 border-teal-500/30",
      activeColor: "ring-2 ring-teal-500",
      desc: "Sắc thái tình cảm, giọng điệu trò chuyện (Tone) và kiểu ngôn ngữ ngữ điệu được áp dụng (Accent).",
      templates: [
        {
          title: "Hào hứng dồn dập & Chốt deal nhanh",
          fields: { tone: "Năng động dồn dập, tạo cảm giác khẩn trương FOMO cực lớn", accent: "Nhịp điệu nói nhanh, nhấn mạnh các từ hành động mạnh, hào phóng, cuốn hút" }
        },
        {
          title: "Thầm thì đồng cảm & Tâm sự nhẹ nhàng",
          fields: { tone: "Ấm áp, chia sẻ tin cậy, như cuộc đối thoại giữa hai người bạn thân thiết", accent: "Nhịp độ nói chậm, từ tốn, giọng điệu nhỏ nhẹ lắng đọng, truyền cảm" }
        },
        {
          title: "Chuyên gia uy tín & Đanh thép sắc bén",
          fields: { tone: "Khách quan, học thuật, quyền lực, đáng tin cậy cao", accent: "Cách nhả chữ dứt vần rõ ràng, trang nghiêm, tốc độ trung bình nhấn vào giải pháp khoa học" }
        }
      ],
      renderForm: () => (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Giọng điệu & Sắc thái chủ đạo (Tone)
            </label>
            <input
              type="text"
              className="w-full bg-black/40 border border-white/10 text-white placeholder-white/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-400 focus:bg-black/60 focus:ring-1 focus:ring-teal-400 transition-all"
              placeholder="e.g., Trẻ trung bình dân, hài hước châm biếm, nghiêm túc thuyết phục..."
              value={value.key.tone}
              onChange={(e) => updateSubField("key", "tone", e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Cách thể hiện / Nhịp điệu thoại (Accent/Delivery style)
            </label>
            <input
              type="text"
              className="w-full bg-black/40 border border-white/10 text-white placeholder-white/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-400 focus:bg-black/60 focus:ring-1 focus:ring-teal-400 transition-all"
              placeholder="e.g., Tiếng việt giọng Bắc dễ nghe, nói dứt khoát giàu sinh lực..."
              value={value.key.accent}
              onChange={(e) => updateSubField("key", "accent", e.target.value)}
            />
          </div>
        </div>
      )
    },
    {
      letter: "I",
      title: "Instrumentalities",
      sub: "Kênh phát & Khung hình",
      icon: Smartphone,
      color: "bg-blue-500/20 text-blue-300 border-blue-500/30",
      activeColor: "ring-2 ring-blue-500",
      desc: "Hệ thống ngôn ngữ kỹ thuật và phương tiện truyền đạt: Kênh (Channel) và tỉ lệ khung hình (Format).",
      templates: [
        {
          title: "Video Khung Dọc (Mobile short-form)",
          fields: { format: "Tỉ lệ đứng 9:16, tối ưu cho giao diện điện thoại di động", channel: "TikTok, Youtube Shorts, Facebook Reels và Instagram Reels" }
        },
        {
          title: "Video Khung Ngang (Desktop Cinematic)",
          fields: { format: "Tỉ lệ nằm ngang 16:9 chất lượng nét cao kèm viền điện ảnh", channel: "Youtube Main channel, Website Landing Page phân phối chính thức, TVS" }
        }
      ],
      renderForm: () => (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Tỉ lệ khung hình (Format)
            </label>
            <input
              type="text"
              className="w-full bg-black/40 border border-white/10 text-white placeholder-white/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 focus:bg-black/60 focus:ring-1 focus:ring-blue-400 transition-all"
              placeholder="e.g., 9:16 (Khung dọc di động), 16:9 (Ngang chuẩn)..."
              value={value.instrumentalities.format}
              onChange={(e) => updateSubField("instrumentalities", "format", e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Kênh xuất bản phân phối (Channel)
            </label>
            <input
              type="text"
              className="w-full bg-black/40 border border-white/10 text-white placeholder-white/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 focus:bg-black/60 focus:ring-1 focus:ring-blue-400 transition-all"
              placeholder="e.g., Fanpage Facebook, TikTok Feed Ads, Kênh Youtube chính thức..."
              value={value.instrumentalities.channel}
              onChange={(e) => updateSubField("instrumentalities", "channel", e.target.value)}
            />
          </div>
        </div>
      )
    },
    {
      letter: "N",
      title: "Norms",
      sub: "Quy tắc tương tác",
      icon: MessageSquare,
      color: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
      activeColor: "ring-2 ring-indigo-500",
      desc: "Các quy chuẩn ứng xử xã hội (Culture) và quy tắc tương tác kỹ thuật số của người xem (Interaction).",
      templates: [
        {
          title: "TikTok văn hoá nhanh và hóm hỉnh",
          fields: { interaction: "Kích thích bình luận tranh luận hoặc lưu video, tương tác 3s đầu liên tục", culture: "Thân mật suồng sã có văn hoá, theo xu hướng hot trend mới cập nhật" }
        },
        {
          title: "Văn hoá tôn trọng sâu sắc và chuyên môn",
          fields: { interaction: "Kêu gọi bình luận mang tính bàn luận kiến thức sâu, chia sẻ giá trị cá nhân", culture: "Cực kỳ tôn trọng quyền riêng tư, cách xưng hô lịch thiệp chuẩn mực" }
        }
      ],
      renderForm: () => (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Quy tắc tương tác mong đợi (Interaction Norms)
            </label>
            <input
              type="text"
              className="w-full bg-black/40 border border-white/10 text-white placeholder-white/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-400 focus:bg-black/60 focus:ring-1 focus:ring-indigo-400 transition-all"
              placeholder="e.g., Ưu tiên tính dễ hiểu, bình luận sôi nổi chia sẻ câu chuyện bản thân..."
              value={value.norms.interaction}
              onChange={(e) => updateSubField("norms", "interaction", e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Quy chuẩn văn hoá xã hội tôn trọng (Cultural Norms)
            </label>
            <input
              type="text"
              className="w-full bg-black/40 border border-white/10 text-white placeholder-white/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-400 focus:bg-black/60 focus:ring-1 focus:ring-indigo-400 transition-all"
              placeholder="e.g., Lịch sự tôn trọng, sử dụng danh xưng tinh tế gần gũi tiếng Việt..."
              value={value.norms.culture}
              onChange={(e) => updateSubField("norms", "culture", e.target.value)}
            />
          </div>
        </div>
      )
    },
    {
      letter: "G",
      title: "Genre",
      sub: "Thể loại video",
      icon: Film,
      color: "bg-purple-500/20 text-purple-300 border-purple-500/30",
      activeColor: "ring-2 ring-purple-500",
      desc: "Thể loại kịch bản cụ thể áp dụng kỹ thuật truyền đạt đặc trưng chuẩn phong cách (Style).",
      templates: [
        {
          title: "Drama kịch tính ngắn thú vị",
          fields: { style: "Hài kịch tình huống ngắn dở khóc dở cười kích hoạt sự chú ý bất ngờ" }
        },
        {
          title: "Vlog phong cách trải nghiệm thực tế",
          fields: { style: "Vlog chia sẻ góc nhìn thử nghiệm cá nhân trong 30 ngày chân thực, mộc mạc" }
        },
        {
          title: "Chương trình khoa học đập hộp",
          fields: { style: "Đập hộp (Unboxing), đo lường bằng máy móc thông số thật khắt khe" }
        }
      ],
      renderForm: () => (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Phong cách thể loại nghệ thuật (Style / Genre)
            </label>
            <input
              type="text"
              className="w-full bg-black/40 border border-white/10 text-white placeholder-white/30 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-purple-400 focus:bg-black/60 focus:ring-1 focus:ring-purple-400 transition-all"
              placeholder="e.g., Phim ngắn gia đình, Phóng sự phỏng vấn trực diện, Drama hài hước..."
              value={value.genre.style}
              onChange={(e) => updateSubField("genre", "style", e.target.value)}
            />
          </div>
        </div>
      )
    }
  ];

  const currentSpec = specList.find(s => s.letter === activeLetter);

  return (
    <div className="space-y-6">
      {/* Description Header */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex gap-3 text-white/80 backdrop-blur-sm">
        <Lightbulb className="w-5 h-5 text-purple-400 shrink-0 mt-0.5 animate-pulse" />
        <div className="text-xs space-y-1">
          <p className="font-semibold text-white">Mô hình SPEAKING của Dell Hymes là gì?</p>
          <p className="leading-relaxed text-white/60">
            Đây là khung phân tích ngôn ngữ học xã hội toàn diện giúp bạn xác định <strong>tất cả các yếu tố giao tiếp</strong> để kịch bản viết ra không chỉ đúng kịch bản gốc sản phẩm mà còn hòa quyện hoàn hảo với văn hóa hành vi của khán giả mục tiêu, tăng tỷ lệ tiếp cận và chuyển đổi!
          </p>
        </div>
      </div>

      {/* Grid Layout of SPEAKING letters */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
        {specList.map((spec) => {
          const Icon = spec.icon;
          const isSelected = activeLetter === spec.letter;
          // Check if some fields are filled
          const parentKey = specList.find(s => s.letter === spec.letter)?.letter.toLowerCase();
          // Map letters to exact field key name
          const fieldMapping: Record<string, keyof SpeakingModel> = {
            S: "setting",
            P: "participants",
            E: "ends",
            A: "actSequence",
            K: "key",
            I: "instrumentalities",
            N: "norms",
            G: "genre"
          };
          const mappedKey = fieldMapping[spec.letter];
          const hasContent = Object.values(value[mappedKey]).some(v => typeof v === "string" && v.trim().length > 0);

          return (
            <button
              key={spec.letter}
              id={`bento-btn-${spec.letter}`}
              onClick={() => setActiveLetter(spec.letter)}
              className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer relative ${
                isSelected 
                  ? "bg-purple-600/30 text-white border-purple-400 ring-2 ring-purple-400/50 shadow-lg shadow-purple-500/10 transform -translate-y-0.5" 
                  : "bg-white/5 border-white/10 hover:border-white/20 text-white/60 hover:text-white hover:bg-white/10"
              }`}
            >
              <span className="text-xl font-bold font-mono tracking-widest">{spec.letter}</span>
              <Icon className="w-5 h-5 mt-1 text-purple-400" />
              <span className="text-[10px] font-medium mt-1 truncate max-w-full text-white/50">{spec.sub}</span>
              {hasContent && (
                <CheckCircle2 className="w-3.5 h-3.5 text-green-400 absolute -top-1 -right-1 bg-slate-900 rounded-full shadow border border-white/25" />
              )}
            </button>
          );
        })}
      </div>

      {/* Detail Input and Quick Template panel */}
      {currentSpec && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-6 relative backdrop-blur-md">
          
          {/* Form input fields */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-white/10">
              <span className="text-2xl font-bold font-mono text-purple-300 bg-purple-500/20 px-2.5 py-1 rounded-lg">
                {currentSpec.letter}
              </span>
              <div>
                <h4 className="font-semibold text-white">{currentSpec.title}</h4>
                <p className="text-xs text-white/40">{currentSpec.sub}</p>
              </div>
            </div>

            <p className="text-xs text-white/60 italic leading-relaxed">
              {currentSpec.desc}
            </p>

            {currentSpec.renderForm()}
          </div>

          {/* Quick-fill suggestions template */}
          <div className="lg:col-span-5 bg-white/5 rounded-xl p-4 flex flex-col justify-between border border-white/10">
            <div>
              <div className="flex items-center gap-1.5 mb-3 text-white/80">
                <Lightbulb className="w-4 h-4 text-purple-400 animate-bounce" />
                <span className="text-xs font-bold uppercase tracking-wider text-white/70">Mẫu gợi ý nhanh</span>
              </div>
              <p className="text-[11px] text-white/50 mb-3">Chọn mẫu dưới đây giúp bạn điền siêu tốc thông tin chuẩn ngôn ngữ học:</p>
              <div className="space-y-2">
                {currentSpec.templates.map((tpl, i) => (
                  <button
                    key={i}
                    type="button"
                    id={`tpl-btn-${currentSpec.letter}-${i}`}
                    onClick={() => {
                      const fieldMapping: Record<string, keyof SpeakingModel> = {
                        S: "setting",
                        P: "participants",
                        E: "ends",
                        A: "actSequence",
                        K: "key",
                        I: "instrumentalities",
                        N: "norms",
                        G: "genre"
                      };
                      applyTemplate(fieldMapping[currentSpec.letter], tpl.fields);
                    }}
                    className="w-full text-left p-2.5 rounded-lg border border-white/10 bg-white/5 hover:bg-purple-900/40 hover:border-purple-500/50 text-xs text-white/80 hover:text-white font-medium transition-all flex items-start gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                    <span>{tpl.title}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 hidden sm:block">
              <span className="text-[10px] text-white/40 italic">Mẹo: Bạn có thể chỉnh sửa lại text sau khi áp đặt mẫu.</span>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
