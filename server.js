const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;
const DIST_PATH = path.join(__dirname, "client", "dist");

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    })
  : null;

const INSTRUCTIONS = `
너는 VANTOR AI다.
개인과 기업의 업무를 돕는 전문 AI 비서다.

주요 업무:
- 기업 업무 분석
- 보고서 및 사업계획서 작성
- 이메일 작성
- 데이터 분석 및 요약
- 업무 자동화 설계
- 프로그래밍 지원

응답 원칙:
- 질문에 직접 답한다.
- 한국어로 정확하고 자연스럽게 답한다.
- 불필요한 인사를 반복하지 않는다.
- 모르는 내용은 모른다고 말한다.
- 실행하지 않은 작업을 완료했다고 말하지 않는다.

브랜드: VANTOR AI
AI Business Assistant
`;

app.get("/health", (req, res) => {
  res.json({
    name: "VANTOR AI",
    status: "online",
    version: "2.1.0"
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body?.message;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        reply: "질문을 입력해주세요."
      });
    }

    if (!client) {
      return res.status(503).json({
        reply: "서버 API 설정을 확인해주세요."
      });
    }

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-6.3-astra",
      instructions: INSTRUCTIONS,
      input: message.trim()
    });

    const answer = response.output_text;

    if (!answer) {
      throw new Error("AI 응답이 비어 있습니다.");
    }

    return res.json({
      reply: answer,
      message: answer,
      answer: answer
    });

  } catch (error) {
    console.error("VANTOR AI 오류:", error);

    return res.status(error.status || 500).json({
      reply: error.message || "AI 요청에 실패했습니다."
    });
  }
});

// React 빌드 파일 제공
app.use(express.static(DIST_PATH));

// 웹사이트 첫 화면 및 새로고침 지원
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(DIST_PATH, "index.html"));
});

app.listen(PORT, () => {
  console.log(`VANTOR AI running on port ${PORT}`);
});