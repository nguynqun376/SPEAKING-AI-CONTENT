import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Force JSON body parsing
app.use(express.json());

// Initialize Gemini client with proper telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Helper utility to sleep
const waitMs = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Robust fallback generator wrapper to handle model selection cleanly
async function generateContentWithFallback(prompt: string, config: any) {
  const models = ["gemini-3.1-flash-lite", "gemini-flash-latest", "gemini-3.5-flash"];
  let lastError: any = null;

  for (const model of models) {
    try {
      console.log(`[Gemini Request] Attempting with model: ${model}`);
      
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config,
      });

      if (response && response.text) {
        console.log(`[Gemini Success] Completed using model: ${model}`);
        return response;
      }
      
      throw new Error(`Empty response text returned from model: ${model}`);
    } catch (err: any) {
      lastError = err;
      const errStr = String(err.message || err || "").toLowerCase();
      console.warn(`[Gemini Warning] Model ${model} failed:`, errStr);
    }
  }

  // All attempts failed
  throw lastError || new Error("Quá tải hệ thống! Tất cả các kênh xử lý kịch bản Gemini đều đang bận rộn. Vui lòng thử lại sau giây lát.");
}

// Dedicated API endpoint to call Gemini models
app.post("/api/generate-scripts", async (req, res) => {
  try {
    const { productName, targetAudience, videoGoal, speakingModel } = req.body;

    if (!productName || !videoGoal || !speakingModel) {
      res.status(400).json({ error: "Missing required fields for generation." });
      return;
    }

    const { setting, participants, ends, actSequence, key, instrumentalities, norms, genre } = speakingModel;

    // Build the instruction prompt based on Dell Hymes SPEAKING model
    const prompt = `
Bạn là một chuyên gia sáng tạo nội dung và đạo diễn video marketing hàng đầu châu Á. 
Hãy sử dụng phương pháp phân tích dân tộc học giao tiếp SPEAKING của nhà ngôn ngữ học Dell Hymes để thiết kế 1 bản Master Prompt và viết 3 phương án kịch bản video quảng cáo khác nhau cho sản phẩm sau đây:

THÔNG TIN SẢN PHẨM & MỤC TIÊU:
- Tên sản phẩm/dịch vụ: "${productName}"
- Đối tượng khách hàng mục tiêu: "${targetAudience || "Chung"}"
- Mục tiêu cốt lõi của video: "${videoGoal}"

MÔ HÌNH PHÂN TÍCH DELL HYMES SPEAKING CỤ THỂ:
1. S (Setting/Scene - Bối cảnh & Không gian tâm lý): 
   - Địa điểm/Không gian: "${setting?.description || "Không chỉ định"}"
   - Không khí tâm lý/Bầu không khí: "${setting?.atmosphere || "Năng lượng, hiện đại"}"
2. P (Participants - Người tham gia):
   - Người diễn thuyết/Nhân vật chính xuất hiện: "${participants?.presenter || "Người chia sẻ hoặc KOL phù hợp"}"
   - Người nghe/Khán thính giả mục tiêu: "${participants?.audience || "Khách hàng mục tiêu"}"
3. E (Ends - Mục đích & Kết quả):
   - Mục tiêu cuối cùng: "${ends?.goal || "Thu hút sự quan tâm tối đa"}"
   - Hành động mong muốn từ người xem (CTA): "${ends?.outcome || "Click link, mua hàng"}"
4. A (Act Sequence - Trình tự hành động):
   - Cấu trúc kịch bản mong muốn: "${actSequence?.structure || "Hook -> Trải nghiệm -> Giải pháp -> CTA"}"
   - Các điểm mấu chốt/Ý chính bắt buộc có: "${actSequence?.keyPoints || "Các tính năng đặc sắc của sản phẩm"}"
5. K (Key - Giọng điệu & Sắc thái giao tiếp):
   - Giọng điệu chủ đạo: "${key?.tone || "Hào hứng, thuyết phục"}"
   - Cách diễn đạt/Tốc độ: "${key?.accent || "Tự nhiên, dứt khoát, tiếng Việt tiêu chuẩn"}"
6. I (Instrumentalities - Phương tiện giao tiếp):
   - Định dạng khung hình: "${instrumentalities?.format || "Khung dọc 9:16 (TikTok/Reels)"}"
   - Kênh phân phối chính: "${instrumentalities?.channel || "TikTok & Reels"}"
7. N (Norms - Quy chuẩn ứng xử & Quy tắc tương tác):
   - Kiểu tương tác mong đợi: "${norms?.interaction || "Tương tác nhanh, kích thích bình luận, giữ chân người xem 3s đầu"}"
   - Quy chuẩn văn hóa/vực sâu: "${norms?.culture || "Thân thiện, gần gũi, không sáo rỗng"}"
8. G (Genre - Thể loại kịch bản):
   - Phong cách cụ thể: "${genre?.style || "Vlog chia sẻ chân thực hoặc Kịch tính/Hài hước ngắn"}"

Yêu Cầu Đầu Ra:
1. Tạo một "Master Prompt" bằng tiếng Việt thật chuyên nghiệp. Master prompt này mô tả chi tiết cách cấu hình AI để sinh ra kịch bản video dựa trên các dữ liệu SPEAKING ở trên, giúp người dùng có thể tái sử dụng prompt này trên các chatbot AI khác.
2. Viết 3 kịch bản chi tiết bằng tiếng Việt tương ứng với 3 phong cách khác nhau để người dùng lựa chọn. Yêu cầu kịch bản PHẢI THẬT DÀI, cực kỳ chi tiết, nhiều lời thoại đầy đủ (đạt khoảng 250 - 400 từ cho phần 'body' - nội dung chính), tuyệt đối không tóm tắt hay viết chung chung kiểu phác thảo. Kịch bản phải đủ dài để đọc liên tục khoảng 1 - 2 phút, lời thoại có hồn, hấp dẫn, sắc sảo:
   - Kịch bản 1: "TikTok Trending (Có chiều sâu & Cực kỳ lôi cuốn)" - Tối ưu hành vi lướt nhanh của mạng xã hội nhưng vẫn cung cấp đầy đủ thông tin chi tiết, nhịp độ nhanh, tạo tò mò cực lớn trong 3 giây đầu, lời thoại dí dỏm, thông minh và có tính lan truyền cao.
   - Kịch bản 2: "Storytelling (Kể chuyện dài & Chạm sâu cảm xúc)" - Xây dựng cốt truyện cụ thể, có nhân vật rõ ràng, có tình huống mâu thuẫn/khó khăn chân thực kéo dài phát triển tâm lý, và sản phẩm đóng vai trò là giải pháp giải cứu (Hero) có chiều sâu, lời thoại lắng đọng chạm sâu tới nỗi đau của khách hàng.
   - Kịch bản 3: "Expert Review (Chuyên gia & Thuyết phục khoa học chi tiết)" - Đưa ra các lập luận uy tín, đi sâu vào phân tích giá trị lý tính, phân tích rõ ràng cơ chế khoa học, thông số tính năng, mang tính thuyết phục cao bằng dẫn chứng so sánh cụ thể và chuyên nghiệp.

Sử dụng mô hình "gemini-3.5-flash" để xử lý phản hồi nhanh và tối ưu cấu trúc JSON.
`;

    const response = await generateContentWithFallback(prompt, {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          generatedPrompt: {
            type: Type.STRING,
            description: "A comprehensive, beautifully structured Master Prompt in Vietnamese, which captures all Dell Hymes SPEAKING criteria for generating marketing video scripts.",
          },
          scripts: {
            type: Type.ARRAY,
            description: "An array containing exactly 3 detailed script options reflecting the requested styles.",
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                type: { type: Type.STRING },
                title: { type: Type.STRING },
                hook: { type: Type.STRING },
                body: { type: Type.STRING },
                callToAction: { type: Type.STRING },
                visualCues: { type: Type.STRING },
              },
              required: ["id", "type", "title", "hook", "body", "callToAction", "visualCues"],
            },
          },
        },
        required: ["generatedPrompt", "scripts"],
      },
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("Missing response text from Gemini API.");
    }

    const result = JSON.parse(textOutput.trim());
    res.json(result);
  } catch (err: any) {
    console.error("Gemini API Error in backend:", err);
    res.status(500).json({ error: err.message || "Lỗi xử lý sinh kịch bản." });
  }
});

// Configure Vite or Static Bundle Assets based on environment
async function init() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode serving static assets...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server running on http://localhost:${PORT}`);
  });
}

init().catch((err) => {
  console.error("Fatal server startup error:", err);
});
