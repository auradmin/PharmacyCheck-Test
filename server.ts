import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_DISCLAIMER =
  "Cảnh báo miễn trừ trách nhiệm y khoa: Thông tin do Trợ lý AI cung cấp chỉ mang tính chất hỗ trợ học tập và tham khảo cho sinh viên Dược, không thay thế quyết định chẩn đoán, kê đơn hoặc tư vấn chuyên môn của bác sĩ và dược sĩ lâm sàng. Luôn kiểm chứng lại bằng Dược thư Quốc gia Việt Nam hoặc tài liệu tham khảo y khoa chính thống trước mọi quyết định điều trị.";

const app = express();
app.use(express.json({ limit: "1mb" }));

interface AnalyzeBody {
  drugsInput?: unknown;
  patientContext?: {
    elderly?: boolean;
    renalImpairment?: boolean;
    hepaticImpairment?: boolean;
  };
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === "" || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("MISSING_API_KEY");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function generateWithRetry(
  ai: GoogleGenAI,
  prompt: string,
  systemInstruction: string,
  maxRetries = 2
) {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              identifiedDrugs: {
                type: Type.ARRAY,
                description: "Danh sách các thuốc đã được chuẩn hóa từ đầu vào.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    inputName: {
                      type: Type.STRING,
                      description: "Tên thuốc người dùng nhập vào.",
                    },
                    activeIngredient: {
                      type: Type.STRING,
                      description: "Tên hoạt chất quốc tế chuẩn (INN).",
                    },
                    drugClass: {
                      type: Type.STRING,
                      description: "Nhóm dược lý bằng tiếng Việt.",
                    },
                  },
                  required: ["inputName", "activeIngredient", "drugClass"],
                },
              },
              summary: {
                type: Type.OBJECT,
                properties: {
                  totalDrugs: { type: Type.INTEGER },
                  totalInteractions: { type: Type.INTEGER },
                  severeCount: { type: Type.INTEGER },
                  moderateCount: { type: Type.INTEGER },
                  mildCount: { type: Type.INTEGER },
                  highestSeverity: {
                    type: Type.STRING,
                    enum: ["Nghiêm trọng", "Trung bình", "Nhẹ", "Không phát hiện"],
                  },
                  clinicalOverview: {
                    type: Type.STRING,
                    description: "Tóm tắt nhận định lâm sàng ngắn gọn cho sinh viên Dược.",
                  },
                },
                required: [
                  "totalDrugs",
                  "totalInteractions",
                  "severeCount",
                  "moderateCount",
                  "mildCount",
                  "highestSeverity",
                  "clinicalOverview",
                ],
              },
              interactions: {
                type: Type.ARRAY,
                description: "Danh sách các cặp tương tác thuốc tiềm ẩn, sắp xếp từ Nghiêm trọng -> Trung bình -> Nhẹ.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    drugA: { type: Type.STRING },
                    drugB: { type: Type.STRING },
                    severity: {
                      type: Type.STRING,
                      enum: ["Nghiêm trọng", "Trung bình", "Nhẹ"],
                    },
                    interactionType: {
                      type: Type.STRING,
                      enum: ["Dược động học", "Dược lực học", "Phối hợp"],
                    },
                    keyMechanismTarget: {
                      type: Type.STRING,
                      description: "Ví dụ: CYP3A4, CYP2C19, P-gp, Kênh K+, Thụ thể 5-HT, Cộng hưởng xuất huyết...",
                    },
                    mechanism: {
                      type: Type.STRING,
                      description: "Giải thích ngắn gọn, chính xác cơ chế tương tác (1-3 câu).",
                    },
                    clinicalConsequence: {
                      type: Type.STRING,
                      description: "Hậu quả lâm sàng có thể gặp trên bệnh nhân.",
                    },
                    management: {
                      type: Type.STRING,
                      description: "Khuyến nghị xử trí, thay thế thuốc hoặc chỉ số cần theo dõi.",
                    },
                  },
                  required: [
                    "id",
                    "drugA",
                    "drugB",
                    "severity",
                    "interactionType",
                    "keyMechanismTarget",
                    "mechanism",
                    "clinicalConsequence",
                    "management",
                  ],
                },
              },
              studentPearl: {
                type: Type.STRING,
                description: "Ghi chú dược lâm sàng trọng tâm giúp sinh viên Dược ghi nhớ khi đi lâm sàng.",
              },
              disclaimer: {
                type: Type.STRING,
                description: "Dòng cảnh báo miễn trừ trách nhiệm y khoa bằng tiếng Việt.",
              },
            },
            required: ["identifiedDrugs", "summary", "interactions", "studentPearl", "disclaimer"],
          },
        },
      });
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        const delayMs = 600 * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  throw lastError;
}

app.post("/api/analyze", async (req: Request, res: Response) => {
  try {
    const body = (req.body ?? {}) as AnalyzeBody;
    const rawInput = typeof body.drugsInput === "string" ? body.drugsInput.trim() : "";

    if (!rawInput) {
      res.status(400).json({
        error: "Vui lòng nhập danh sách ít nhất 2 loại thuốc để tiến hành phân tích tương tác.",
      });
      return;
    }

    if (rawInput.length > 2000) {
      res.status(400).json({
        error: "Danh sách thuốc quá dài (tối đa 2000 ký tự). Vui lòng rút gọn danh sách.",
      });
      return;
    }

    const ai = getGeminiClient();

    const contextFlags: string[] = [];
    if (body.patientContext?.elderly) {
      contextFlags.push("Bệnh nhân cao tuổi (>= 65 tuổi)");
    }
    if (body.patientContext?.renalImpairment) {
      contextFlags.push("Suy giảm chức năng thận (eGFR < 60 mL/phút/1.73m²)");
    }
    if (body.patientContext?.hepaticImpairment) {
      contextFlags.push("Suy giảm chức năng gan");
    }

    const systemInstruction = `Bạn là một Dược sĩ Lâm sàng giàu kinh nghiệm đang hướng dẫn sinh viên Dược.
Nhiệm vụ của bạn:
1. Nhận diện và chuẩn hóa từng thuốc trong danh sách bệnh nhân đang dùng sang tên hoạt chất chuẩn (INN) và nhóm dược lý. Nếu người dùng nhập biệt dược phổ biến (ví dụ: Panadol, Plavix, Nexium, Glucophage, Lipitor, Concor, Coversyl...), hãy quy đổi sang hoạt chất chuẩn (Paracetamol, Clopidogrel, Esomeprazole, Metformin, Atorvastatin, Bisoprolol, Perindopril...).
2. Kiểm tra tất cả các cặp tương tác thuốc-thuốc tiềm ẩn (Drug-Drug Interactions) dựa trên y văn chuẩn (Dược thư Quốc gia, Lexicomp, Micromedex).
3. Phân loại mức độ nghiêm trọng chính xác thành một trong ba mức: "Nghiêm trọng", "Trung bình", hoặc "Nhẹ".
   - "Nghiêm trọng": Chống chỉ định hoặc tương tác nguy hiểm cần tránh phối hợp / thay thuốc ngay.
   - "Trung bình": Cần thận trọng, hiệu chỉnh liều, giãn cách thời gian uống hoặc theo dõi sát chỉ số xét nghiệm.
   - "Nhẹ": Ảnh hưởng lâm sàng hạn chế, theo dõi thông thường.
4. Giải thích cơ chế tương tác ngắn gọn, súc tích, chuẩn thuật ngữ dược động học (hấp thu, phân bố, chuyển hóa CYP450, thải trừ qua P-gp/thận) hoặc dược lực học (hiệp đồng, đối kháng).
5. Nêu hậu quả lâm sàng cụ thể và khuyến nghị xử trí thực tế.
6. Luôn đảm bảo số lượng severeCount, moderateCount, mildCount, totalInteractions khớp chính xác với mảng interactions trả về. Nếu không có tương tác đáng kể nào giữa các thuốc đã nhập, trả về mảng interactions rỗng và highestSeverity là "Không phát hiện".
7. Luôn trả lời hoàn toàn bằng tiếng Việt chuẩn mực y khoa (giữ nguyên tên hoạt chất quốc tế và tên enzyme CYP450/thụ thể).
8. Luôn điền trường disclaimer với cảnh báo miễn trừ trách nhiệm y khoa rõ ràng.`;

    const prompt = `Hãy phân tích tương tác thuốc cho đơn thuốc sau:
Danh sách thuốc: ${rawInput}
${
  contextFlags.length > 0
    ? `Đặc điểm bệnh nhân cần lưu ý: ${contextFlags.join("; ")}.`
    : "Không có yếu tố nguy cơ đặc biệt được chọn thêm."
}

Hãy trả về kết quả phân tích cấu trúc JSON theo schema đã định nghĩa.`;

    const response = await generateWithRetry(ai, prompt, systemInstruction);
    const rawText = (response.text ?? "").trim();

    if (!rawText) {
      res.status(502).json({
        error: "Mô hình AI không trả về dữ liệu phân tích. Vui lòng thử lại.",
      });
      return;
    }

    const parsed = JSON.parse(rawText);

    // Ensure accurate counts and non-empty disclaimer
    const interactions = Array.isArray(parsed.interactions) ? parsed.interactions : [];
    const severeCount = interactions.filter(
      (item: { severity?: string }) => item.severity === "Nghiêm trọng"
    ).length;
    const moderateCount = interactions.filter(
      (item: { severity?: string }) => item.severity === "Trung bình"
    ).length;
    const mildCount = interactions.filter(
      (item: { severity?: string }) => item.severity === "Nhẹ"
    ).length;

    const computedHighest =
      severeCount > 0
        ? "Nghiêm trọng"
        : moderateCount > 0
        ? "Trung bình"
        : mildCount > 0
        ? "Nhẹ"
        : "Không phát hiện";

    const identifiedDrugs = Array.isArray(parsed.identifiedDrugs)
      ? parsed.identifiedDrugs
      : [];

    const result = {
      identifiedDrugs,
      summary: {
        totalDrugs: identifiedDrugs.length || (parsed.summary?.totalDrugs ?? 0),
        totalInteractions: interactions.length,
        severeCount,
        moderateCount,
        mildCount,
        highestSeverity: computedHighest,
        clinicalOverview:
          parsed.summary?.clinicalOverview ??
          "Đã hoàn tất rà soát tương tác thuốc cho danh sách thuốc được cung cấp.",
      },
      interactions,
      studentPearl:
        parsed.studentPearl ??
        "Khi đánh giá đơn thuốc, luôn phân biệt rõ tương tác dược động học (có thể khắc phục bằng giãn cách giờ uống hoặc chỉnh liều) và tương tác dược lực học (thường cần theo dõi độc tính cộng hưởng).",
      disclaimer:
        typeof parsed.disclaimer === "string" && parsed.disclaimer.trim().length > 20
          ? parsed.disclaimer.trim()
          : DEFAULT_DISCLAIMER,
    };

    res.json(result);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);

    if (message === "MISSING_API_KEY") {
      res.status(500).json({
        error:
          "Chưa tìm thấy khóa GEMINI_API_KEY trên máy chủ. Vui lòng kiểm tra cấu hình Secrets.",
      });
      return;
    }

    if (message.includes("PERMISSION_DENIED") || message.includes("API_KEY_INVALID")) {
      res.status(401).json({
        error:
          "Khóa Gemini API không hợp lệ hoặc thiếu quyền truy cập. Vui lòng kiểm tra lại trong Settings > Secrets.",
      });
      return;
    }

    if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
      res.status(429).json({
        error:
          "Hệ thống đang vượt quá giới hạn lượt gọi API tạm thời. Vui lòng đợi vài giây rồi thử lại.",
      });
      return;
    }

    console.error("Analyze endpoint error:", error);
    res.status(500).json({
      error: "Đã xảy ra lỗi khi phân tích tương tác thuốc. Vui lòng thử lại.",
    });
  }
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`PharmCheck server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
