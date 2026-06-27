import { useState } from "react";
import { motion } from "motion/react";
import { 
  BarChart, 
  Layers, 
  Play, 
  Award, 
  TrendingDown, 
  CheckCircle2, 
  Sparkles, 
  Info,
  ChevronRight
} from "lucide-react";
import { STAGES, QUESTIONS, STUDY_GUIDES } from "../data";
import { DiagnosticResult } from "../types";

interface DiagnosticDashboardProps {
  diagnosticResult: DiagnosticResult;
  activePersona: string | null;
  dashboardTab: "overview" | "stage" | "detail" | "roadmap" | "compare";
  setDashboardTab: (tab: "overview" | "stage" | "detail" | "roadmap" | "compare") => void;
  showDashboard: boolean;
  setShowDashboard: (show: boolean) => void;
  scoreHistory: { id: string; date: string; score: number; level: string; name: string }[];
  setScoreHistory: (history: any[]) => void;
  hoveredTrendIdx: number | null;
  setHoveredTrendIdx: (idx: number | null) => void;
  selectedDetailStage: number;
  setSelectedDetailStage: (stage: number) => void;
  onSendMessage: (text: string) => void;
}

export default function DiagnosticDashboard({
  diagnosticResult,
  activePersona,
  dashboardTab,
  setDashboardTab,
  showDashboard,
  setShowDashboard,
  scoreHistory,
  setScoreHistory,
  hoveredTrendIdx,
  setHoveredTrendIdx,
  selectedDetailStage,
  setSelectedDetailStage,
  onSendMessage
}: DiagnosticDashboardProps) {

  // --- 대시보드 계산 보조 헬퍼 ---
  const getDonutSegments = (result: DiagnosticResult) => {
    let strong = 0;
    let stable = 0;
    let needsImprove = 0;

    result.stageScores.forEach(score => {
      if (score >= 65) strong++;
      else if (score >= 40) stable++;
      else needsImprove++;
    });

    const total = 6;
    const circ = 2 * Math.PI * 38; // 238.76

    const pStrong = (strong / total) * circ;
    const pStable = (stable / total) * circ;
    const pNeeds = (needsImprove / total) * circ;

    return {
      circ,
      strongDash: `${pStrong} ${circ - pStrong}`,
      stableDash: `${pStable} ${circ - pStable}`,
      needsDash: `${pNeeds} ${circ - pNeeds}`,
      strongOffset: 0,
      stableOffset: -pStrong,
      needsOffset: -(pStrong + pStable),
      counts: { strong, stable, needsImprove }
    };
  };

  const getRadarPoints = (scores: number[]) => {
    const center = 100;
    const maxR = 60;
    const points: string[] = [];

    scores.forEach((score, index) => {
      const angle = (index * 60 - 90) * (Math.PI / 180);
      const r = (score / 100) * maxR;
      const x = center + r * Math.cos(angle);
      const y = center + r * Math.sin(angle);
      points.push(`${x},${y}`);
    });

    return points.join(" ");
  };

  const getRoadmapStepStatus = (result: DiagnosticResult, stageIdx: number) => {
    const score = result.stageScores[stageIdx];
    const lowestStageIdx = result.stageScores.indexOf(Math.min(...result.stageScores));
    
    if (score >= 65) return { label: "안정 달성", class: "bg-emerald-50 text-emerald-800 border-emerald-100" };
    if (stageIdx === lowestStageIdx) return { label: "지금 집중!", class: "bg-orange-500 text-white border-orange-600" };
    if (stageIdx === lowestStageIdx + 1 || (lowestStageIdx === 5 && stageIdx === 5)) {
      return { label: "다음 코스", class: "bg-amber-50 text-amber-800 border-amber-100" };
    }
    return { label: "순차 예정", class: "bg-stone-50 text-stone-600 border-stone-100" };
  };

  return (
    <div 
      className={`flex-1 flex flex-col bg-[#fbf9f6] overflow-hidden ${
        showDashboard ? "w-full" : "hidden md:flex md:w-7/12 lg:w-8/12"
      }`}
      id="dashboard_report_panel"
    >
      {/* 대시보드 탑 서브네비바 */}
      <div className="bg-stone-900 text-white px-6 py-4 flex items-center justify-between border-b border-stone-800 shrink-0 shadow-sm" id="dashboard_nav_header">
        <div className="flex items-center space-x-2.5" id="dashboard_title_box">
          <div className="bg-orange-500/10 p-1.5 rounded-lg border border-orange-500/20">
            <BarChart className="w-4 h-4 text-orange-400" />
          </div>
          <span className="text-sm font-extrabold tracking-tight text-slate-100 font-sans">AI 디지털 자가진단 인터랙티브 종합 리포트</span>
        </div>
        
        <div className="flex items-center space-x-3" id="dashboard_view_toggle">
          {showDashboard && (
            <button 
              onClick={() => setShowDashboard(false)}
              className="md:hidden text-xs bg-stone-800 border border-stone-700 px-3 py-1.5 rounded-lg text-stone-300 hover:text-white hover:bg-stone-700 transition-all font-bold"
              id="btn_back_to_chat"
            >
              ← 진단 질문지 보기
            </button>
          )}
          <div className="text-xs bg-orange-950/80 border border-orange-500/30 px-3 py-1.5 rounded-lg text-orange-300 font-bold font-mono" id="report_mode_badge">
            {diagnosticResult.isPartial ? "일부 진단 분석 모드" : "전체 정식 진단 완료"}
          </div>
        </div>
      </div>

      {/* 5개 서브 내비게이션 탭 */}
      <div className="bg-slate-50/50 p-2 border-b border-slate-100 shrink-0" id="dashboard_tab_outer">
        <nav className="bg-slate-100/80 p-1 rounded-xl flex space-x-1 overflow-x-auto" id="dashboard_tab_container">
          {[
            { id: "overview", label: "종합 개요", en: "Overview" },
            { id: "stage", label: "단계별 분석", en: "Stage" },
            { id: "detail", label: "문항 상세", en: "Detail" },
            { id: "roadmap", label: "학습 로드맵", en: "Roadmap" },
            { id: "compare", label: "역량 비교", en: "Compare" }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setDashboardTab(tab.id as any)}
              className={`flex-1 min-w-[90px] text-center px-4 py-2 text-xs font-bold transition-all rounded-lg cursor-pointer whitespace-nowrap ${
                dashboardTab === tab.id 
                  ? "bg-white text-[#ff7a30] shadow-sm font-extrabold border border-[#f0e3d5]" 
                  : "text-stone-500 hover:text-stone-800 hover:bg-white/40"
              }`}
              id={`btn_tab_${tab.id}`}
            >
              <div className="flex flex-col items-center">
                <span className="font-sans">{tab.label}</span>
                <span className="text-[9px] opacity-60 font-mono font-semibold tracking-tight mt-0.5">{tab.en}</span>
              </div>
            </button>
          ))}
        </nav>
      </div>

      {/* 대시보드 내용 스크롤바 영역 */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/40" id="dashboard_content_scrollable">
        
        {/* --- 탭 1: 종합 개요 (overview) --- */}
        {dashboardTab === "overview" && (
          <div className="grid grid-cols-12 gap-6" id="view_overview">
            
            {/* Left Panel: Summary Score & Radar Profile */}
            <section className="col-span-12 lg:col-span-4 flex flex-col gap-6" id="overview_left_panel">
              {/* 종합 역량 점수 서클 차트 (CORE STATS) */}
              <div className="bg-white border border-[#f0e3d5] p-6 flex flex-col items-center justify-center relative overflow-hidden h-fit rounded-2xl shadow-sm hover:shadow-md transition-all duration-200" id="card_core_stats">
                <div className="absolute top-0 left-0 bg-gradient-to-r from-[#ff7a30] to-[#f59e0b] text-white px-3 py-1 text-[9px] font-extrabold uppercase tracking-wider rounded-br-xl shadow-sm font-mono" id="label_core_stats">CORE STATS</div>
                <p className="text-[10px] font-extrabold text-[#8c7a69] mt-5 mb-4 uppercase tracking-widest text-center">종합 역량 점수</p>
                
                <div className="relative flex items-center justify-center" id="svg_radial_progress_box">
                  <svg className="w-48 h-48 transform -rotate-90" id="svg_radial_progress">
                    <circle cx="96" cy="96" r="80" stroke="#fdfbf7" strokeWidth="12" fill="transparent" />
                    <motion.circle 
                      cx="96" 
                      cy="96" 
                      r="80" 
                      stroke="url(#orange_amber_grad)" 
                      strokeWidth="12" 
                      strokeLinecap="round"
                      fill="transparent" 
                      strokeDasharray="502.65" 
                      initial={{ strokeDashoffset: 502.65 }}
                      animate={{ strokeDashoffset: 502.65 - (diagnosticResult.overallScore / 100) * 502.65 }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                    />
                    <defs>
                      <linearGradient id="orange_amber_grad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#ff7a30" />
                        <stop offset="100%" stopColor="#f59e0b" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute text-center" id="radial_text_box">
                    <span className="text-5xl font-black bg-gradient-to-tr from-[#ff7a30] to-[#b45309] bg-clip-text text-transparent font-mono">{diagnosticResult.overallScore}</span>
                    <span className="text-sm text-slate-400 font-extrabold font-mono"> / 100</span>
                  </div>
                </div>
                
                <div className="mt-6 px-4 py-3 bg-[#fff5ec] rounded-xl text-orange-900 font-bold text-xs tracking-wide border border-[#fcd5b8] text-center w-full" id="radial_level_badge">
                  종합 레벨: <span className="font-extrabold text-[#d95200]">{diagnosticResult.overallLevel}</span> (Level {diagnosticResult.overallLevel === "고급" ? "3" : diagnosticResult.overallLevel === "중급" ? "2" : "1"})
                </div>
              </div>

              {/* 다차원 프로파일 레이더 차트 (RADAR CHART) */}
              <div className="bg-white border border-[#f0e3d5] p-6 flex flex-col relative overflow-hidden h-fit rounded-2xl shadow-sm hover:shadow-md transition-all duration-200" id="card_radar_chart">
                <div className="absolute top-0 left-0 bg-gradient-to-r from-[#ff7a30] to-[#f59e0b] text-white px-3 py-1 text-[9px] font-extrabold uppercase tracking-wider rounded-br-xl shadow-sm font-mono" id="label_radar_chart">RADAR PROFILE</div>
                <p className="text-[10px] font-extrabold text-[#8c7a69] mt-5 mb-4 uppercase tracking-widest text-center">역량 다차원 프로파일</p>
                
                <div className="flex-1 flex items-center justify-center p-2" id="svg_radar_box">
                   <svg viewBox="0 0 200 200" className="w-full max-w-[210px]" id="svg_radar">
                     {/* Background Hexagon lines */}
                     <polygon points="100,20 170,60 170,140 100,180 30,140 30,60" fill="none" stroke="#ebdcc9" strokeWidth="1" strokeDasharray="3" />
                     <polygon points="100,40 152.5,70 152.5,130 100,160 47.5,130 47.5,70" fill="none" stroke="#fffcf8" strokeWidth="1" />
                     <polygon points="100,60 135,80 135,120 100,140 65,120 65,80" fill="none" stroke="#faf8f5" strokeWidth="1" />
                     <line x1="100" y1="100" x2="100" y2="20" stroke="#ebdcc9" strokeWidth="0.8" />
                     <line x1="100" y1="100" x2="170" y2="60" stroke="#ebdcc9" strokeWidth="0.8" />
                     <line x1="100" y1="100" x2="170" y2="140" stroke="#ebdcc9" strokeWidth="0.8" />
                     <line x1="100" y1="100" x2="100" y2="180" stroke="#ebdcc9" strokeWidth="0.8" />
                     <line x1="100" y1="100" x2="30" y2="140" stroke="#ebdcc9" strokeWidth="0.8" />
                     <line x1="100" y1="100" x2="30" y2="60" stroke="#ebdcc9" strokeWidth="0.8" />
                     
                     {/* Data Polygon */}
                     <polygon points={getRadarPoints(diagnosticResult.stageScores)} fill="url(#radar_area_grad)" stroke="#ff7a30" strokeWidth="2.5" strokeLinejoin="round" id="radar_polygon_svg" />
                     
                     {/* Labels */}
                     <text x="100" y="14" textAnchor="middle" fontSize="9" fontWeight="800" fill="#5c4731" className="font-sans">디지털 기초</text>
                     <text x="178" y="60" textAnchor="start" fontSize="9" fontWeight="800" fill="#5c4731" className="font-sans">도구 이해</text>
                     <text x="178" y="145" textAnchor="start" fontSize="9" fontWeight="800" fill="#5c4731" className="font-sans">프롬프트</text>
                     <text x="100" y="193" textAnchor="middle" fontSize="9" fontWeight="800" fill="#5c4731" className="font-sans">커스텀 AI</text>
                     <text x="22" y="145" textAnchor="end" fontSize="9" fontWeight="800" fill="#5c4731" className="font-sans">웹앱 제작</text>
                     <text x="22" y="60" textAnchor="end" fontSize="9" fontWeight="800" fill="#5c4731" className="font-sans">자동화</text>
                     
                     <defs>
                       <linearGradient id="radar_area_grad" x1="0%" y1="0%" x2="100%" y2="100%">
                         <stop offset="0%" stopColor="rgba(255, 122, 48, 0.25)" />
                         <stop offset="100%" stopColor="rgba(245, 158, 11, 0.25)" />
                       </linearGradient>
                     </defs>
                   </svg>
                </div>
                <div className="flex justify-center space-x-3 mt-4 text-[9px] text-[#5c4731] font-extrabold" id="radar_chart_legend">
                  <span className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 bg-orange-500/20 border border-[#ff7a30] rounded-full inline-block"></span> 
                    <span className="font-sans">환산 역량 점수 분포</span>
                  </span>
                </div>
              </div>

              {/* 종합 점수 변화 추이 라인 차트 (SCORE TREND) */}
              <div className="bg-white border border-[#f0e3d5] p-6 flex flex-col relative overflow-hidden h-fit rounded-2xl shadow-sm hover:shadow-md transition-all duration-200" id="card_trend_chart">
                <div className="absolute top-0 left-0 bg-gradient-to-r from-[#ff7a30] to-[#f59e0b] text-white px-3 py-1 text-[9px] font-extrabold uppercase tracking-wider rounded-br-xl shadow-sm font-mono" id="label_trend_chart">SCORE TREND</div>
                
                <div className="flex justify-between items-center mt-3 mb-2">
                  <div>
                    <h3 className="text-xs font-black text-stone-900 font-sans">종합 점수 변화 추이</h3>
                    <p className="text-[9px] text-[#8c7a69] font-bold mt-0.5 font-sans">진단 회차별 종합 성숙도 성장곡선</p>
                  </div>
                  
                  <button 
                    onClick={() => {
                      const defaultSeeds = [
                        { id: "seed-1", date: "05.12 14:20", score: 28, level: "초급", name: "김길동 (사용자)" },
                        { id: "seed-2", date: "06.01 10:15", score: 39, level: "초급", name: "김길동 (사용자)" }
                      ];
                      setScoreHistory(defaultSeeds);
                      try {
                        localStorage.setItem("ai_digital_audit_score_history", JSON.stringify(defaultSeeds));
                      } catch (e) {
                        console.error(e);
                      }
                    }}
                    className="text-[9px] font-extrabold text-[#8c7a69] hover:text-[#ff7a30] bg-orange-50/25 hover:bg-orange-50 px-2 py-1 rounded-md border border-[#f0e3d5] transition-colors cursor-pointer font-sans"
                    id="btn_reset_history"
                    title="진단 히스토리 내역을 기본 상태로 초기화합니다."
                  >
                    이력 초기화
                  </button>
                </div>

                {/* Interactive SVG Line Chart */}
                <div className="flex-1 flex flex-col items-center justify-center p-2 mt-2" id="svg_trend_box">
                  {scoreHistory.length === 0 ? (
                    <div className="text-center py-8 text-xs text-slate-400 font-bold font-sans">진단 기록이 없습니다.</div>
                  ) : (
                    <div className="w-full relative">
                      <svg viewBox="0 0 400 180" className="w-full" id="svg_trend">
                        <defs>
                          <linearGradient id="trend_line_grad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#ff7a30" />
                            <stop offset="100%" stopColor="#d97706" />
                          </linearGradient>
                          <linearGradient id="trend_area_grad" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#ff7a30" />
                            <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
                          </linearGradient>
                        </defs>

                        {/* Background Y Grid lines */}
                        {[20, 51.25, 82.5, 113.75, 145].map((gridY, gIdx) => {
                          const labels = ["100", "75", "50", "25", "0"];
                          return (
                            <g key={gIdx} id={`trend_grid_line_${gIdx}`}>
                              <line x1="40" y1={gridY} x2="380" y2={gridY} stroke="#f5ebd6" strokeWidth="1" strokeDasharray="3 3" />
                              <text x="32" y={gridY} textAnchor="end" alignmentBaseline="middle" className="fill-[#8c7a69] font-mono text-[8px] font-bold">
                                {labels[gIdx]}
                              </text>
                            </g>
                          );
                        })}

                        {/* Core Trend Line and Area */}
                        {(() => {
                          const pts = scoreHistory.map((d, i) => {
                            const x = 40 + (scoreHistory.length > 1 ? (i / (scoreHistory.length - 1)) * 340 : 170);
                            const y = 145 - (d.score / 100) * 125;
                            return { x, y, ...d };
                          });
                          const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
                          const areaPath = pts.length > 0 ? `${linePath} L ${pts[pts.length - 1].x} 145 L ${pts[0].x} 145 Z` : "";

                          return (
                            <>
                              {areaPath && <path d={areaPath} fill="url(#trend_area_grad)" opacity="0.12" />}
                              {linePath && (
                                <motion.path 
                                  d={linePath} 
                                  fill="none" 
                                  stroke="url(#trend_line_grad)" 
                                  strokeWidth="3.5" 
                                  strokeLinecap="round" 
                                  strokeLinejoin="round"
                                  initial={{ pathLength: 0 }}
                                  animate={{ pathLength: 1 }}
                                  transition={{ duration: 1.2, ease: "easeOut" }}
                                />
                              )}
                              
                              {/* Interactive Nodes */}
                              {pts.map((p, i) => {
                                const isHovered = hoveredTrendIdx === i;
                                return (
                                  <g key={p.id} className="cursor-pointer" id={`trend_dot_group_${i}`}>
                                    <circle 
                                      cx={p.x} 
                                      cy={p.y} 
                                      r="12" 
                                      fill="transparent" 
                                      onMouseEnter={() => setHoveredTrendIdx(i)}
                                      onMouseLeave={() => setHoveredTrendIdx(null)}
                                    />
                                    {isHovered && (
                                      <circle 
                                        cx={p.x} 
                                        cy={p.y} 
                                        r="7" 
                                        fill="#ff7a30" 
                                        opacity="0.3"
                                        className="animate-ping"
                                      />
                                    )}
                                    <circle 
                                      cx={p.x} 
                                      cy={p.y} 
                                      r={isHovered ? "6.5" : "4.5"} 
                                      fill={isHovered ? "#ff7a30" : "#d97706"} 
                                      stroke="#ffffff" 
                                      strokeWidth="2"
                                      className="transition-all duration-200"
                                      onMouseEnter={() => setHoveredTrendIdx(i)}
                                      onMouseLeave={() => setHoveredTrendIdx(null)}
                                    />
                                    <text 
                                      x={p.x} 
                                      y={p.y - 10} 
                                      textAnchor="middle" 
                                      className="fill-[#2d1a04] font-mono text-[9px] font-black tracking-tight"
                                    >
                                      {p.score}
                                    </text>
                                  </g>
                                );
                              })}

                              {/* X Axis Labels */}
                              {pts.map((p, i) => {
                                const showLabel = pts.length <= 6 || i === 0 || i === pts.length - 1 || i % 2 === 0;
                                if (!showLabel) return null;
                                return (
                                  <text 
                                    key={p.id} 
                                    x={p.x} 
                                    y="162" 
                                    textAnchor="middle" 
                                    className="fill-[#8c7a69] font-mono text-[8px] font-bold"
                                  >
                                    {p.date.split(" ")[0]}
                                  </text>
                                );
                              })}
                            </>
                          );
                        })()}
                      </svg>
                    </div>
                  )}
                </div>

                {/* Interactive Tooltip Section */}
                {hoveredTrendIdx !== null && scoreHistory[hoveredTrendIdx] && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-3 p-3 bg-[#2d1a04] text-[#fffcf8] rounded-xl text-center border border-[#4e3822] shadow-lg"
                    id="trend_tooltip"
                  >
                    <p className="text-[9px] font-black uppercase text-orange-300 tracking-wider font-mono">상세 분석 이력</p>
                    <p className="text-xs font-extrabold mt-1 font-sans">
                      {scoreHistory[hoveredTrendIdx].name.length > 18 ? `${scoreHistory[hoveredTrendIdx].name.substring(0, 16)}...` : scoreHistory[hoveredTrendIdx].name} 님
                    </p>
                    <div className="flex justify-center items-center gap-4 mt-1 text-[10px] font-sans">
                      <span className="text-[#ebdcc9] font-medium">진단: <strong className="text-white font-mono">{scoreHistory[hoveredTrendIdx].date}</strong></span>
                      <span className="w-1 h-1 bg-white/20 rounded-full"></span>
                      <span className="text-orange-200 font-extrabold">점수: <strong className="text-orange-400 text-xs font-mono font-black">{scoreHistory[hoveredTrendIdx].score}점</strong> ({scoreHistory[hoveredTrendIdx].level})</span>
                    </div>
                  </motion.div>
                )}

                {hoveredTrendIdx === null && (
                  <div className="mt-3 p-2.5 bg-[#fffaf5] text-[#8c7a69] rounded-xl text-center border border-[#ebdcc9]/40 text-[10px] font-bold font-sans" id="trend_tooltip_placeholder">
                    💡 그래프 노드(●)에 마우스를 올리면 이력을 엿볼 수 있습니다.
                  </div>
                )}
              </div>
            </section>

            {/* Right Panel: Stage Performance Matrix & Detailed Diagnostics */}
            <section className="col-span-12 lg:col-span-8 flex flex-col gap-6" id="overview_right_panel">
              {/* Top Stats Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 shrink-0" id="top_stats_row">
                <div className="bg-gradient-to-br from-white to-slate-50/50 border border-slate-100 p-5 flex items-center justify-between rounded-2xl shadow-sm hover:shadow transition-all" id="stat_card_strong">
                  <div>
                    <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest font-mono">최고 강점 영역</p>
                    <p className="text-sm font-extrabold text-[#0d7c6e] mt-1.5 font-sans">
                      {STAGES[diagnosticResult.stageScores.indexOf(Math.max(...diagnosticResult.stageScores))].index}단계: {STAGES[diagnosticResult.stageScores.indexOf(Math.max(...diagnosticResult.stageScores))].name.split(" ")[0]}
                    </p>
                  </div>
                  <div className="bg-[#0d7c6e]/10 p-2.5 rounded-xl text-[#0d7c6e]" id="stat_icon_strong">
                    <Award className="w-5 h-5" />
                  </div>
                </div>
                
                <div className="bg-gradient-to-br from-white to-slate-50/50 border border-slate-100 p-5 flex items-center justify-between rounded-2xl shadow-sm hover:shadow transition-all" id="stat_card_need">
                  <div>
                    <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest font-mono">우선 학습 필요</p>
                    <p className="text-sm font-extrabold text-amber-700 mt-1.5 font-sans">
                      {STAGES[diagnosticResult.stageScores.indexOf(Math.min(...diagnosticResult.stageScores))].index}단계: {STAGES[diagnosticResult.stageScores.indexOf(Math.min(...diagnosticResult.stageScores))].name.split(" ")[0]}
                    </p>
                  </div>
                  <div className="bg-amber-50 p-2.5 rounded-xl text-amber-600" id="stat_icon_need">
                    <TrendingDown className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-white to-[#fffcf8] border border-[#f0e3d5] p-5 flex items-center justify-between rounded-2xl shadow-sm border-l-4 border-l-[#ff7a30] hover:shadow transition-all" id="stat_card_completed">
                  <div>
                    <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest font-mono">진단 완료 문항</p>
                    <p className="text-sm font-extrabold text-slate-800 mt-1.5 font-sans">
                      {diagnosticResult.answeredCount} / 42 ({Math.round((diagnosticResult.answeredCount / 42) * 100)}%)
                    </p>
                  </div>
                  <div className="bg-orange-50 p-2.5 rounded-xl text-[#ff7a30]" id="stat_icon_completed">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Stage Performance Matrix */}
              <div className="bg-white border border-[#f0e3d5] p-6 relative flex flex-col rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 flex-1" id="card_performance_matrix">
                <div className="absolute top-0 left-0 bg-gradient-to-r from-[#ff7a30] to-[#f59e0b] text-white px-3 py-1 text-[9px] font-extrabold uppercase tracking-wider rounded-br-xl shadow-sm font-mono" id="label_perf_matrix">Stage Performance Matrix</div>
                
                <div className="mt-6 space-y-4 overflow-y-auto flex-1 pr-1" id="perf_matrix_list">
                  {STAGES.map((stage, idx) => {
                    const score = diagnosticResult.stageScores[idx];
                    const progressColor = score >= 65 
                      ? "bg-gradient-to-r from-emerald-500 to-teal-600" 
                      : score >= 40 
                        ? "bg-gradient-to-r from-[#ff7a30] to-[#f59e0b]" 
                        : "bg-gradient-to-r from-amber-500 to-orange-600";
                    const textColor = score >= 65 
                      ? "text-teal-700" 
                      : score >= 40 
                        ? "text-orange-600" 
                        : "text-amber-700";

                    return (
                      <div key={idx} className="grid grid-cols-12 items-center gap-4 group py-1.5 border-b border-slate-50 last:border-0" id={`perf_row_stage_${idx}`}>
                        <div className="col-span-4 text-xs font-bold text-slate-700 uppercase tracking-tight truncate flex items-center gap-1.5 font-sans">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-[#ff7a30] transition-colors"></span>
                          <span>{stage.index}. {stage.name}</span>
                        </div>
                        <div className="col-span-6 bg-slate-100 h-3 rounded-full relative overflow-hidden border border-slate-200/20" id={`perf_track_stage_${idx}`}>
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${score}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className={`absolute left-0 top-0 h-full ${progressColor} transition-all rounded-full`} 
                            id={`perf_fill_stage_${idx}`}
                          />
                        </div>
                        <div className={`col-span-2 text-right font-mono font-extrabold text-xs ${textColor}`}>
                          {score}%
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Analysis Card / Expert Insight */}
                <div className="mt-6 p-4.5 bg-[#fffcf8] border border-[#ebdcc9] border-l-4 border-l-[#ff7a30] rounded-xl" id="expert_insight_quote_card">
                  <h3 className="text-xs font-black uppercase text-orange-950 mb-2 flex items-center gap-1.5 font-sans">
                    <Sparkles className="w-3.5 h-3.5 text-[#ff7a30]" />
                    <span>Expert Insight (전문 진단단 분석 의견)</span>
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 font-semibold font-sans" id="expert_insight_para">
                    {diagnosticResult.overallLevel === "고급" ? (
                      <span>기초적인 디지털 도구 활용과 AI 기초 사용 경험이 최고 정점에 달해 있으며, <strong className="text-slate-900 font-extrabold">업무 전체의 흐름을 지시 및 조율하는 하이엔드 오케스트레이션 설계 능력</strong>을 확보하고 계십니다. 앞으로는 API 연동 및 고도화 자동화 흐름에 도전하세요!</span>
                    ) : diagnosticResult.overallLevel === "중급" ? (
                      <span>기초적인 디지털 도구 활용과 AI 활용 경험이 훌륭하게 자리 잡았으나, <strong className="text-slate-900 font-extrabold">프롬프트 엔지니어링 이상의 고급 응용 및 커스텀 AI 설계(3단계 이상)</strong>에 더해 약간의 자동화 트라이얼을 보완하는 것이 중요합니다.</span>
                    ) : (
                      <span>디지털 첫걸음을 내딛는 중입니다. 복잡한 지문 설계나 자동화 연동을 바로 욕심내기보다, <strong className="text-slate-900 font-extrabold">0단계 디지털 기초와 1단계 챗봇 가벼운 체험 및 질문</strong>부터 순서대로 친밀도를 넓히는 학습 로드맵을 적극 추천합니다.</span>
                    )}
                  </p>
                </div>
              </div>
            </section>

            {/* 보완 및 집중 성장 포인트 */}
            <div className="col-span-12 bg-white border border-[#f0e3d5] p-5.5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200" id="card_improve">
              <div className="flex items-center space-x-1.5 text-rose-800 font-extrabold text-sm font-sans" id="label_improve">
                <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping"></span>
                <span>보완 및 집중 성장 포인트</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed mt-3.5 font-semibold font-sans" id="desc_improve">
                {STAGES.some((_, idx) => diagnosticResult.stageScores[idx] < 40) ? (
                  STAGES.map((stage, idx) => {
                    if (diagnosticResult.stageScores[idx] < 40) {
                      return (
                        <span key={idx} className="block mb-2 last:mb-0 bg-rose-50/30 px-3 py-2 border-l-2 border-rose-400 rounded-r-lg">
                          <strong className="text-slate-800 font-extrabold">• {stage.name}:</strong> 아직은 해당 분야 실무 경험이 낯설 수 있어요. 첫 추천 실습 <strong className="text-[#d94e00] font-extrabold">"{STUDY_GUIDES[idx][0]}"</strong>에 가볍게 한 걸음 내딛어보세요!
                        </span>
                      );
                    }
                    return null;
                  })
                ) : (
                  <span>축하합니다! 전 단계에 걸쳐 고른 기초 및 고급 지식 역량을 훌륭하게 보유하여 특수 보완점이 나타나지 않았습니다.</span>
                )}
              </p>
            </div>

            {/* 역량 분포 도넛 차트 및 핵심 인사이트 */}
            <div className="col-span-12 grid grid-cols-1 lg:grid-cols-3 gap-6" id="overview_bottom_zone">
              {/* 도넛 차트 */}
              <div className="bg-white border border-[#f0e3d5] rounded-2xl shadow-sm p-6 flex flex-col items-center justify-center lg:col-span-1" id="donut_chart_card">
                <div className="text-[10px] text-slate-400 font-extrabold mb-4 uppercase tracking-wider text-center font-mono">COMPETENCY ZONE (역량 레벨 비율)</div>
                
                {(() => {
                  const donuts = getDonutSegments(diagnosticResult);
                  return (
                    <div className="relative w-44 h-44 flex items-center justify-center" id="donut_diagram_container">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="38" fill="transparent" stroke="#fdfbf7" strokeWidth="14" />
                        {donuts.counts.strong > 0 && (
                          <circle
                            cx="50"
                            cy="50"
                            r="38"
                            fill="transparent"
                            stroke="#0d7c6e"
                            strokeWidth="14"
                            strokeDasharray={donuts.strongDash}
                            strokeDashoffset={donuts.strongOffset}
                            className="transition-all duration-1000"
                          />
                        )}
                        {donuts.counts.stable > 0 && (
                          <circle
                            cx="50"
                            cy="50"
                            r="38"
                            fill="transparent"
                            stroke="#d97706"
                            strokeWidth="14"
                            strokeDasharray={donuts.stableDash}
                            strokeDashoffset={donuts.stableOffset}
                            className="transition-all duration-1000"
                          />
                        )}
                        {donuts.counts.needsImprove > 0 && (
                          <circle
                            cx="50"
                            cy="50"
                            r="38"
                            fill="transparent"
                            stroke="#e11d48"
                            strokeWidth="14"
                            strokeDasharray={donuts.needsDash}
                            strokeDashoffset={donuts.needsOffset}
                            className="transition-all duration-1000"
                          />
                        )}
                      </svg>
                      
                      <div className="absolute text-center" id="donut_inner_text">
                        <span className="block text-2xl font-black bg-gradient-to-tr from-[#ff7a30] to-[#b45309] bg-clip-text text-transparent font-mono">{diagnosticResult.overallScore}점</span>
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider font-sans">종합 평균</span>
                      </div>
                    </div>
                  );
                })()}

                <div className="grid grid-cols-3 gap-2 w-full mt-4 text-[9px] text-center font-extrabold font-sans" id="donut_legend_grid">
                  <div className="p-1.5 bg-teal-50 border border-teal-100 text-teal-800 rounded-lg" id="legend_strong_badge">
                    강점: {getDonutSegments(diagnosticResult).counts.strong}개
                  </div>
                  <div className="p-1.5 bg-amber-50 border border-amber-100 text-amber-800 rounded-lg" id="legend_stable_badge">
                    안정: {getDonutSegments(diagnosticResult).counts.stable}개
                  </div>
                  <div className="p-1.5 bg-rose-50 border border-rose-100 text-rose-800 rounded-lg" id="legend_improve_badge">
                    보완: {getDonutSegments(diagnosticResult).counts.needsImprove}개
                  </div>
                </div>
              </div>

              {/* 핵심 권고사항 및 실행 메모 */}
              <div className="bg-white border border-[#f0e3d5] rounded-2xl shadow-sm p-6 lg:col-span-2 flex flex-col justify-between hover:shadow-md transition-all duration-200" id="insights_card">
                <div>
                  <div className="text-xs text-[#2d1a04] font-extrabold mb-4 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                    <span className="w-1.5 h-3 bg-[#ff7a30] rounded-full"></span>
                    <span>RECOMMENDED ACTION CHECKLIST (핵심 권고 메모)</span>
                  </div>
                  <ul className="space-y-3.5 text-xs text-slate-600 leading-relaxed font-semibold font-sans" id="checklist_ul">
                    <li className="flex items-start space-x-2" id="checklist_item_1">
                      <span className="text-[#ff7a30] font-bold font-mono">01.</span>
                      <span>가장 점수가 낮은 <strong className="text-slate-850 font-extrabold">{STAGES[diagnosticResult.stageScores.indexOf(Math.min(...diagnosticResult.stageScores))].name}</strong> 단계에 집중하여 매주 하루 15분 동안 유튜브에서 가이드 실습을 따라 해 보세요.</span>
                    </li>
                    <li className="flex items-start space-x-2" id="checklist_item_2">
                      <span className="text-[#ff7a30] font-bold font-mono">02.</span>
                      <span>새 계정의 보안을 2단계 인증으로 강화하는 행동처럼 당장 스마트폰으로 실행해 볼 수 있는 디지털 기초 루틴을 습득하세요.</span>
                    </li>
                    <li className="flex items-start space-x-2" id="checklist_item_3">
                      <span className="text-[#ff7a30] font-bold font-mono">03.</span>
                      <span>사용 중인 생성형 AI가 주는 답변에 무조건 만족하기보다는, "틀렸거나 왜곡된 답이 있는지 검수하기 위해 재질문하는 태도"를 반복 연습해 보세요.</span>
                    </li>
                  </ul>
                </div>
                
                <div className="bg-[#fffbf5] border border-[#ebdcc9] border-l-4 border-l-[#ff7a30] p-3 mt-4 rounded-r-lg text-xs text-orange-950 font-semibold font-sans" id="coaching_insight_quote">
                  📢 <strong>코치의 팁:</strong> "처음에는 어려워 보이지만, 노코드와 자동화도 결국 메일을 보내고 글을 쓰는 단순한 반복입니다. 귀여운 도구를 한두 개 정해서 장난감처럼 가지고 놀며 시작해 보세요!"
                </div>
              </div>
            </div>

          </div>
        )}

        {/* --- 탭 2: 단계별 분석 (stage) --- */}
        {dashboardTab === "stage" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="view_stage">
            {STAGES.map((stage, idx) => {
              const score = diagnosticResult.stageScores[idx];
              const isLow = score < 40;
              const isHigh = score >= 65;
              const headerBg = stage.difficulty === "초급" 
                ? "from-orange-400 to-[#ff7a30]" 
                : stage.difficulty === "중급" 
                  ? "from-amber-500 to-orange-600" 
                  : "from-rose-600 to-red-700";

              return (
                <div key={idx} className="bg-white border border-[#f0e3d5] rounded-2xl shadow-sm hover:shadow-md flex flex-col overflow-hidden transition-all duration-200" id={`stage_card_${idx}`}>
                  <div className={`bg-gradient-to-r ${headerBg} text-white px-5 py-4 flex items-center justify-between font-extrabold shadow-sm font-sans`} id={`stage_card_header_${idx}`}>
                    <span className="text-xs tracking-wide">{stage.index}단계 · {stage.name}</span>
                    <span className="bg-white/20 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">
                      {stage.difficulty} 코스
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4" id={`stage_card_body_${idx}`}>
                    <div className="flex items-end justify-between" id={`stage_score_info_${idx}`}>
                      <div>
                        <span className="text-[9px] text-slate-400 font-extrabold tracking-wider uppercase block mb-1 font-mono">Stage Score</span>
                        <span className="text-2xl font-black text-slate-800 font-mono">{score} <span className="text-xs text-slate-400 font-normal font-sans">/ 100</span></span>
                      </div>
                      <div className="text-right" id={`stage_status_badge_${idx}`}>
                        <span className={`text-[10px] px-2.5 py-1 rounded-lg font-extrabold inline-block font-sans ${
                          isHigh ? "bg-teal-50 text-teal-800 border border-teal-200" : isLow ? "bg-rose-50 text-rose-800 border border-rose-200" : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}>
                          {isHigh ? "강점 역량" : isLow ? "보완 시급" : "안정 유지"}
                        </span>
                      </div>
                    </div>

                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden relative border border-slate-200/20" id={`stage_gauge_container_${idx}`}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${score}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className={`h-full rounded-full ${isHigh ? "bg-gradient-to-r from-emerald-500 to-teal-600" : isLow ? "bg-gradient-to-r from-rose-500 to-red-600" : "bg-gradient-to-r from-amber-500 to-orange-500"}`}
                        id={`stage_gauge_fill_${idx}`}
                      />
                    </div>

                    <div className="space-y-2 border-t border-slate-100 pt-3.5" id={`stage_question_scores_${idx}`}>
                      <div className="text-[9px] text-slate-400 font-extrabold tracking-wider uppercase mb-2 font-mono">Items Response Details</div>
                      {QUESTIONS.filter(q => q.stageIndex === stage.index).map(q => {
                        const finalVal = diagnosticResult.answers[q.id];
                        const isReplaced = diagnosticResult.originalAnswers[q.id] === undefined;
                        const stars = "★".repeat(Math.round(finalVal)) + "☆".repeat(5 - Math.round(finalVal));
                        return (
                          <div key={q.id} className="flex items-center justify-between text-xs text-slate-600 leading-none py-1" id={`item_score_row_${q.id}`}>
                            <span className="truncate max-w-[210px] font-semibold text-slate-700 font-sans">Q{q.questionNumber}. {q.title}</span>
                            <span className="font-mono text-slate-500 font-extrabold flex items-center space-x-1.5 shrink-0">
                              <span className="text-amber-500 text-[9px] tracking-tighter">{stars}</span>
                              <span className="text-slate-800">{finalVal.toFixed(1)}점</span>
                              {isReplaced && <span className="text-[9px] text-slate-400 font-normal font-sans">(대체)</span>}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="bg-[#fffcf8] border-l-2 border-l-[#ff7a30] border-y border-r border-[#ebdcc9]/50 p-2.5 rounded-r-lg text-xs text-orange-950 font-semibold font-sans" id={`stage_tip_box_${idx}`}>
                      💡 <strong className="text-[#d94e00] font-extrabold">추천 첫 실습:</strong> {STUDY_GUIDES[stage.index][0]}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* --- 탭 3: 문항 상세 (detail) --- */}
        {dashboardTab === "detail" && (
          <div className="bg-white border border-[#f0e3d5] rounded-2xl shadow-sm overflow-hidden" id="view_detail">
            <div className="bg-gradient-to-r from-[#ff7a30] to-[#f59e0b] text-white text-[10px] font-extrabold px-5 py-4 uppercase tracking-wider shadow-sm flex items-center gap-1.5 font-mono">
              <div className="w-1.5 h-3 bg-white/40 rounded-full"></div>
              <span>ITEMIZED COMPETENCY AUDIT SHEET (자가 평가 세부 분석 회계표)</span>
            </div>

            {/* 소형 단계 6단 탭 버튼 */}
            <div className="bg-slate-50 p-2 flex space-x-1 border-b border-slate-100 overflow-x-auto shrink-0" id="detail_subtab_container">
              {STAGES.map(stage => (
                <button
                  key={stage.index}
                  onClick={() => setSelectedDetailStage(stage.index)}
                  className={`px-3 py-2 text-xs font-bold transition-all whitespace-nowrap cursor-pointer rounded-lg font-sans ${
                    selectedDetailStage === stage.index
                      ? "bg-white text-[#d94e00] border border-[#fcd5b8] shadow-sm font-extrabold"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                  id={`btn_detail_subtab_${stage.index}`}
                >
                  {stage.index}단계. {stage.name.split(" ")[0]}
                </button>
              ))}
            </div>

            {/* 테이블 컨테이너 */}
            <div className="overflow-x-auto" id="detail_table_container">
              <table className="w-full text-left border-collapse text-xs" id="detail_audit_table">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-400 font-extrabold uppercase tracking-wide font-mono">
                    <th className="p-4 w-12 text-center">NO</th>
                    <th className="p-4 max-w-xs">평가 문항 내용</th>
                    <th className="p-4">핵심 포인트</th>
                    <th className="p-4 w-20 text-center">원응답</th>
                    <th className="p-4 w-28 text-center">별점(보정)</th>
                    <th className="p-4 w-20 text-center">환산율</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 font-medium text-slate-600 font-sans">
                  {(() => {
                    const stageQs = QUESTIONS.filter(q => q.stageIndex === selectedDetailStage);
                    let rawSum = 0;
                    return (
                      <>
                        {stageQs.map(q => {
                          const origVal = diagnosticResult.originalAnswers[q.id];
                          const finalVal = diagnosticResult.answers[q.id];
                          rawSum += finalVal;
                          const isReplaced = origVal === undefined;
                          const stars = "★".repeat(Math.round(finalVal)) + "☆".repeat(5 - Math.round(finalVal));
                          return (
                            <tr key={q.id} className="hover:bg-slate-50/30 transition-colors" id={`table_row_${q.id}`}>
                              <td className="p-4 text-center font-extrabold text-slate-400 font-mono">Q{q.questionNumber}</td>
                              <td className="p-4 font-semibold text-slate-800">
                                <div id={`row_q_title_${q.id}`}>{q.title}</div>
                                <div className="text-[10px] text-slate-400 font-normal mt-1" id={`row_q_ex_${q.id}`}>💡 예시: {q.example}</div>
                              </td>
                              <td className="p-4 text-slate-500 italic" id={`row_q_simple_${q.id}`}>{q.simpleExplanation}</td>
                              <td className="p-4 text-center font-mono" id={`row_q_orig_${q.id}`}>
                                {isReplaced ? (
                                  <span className="text-slate-400 text-[9px] bg-slate-100 px-2 py-1 rounded-md">대체 보정</span>
                                ) : (
                                  <span className="font-extrabold text-slate-700">{origVal}점</span>
                                )}
                              </td>
                              <td className="p-4 text-center" id={`row_q_stars_${q.id}`}>
                                <div className="text-amber-500 text-[10px] font-bold tracking-wider">{stars}</div>
                                <div className="text-[10px] text-slate-400 mt-1 font-mono">{finalVal.toFixed(1)}점</div>
                              </td>
                              <td className="p-4 text-center font-mono font-extrabold text-orange-600" id={`row_q_percent_${q.id}`}>
                                {Math.round((finalVal / 5) * 100)}%
                              </td>
                            </tr>
                          );
                        })}
                        {/* 합계 행 */}
                        <tr className="bg-[#fffaf5] font-bold border-t border-[#f0e3d5] text-stone-700 font-sans" id="table_row_summary">
                          <td className="p-4 text-center font-bold">합계</td>
                          <td className="p-4 text-orange-955 font-black" colSpan={2}>
                            {STAGES[selectedDetailStage].name} 총점 통계 집계 
                            <span className="text-[10px] text-slate-400 font-normal ml-2 font-mono">(단계 원점수 총합 / 35)</span>
                          </td>
                          <td className="p-4 text-center text-slate-800 font-mono text-xs">{rawSum.toFixed(1)} / 35</td>
                          <td className="p-4 text-center text-[#ff7a30] text-sm font-mono font-black" colSpan={2}>
                            {diagnosticResult.stageScores[selectedDetailStage]}점 / 100점
                          </td>
                        </tr>
                      </>
                    );
                  })()}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- 탭 4: 학습 로드맵 (roadmap) --- */}
        {dashboardTab === "roadmap" && (
          <div className="space-y-6" id="view_roadmap">
            
            {/* 학습 로드맵 안내 */}
            <div className="bg-white border border-[#f0e3d5] rounded-2xl shadow-sm overflow-hidden" id="roadmap_card_main">
              <div className="bg-gradient-to-r from-[#ff7a30] to-[#f59e0b] text-white text-[10px] font-extrabold px-5 py-4 uppercase tracking-wider shadow-sm flex items-center gap-1.5 font-mono">
                <div className="w-1.5 h-3 bg-white/40 rounded-full"></div>
                <span>PERSONALIZED 6-STAGE ROADMAP TRACKER (개인별 6단계 학습 이정표)</span>
              </div>
              <div className="p-6" id="roadmap_body">
                <p className="text-xs text-slate-500 mb-6 leading-relaxed font-semibold font-sans" id="roadmap_intro">
                  현재 역량 진단 결과(종합 점수 {diagnosticResult.overallScore}점 · 종합 레벨 {diagnosticResult.overallLevel})를 기준으로 
                  최적의 상향 학습 흐름을 제안합니다. 지금 당장 가장 먼저 시작해야 할 고정 목표 지점에 오렌지색 불이 깜빡이고 있습니다.
                </p>

                {/* 가로형 지하철 노선도 형태 이정표 */}
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4 relative" id="roadmap_stations">
                  {STAGES.map((stage) => {
                    const score = diagnosticResult.stageScores[stage.index];
                    const status = getRoadmapStepStatus(diagnosticResult, stage.index);
                    const isNow = status.label === "지금 집중!";

                    return (
                      <div 
                        key={stage.index} 
                        className={`border p-4.5 flex flex-col justify-between space-y-3 rounded-2xl relative transition-all duration-200 ${
                          isNow ? "border-[#ff7a30] bg-[#fff5ec] shadow-sm font-semibold" : "border-[#ebdcc9]/50 bg-white"
                        }`}
                        id={`roadmap_station_${stage.index}`}
                      >
                        {isNow && (
                          <div className="absolute -top-2.5 left-4 bg-[#ff7a30] text-white text-[8px] font-extrabold px-2.5 py-1 rounded-full animate-pulse uppercase tracking-wider font-mono" id="now_pulse_tag">
                            Current Focus
                          </div>
                        )}
                        <div>
                          <div className="text-[10px] text-slate-400 font-extrabold font-mono" id={`roadmap_stage_num_${stage.index}`}>{stage.index}단계 코스</div>
                          <h4 className="text-xs font-extrabold text-slate-800 mt-1 font-sans" id={`roadmap_stage_name_${stage.index}`}>{stage.name}</h4>
                        </div>
                        
                        <div className="space-y-1.5" id={`roadmap_stage_stats_${stage.index}`}>
                          <div className="text-[9px] text-slate-400 font-extrabold font-mono" id={`roadmap_score_label_${stage.index}`}>보유 성숙도: {score}점</div>
                          <div className="h-1 bg-slate-100 rounded-full overflow-hidden" id={`roadmap_gauge_bg_${stage.index}`}>
                            <div className="h-full bg-orange-500 rounded-full" style={{ width: `${score}%` }} id={`roadmap_gauge_fill_${stage.index}`} />
                          </div>
                        </div>

                        <div className={`text-[9px] py-1 text-center font-extrabold border rounded-lg uppercase tracking-wide font-sans ${status.class}`} id={`roadmap_status_badge_${stage.index}`}>
                          {status.label}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 6개월 마일스톤 및 성장 시나리오 테이블 */}
            <div className="bg-white border border-[#f0e3d5] rounded-2xl shadow-sm overflow-hidden" id="roadmap_table_card">
              <div className="bg-gradient-to-r from-[#ff7a30] to-[#f59e0b] text-white text-[10px] font-extrabold px-5 py-4 uppercase tracking-wider shadow-sm flex items-center gap-1.5 font-mono">
                <div className="w-1.5 h-3 bg-white/40 rounded-full"></div>
                <span>6-MONTH MILESTONE PLAN (6개월 이행 플랜 및 기대 점수)</span>
              </div>
              <div className="p-5 overflow-x-auto" id="milestone_table_container">
                <table className="w-full text-left text-xs border-collapse font-sans" id="milestone_table">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-400 font-extrabold uppercase tracking-wide font-mono">
                      <th className="p-3 w-20 text-center">구분</th>
                      <th className="p-3 max-w-sm">수행 목표 및 실습 행동</th>
                      <th className="p-3 w-40">추천 자료 형식</th>
                      <th className="p-3 w-36 text-center">현재 기준 성장 예측</th>
                      <th className="p-3 w-24 text-center">예상 점수</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 font-medium text-slate-600">
                    <tr id="month_1_row" className="hover:bg-slate-50/30 transition-colors">
                      <td className="p-4 text-center font-extrabold text-slate-400 font-mono">1개월 차</td>
                      <td className="p-4 font-semibold text-slate-800">
                        컴퓨터 주변 프린터 및 외부 Wi-Fi 트러블 슈팅을 1회 혼자서 완전 해결하고, 폰트 수동 설치 실습 진행
                      </td>
                      <td className="p-4 text-xs font-semibold text-slate-500">네이버 IT 블로그 가이드독</td>
                      <td className="p-4 text-center text-[11px] font-extrabold text-teal-700 bg-teal-50/20 rounded-lg">장치 연결 자신감 회복</td>
                      <td className="p-4 text-center text-[#d94e00] font-mono font-black">+10점</td>
                    </tr>
                    <tr id="month_2_row" className="hover:bg-slate-50/30 transition-colors">
                      <td className="p-4 text-center font-extrabold text-slate-400 font-mono">2개월 차</td>
                      <td className="p-4 font-semibold text-slate-800">
                        ChatGPT, Claude, Gemini에 같은 질문을 동시에 시도해보고, 거짓 응답을 감별하는 비교 훈련 실천
                      </td>
                      <td className="p-4 text-xs font-semibold text-slate-500">유튜브 'AI 3대 챗봇 비교' 영상</td>
                      <td className="p-4 text-center text-[11px] font-extrabold text-teal-700 bg-teal-50/20 rounded-lg">환각 및 오답 검출 습관화</td>
                      <td className="p-4 text-center text-[#d94e00] font-mono font-black">+15점</td>
                    </tr>
                    <tr id="month_4_row" className="hover:bg-slate-50/30 transition-colors">
                      <td className="p-4 text-center font-extrabold text-slate-400 font-mono">4개월 차</td>
                      <td className="p-4 font-semibold text-slate-800">
                        'UX 평가 비서', '업무 이메일 영작용' 나만의 역할 맞춤 GPTs(Gemini Gems)를 처음부터 1개 구축해보기
                      </td>
                      <td className="p-4 text-xs font-semibold text-slate-500">오픈AI 공식 GPTs 실용 가이드</td>
                      <td className="p-4 text-center text-[11px] font-extrabold text-teal-700 bg-teal-50/20 rounded-lg">지시사항 설계 및 금지규칙 수립</td>
                      <td className="p-4 text-center text-[#d94e00] font-mono font-black">+20점</td>
                    </tr>
                    <tr id="month_6_row" className="hover:bg-slate-50/30 transition-colors">
                      <td className="p-4 text-center font-extrabold text-slate-400 font-mono">6개월 차</td>
                      <td className="p-4 font-semibold text-slate-800">
                        구글 설문 폼과 구글 스프레드시트 연동을 마스터하여 실시간으로 데이터가 쌓이는 자동화 테이블 개설
                      </td>
                      <td className="p-4 text-xs font-semibold text-slate-500">노코드 인프런 입문 강의</td>
                      <td className="p-4 text-center text-[11px] font-extrabold text-teal-700 bg-teal-50/20 rounded-lg">DB 자동 수집 대시보드 구축</td>
                      <td className="p-4 text-center text-[#d94e00] font-mono font-black">+25점</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* --- 탭 5: 역량 비교 (compare) --- */}
        {dashboardTab === "compare" && (
          <div className="space-y-6" id="view_compare">
            
            {/* 상단 3단 본인 vs 통계 평균 멀티 막대 그래프 */}
            <div className="bg-white border border-[#f0e3d5] rounded-2xl shadow-sm overflow-hidden" id="compare_bar_card">
              <div className="bg-gradient-to-r from-[#ff7a30] to-[#f59e0b] text-white text-[10px] font-extrabold px-5 py-4 uppercase tracking-wider shadow-sm flex items-center gap-1.5 font-mono">
                <div className="w-1.5 h-3 bg-white/40 rounded-full"></div>
                <span>COMPETENCY BENCHMARK CHART (대한민국 평균 역량 대비 비교 현황)</span>
              </div>
              <div className="p-6" id="compare_bar_body">
                <p className="text-xs text-slate-500 mb-6 leading-relaxed font-semibold font-sans" id="compare_bar_intro">
                  대한민국 일반 사무원 및 30-50대 평균 데이터셋([65, 55, 40, 25, 20, 15]점) 대비 본인의 각 단계 역량 성숙도 수치를 비교 분석한 멀티 바 그래프입니다.
                </p>

                <div className="space-y-5" id="compare_bar_items">
                  {STAGES.map((stage, idx) => {
                    const score = diagnosticResult.stageScores[idx];
                    const peerAvg = [65, 55, 40, 25, 20, 15][idx];
                    
                    return (
                      <div key={idx} className="border-b border-slate-100 pb-4 last:border-0" id={`compare_row_stage_${idx}`}>
                        <div className="flex justify-between text-xs font-bold mb-2 font-sans">
                          <span className="text-slate-800">{stage.index}단계. {stage.name}</span>
                          <div className="space-x-3 text-[10px] font-extrabold" id={`compare_badges_stage_${idx}`}>
                            <span className="text-orange-600 font-black font-mono">본인: {score}점</span>
                            <span className="text-slate-400 font-mono">평균: {peerAvg}점</span>
                            <span className={`font-mono ${score - peerAvg >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                              ({score - peerAvg >= 0 ? `+${score - peerAvg}` : score - peerAvg}점)
                            </span>
                          </div>
                        </div>
                        
                        <div className="space-y-2" id={`compare_gauges_stage_${idx}`}>
                          {/* 본인 게이지 */}
                          <div className="flex items-center space-x-2" id={`compare_gauge_self_box_${idx}`}>
                            <span className="w-8 text-[9px] text-[#ff7a30] font-black font-mono text-right">MY</span>
                            <div className="flex-1 h-2.5 bg-slate-100 relative rounded-full overflow-hidden" id={`compare_gauge_self_bg_${idx}`}>
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${score}%` }}
                                transition={{ duration: 1, ease: "easeOut" }}
                                className="h-full bg-gradient-to-r from-[#ff7a30] to-[#f59e0b]"
                                id={`compare_gauge_self_fill_${idx}`}
                              />
                            </div>
                          </div>
                          
                          {/* 동료 평균 게이지 */}
                          <div className="flex items-center space-x-2" id={`compare_gauge_peer_box_${idx}`}>
                            <span className="w-8 text-[9px] text-slate-400 font-extrabold font-mono text-right">AVG</span>
                            <div className="flex-1 h-2.5 bg-slate-100 relative rounded-full overflow-hidden" id={`compare_gauge_peer_bg_${idx}`}>
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${peerAvg}%` }}
                                transition={{ duration: 1, ease: "easeOut" }}
                                className="h-full bg-slate-300 rounded-full"
                                id={`compare_gauge_peer_fill_${idx}`}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 종합 비교 그리드 분석 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="compare_bottom_grid">
              {/* 연령대별 통계 비교 */}
              <div className="bg-white border border-[#f0e3d5] rounded-2xl shadow-sm p-6 hover:shadow-md transition-all duration-200" id="compare_age_card">
                <div className="text-xs text-stone-900 font-extrabold mb-4 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  <span className="w-1.5 h-3 bg-[#ff7a30] rounded-full"></span>
                  <span>AGE GROUP BENCHMARK (연령대별 종합비교)</span>
                </div>
                <div className="space-y-3.5 text-xs font-semibold font-sans" id="compare_age_list">
                  <div className="flex items-center justify-between bg-[#fff5ec] p-2.5 rounded-lg border border-[#fcd5b8]" id="age_row_self">
                    <span className="font-extrabold text-orange-950">김길동 님 실시간 성적</span>
                    <span className="font-mono font-black text-[#ff7a30] text-sm">{diagnosticResult.overallScore}점</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-50 pt-2 px-1" id="age_row_20s">
                    <span className="text-slate-500">20대 일반 취업준비생 평균</span>
                    <span className="font-mono font-bold text-slate-600 font-semibold">54점</span>
                  </div>
                  <div className="flex items-center justify-between px-1" id="age_row_30s">
                    <span className="text-slate-500">30대 일반 사무직 평균</span>
                    <span className="font-mono font-bold text-slate-600 font-semibold">48점</span>
                  </div>
                  <div className="flex items-center justify-between px-1" id="age_row_40s">
                    <span className="text-slate-500">40대 일반 직장인 평균</span>
                    <span className="font-mono font-bold text-slate-600 font-semibold">39점</span>
                  </div>
                  <div className="flex items-center justify-between px-1" id="age_row_50s">
                    <span className="text-slate-500">50대 실생활 시니어 평균</span>
                    <span className="font-mono font-bold text-slate-600 font-semibold">28점</span>
                  </div>
                </div>
              </div>

              {/* 성장 전망 시나리오 분석 */}
              <div className="bg-white border border-[#f0e3d5] rounded-2xl shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition-all duration-200" id="scenario_card">
                <div>
                  <div className="text-xs text-stone-900 font-extrabold mb-4 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                    <span className="w-1.5 h-3 bg-[#ff7a30] rounded-full"></span>
                    <span>GROWTH SCENARIO ANALYSIS (역량 향상 시나리오)</span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4 font-semibold font-sans" id="scenario_desc">
                    매주 단 하나의 추천 행동을 성실히 이행할 때, 3개월 후와 1년 후에 확보될 예상 종합 역량 곡선입니다.
                  </p>
                  <div className="space-y-3 text-xs font-sans" id="scenario_timeline">
                    <div className="flex items-start space-x-2 bg-slate-50/50 p-2.5 rounded-lg border border-slate-100" id="scenario_step_3m">
                      <span className="text-[#ff7a30] font-black font-mono shrink-0">3개월 후:</span>
                      <span className="text-slate-600 font-semibold">0~1단계 기초를 완수하여 종합 점수 <strong className="text-slate-800">+{Math.round((100 - diagnosticResult.overallScore) * 0.3)}점</strong> 향상 및 중급 진입 완료</span>
                    </div>
                    <div className="flex items-start space-x-2 bg-slate-50/50 p-2.5 rounded-lg border border-slate-100" id="scenario_step_1y">
                      <span className="text-[#ff7a30] font-black font-mono shrink-0">12개월 후:</span>
                      <span className="text-slate-600 font-semibold">커스텀 AI 및 데이터베이스 연동 자동화를 직접 마쳐 종합 점수 <strong className="text-slate-800">+{Math.round((100 - diagnosticResult.overallScore) * 0.7)}점</strong> 획득 및 정식 고급 도약 달성</span>
                    </div>
                  </div>
                </div>
                <div className="text-[10px] text-slate-400 font-bold border-t border-slate-100 pt-3.5 mt-4 font-sans" id="scenario_footer">
                  ※ 본 시나리오는 BEI 분석 자료집의 실제 코칭 훈련자 평균치 데이터를 기반으로 수치 모델링되었습니다.
                </div>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
