import React, { useRef, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Sparkles, 
  RefreshCw, 
  ChevronRight, 
  Award,
  HelpCircle,
  AlertCircle,
  TrendingUp,
  CheckCircle2,
  CornerDownRight
} from "lucide-react";
import { QUESTIONS, STAGES } from "../data";
import { DiagnosticResult } from "../types";

interface Message {
  sender: "coach" | "user";
  text: string;
  isSystem?: boolean;
  isQuestion?: boolean;
  questionIndex?: number;
  isResult?: boolean;
  resultData?: DiagnosticResult;
}

interface ChatPanelProps {
  messages: Message[];
  currentQuestionIndex: number;
  inputVal: string;
  setInputVal: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onQuickScore: (score: number) => void;
  onSendMessage: (text: string) => void;
  onReset: () => void;
  diagnosticResult: DiagnosticResult | null;
  setShowDashboard: (show: boolean) => void;
  showDashboard: boolean;
  activePersona: string | null;
}

export default function ChatPanel({
  messages,
  currentQuestionIndex,
  inputVal,
  setInputVal,
  onSubmit,
  onQuickScore,
  onSendMessage,
  onReset,
  diagnosticResult,
  setShowDashboard,
  showDashboard,
  activePersona
}: ChatPanelProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Render individual message content with high-fidelity JSX
  const renderMessageContent = (m: Message, idx: boolean, isLastCoachMsg: boolean) => {
    if (m.isQuestion && m.questionIndex !== undefined) {
      const q = QUESTIONS[m.questionIndex];
      const stage = STAGES[q.stageIndex];
      const isActive = isLastCoachMsg && currentQuestionIndex === m.questionIndex;

      return (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden p-5 space-y-4 max-w-full font-sans">
          {/* Badge & Stage Info */}
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <span className="text-[10px] bg-blue-50 border border-blue-100 text-blue-700 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider font-mono">
              Stage {stage.index} · {stage.difficulty}
            </span>
            <span className="text-[10px] text-slate-400 font-bold font-mono">
              {m.questionIndex + 1} / 42 문항
            </span>
          </div>

          <p className="text-[11px] font-black text-blue-600 font-sans tracking-wide">
            {stage.name}
          </p>

          {/* Question Title */}
          <h4 className="text-sm font-extrabold text-slate-900 leading-relaxed font-sans">
            📌 {q.title}
          </h4>

          {/* Easy Explanation */}
          <div className="bg-sky-50/50 border border-sky-100/50 rounded-xl p-3 text-xs text-sky-900 leading-relaxed font-sans">
            <span className="font-extrabold text-sky-800 flex items-center gap-1.5 mb-1">
              <HelpCircle className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              <span>쉽게 이해하기:</span>
            </span>
            <p className="font-semibold text-sky-900">{q.simpleExplanation}</p>
          </div>

          {/* Real-world Example */}
          <div className="bg-blue-50/35 border border-blue-100/35 rounded-xl p-3 text-xs text-slate-800 leading-relaxed font-sans">
            <span className="font-extrabold text-blue-700 flex items-center gap-1.5 mb-1">
              <CornerDownRight className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>실제 예시:</span>
            </span>
            <p className="font-semibold text-slate-700">{q.example}</p>
          </div>

          {/* Interactive options directly in the chat balloon if it's the current active question */}
          {isActive ? (
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest text-center">
                아래에서 당신의 솔직한 경험 점수를 선택해 주세요:
              </p>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((score) => {
                  const label = score === 1 ? "경험없음" : score === 2 ? "시도해봄" : score === 3 ? "조금서툼" : score === 4 ? "잘함" : "설명가능";
                  return (
                    <button
                      key={score}
                      type="button"
                      onClick={() => onQuickScore(score)}
                      className="py-2.5 px-1 border border-slate-200 text-slate-800 bg-slate-50 hover:bg-gradient-to-br hover:from-blue-50 hover:to-sky-50 hover:text-blue-700 hover:border-blue-500 transition-all rounded-xl cursor-pointer flex flex-col items-center justify-center space-y-1 shadow-sm hover:shadow-md transform hover:-translate-y-0.5 active:translate-y-0"
                    >
                      <span className="text-base font-extrabold font-mono">{score}점</span>
                      <span className="text-[8px] text-slate-500 font-bold tracking-tighter truncate w-full text-center">
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="pt-2 text-right">
              <span className="text-[10px] text-slate-400 font-extrabold italic font-sans">
                ✓ 답변 제출 완료
              </span>
            </div>
          )}
        </div>
      );
    }

    if (m.isResult && m.resultData) {
      const res = m.resultData;
      const highestStageIdx = res.stageScores.indexOf(Math.max(...res.stageScores));
      const lowestStageIdx = res.stageScores.indexOf(Math.min(...res.stageScores));

      return (
        <div className="bg-gradient-to-br from-white to-sky-50/20 border-2 border-blue-200 rounded-3xl shadow-lg p-6 space-y-5 max-w-full font-sans">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2.5 rounded-xl font-black text-xs tracking-wider uppercase flex items-center gap-1.5 shadow font-mono">
            <Award className="w-4 h-4 text-white" />
            <span>AI DIGITAL COMPETENCY AUDIT REPORT</span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-blue-100">
            <div>
              <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest font-mono">종합 진단 수준</p>
              <p className="text-xl font-black text-slate-800 mt-0.5">{res.overallLevel} 레벨</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest font-mono">종합 역량 점수</p>
              <p className="text-3xl font-black text-blue-600 font-mono mt-0.5">
                {res.overallScore} <span className="text-xs text-slate-400 font-extrabold">/ 100</span>
              </p>
            </div>
          </div>

          {/* Mini matrix breakdown */}
          <div className="space-y-2.5 bg-slate-50/50 p-4 rounded-2xl border border-slate-100 font-sans">
            <h5 className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest font-mono">단계별 환산 분포</h5>
            {STAGES.map((s, idx) => {
              const score = res.stageScores[idx];
              const scoreColor = score >= 65 ? "bg-teal-600" : score >= 40 ? "bg-blue-500" : "bg-rose-500";
              return (
                <div key={idx} className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                  <span className="w-24 truncate">{s.index}단계 · {s.name.split(" ")[0]}</span>
                  <div className="flex-1 mx-3 bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className={`h-full ${scoreColor}`} style={{ width: `${score}%` }} />
                  </div>
                  <span className="font-mono font-bold w-10 text-right">{score}점</span>
                </div>
              );
            })}
          </div>

          {/* Key comments */}
          <div className="space-y-2 text-xs font-sans">
            <div className="flex items-start gap-2 bg-blue-50/50 border border-blue-100/30 p-2.5 rounded-lg text-slate-700">
              <span className="text-teal-700 font-black">★ 최고강점:</span>
              <span><strong>{STAGES[highestStageIdx].name}</strong> ({res.stageScores[highestStageIdx]}점)</span>
            </div>
            <div className="flex items-start gap-2 bg-blue-50/50 border border-blue-100/30 p-2.5 rounded-lg text-slate-700">
              <span className="text-blue-600 font-black">⚡ 보완포인트:</span>
              <span><strong>{STAGES[lowestStageIdx].name}</strong> ({res.stageScores[lowestStageIdx]}점) 단계 학습부터 집중해 보세요!</span>
            </div>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setShowDashboard(true)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs py-3 rounded-xl transition-all shadow-[0_2px_10px_rgba(37,99,235,0.2)] hover:shadow-lg flex items-center justify-center gap-1 cursor-pointer font-sans"
            >
              <span>📊 우측 대시보드에서 6개월 학습계획 보기</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <p className="text-[9px] text-slate-400 text-center font-bold font-sans">
              * 아래 입력창에 "X단계 학습법" 또는 "유튜브 강의 추천" 등을 적으시면 추가 코칭이 진행됩니다.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div 
        className={`max-w-[85%] p-4 shadow-sm border whitespace-pre-wrap leading-relaxed font-sans text-sm ${
          m.sender === "user" 
            ? "bg-gradient-to-tr from-slate-800 to-slate-950 text-white border-slate-900 rounded-2xl rounded-tr-none px-4 py-3 shadow-md font-sans"
            : "bg-white text-slate-800 border-slate-200 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm font-sans"
        }`}
      >
        {m.sender === "coach" && (
          <div className="flex items-center space-x-1.5 text-blue-600 font-black text-xs mb-1.5 font-sans">
            <Award className="w-4 h-4 text-blue-500" />
            <span>자가진단 전문 코치</span>
          </div>
        )}
        <p className="text-sm font-medium text-slate-700 leading-relaxed font-sans">{m.text}</p>
      </div>
    );
  };

  // Find the index of the last coach message to determine "active" status for the rating buttons
  let lastCoachMsgIndex = -1;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].sender === "coach") {
      lastCoachMsgIndex = i;
      break;
    }
  }

  return (
    <div 
      className={`flex flex-col border-r border-slate-200 bg-white transition-all duration-300 relative z-10 ${
        showDashboard ? "w-full md:w-5/12 lg:w-4/12 hidden md:flex" : "w-full"
      }`}
      id="chat_room_panel"
    >
      {/* 가이드 배너 */}
      <div className="bg-slate-50/90 backdrop-blur-sm border-b border-slate-200 p-3.5 flex justify-between items-center text-xs text-slate-600 font-semibold" id="coach_banner">
        <span className="flex items-center space-x-1.5 text-blue-600 font-extrabold font-sans">
          <Sparkles className="w-4 h-4 text-blue-500" />
          <span>BEI(행동사건면접) 기반 AI 코칭 진단실</span>
        </span>
        <div className="flex space-x-2" id="quick_actions_header">
          <button 
            onClick={onReset}
            className="hover:text-red-700 flex items-center space-x-1.5 border border-slate-200 px-2.5 py-1.5 bg-white rounded-lg shadow-sm hover:shadow transition-all hover:bg-blue-50/50 cursor-pointer text-xs text-slate-600 font-bold font-sans"
            title="진단 처음부터 다시 시작"
            id="btn_reset_header"
          >
            <RefreshCw className="w-3 h-3 text-blue-500" />
            <span>초기화</span>
          </button>
        </div>
      </div>

      {/* 대화 타임라인 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-slate-50/40 to-slate-100/40" id="chat_timeline">
        {messages.map((m, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
            id={`chat_msg_${idx}`}
          >
            {renderMessageContent(m, idx === lastCoachMsgIndex, idx === lastCoachMsgIndex)}
          </motion.div>
        ))}
        <div ref={messagesEndRef} id="chat_timeline_end" />
      </div>

      {/* 입력 컨트롤 영역 */}
      <div className="border-t border-slate-200 p-4 bg-white space-y-4 shadow-[0_-4px_12px_rgba(0,0,0,0.03)] font-sans" id="chat_input_panel">
        
        {/* 입력창과 전송 */}
        <form onSubmit={onSubmit} className="flex space-x-2" id="chat_input_form">
          <input 
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder={
              currentQuestionIndex === -1 
                ? "'시작' 또는 '가상으로 50대 직업상담사 기준으로 모든 답변' 등을 적어보세요..." 
                : "답변이나 궁금한 점을 적어보세요 (예: 'API가 뭐예요?', '그만')"
            }
            className="flex-1 px-4 py-3 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 text-sm rounded-xl transition-all bg-white text-slate-900 font-medium"
            id="chat_text_input"
          />
          <button 
            type="submit"
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-5 py-3 font-extrabold text-sm transition-all rounded-xl cursor-pointer flex items-center space-x-1 shadow-md hover:shadow-lg active:scale-95 shrink-0"
            id="btn_chat_send"
          >
            <span>전송</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </form>

        {/* 유틸리티 단축키 */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 font-bold mt-2" id="utility_shortcuts_panel">
          {currentQuestionIndex === -1 ? (
            <>
              <button 
                type="button"
                onClick={() => onSendMessage("시작")}
                className="border-blue-200 px-3 py-2 bg-blue-50/80 hover:bg-blue-100 text-blue-700 rounded-lg cursor-pointer font-extrabold flex items-center space-x-1 shadow-sm transition-all font-sans"
                id="btn_shortcut_start"
              >
                🚀 진단 시작하기
              </button>
              <button 
                type="button"
                onClick={() => onSendMessage("가상으로 50대 새일센터 직업상담사 기준으로 모든 답변")}
                className="border-slate-200 px-3 py-2 bg-slate-50 hover:bg-blue-50/50 text-blue-800 rounded-lg cursor-pointer transition-all shadow-sm font-sans"
                id="btn_shortcut_persona1"
              >
                🤖 시니어 상담사 매칭
              </button>
              <button 
                type="button"
                onClick={() => onSendMessage("가상으로 20대 IT 개발자 취업준비생 기준으로 모든 답변")}
                className="border-slate-200 px-3 py-2 bg-slate-50 hover:bg-blue-50/50 text-blue-800 rounded-lg cursor-pointer transition-all shadow-sm font-sans"
                id="btn_shortcut_persona2"
              >
                💻 IT 취준생 매칭
              </button>
            </>
          ) : (
            <>
              <button 
                type="button" 
                onClick={() => onSendMessage("이게 뭐예요?")} 
                className="border-slate-200 px-3 py-2 bg-slate-50 hover:bg-blue-50/40 rounded-lg cursor-pointer shadow-sm transition-all text-slate-700 font-sans"
                id="btn_shortcut_explain"
              >
                ❓ 용어가 헷갈려요 (설명 요청)
              </button>
              <button 
                type="button" 
                onClick={() => onSendMessage("그만")} 
                className="border-red-200 px-3 py-2 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg cursor-pointer font-extrabold shadow-sm transition-all font-sans"
                id="btn_shortcut_stop"
              >
                ⏹ 중단하고 결과 보기
              </button>
            </>
          )}
          {diagnosticResult && (
            <button 
              type="button" 
              onClick={() => setShowDashboard(true)} 
              className="border-blue-200 px-3 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 font-extrabold ml-auto rounded-lg cursor-pointer shadow-sm transition-all font-sans"
              id="btn_shortcut_show_dashboard"
            >
              📊 대시보드 열기
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
