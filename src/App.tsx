/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import { AnimatePresence } from "motion/react";
import { 
  Info, 
  Sparkles
} from "lucide-react";
import { STAGES, QUESTIONS, STUDY_GUIDES, generatePersonaScores } from "./data";
import { DiagnosticResult, AnswerState } from "./types";
import LandingPage from "./components/LandingPage";
import ChatPanel from "./components/ChatPanel";
import DiagnosticDashboard from "./components/DiagnosticDashboard";

export default function App() {
  // --- 상태 관리 ---
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem("user_gemini_api_key") || "");
  const [isKeyVerified, setIsKeyVerified] = useState<boolean>(false);

  // Verify the saved key on mount
  useEffect(() => {
    const savedKey = localStorage.getItem("user_gemini_api_key");
    if (savedKey) {
      fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${savedKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: "ping" }] }],
          }),
        }
      )
        .then((res) => {
          if (res.ok) {
            setIsKeyVerified(true);
          } else {
            setIsKeyVerified(false);
          }
        })
        .catch(() => {
          setIsKeyVerified(true); // Default to true on offline network block to avoid lockouts
        });
    }
  }, []);

  const [messages, setMessages] = useState<{ 
    sender: "coach" | "user"; 
    text: string; 
    isSystem?: boolean; 
    isQuestion?: boolean; 
    questionIndex?: number; 
    isResult?: boolean; 
    resultData?: DiagnosticResult 
  }[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(-1); // -1: 대기/시작 전, 0~41: 문항 진행, 42: 완료
  const [answers, setAnswers] = useState<AnswerState>({});
  const [inputVal, setInputVal] = useState<string>("");
  const [diagnosticResult, setDiagnosticResult] = useState<DiagnosticResult | null>(null);
  
  // UI 뷰 옵션
  const [showLandingPage, setShowLandingPage] = useState<boolean>(true);
  const [showDashboard, setShowDashboard] = useState<boolean>(false);
  const [dashboardTab, setDashboardTab] = useState<"overview" | "stage" | "detail" | "roadmap" | "compare">("overview");
  const [selectedDetailStage, setSelectedDetailStage] = useState<number>(0);
  
  // 가상 페르소나 설명 저장용
  const [activePersona, setActivePersona] = useState<string | null>(null);

  // 점수 히스토리 기록 상태 (로컬 스토리지 연동)
  const [scoreHistory, setScoreHistory] = useState<{ id: string; date: string; score: number; level: string; name: string }[]>(() => {
    try {
      const saved = localStorage.getItem("ai_digital_audit_score_history");
      if (saved) {
        return JSON.parse(saved);
      } else {
        const defaultSeeds = [
          { id: "seed-1", date: "05.12 14:20", score: 28, level: "초급", name: "김길동 (사용자)" },
          { id: "seed-2", date: "06.01 10:15", score: 39, level: "초급", name: "김길동 (사용자)" }
        ];
        localStorage.setItem("ai_digital_audit_score_history", JSON.stringify(defaultSeeds));
        return defaultSeeds;
      }
    } catch (e) {
      console.error(e);
      return [
        { id: "seed-1", date: "05.12 14:20", score: 28, level: "초급", name: "김길동 (사용자)" },
        { id: "seed-2", date: "06.01 10:15", score: 39, level: "초급", name: "김길동 (사용자)" }
      ];
    }
  });

  const saveScoreToHistory = (score: number, level: string, persona: string | null) => {
    const now = new Date();
    const formattedDate = `${String(now.getMonth() + 1).padStart(2, "0")}.${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    
    const newRecord = {
      id: Date.now().toString(),
      date: formattedDate,
      score,
      level,
      name: persona ? `${persona}` : "김길동 (사용자)"
    };

    setScoreHistory(prev => {
      if (prev.length > 0) {
        const last = prev[prev.length - 1];
        if (last.score === score && last.name === newRecord.name && last.date === newRecord.date) {
          return prev;
        }
      }
      const updated = [...prev, newRecord];
      try {
        localStorage.setItem("ai_digital_audit_score_history", JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  // 라인 차트 마우스 오버 상태 관리용
  const [hoveredTrendIdx, setHoveredTrendIdx] = useState<number | null>(null);

  // --- 초기 시작 인사 출력 ---
  useEffect(() => {
    initCoachWelcome();
  }, []);

  const initCoachWelcome = () => {
    setCurrentQuestionIndex(-1);
    setAnswers({});
    setDiagnosticResult(null);
    setActivePersona(null);
    setMessages([
      {
        sender: "coach",
        text: `안녕하세요! 👋 AI 디지털 역량 자가진단을 시작합니다.

이 진단은 실제 경험을 기준으로 솔직하게 평가하는 방식이에요.
어려운 용어가 나와도 걱정 마세요. 각 질문마다 쉬운 설명을 함께 드릴게요.
잘 모르는 단어가 있으면 "이게 뭐예요?"라고 물어보셔도 됩니다.

📋 총 42문항 (6단계 × 7문항)
⏱  소요 시간: 약 5~7분
🎯 점수 기준:
   1점 — 안 해봤어요 / 잘 몰라요
   2점 — 한두 번 시도, 도움 받음
   3점 — 몇 번 해봤지만 아직 서툼
   4점 — 여러 번 잘 해냄
   5점 — 자주 하고, 남에게 설명도 가능

안 해봤거나 모르는 건 솔직하게 1점을 고르는 게 가장 정확한 진단이에요. 전혀 부끄러운 일이 아니에요!
진행 도중 "그만"이나 "결과 보여줘"를 입력하면 그때까지의 결과를 보여드려요.

준비되셨으면 "시작" 또는 "1"을 입력해 주세요!`
      }
    ]);
  };

  // --- 핵심 계산 규칙 구현 ---
  const calculateResult = (currentAnswers: AnswerState, isStoppedEarly: boolean): DiagnosticResult => {
    const stageScores = new Array(6).fill(0);
    const answeredCount = Object.keys(currentAnswers).length;
    const finalAnswers: { [qId: string]: number } = {};
    const originalAnswers = { ...currentAnswers };

    // 각 단계(0~5)별 계산
    for (let sIdx = 0; sIdx < 6; sIdx++) {
      const stageQs = QUESTIONS.filter(q => q.stageIndex === sIdx);
      const stageQIds = stageQs.map(q => q.id);
      const answeredStageQs = stageQIds.filter(id => currentAnswers[id] !== undefined);
      
      if (answeredStageQs.length > 0) {
        const sum = answeredStageQs.reduce((acc, id) => acc + currentAnswers[id], 0);
        const avg = sum / answeredStageQs.length;
        
        stageQs.forEach(q => {
          if (currentAnswers[q.id] !== undefined) {
            finalAnswers[q.id] = currentAnswers[q.id];
          } else {
            finalAnswers[q.id] = parseFloat(avg.toFixed(2));
          }
        });
      } else {
        stageQs.forEach(q => {
          finalAnswers[q.id] = 1;
        });
      }

      const finalSum = stageQs.reduce((acc, q) => acc + finalAnswers[q.id], 0);
      stageScores[sIdx] = Math.round((finalSum / 35) * 100);
    }

    const overallScore = Math.round(stageScores.reduce((acc, score) => acc + score, 0) / 6);
    
    let overallLevel: "초급" | "중급" | "고급" = "초급";
    if (overallScore >= 65) {
      overallLevel = "고급";
    } else if (overallScore >= 40) {
      overallLevel = "중급";
    }

    return {
      isPartial: isStoppedEarly && answeredCount < 42,
      answeredCount,
      stageScores,
      overallScore,
      overallLevel,
      answers: finalAnswers,
      originalAnswers
    };
  };

  // --- 결과 텍스트 요약 생성 ---
  const generateResultText = (result: DiagnosticResult): string => {
    const parts: string[] = [];
    parts.push(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 AI 디지털 역량 진단 결과 ${result.isPartial ? `\n(일부 문항 미응답 — ${result.answeredCount}/42 응답 기준)` : ""}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

종합 수준: ${result.overallLevel}
종합 점수: ${result.overallScore}점 / 100점

[한 줄 총평] ${getOneLineReview(result.overallLevel, result.overallScore)}`);

    parts.push(`\n📊 단계별 역량 점수
──────────────────────────────────────────`);
    STAGES.forEach((stage, idx) => {
      const score = result.stageScores[idx];
      const barCount = Math.min(10, Math.round(score / 10));
      const bars = "█".repeat(barCount) + "░".repeat(12 - barCount);
      parts.push(`${stage.index}단계 · ${stage.name.padEnd(8, " ")}  ${bars}  ${score}점  [${stage.difficulty}]`);
    });
    parts.push(`──────────────────────────────────────────
(█ 1개 = 10점 · [ ] 안은 단계 난이도)`);

    return parts.join("\n");
  };

  const getOneLineReview = (level: string, score: number): string => {
    if (level === "고급") return "디지털과 AI를 직접 설계하고 자동화하며, 주변 동료들을 이끌 수 있는 최상위 역량 보유자이십니다.";
    if (level === "중급") return "기본 생성형 AI 프롬프트와 커스텀 AI 설계 경험을 바탕으로, 디지털 도구 활용 능력을 실무에 탄탄히 적용하고 계십니다.";
    return "디지털 및 AI 첫걸음을 차근차근 내딛는 중이며, 아주 쉬운 첫 실습부터 천천히 확장해나가면 누구나 한 단계 더 성장할 수 있습니다.";
  };

  // --- 사용자 입력 처리 엔진 ---
  const handleSendMessage = (textToSend: string) => {
    const cleanText = textToSend.trim();
    if (!cleanText) return;

    // 사용자 메시지 채팅방에 추가
    setMessages(prev => [...prev, { sender: "user", text: cleanText }]);
    setInputVal("");

    // 1. 초기화 명령어
    if (cleanText === "초기화" || cleanText === "재시작" || cleanText === "재진단" || cleanText === "다시") {
      initCoachWelcome();
      return;
    }

    // 2. 가상 페르소나 모드 퀵 매칭 명령어
    if (cleanText.includes("가상으로") || cleanText.includes("페르소나")) {
      let matchedPersona = "";
      if (cleanText.includes("50대") || cleanText.includes("상담사")) {
        matchedPersona = "50대 새일센터 직업상담사";
      } else if (cleanText.includes("20대") || cleanText.includes("개발자") || cleanText.includes("취준생")) {
        matchedPersona = "20대 IT 개발자 취업준비생";
      } else {
        matchedPersona = "50대 새일센터 직업상담사"; // 기본값
      }
      processPersonaMode(matchedPersona);
      return;
    }

    // 3. 대시보드 강제 오픈 명령어
    if (cleanText === "대시보드" || cleanText === "대시보드 보여줘" || cleanText === "리포트") {
      if (diagnosticResult) {
        setShowDashboard(true);
        setMessages(prev => [
          ...prev,
          { sender: "coach", text: "📊 우측 대시보드 리포트 창을 즉시 활성화하였습니다!" }
        ]);
      } else {
        setMessages(prev => [
          ...prev,
          { sender: "coach", text: "⚠️ 아직 산출된 진단 결과가 없어요. 먼저 진단을 시작하여 완료하거나, '그만'을 쳐서 결과를 도출해 주세요!" }
        ]);
      }
      return;
    }

    // 4. 모르는 용어 질문 피드백 (원칙 1)
    const keywords = ["뭐예", "뭐지", "무슨 뜻", "설명해", "헷갈", "몰라", "도와줘", "도움", "이게 뭐", "질문"];
    const isAskingForHelp = keywords.some(kw => cleanText.includes(kw));

    if (isAskingForHelp && currentQuestionIndex >= 0 && currentQuestionIndex < 42) {
      const q = QUESTIONS[currentQuestionIndex];
      setMessages(prev => [
        ...prev,
        {
          sender: "coach",
          text: `💡 **질문하신 용어의 상세 요약 가이드예요:**

📌 **평가 대상 행동:** "${q.title}"

🙂 **쉽게 풀어쓰면:** ${q.simpleExplanation}

🌱 **우리 일상 주변의 아주 구체적인 예시:**
- ${q.example}

안 해보셨거나 잘 이해되지 않는 경험이라면 자신 있게 **"1점(경험없음)"**을 기재해 주시는 것이 본인의 성장을 위해 가장 좋습니다!
다시 진행하시려면 아래에서 **경험 점수(1~5)**를 골라 주세요.`
        }
      ]);
      return;
    }

    // 5. 중단 / 그만 / 결과 보여줘 명령어
    if (cleanText === "그만" || cleanText === "중단" || cleanText === "결과 보여줘" || cleanText === "결과") {
      if (currentQuestionIndex === -1 && Object.keys(answers).length === 0) {
        setMessages(prev => [
          ...prev,
          {
            sender: "coach",
            text: `아직 등록된 응답이 없어 결과를 분석할 수 없어요. '시작'을 누르시거나 1~5 점수를 선택해 먼저 첫 문항에 참여해 보세요!`
          }
        ]);
        return;
      }
      processEarlyStop();
      return;
    }

    // 6. 사후 대화 처리 ("X단계 학습법 알려줘", "어떤 강의 들어야 해?")
    const learningMatch = cleanText.match(/(\d)단계\s*학습법/);
    if (learningMatch) {
      const stageIdx = parseInt(learningMatch[1]);
      if (stageIdx >= 0 && stageIdx <= 5) {
        const guides = STUDY_GUIDES[stageIdx];
        setMessages(prev => [
          ...prev,
          {
            sender: "coach",
            text: `🎯 **${stageIdx}단계 (${STAGES[stageIdx].name}) 추천 초보 학습법**

${guides.map((g, i) => `${i + 1}. ${g}`).join("\n\n")}

꾸준히 하나씩 가볍게 실행해 보시면, 놀라울 정도로 디지털 지식이 내 업무 속으로 자연스럽게 스며들 거예요!`
          }
        ]);
        return;
      }
    }

    if (cleanText.includes("학습법") || cleanText.includes("공부") || cleanText.includes("어떤 강의") || cleanText.includes("유튜브")) {
      setMessages(prev => [
        ...prev,
        {
          sender: "coach",
          text: `🌱 **초보자를 위한 추천 디지털 학습 매체 가이드**

- **0~1단계 (초급)**: 유튜브 검색창에 **'윈도우 꿀팁'**, **'ChatGPT 왕초보 사용법'** 등을 치셔서 10분 내외의 가장 인기가 높은 무료 영상으로 흥미를 높이세요.
- **2~3단계 (중급)**: **'프롬프트 기본 원칙'**, **'나만의 GPTs 만들기'** 채널 등을 추천하며, 책으로는 도서관에서 '초보자를 위한 인공지능 프롬프트' 실용서를 훑어보세요.
- **4~5단계 (고급)**: 인프런, 패스트캠퍼스 같은 교육 플랫폼에서 **'노코드 Glide로 1시간 만에 앱 빌드하기'**, **'Zapier 업무 자동화 입문'** 강의를 수강하며 실전에 매핑해 보세요.`
        }
      ]);
      return;
    }

    if (cleanText.includes("결과 요약")) {
      if (diagnosticResult) {
        const highestStageIdx = diagnosticResult.stageScores.indexOf(Math.max(...diagnosticResult.stageScores));
        const lowestStageIdx = diagnosticResult.stageScores.indexOf(Math.min(...diagnosticResult.stageScores));
        setMessages(prev => [
          ...prev,
          {
            sender: "coach",
            text: `📝 **AI 디지털 역량 한눈에 보는 3줄 요약**

1. 종합 수준은 **[${diagnosticResult.overallLevel}]** (평균 ${diagnosticResult.overallScore}점)에 속합니다.
2. 현재 가장 앞선 강점 영역은 **[${STAGES[highestStageIdx].name}]** (${diagnosticResult.stageScores[highestStageIdx]}점)입니다.
3. 가장 먼저 보강하면 속도가 붙을 핵심 성장 단계는 **[${STAGES[lowestStageIdx].name}]** (${diagnosticResult.stageScores[lowestStageIdx]}점)입니다.`
          }
        ]);
      } else {
        setMessages(prev => [
          ...prev,
          { sender: "coach", text: `⚠️ 아직 진단이 완료되지 않았어요. 진단을 모두 마친 뒤에 "결과 요약해줘"를 입력해 주세요!` }
        ]);
      }
      return;
    }

    if (currentQuestionIndex === 42) {
      if (apiKey) {
        setMessages(prev => [
          ...prev,
          {
            sender: "coach",
            text: "💬 AI 코치가 맞춤 답변을 생각하고 있습니다... 잠시만 기다려 주세요.",
            isSystem: true
          }
        ]);

        const scoreSummary = diagnosticResult 
          ? STAGES.map((s, idx) => `- ${s.name}: ${diagnosticResult.stageScores[idx]}점`).join("\n")
          : "";

        const systemInstruction = `당신은 대한민국 최고 권위의 'AI 및 업무 자동화 디지털 역량 진단 코치'입니다.
현재 사용자의 디지털 역량 진단이 모두 완료된 상태입니다.

사용자 진단 결과 점수:
${scoreSummary}
종합 점수: ${diagnosticResult?.overallScore || 0}점
종합 수준: ${diagnosticResult?.overallLevel || "미정"}

사용자가 진단 완료 후 질문을 남겼습니다: "${cleanText}"

답변 원칙:
1. 사용자의 질문에 대해 현재 진단 결과 점수(강점 영역, 취약 영역)를 적극 고려하여 가장 실질적이고 구체적인 커리어 성장 제안이나 공부 방법, 조언을 제시해 주세요.
2. 실용적인 웹사이트, 강의 검색 팁, 노코드 툴(Glide, Zapier, Make 등)이나 AI 활용 비법을 상황에 맞게 2~3가지 단계별로 친절하게 설명해 주세요.
3. 친밀감 있고 전문성 넘치는 어조로 작성해 주시고, 예쁜 서식과 마크다운(bullet points, bold text 등)을 활용해 가독성을 극대화해 주세요.`;

        fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [{ text: `${systemInstruction}\n\n사용자 질문: ${cleanText}` }]
                }
              ]
            }),
          }
        )
          .then(res => res.json())
          .then(data => {
            const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (replyText) {
              setMessages(prev => {
                const filtered = prev.filter(m => m.text !== "💬 AI 코치가 맞춤 답변을 생각하고 있습니다... 잠시만 기다려 주세요.");
                return [
                  ...filtered,
                  {
                    sender: "coach",
                    text: replyText
                  }
                ];
              });
            } else {
              throw new Error("Empty reply");
            }
          })
          .catch(() => {
            setMessages(prev => {
              const filtered = prev.filter(m => m.text !== "💬 AI 코치가 맞춤 답변을 생각하고 있습니다... 잠시만 기다려 주세요.");
              return [
                ...filtered,
                {
                  sender: "coach",
                  text: `🎉 진단이 모두 완료되었습니다! 종합 점수 ${diagnosticResult?.overallScore || 0}점입니다.`
                }
              ];
            });
          });
        return;
      }

      setMessages(prev => [
        ...prev,
        {
          sender: "coach",
          text: `🎉 ${activePersona ? activePersona + ' 님' : '김길동 님'}의 진단이 모두 완료되었습니다!
          
현재 점수는 종합 **${diagnosticResult?.overallScore || 0}점**이며, 우측 대시보드 리포트에서 언제든지 자세한 점수 통계를 확인하실 수 있습니다.

혹시 특정 단계의 학습 꿀팁이 궁금하시다면 **"X단계 학습법 알려줘"** 또는 **"어떤 유튜브 강의를 봐야 해?"** 와 같이 질문해 주시면 성실히 코칭 가이드를 안내해 드릴게요! 🚀`
        }
      ]);
      return;
    }

    // 7. 진단 시작 혹은 문항 진행 과정
    if (currentQuestionIndex === -1) {
      if (cleanText === "시작" || cleanText === "1" || cleanText === "시작하기") {
        setCurrentQuestionIndex(0);
        setAnswers({});
        setMessages(prev => [
          ...prev,
          {
            sender: "coach",
            text: `좋습니다! 0단계 디지털 기초 역량의 첫 번째 질문부터 출발해 볼까요? 😊`
          }
        ]);
        setTimeout(() => {
          presentCurrentQuestion(0);
        }, 500);
      } else {
        setMessages(prev => [
          ...prev,
          {
            sender: "coach",
            text: "이 도구는 AI 역량 진단 전용입니다. 진단을 시작하려면 '시작'을 입력해 주세요."
          }
        ]);
      }
      return;
    }

    // 8. 문항 진행 중 점수 입력 파싱
    const numMatch = cleanText.match(/([1-5])\s*(점|번|요|\.)?/);
    if (!numMatch) {
      if (apiKey) {
        setMessages(prev => [
          ...prev,
          {
            sender: "coach",
            text: "💬 AI 코치가 답변을 생각하고 있습니다... 잠시만 기다려 주세요.",
            isSystem: true
          }
        ]);

        const currentQ = QUESTIONS[currentQuestionIndex];
        const systemInstruction = `당신은 대한민국 최고 권위의 'AI 및 업무 자동화 디지털 역량 진단 코치'입니다.
현재 사용자는 6단계 42개 행동사건면접(BEI) 기준 자가진단을 진행 중입니다.

현재 문항 정보:
- 단계: ${currentQ ? STAGES[currentQ.stageIndex].name : "진단 준비 단계"}
- 문항 내용: "${currentQ ? currentQ.title : ""}"
- 문항 설명: "${currentQ ? currentQ.simpleExplanation : ""}"
- 구체적 예시: "${currentQ ? currentQ.example : ""}"

사용자가 문항 도중 질문을 입력했습니다: "${cleanText}"

답변 원칙:
1. 문항과 관련된 IT 용어나 기술 개념을 아주 쉽고 비전공자도 1초 만에 이해할 수 있도록 친절하고 상세하게 설명해 주세요.
2. 일상 및 실제 업무에서 어떻게 쓰이는지 매력적인 비유와 구체적인 예시(예: '폴더 정리', '엑셀 수식 작성', '이메일 템플릿 자동 발송')를 1~2가지 들어주세요.
3. 친근하고 격려하는 말투(존댓말, 이모지 적극 활용)를 사용하세요.
4. 마지막에는 "이해를 바탕으로 본인의 솔직한 경험 빈도에 맞춰 1점(경험없음)부터 5점(매우 빈번함) 중 하나를 선택하거나 입력해 주세요."라고 안내하며 진단이 매끄럽게 이어지도록 유도해 주세요.`;

        fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [{ text: `${systemInstruction}\n\n사용자 질문: ${cleanText}` }]
                }
              ]
            }),
          }
        )
          .then(res => res.json())
          .then(data => {
            const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (replyText) {
              setMessages(prev => {
                const filtered = prev.filter(m => m.text !== "💬 AI 코치가 답변을 생각하고 있습니다... 잠시만 기다려 주세요.");
                return [
                  ...filtered,
                  {
                    sender: "coach",
                    text: replyText
                  }
                ];
              });
            } else {
              throw new Error("Empty reply");
            }
          })
          .catch(() => {
            setMessages(prev => {
              const filtered = prev.filter(m => m.text !== "💬 AI 코치가 답변을 생각하고 있습니다... 잠시만 기다려 주세요.");
              return [
                ...filtered,
                {
                  sender: "coach",
                  text: `😊 1~5 사이의 숫자로 경험 점수를 정확히 알려주시거나, 질문이 헷갈리신다면 "이게 무슨 뜻이에요?"라고 편하게 물어보세요.`
                }
              ];
            });
            setTimeout(() => {
              presentCurrentQuestion(currentQuestionIndex);
            }, 600);
          });
        return;
      }

      setMessages(prev => [
        ...prev,
        {
          sender: "coach",
          text: `😊 1~5 사이의 숫자로 경험 점수를 정확히 알려주시거나, 질문이 헷갈리신다면 "이게 무슨 뜻이에요?"라고 편하게 물어보세요.`
        }
      ]);
      setTimeout(() => {
        presentCurrentQuestion(currentQuestionIndex);
      }, 600);
      return;
    }

    const allNums = cleanText.replace(/[^1-5]/g, "");
    if (allNums.length > 1) {
      setMessages(prev => [
        ...prev,
        {
          sender: "coach",
          text: `😊 한 번에 한 문항당 하나의 점수만 차근차근 입력해 주세요.`
        }
      ]);
      setTimeout(() => {
        presentCurrentQuestion(currentQuestionIndex);
      }, 600);
      return;
    }

    const score = parseInt(numMatch[1]);
    const currentQ = QUESTIONS[currentQuestionIndex];
    const newAnswers = { ...answers, [currentQ.id]: score };
    setAnswers(newAnswers);

    const isStageEnd = (currentQuestionIndex + 1) % 7 === 0;
    const isLastQ = currentQuestionIndex === 41;

    if (isLastQ) {
      const finalResult = calculateResult(newAnswers, false);
      setDiagnosticResult(finalResult);
      saveScoreToHistory(finalResult.overallScore, finalResult.overallLevel, activePersona);
      setCurrentQuestionIndex(42);
      setShowDashboard(true);
      
      setTimeout(() => {
        setMessages(prev => [
          ...prev,
          {
            sender: "coach",
            text: generateResultText(finalResult),
            isResult: true,
            resultData: finalResult
          }
        ]);
      }, 500);
    } else {
      const nextIndex = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextIndex);

      if (isStageEnd) {
        const currentStageIdx = currentQ.stageIndex;
        const nextStageIdx = currentStageIdx + 1;
        setMessages(prev => [
          ...prev,
          {
            sender: "coach",
            text: `✅ ${currentStageIdx}단계 완료! 다음은 ${nextStageIdx}단계 — ${STAGES[nextStageIdx].name}이에요. 계속 진행할게요! ✨`
          }
        ]);
        setTimeout(() => {
          presentCurrentQuestion(nextIndex);
        }, 1000);
      } else {
        presentCurrentQuestion(nextIndex);
      }
    }
  };

  const presentCurrentQuestion = (index: number) => {
    const q = QUESTIONS[index];
    const stage = STAGES[q.stageIndex];
    setMessages(prev => [
      ...prev,
      {
        sender: "coach",
        text: `─────────────────────────────────
[${stage.index}단계 · ${stage.name} | ${index + 1}/42]

📌 **${q.title}**

🙂 쉽게 말하면: ${q.simpleExplanation}

💡 예시: ${q.example}

1️⃣ 안 해봤어요   2️⃣ 한두 번 시도   3️⃣ 몇 번 해봄   4️⃣ 여러 번 잘함   5️⃣ 자주 함

점수를 입력해 주세요 (1~5) · 모르는 용어가 있으면 "이게 뭐예요?"라고 물어보셔도 돼요:
─────────────────────────────────`,
        isQuestion: true,
        questionIndex: index
      }
    ]);
  };

  // --- 중간 이탈 처리 (그만 / 중단) ---
  const processEarlyStop = () => {
    const finalResult = calculateResult(answers, true);
    setDiagnosticResult(finalResult);
    saveScoreToHistory(finalResult.overallScore, finalResult.overallLevel, activePersona);
    setCurrentQuestionIndex(42);
    setShowDashboard(true);
    setMessages(prev => [
      ...prev,
      {
        sender: "coach",
        text: `중단 요청을 확인하여 현재 응답 완료된 문항 수 기준(${finalResult.answeredCount}/42)으로 가상 환산 및 강점/보완 영역 분석 결과를 바로 계산해 드릴게요!`
      },
      {
        sender: "coach",
        text: generateResultText(finalResult),
        isResult: true,
        resultData: finalResult
      }
    ]);
  };

  // --- 가상 페르소나 자동 응답 모드 처리 ---
  const processPersonaMode = (personaDesc: string) => {
    setActivePersona(personaDesc);
    const mockScores = generatePersonaScores(personaDesc);
    setAnswers(mockScores);
    
    const result = calculateResult(mockScores, false);
    setDiagnosticResult(result);
    saveScoreToHistory(result.overallScore, result.overallLevel, personaDesc);
    setCurrentQuestionIndex(42);
    setShowDashboard(true);

    setMessages(prev => [
      ...prev,
      {
        sender: "coach",
        text: `🤖 **[가상 페르소나 모드 가동]**
요청하신 **"${personaDesc}"** 직무와 연령, 업무 배경을 사실적으로 분석하여 최적의 가상 역량 진단 답변 테이블(42개 문항)을 자동 배정 완료하였습니다.`
      },
      {
        sender: "coach",
        text: generateResultText(result),
        isResult: true,
        resultData: result
      }
    ]);
  };

  const handleQuickScore = (score: number) => {
    if (currentQuestionIndex >= 0 && currentQuestionIndex < 42) {
      handleSendMessage(`${score}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9] font-sans selection:bg-blue-600 selection:text-white relative">
      <AnimatePresence mode="wait">
        {showLandingPage ? (
          <LandingPage
            apiKey={apiKey}
            setApiKey={setApiKey}
            isKeyVerified={isKeyVerified}
            setIsKeyVerified={setIsKeyVerified}
            onStart={() => {
              setShowLandingPage(false);
              initCoachWelcome();
            }}
            onPersonaClick={(p) => {
              processPersonaMode(p);
              setShowLandingPage(false);
            }}
            onSkip={() => {
              setShowLandingPage(false);
            }}
          />
        ) : (
          <div className="min-h-screen flex flex-col bg-[#f1f5f9] text-slate-900 select-none overflow-hidden h-screen" id="app_root">
            {/* 탑 바 */}
            <header className="bg-white text-slate-900 px-8 py-4 flex justify-between items-center shrink-0 shadow-sm border-b border-slate-200/80 relative z-20" id="top_header">
              <div className="flex items-center gap-4" id="logo_container">
                <div className="bg-gradient-to-br from-blue-600 to-sky-500 p-2.5 rounded-xl shadow-[0_2px_10px_rgba(37,99,235,0.2)] flex items-center justify-center" id="logo_badge">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M21 16.5C21 16.88 20.79 17.21 20.47 17.38L12.57 21.82C12.41 21.94 12.21 22 12 22C11.79 22 11.59 21.94 11.43 21.82L3.53 17.38C3.21 17.21 3 16.88 3 16.5V7.5C3 7.12 3.21 6.79 3.53 6.62L11.43 2.18C11.59 2.06 11.79 2 12 2C12.21 2 12.41 2.06 12.57 2.18L20.47 6.62C20.79 6.79 21 7.12 21 7.5V16.5Z"/>
                  </svg>
                </div>
                <div>
                  <h1 className="text-lg font-black tracking-tight text-slate-900" id="app_title">AI DIGITAL COMPETENCY DIAGNOSIS REPORT</h1>
                  <p className="text-[10px] text-blue-600 font-extrabold tracking-wider uppercase mt-0.5" id="app_subtitle">AI 디지털 역량 자가진단 코칭 리포트 전문 진단 시스템</p>
                </div>
              </div>
              
              {/* 우측 진행 및 진단자 정보 */}
              <div className="flex items-center gap-6 text-sm font-medium" id="diagnostic_status_panel">
                <button
                  onClick={() => {
                    setShowLandingPage(true);
                  }}
                  className="text-xs font-extrabold bg-blue-50/80 hover:bg-blue-100/90 border border-blue-200/80 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all text-blue-700 cursor-pointer shadow-sm shrink-0"
                  id="btn_header_landing_home"
                >
                  <Info className="w-3.5 h-3.5 text-blue-600" />
                  <span>서비스 소개 홈</span>
                </button>

                <div className="text-right border-r border-slate-200 pr-6" id="tester_info_box">
                  <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest">진단자</p>
                  <p className="text-sm font-extrabold text-slate-800 mt-0.5 flex items-center justify-end gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    {activePersona ? `${activePersona} (가상)` : "김길동 (사용자)"}
                  </p>
                </div>
                <div className="text-right pr-2" id="date_info_box">
                  <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest">진단일자</p>
                  <p className="text-sm font-extrabold text-slate-800 mt-0.5">2026.06.27</p>
                </div>
              </div>
            </header>

            {/* 메인 이등분 스플릿 뷰 */}
            <div className="flex-1 flex overflow-hidden relative" id="split_workspace">
              {/* 왼쪽: 챗봇 진단룸 */}
              <ChatPanel
                messages={messages}
                currentQuestionIndex={currentQuestionIndex}
                inputVal={inputVal}
                setInputVal={setInputVal}
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage(inputVal);
                }}
                onQuickScore={handleQuickScore}
                onSendMessage={handleSendMessage}
                onReset={initCoachWelcome}
                diagnosticResult={diagnosticResult}
                setShowDashboard={setShowDashboard}
                showDashboard={showDashboard}
                activePersona={activePersona}
              />

              {/* 오른쪽: 대시보드 종합 리포트 */}
              {diagnosticResult ? (
                <DiagnosticDashboard
                  diagnosticResult={diagnosticResult}
                  activePersona={activePersona}
                  dashboardTab={dashboardTab}
                  setDashboardTab={setDashboardTab}
                  showDashboard={showDashboard}
                  setShowDashboard={setShowDashboard}
                  scoreHistory={scoreHistory}
                  setScoreHistory={setScoreHistory}
                  hoveredTrendIdx={hoveredTrendIdx}
                  setHoveredTrendIdx={setHoveredTrendIdx}
                  selectedDetailStage={selectedDetailStage}
                  setSelectedDetailStage={setSelectedDetailStage}
                  onSendMessage={handleSendMessage}
                />
              ) : (
                <div 
                  className={`flex-1 flex flex-col items-center justify-center bg-[#f8fafc] text-center p-8 border-l border-slate-200/80 overflow-y-auto ${
                    showDashboard ? "w-full" : "hidden md:flex md:w-7/12 lg:w-8/12"
                  }`}
                  id="dashboard_placeholder"
                >
                  <div className="max-w-md space-y-4" id="dashboard_placeholder_content">
                    <div className="bg-blue-50/80 p-4 rounded-3xl w-16 h-16 flex items-center justify-center mx-auto border border-blue-100" id="placeholder_icon_box">
                      <Sparkles className="w-8 h-8 text-blue-500" />
                    </div>
                    <h3 className="text-lg font-black text-slate-800" id="placeholder_title">자가진단 리포트 대기 중</h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold font-sans" id="placeholder_desc">
                      현재 진행 중인 역량 자가평가를 모두 완수하시거나, 좌측 단축키 혹은 메인 배너의 <strong>"가상 리포트 즉시 체험"</strong>을 클릭하시면 이곳에 실시간 분석 리포트가 자동으로 열립니다.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
