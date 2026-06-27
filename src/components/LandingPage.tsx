import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Sparkles, Play, ArrowRight, BarChart, TrendingUp, User } from "lucide-react";

interface LandingPageProps {
  onStart: () => void;
  onPersonaClick: (persona: string) => void;
  onSkip: () => void;
  apiKey: string;
  setApiKey: (key: string) => void;
  isKeyVerified: boolean;
  setIsKeyVerified: (verified: boolean) => void;
}

export default function LandingPage({
  onStart,
  onPersonaClick,
  onSkip,
  apiKey,
  setApiKey,
  isKeyVerified,
  setIsKeyVerified
}: LandingPageProps) {
  const [inputKey, setInputKey] = useState<string>(apiKey);
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [validationMessage, setValidationMessage] = useState<{ text: string; isError: boolean } | null>(null);

  // Sync state if prop changes
  useEffect(() => {
    setInputKey(apiKey);
  }, [apiKey]);

  const validateApiKey = async (key: string): Promise<{ isValid: boolean; errorMessage?: string }> => {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: "ping" }] }],
          }),
        }
      );
      
      const data = await response.json().catch(() => null);
      
      if (response.ok) {
        return { isValid: true };
      } else {
        let errorMsg = "유효하지 않은 API 키입니다.";
        if (data && data.error && data.error.message) {
          errorMsg = data.error.message;
        } else if (response.status) {
          errorMsg = `HTTP Error ${response.status}: ${response.statusText}`;
        }
        
        if (errorMsg.includes("Requested entity") || response.status === 404) {
          errorMsg += "\n\n💡 팁: Google Cloud Console에서 직접 생성한 API 키인 경우, 해당 프로젝트에서 'Generative Language API'가 수동으로 활성화되어 있어야 합니다.\nGoogle AI Studio(https://aistudio.google.com/app/api-keys)에서 키를 발급받으시면 별도 설정 없이 바로 작동합니다.";
        }
        
        return { isValid: false, errorMessage: errorMsg };
      }
    } catch (e: any) {
      console.error("API Key validation network error:", e);
      return { 
        isValid: false, 
        errorMessage: `네트워크 오류가 발생했습니다 (${e?.message || "connection failed"}). 인터넷 연결 상태를 확인해 주세요.` 
      };
    }
  };

  const handleVerifyAndRegister = async () => {
    const trimmed = inputKey.trim();
    if (!trimmed) {
      setValidationMessage({ text: "⚠️ API 키를 입력해 주세요.", isError: true });
      return;
    }

    setIsValidating(true);
    setValidationMessage(null);

    const result = await validateApiKey(trimmed);
    setIsValidating(false);

    if (result.isValid) {
      localStorage.setItem("user_gemini_api_key", trimmed);
      setApiKey(trimmed);
      setIsKeyVerified(true);
      setValidationMessage({ text: "✓ API 키 인증 및 등록에 성공했습니다! 이제 모든 디지털 역량 진단 서비스를 자유롭게 이용하실 수 있습니다.", isError: false });
    } else {
      setIsKeyVerified(false);
      setValidationMessage({ 
        text: `❌ API 키 인증에 실패했습니다.\n[사유] ${result.errorMessage || "키가 올바른지 다시 확인해 주세요."}`, 
        isError: true 
      });
    }
  };

  const handleProtectedAction = (action: () => void) => {
    if (!isKeyVerified) {
      setValidationMessage({
        text: "⚠️ 본 서비스를 사용하시려면 먼저 아래 'Gemini API 키 등록' 카드에서 유효한 Google Gemini API 키를 등록해 주세요.",
        isError: true
      });
      const el = document.getElementById("api_key_section");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        const card = document.getElementById("api_key_card");
        if (card) {
          card.classList.add("ring-4", "ring-rose-200");
          setTimeout(() => {
            card.classList.remove("ring-4", "ring-rose-200");
          }, 1500);
        }
      }
    } else {
      action();
    }
  };

  const handleStartWithVerification = () => {
    handleProtectedAction(onStart);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-[#f4f7fc] text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white relative overflow-y-auto"
      id="landing_root"
    >
      {/* Decorative Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#cbdbe5_1.5px,transparent_1.5px),linear-gradient(to_bottom,#cbdbe5_1.5px,transparent_1.5px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_75%,transparent_100%)] opacity-30 pointer-events-none" id="landing_bg_grid"></div>
      
      {/* Glow Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-sky-400/12 blur-[120px] pointer-events-none" id="glow_1"></div>
      <div className="absolute bottom-[20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-blue-400/10 blur-[150px] pointer-events-none" id="glow_2"></div>
      
      {/* Top Navigation */}
      <header className="max-w-7xl w-full mx-auto px-6 py-5 flex justify-between items-center relative z-10 shrink-0" id="landing_header">
        <div className="flex items-center gap-3" id="landing_logo_container">
          <div className="bg-gradient-to-br from-blue-600 to-sky-500 p-2.5 rounded-xl shadow-[0_2px_10px_rgba(37,99,235,0.2)] flex items-center justify-center" id="landing_logo">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M21 16.5C21 16.88 20.79 17.21 20.47 17.38L12.57 21.82C12.41 21.94 12.21 22 12 22C11.79 22 11.59 21.94 11.43 21.82L3.53 17.38C3.21 17.21 3 16.88 3 16.5V7.5C3 7.12 3.21 6.79 3.53 6.62L11.43 2.18C11.59 2.06 11.79 2 12 2C12.21 2 12.41 2.06 12.57 2.18L20.47 6.62C20.79 6.79 21 7.12 21 7.5V16.5Z"/>
            </svg>
          </div>
          <div>
            <span className="text-sm font-black tracking-wider text-slate-900 uppercase font-mono">AI DIGITAL AUDIT</span>
            <span className="block text-[8px] text-blue-600 font-bold tracking-widest font-mono">SELF DIAGNOSIS</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4" id="landing_top_actions">
          <button
            onClick={() => {
              const el = document.getElementById("api_key_section");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
            className="text-xs font-extrabold bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-full transition-all cursor-pointer shadow-sm hover:shadow-md"
            id="btn_landing_top_api_register"
          >
            API 키 등록하고 시작
          </button>
          <button
            onClick={() => handleProtectedAction(onSkip)}
            className="text-xs font-extrabold bg-white border border-slate-200 px-4 py-2.5 rounded-xl transition-all text-slate-700 hover:bg-blue-50/50 hover:text-blue-600 hover:border-blue-400 cursor-pointer shadow-sm"
            id="btn_skip_landing"
          >
            진단실 바로가기
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12 md:py-20 relative z-10 flex flex-col items-center justify-center text-center" id="landing_hero">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50/80 border border-blue-200/80 rounded-full text-[10px] md:text-xs font-black text-blue-700 mb-6 tracking-wide uppercase shadow-sm"
          id="hero_badge"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI & AUTOMATION DIGITAL COMPETENCY PORTAL</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl md:text-6xl font-black tracking-tight leading-tight max-w-4xl text-slate-900"
          id="hero_title"
        >
          당신의 진짜 <span className="bg-gradient-to-r from-blue-700 via-sky-600 to-indigo-700 bg-clip-text text-transparent">AI 디지털 역량</span>은 몇 단계입니까?
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-sm md:text-base text-slate-600 max-w-2xl mt-6 leading-relaxed font-medium font-sans"
          id="hero_description"
        >
          단순히 자격증 유무를 묻는 낡은 평가가 아닙니다. <strong className="text-slate-950 font-extrabold">6단계 42개 행동사건면접(BEI) 기준</strong>과 대화형 AI 가이드 코치를 통해 당신의 디지털 생존 지표를 정밀 진단하고, 성장을 위한 맞춤형 6개월 학습 마일스톤 로드맵을 처방받으세요.
        </motion.p>

        {/* Dual CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center gap-4 mt-10 w-full sm:w-auto"
          id="hero_ctas"
        >
          <button
            onClick={handleStartWithVerification}
            className="w-full sm:w-auto bg-gradient-to-r from-blue-600 via-sky-500 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-sm px-8 py-4 rounded-2xl shadow-[0_4px_20px_rgba(37,99,235,0.2)] hover:shadow-[0_4px_30px_rgba(37,99,235,0.3)] transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2"
            id="btn_landing_primary_cta"
          >
            <Play className="w-4 h-4 fill-white text-white" />
            <span>무료 자가진단 시작하기 (5~7분)</span>
          </button>
          
          <button
            onClick={() => handleProtectedAction(() => onPersonaClick("50대 새일센터 직업상담사"))}
            className="w-full sm:w-auto bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80 font-extrabold text-sm px-6 py-4 rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
            id="btn_landing_secondary_cta"
          >
            <span>가상 리포트 즉시 체험 (3초)</span>
            <ArrowRight className="w-4 h-4 text-blue-600" />
          </button>
        </motion.div>

        {/* Gemini API Key Registration Section (Image 2) */}
        <div className="w-full max-w-2xl mt-12 mb-6 text-left scroll-mt-24" id="api_key_section">
          <div className="bg-white border-2 border-slate-200/85 rounded-3xl p-6 md:p-8 shadow-[0_10px_30px_rgba(0,0,0,0.02)] space-y-6 relative overflow-hidden transition-all duration-300" id="api_key_card">
            {/* Visual Header */}
            <div className="flex gap-4 items-start" id="api_key_card_header">
              <div className="bg-blue-50 border border-blue-100 w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" id="api_key_icon_container">
                <span className="text-xl">🔑</span>
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-black text-slate-900 font-sans">Gemini API 키 등록</h3>
                <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                  본 진단은 사용자 본인의 Google Gemini API 키로 동작합니다. 키는 <strong className="text-slate-800">이 브라우저에만 저장되며</strong> 외부로 전송되지 않습니다.
                </p>
              </div>
            </div>

            {/* Input Form */}
            <div className="space-y-2" id="api_key_input_container">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono block">API KEY</label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="password"
                  value={inputKey}
                  onChange={(e) => {
                    setInputKey(e.target.value);
                    setValidationMessage(null);
                  }}
                  placeholder="AIza... 로 시작하는 키를 붙여넣으세요"
                  className="flex-1 px-4 py-3.5 border-2 border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 text-sm rounded-2xl transition-all bg-slate-50 text-slate-900 font-medium placeholder:text-slate-400"
                  id="api_key_input_field"
                />
                <button
                  type="button"
                  onClick={handleVerifyAndRegister}
                  disabled={isValidating || !inputKey.trim()}
                  className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-black text-xs rounded-2xl transition-all shadow-md disabled:shadow-none hover:shadow-lg flex items-center justify-center gap-1 cursor-pointer shrink-0"
                  id="btn_api_key_register"
                >
                  {isValidating ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      검증 중...
                    </span>
                  ) : "키 검증 후 등록"}
                </button>
              </div>
            </div>

            {/* Links and Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center text-xs gap-3 pt-1 border-t border-slate-100" id="api_key_card_meta">
              <a
                href="https://aistudio.google.com/app/api-keys"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-extrabold text-blue-600 hover:text-blue-800 flex items-center gap-1 group"
                id="link_api_studio"
              >
                <span>Google AI Studio에서 키 발급받기</span>
                <span className="transition-transform group-hover:translate-x-0.5">↗</span>
              </a>
              
              {isKeyVerified && (
                <span className="text-emerald-600 font-extrabold flex items-center gap-1" id="api_key_status_success">
                  ✓ 유효한 API 키가 등록되었습니다!
                </span>
              )}
            </div>

            {/* Validation Message feedback */}
            {validationMessage && (
              <div 
                className={`p-3.5 rounded-xl text-xs font-semibold ${
                  validationMessage.isError 
                    ? "bg-rose-50 border border-rose-100 text-rose-800" 
                    : "bg-emerald-50 border border-emerald-100 text-emerald-800"
                }`}
                id="api_key_validation_feedback"
              >
                {validationMessage.text}
              </div>
            )}

            {/* Warning Text */}
            <p className="text-[11px] text-slate-500 leading-relaxed font-medium" id="api_key_card_footer_warning">
              키는 <code className="bg-slate-100 px-1 py-0.5 rounded font-mono text-[10px] text-slate-700 font-bold">localStorage</code> 에만 저장되며, 진단 요청은 브라우저에서 직접 Google Gemini API로 전송됩니다. 다른 사람의 키를 무단으로 사용하지 마세요.
            </p>
          </div>

          {/* Primary Action Button Below Card */}
          <div className="mt-8 flex flex-col items-center gap-3 w-full" id="api_key_card_action_zone">
            <button
              onClick={handleStartWithVerification}
              className={`w-full max-w-md py-4 font-extrabold text-sm rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 ${
                isKeyVerified
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                  : "bg-blue-100 border border-blue-200 text-blue-400"
              }`}
              id="btn_api_key_start_action"
            >
              <span>{isKeyVerified ? "자가진단 시작하기 🚀" : "키 등록 후 시작할 수 있어요"}</span>
            </button>
            
            {!isKeyVerified && (
              <p className="text-xs text-slate-500 font-bold text-center" id="api_key_prompt_warning_text">
                ⚠️ 진단을 시작하거나 가상 인물을 체험하려면 먼저 유효한 Gemini API 키를 등록하셔야 합니다.
              </p>
            )}
          </div>
        </div>

        {/* Core Strengths Section (Bento Grid) */}
        <div className="w-full max-w-5xl mt-20 md:mt-32 text-left" id="landing_strengths_zone">
          <h2 className="text-xs font-black text-blue-600 uppercase tracking-widest text-center mb-10" id="strengths_subtitle">SERVICE CORE STRENGTHS</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="strengths_grid">
            {/* Card 1 */}
            <div className="bg-white border border-slate-200/80 hover:border-blue-300/80 hover:shadow-lg transition-all duration-300 rounded-3xl p-6 flex flex-col justify-between group shadow-sm" id="strength_card_1">
              <div>
                <div className="bg-blue-50/80 border border-blue-100/60 w-11 h-11 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="text-lg font-black text-slate-900 font-sans">01. 대화형 AI 가이드 코칭</h3>
                <p className="text-xs text-slate-600 leading-relaxed mt-3 font-medium font-sans">
                  지루하게 나열된 체크박스가 아닙니다. 자가진단을 진행하는 동안 "API가 무슨 뜻인가요?" 또는 "클라우드 연동이 구체적으로 어떤 의미죠?"와 같이 막히는 기술 용어를 대화창에 물어보세요. 전문 코치가 친절하게 핵심 지식을 해설하며 막힘없는 평가를 보조합니다.
                </p>
              </div>
              <div className="text-[10px] text-blue-600 font-extrabold mt-6 uppercase tracking-wider font-mono">BEI & Interactive AI Agent</div>
            </div>

            {/* Card 2 */}
            <div className="bg-white border border-slate-200/80 hover:border-blue-300/80 hover:shadow-lg transition-all duration-300 rounded-3xl p-6 flex flex-col justify-between group shadow-sm" id="strength_card_2">
              <div>
                <div className="bg-blue-50/80 border border-blue-100/60 w-11 h-11 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <BarChart className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="text-lg font-black text-slate-900 font-sans">02. 다차원 정밀 대시보드</h3>
                <p className="text-xs text-slate-600 leading-relaxed mt-3 font-medium font-sans">
                  진단 즉시, 6단계 역량 성숙도 비율을 보여주는 도넛 차트, 다차원 밸런스를 측정하는 레이더 차트, 항목별 세부 회계표가 생성됩니다. 특히 실질 업무 지식 분포도를 입체적으로 도식화하여 실무자의 객관적 위치를 추적할 수 있도록 돕습니다.
                </p>
              </div>
              <div className="text-[10px] text-blue-600 font-extrabold mt-6 uppercase tracking-wider font-mono">Comprehensive Interactive Charts</div>
            </div>

            {/* Card 3 */}
            <div className="bg-white border border-slate-200/80 hover:border-blue-300/80 hover:shadow-lg transition-all duration-300 rounded-3xl p-6 flex flex-col justify-between group shadow-sm" id="strength_card_3">
              <div>
                <div className="bg-blue-50/80 border border-blue-100/60 w-11 h-11 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="text-lg font-black text-slate-900 font-sans">03. 개인별 6개월 이행 플랜</h3>
                <p className="text-xs text-slate-600 leading-relaxed mt-3 font-medium font-sans">
                  나의 가장 취약한 점수 영역을 정밀 필터링하여, 매달 실천해야 할 구체적인 노코드 실무 미션, 가이드 유튜브 영상 추천 콘텐츠, 3개월/12개월 단위의 예상 성장 곡선 시뮬레이션을 탑재하여 단순 진단을 넘어 실제 '성장 솔루션'을 제공합니다.
                </p>
              </div>
              <div className="text-[10px] text-blue-600 font-extrabold mt-6 uppercase tracking-wider font-mono">Action Milestone & Curated Classes</div>
            </div>

            {/* Card 4 */}
            <div className="bg-white border border-slate-200/80 hover:border-blue-300/80 hover:shadow-lg transition-all duration-300 rounded-3xl p-6 flex flex-col justify-between group shadow-sm" id="strength_card_4">
              <div>
                <div className="bg-blue-50/80 border border-blue-100/60 w-11 h-11 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="text-lg font-black text-slate-900 font-sans">04. 가상 페르소나 매칭 기술</h3>
                <p className="text-xs text-slate-600 leading-relaxed mt-3 font-medium font-sans">
                  "50대 직업상담사", "20대 개발자 지망생" 등 실제 인구 통계학적, 사회적 역할을 모방한 정밀 난수 엔진이 탑재되어 있습니다. 클릭 단 한 번만으로 사실적인 답변 세트 42개가 자동 부여되어 완성도 높은 종합 리포트를 3초 만에 엿볼 수 있습니다.
                </p>
              </div>
              <div className="text-[10px] text-blue-600 font-extrabold mt-6 uppercase tracking-wider font-mono">Instant Persona Sandbox</div>
            </div>
          </div>
        </div>

        {/* Interactive Experiential Booth (페르소나 퀵 매칭 카드) */}
        <div className="w-full max-w-4xl mt-20 md:mt-32 text-center" id="landing_experiential_zone">
          <h2 className="text-xs font-black text-blue-600 uppercase tracking-widest mb-3">1-SECOND INSTANT PREVIEW</h2>
          <h3 className="text-2xl font-extrabold text-slate-900">리포트 체험 존: 가상 페르소나 즉시 대입</h3>
          <p className="text-xs text-slate-600 max-w-xl mx-auto mt-2 leading-relaxed font-medium">
            자가진단 절차 없이 아래 가상 인물 카드를 탭하시면, 해당 인물의 직업적/연령적 특성이 완벽하게 반영된 5개 탭의 인터랙티브 대시보드가 즉시 활성화됩니다.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 text-left" id="booth_cards_grid">
            {/* Persona A Card */}
            <div 
              onClick={() => handleProtectedAction(() => onPersonaClick("50대 새일센터 직업상담사"))}
              className="bg-white border border-slate-200/85 p-5 rounded-2xl hover:border-blue-500 hover:shadow-[0_4px_20px_rgba(37,99,235,0.1)] transition-all cursor-pointer flex flex-col justify-between group shadow-sm"
              id="booth_card_persona_a"
            >
              <div>
                <div className="flex justify-between items-center">
                  <span className="text-[9px] bg-blue-50 border border-blue-100 text-blue-700 font-bold px-2 py-0.5 rounded-full font-mono uppercase">Senior Job Coach</span>
                  <span className="text-xs text-slate-500 group-hover:text-blue-600 font-black transition-colors">체험하기 →</span>
                </div>
                <h4 className="text-base font-extrabold text-slate-900 mt-4 font-sans">김길동 님 (50대 여성 · 직업상담사)</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed mt-2.5 font-medium font-sans">
                  주변 프린터 연결, 폴더 정리는 완벽히 해내지만, API 연결이나 AI를 결합한 무인 업무 자동화 흐름은 심리적 장벽이 높음. 실질 극복을 위한 6개월 이행 플랜 제시.
                </p>
              </div>
              <div className="flex items-center gap-2 mt-6 border-t border-slate-100 pt-3">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
                <span className="text-[10px] text-slate-500 font-bold font-mono">Expected Score Range: ~30-40 Points</span>
              </div>
            </div>

            {/* Persona B Card */}
            <div 
              onClick={() => handleProtectedAction(() => onPersonaClick("20대 IT 개발자 취업준비생"))}
              className="bg-white border border-slate-200/85 p-5 rounded-2xl hover:border-blue-500 hover:shadow-[0_4px_20px_rgba(37,99,235,0.1)] transition-all cursor-pointer flex flex-col justify-between group shadow-sm"
              id="booth_card_persona_b"
            >
              <div>
                <div className="flex justify-between items-center">
                  <span className="text-[9px] bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded-full font-mono uppercase">IT Dev Prep</span>
                  <span className="text-xs text-slate-500 group-hover:text-blue-600 font-black transition-colors">체험하기 →</span>
                </div>
                <h4 className="text-base font-extrabold text-slate-900 mt-4 font-sans">이영희 님 (20대 남성 · 취업준비생)</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed mt-2.5 font-medium font-sans">
                  컴퓨터 설치, 클라우드 연동, 프롬프트 엔지니어링, 복잡한 자동화 구축 기술(Python, JS)까지 완벽히 섭렵. 대한민국 상위 5% 디지털 역량의 리포트 구조 확인 가능.
                </p>
              </div>
              <div className="flex items-center gap-2 mt-6 border-t border-slate-100 pt-3">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-pulse"></div>
                <span className="text-[10px] text-slate-500 font-bold font-mono">Expected Score Range: ~80-90 Points</span>
              </div>
            </div>
          </div>
        </div>

        {/* Core Methodology Step Flow */}
        <div className="w-full max-w-4xl mt-20 md:mt-32 mb-10 text-center" id="landing_steps_zone">
          <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-10">DIAGNOSIS WORKFLOW</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="steps_flow_grid">
            <div className="p-6 bg-white border border-slate-200 rounded-2xl text-left shadow-sm" id="step_flow_1">
              <span className="text-xl font-black text-blue-600 font-mono">01</span>
              <h4 className="text-base font-extrabold text-slate-900 mt-3 font-sans">챗봇 진단 시작 및 진행</h4>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed font-medium font-sans">
                코치의 따뜻한 가이드 안내에 맞춰 1단계부터 6단계까지 본인의 솔직한 경험 빈도 및 수준을 답합니다.
              </p>
            </div>
            
            <div className="p-6 bg-white border border-slate-200 rounded-2xl text-left shadow-sm" id="step_flow_2">
              <span className="text-xl font-black text-blue-600 font-mono">02</span>
              <h4 className="text-base font-extrabold text-slate-900 mt-3 font-sans">모르는 단어 실시간 학습</h4>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed font-medium font-sans">
                평가 도중 난해한 용어가 나오면 언제든 자유 질문하여 즉시 친절하고 직관적인 IT 상식 해설을 읽습니다.
              </p>
            </div>

            <div className="p-6 bg-white border border-slate-200 rounded-2xl text-left shadow-sm" id="step_flow_3">
              <span className="text-xl font-black text-blue-600 font-mono">03</span>
              <h4 className="text-base font-extrabold text-slate-900 mt-3 font-sans">맞춤 6개월 이행지침 리포트</h4>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed font-medium font-sans">
                완료된 역량을 가로형 이정표 지하철 노선도와 6개월 학습 마일스톤 시뮬레이터 리포트 탭에서 학습합니다.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-8 text-center text-[11px] text-slate-500 font-bold uppercase tracking-wider relative z-10 shrink-0" id="landing_footer">
        <div className="max-w-7xl mx-auto px-6 font-mono" id="footer_content">
          © 2026 AI DIGITAL SELF-AUDIT SYSTEM. ALL RIGHTS RESERVED. SECURE IN-BROWSER SANDBOX ENGINE.
        </div>
      </footer>
    </motion.div>
  );
}
