import { Question, Stage } from "./types";

export const STAGES: Stage[] = [
  { index: 0, name: "디지털 기초 역량", difficulty: "초급", questionsCount: 7 },
  { index: 1, name: "생성형 AI 도구 이해", difficulty: "초급", questionsCount: 7 },
  { index: 2, name: "프롬프트 엔지니어링", difficulty: "중급", questionsCount: 7 },
  { index: 3, name: "커스텀 AI 설계", difficulty: "중급", questionsCount: 7 },
  { index: 4, name: "웹앱·도구 제작", difficulty: "고급", questionsCount: 7 },
  { index: 5, name: "AI 활용 자동화", difficulty: "고급", questionsCount: 7 },
];

export const QUESTIONS: Question[] = [
  // 0단계 — 디지털 기초 역량 (초급)
  {
    id: "Q0-1",
    stageIndex: 0,
    questionNumber: 1,
    title: "운영체제(Windows/macOS)를 직접 설치하거나 초기화한 경험이 있다",
    simpleExplanation: "컴퓨터를 처음 산 것처럼 깨끗하게 되돌리거나, 윈도우를 새로 깔아본 적 있나요?",
    example: "노트북 초기화, 윈도우 재설치, 맥 클린 설치 등"
  },
  {
    id: "Q0-2",
    stageIndex: 0,
    questionNumber: 2,
    title: "필요한 프로그램·앱·폰트를 직접 설치하거나 지운 경험이 있다",
    simpleExplanation: "새 프로그램이나 글씨체(폰트)를 직접 받아서 깔고, 안 쓰는 건 지워본 적 있나요?",
    example: "한글 글씨체 설치, 압축 프로그램 설치, 안 쓰는 앱 완전 삭제 등"
  },
  {
    id: "Q0-3",
    stageIndex: 0,
    questionNumber: 3,
    title: "저장 공간(하드디스크·USB 등)을 직접 정리하거나 포맷한 경험이 있다",
    simpleExplanation: "USB를 깨끗이 비우거나(포맷), 컴퓨터 저장 공간을 정리해본 적 있나요?",
    example: "USB 포맷, C/D 드라이브 나누기, 디스크 정리 실행 등"
  },
  {
    id: "Q0-4",
    stageIndex: 0,
    questionNumber: 4,
    title: "새 계정을 만들고 2단계 인증까지 설정한 경험이 있다",
    simpleExplanation: "비밀번호 외에 휴대폰 인증번호(2단계 인증)를 한 번 더 거는 보안 설정을 해본 적 있나요?",
    example: "구글 계정 만든 뒤 휴대폰 인증 앱 연결, 애플 ID 2단계 인증 설정 등"
  },
  {
    id: "Q0-5",
    stageIndex: 0,
    questionNumber: 5,
    title: "파일·폴더를 잘 정리하고 클라우드(인터넷 저장 공간)와 연동해 쓴 경험이 있다",
    simpleExplanation: "파일을 폴더로 깔끔히 분류하고, 구글 드라이브 같은 인터넷 저장 공간에 자동 저장되게 해본 적 있나요?",
    example: "프로젝트별 폴더 만들기, 구글 드라이브·원드라이브 자동 동기화 설정 등"
  },
  {
    id: "Q0-6",
    stageIndex: 0,
    questionNumber: 6,
    title: "오류·문제를 스스로 검색해서 직접 해결한 경험이 있다",
    simpleExplanation: "컴퓨터·휴대폰에 문제가 생겼을 때 직접 검색해서 고쳐본 적 있나요?",
    example: "오류 메시지 검색 후 해결, 앱이 자꾸 꺼질 때 설정 바꿔 해결 등"
  },
  {
    id: "Q0-7",
    stageIndex: 0,
    questionNumber: 7,
    title: "Wi-Fi·프린터·외부 기기 연결을 직접 설정하고 문제를 해결한 경험이 있다",
    simpleExplanation: "와이파이, 프린터, 블루투스 기기를 직접 연결하고 안 될 때 고쳐본 적 있나요?",
    example: "공유기 재설정, 프린터 연결, 블루투스 이어폰 연결 등"
  },

  // 1단계 — 생성형 AI 도구 이해 (초급)
  {
    id: "Q1-1",
    stageIndex: 1,
    questionNumber: 1,
    title: "ChatGPT, Claude, Gemini 같은 AI로 실제 결과물을 만들어본 경험이 있다",
    simpleExplanation: "AI에게 부탁해서 글, 답장, 아이디어 같은 걸 실제로 받아본 적 있나요?",
    example: "AI로 글 초안 작성, 메일 답장 만들기, 아이디어 목록 뽑기 등"
  },
  {
    id: "Q1-2",
    stageIndex: 1,
    questionNumber: 2,
    title: "AI가 틀린 답을 했을 때 알아채고 다시 물어보거나 고친 경험이 있다",
    simpleExplanation: "AI 답이 이상하거나 틀렸을 때 \"어, 이거 아닌데?\" 하고 다시 확인해본 적 있나요?",
    example: "AI 답 속 오류 발견 후 재질문, 다른 곳에서 사실 확인 등"
  },
  {
    id: "Q1-3",
    stageIndex: 1,
    questionNumber: 3,
    title: "목적에 따라 여러 AI 도구를 비교해 골라 쓴 경험이 있다",
    simpleExplanation: "\"이건 이 AI가 낫네\" 하면서 상황별로 다른 AI를 골라 써본 적 있나요?",
    example: "글쓰기는 이 AI, 검색은 저 AI, 이미지는 또 다른 AI처럼 구분해서 사용"
  },
  {
    id: "Q1-4",
    stageIndex: 1,
    questionNumber: 4,
    title: "이미지·음성·영상 만드는 AI로 결과물을 만들어본 경험이 있다",
    simpleExplanation: "글이 아니라 그림·음악·영상을 만들어주는 AI를 써본 적 있나요?",
    example: "AI로 그림 생성, AI로 음악 만들기, AI로 영상 편집 등"
  },
  {
    id: "Q1-5",
    stageIndex: 1,
    questionNumber: 5,
    title: "AI를 쓸 때 저작권·개인정보를 신경 써서 사용 방식을 조정한 경험이 있다",
    simpleExplanation: "AI에 남의 개인정보를 넣지 않거나, AI가 만든 그림을 함부로 쓰지 않게 조심해본 적 있나요?",
    example: "고객 정보 입력 자제, AI 생성 이미지 상업적 사용 가능 여부 확인 등"
  },
  {
    id: "Q1-6",
    stageIndex: 1,
    questionNumber: 6,
    title: "AI로 오래 걸리던 일을 빠르게 처리한 경험이 있다",
    simpleExplanation: "손으로 하면 오래 걸릴 일을 AI로 후딱 끝내본 적 있나요?",
    example: "회의 내용 요약, 긴 문서 핵심 정리, 외국어 번역 등"
  },
  {
    id: "Q1-7",
    stageIndex: 1,
    questionNumber: 7,
    title: "새로 나온 AI 기능·서비스를 발견하고 직접 써본 경험이 있다",
    simpleExplanation: "새 AI 기능이 나오면 \"한번 써볼까?\" 하고 직접 테스트해본 적 있나요?",
    example: "새 기능 출시 직후 사용, 새 AI 서비스 가입해서 체험 등"
  },

  // 2단계 — 프롬프트 엔지니어링 (중급)
  {
    id: "Q2-1",
    stageIndex: 2,
    questionNumber: 1,
    title: "역할·상황·원하는 형식을 자세히 적은 지시문으로 원하는 결과를 얻은 경험이 있다",
    simpleExplanation: "\"너는 전문가야. 이걸 ~관점에서 5줄로 정리해줘\"처럼 구체적으로 부탁해본 적 있나요?",
    example: "\"너는 UX 전문가야. 이 기능을 20~30대 관점에서 5개로 정리해줘\" 식으로 지시"
  },
  {
    id: "Q2-2",
    stageIndex: 2,
    questionNumber: 2,
    title: "AI 답이 마음에 안 들 때 지시문을 고쳐서 더 나은 답을 얻은 경험이 있다",
    simpleExplanation: "\"더 자세히\", \"예시 넣어서\", \"쉽게\"처럼 다시 부탁해서 답을 개선해본 적 있나요?",
    example: "\"더 구체적으로\", \"예시 3개 포함\", \"초등학생도 알게 쉽게\" 재요청"
  },
  {
    id: "Q2-3",
    stageIndex: 2,
    questionNumber: 3,
    title: "AI에게 단계별로 생각하게 해서 답의 품질을 높인 경험이 있다",
    simpleExplanation: "\"차근차근 단계별로 생각해줘\"라고 시켜서 더 똑똑한 답을 받아본 적 있나요?",
    example: "\"단계별로 생각해줘\", \"결론 전에 근거부터 정리해줘\" 활용"
  },
  {
    id: "Q2-4",
    stageIndex: 2,
    questionNumber: 4,
    title: "지시문에 예시를 직접 넣어서 AI 답의 형식을 통제한 경험이 있다",
    simpleExplanation: "\"이 예시처럼 똑같은 형식으로 써줘\"라고 견본을 보여주며 부탁해본 적 있나요?",
    example: "\"아래 예시처럼 작성해줘 [예시 첨부]\"로 형식·말투 고정"
  },
  {
    id: "Q2-5",
    stageIndex: 2,
    questionNumber: 5,
    title: "시스템 프롬프트를 설정해 AI의 기본 동작 방식을 바꾼 경험이 있다",
    simpleExplanation: "시스템 프롬프트(AI에게 미리 정해주는 기본 규칙)를 직접 설정해본 적 있나요?",
    example: "맞춤 GPT 만들 때 기본 지시문 작성, Claude 프로젝트 지시사항 설정 등"
  },
  {
    id: "Q2-6",
    stageIndex: 2,
    questionNumber: 6,
    title: "자주 쓰는 지시문을 템플릿(틀)으로 저장해 반복 사용한 경험이 있다",
    simpleExplanation: "자주 쓰는 지시문을 따로 저장해두고 매번 복사해서 다시 써본 적 있나요?",
    example: "주간보고용 지시문, 메일 초안용 지시문 등을 메모해두고 재사용"
  },
  {
    id: "Q2-7",
    stageIndex: 2,
    questionNumber: 7,
    title: "대화가 길어졌을 때 요약·재정리로 대화 품질을 유지한 경험이 있다",
    simpleExplanation: "대화가 길어져 AI가 헷갈릴 때 \"지금까지 내용 요약하고 이어가자\"고 해본 적 있나요?",
    example: "\"지금까지 논의 요약해줘\", 핵심 정보 다시 알려주기 등"
  },

  // 3단계 — 커스텀 AI 설계 (중급)
  {
    id: "Q3-1",
    stageIndex: 3,
    questionNumber: 1,
    title: "나만의 AI(맞춤 GPT, Gemini Gems 등)를 처음부터 직접 만들어본 경험이 있다",
    simpleExplanation: "이름·역할·규칙을 정해서 나만의 AI를 직접 만들어 완성해본 적 있나요?",
    example: "GPT 만들기 기능으로 이름·지시사항·자료를 넣어 나만의 AI 완성"
  },
  {
    id: "Q3-2",
    stageIndex: 3,
    questionNumber: 2,
    title: "AI의 성격·말투·역할을 원하는 대로 설계해 동작시킨 경험이 있다",
    simpleExplanation: "\"반말로 친근하게 답하는 AI\"처럼 말투와 역할을 직접 정해본 적 있나요?",
    example: "\"친근한 반말 독서 친구 AI\", \"어려운 말 없이 설명하는 안내 AI\" 등"
  },
  {
    id: "Q3-3",
    stageIndex: 3,
    questionNumber: 3,
    title: "문서·PDF를 AI에 올려서 그 내용 기반으로 답하게 만든 경험이 있다",
    simpleExplanation: "내 자료(PDF 등)를 AI에 넣고 \"이 내용 안에서만 답해줘\"라고 시켜본 적 있나요?",
    example: "사내 규정 PDF를 올려 규정 질문 답변 챗봇 만들기 등"
  },
  {
    id: "Q3-4",
    stageIndex: 3,
    questionNumber: 4,
    title: "AI가 하면 안 되는 행동(금지 사항)을 정해 잘못된 답을 막은 경험이 있다",
    simpleExplanation: "\"이런 질문엔 답하지 마\", \"한국어로만 답해\"처럼 금지 규칙을 정해본 적 있나요?",
    example: "\"정치·종교 답변 거부\", \"항상 한국어로만\", \"외부 링크 금지\" 등 설정"
  },
  {
    id: "Q3-5",
    stageIndex: 3,
    questionNumber: 5,
    title: "내가 만든 AI를 다른 사람과 공유해 실제로 쓰게 한 경험이 있다",
    simpleExplanation: "만든 AI를 동료·가족에게 링크로 보내 실제로 써보게 한 적 있나요?",
    example: "GPT 링크 공유, 팀에 배포해 실 사용자 발생 등"
  },
  {
    id: "Q3-6",
    stageIndex: 3,
    questionNumber: 6,
    title: "외부 서비스를 API로 AI에 연결하거나 연결 가능성을 테스트한 경험이 있다",
    simpleExplanation: "API(앱끼리 자동으로 정보를 주고받는 연결 통로)로 AI에 다른 서비스를 붙여본 적 있나요?",
    example: "만든 AI에 날씨 정보 연결, 캘린더 연동 테스트 등"
  },
  {
    id: "Q3-7",
    stageIndex: 3,
    questionNumber: 7,
    title: "만든 AI를 사람들에게 테스트시키고 피드백을 반영해 개선한 경험이 있다",
    simpleExplanation: "다른 사람에게 써보게 한 뒤 의견을 받아 AI를 고쳐본 적 있나요?",
    example: "지인 5명 테스트 후 틀린 답 분석, 지시문 수정·예시 추가 등"
  },

  // 4단계 — 웹앱·도구 제작 (고급)
  {
    id: "Q4-1",
    stageIndex: 4,
    questionNumber: 1,
    title: "노코드 도구로 실제 작동하는 앱·도구를 직접 완성한 경험이 있다",
    simpleExplanation: "노코드(코딩 없이 마우스 조작만으로 앱을 만드는 방식) 도구로 앱을 만들어본 적 있나요?",
    example: "Glide로 재고 관리 앱, AppSheet로 일정 도구, Softr로 고객 페이지 등"
  },
  {
    id: "Q4-2",
    stageIndex: 4,
    questionNumber: 2,
    title: "표·데이터베이스 구조를 직접 설계해 입력·조회가 되게 만든 경험이 있다",
    simpleExplanation: "데이터를 담는 표(고객·주문 등)를 직접 설계해서 넣고 찾아볼 수 있게 만든 적 있나요?",
    example: "Airtable에 고객·주문·상품 표 설계, 구글 시트로 정리 구조 만들기 등"
  },
  {
    id: "Q4-3",
    stageIndex: 4,
    questionNumber: 3,
    title: "데이터를 보기 쉬운 대시보드·차트로 만들어 공유한 경험이 있다",
    simpleExplanation: "숫자 데이터를 한눈에 보이는 그래프·현황판으로 만들어 남에게 보여준 적 있나요?",
    example: "매출 현황판 만들기, 노션 차트, 갤러리 형태 공유 등"
  },
  {
    id: "Q4-4",
    stageIndex: 4,
    questionNumber: 4,
    title: "입력 폼과 자동 저장을 연결해 손 안 대도 데이터가 쌓이게 만든 경험이 있다",
    simpleExplanation: "설문 폼에 누가 입력하면 자동으로 표에 저장되게 연결해본 적 있나요?",
    example: "구글 폼 → 시트 자동 저장 → 알림 메일, 폼 → 노션 자동 저장 등"
  },
  {
    id: "Q4-5",
    stageIndex: 4,
    questionNumber: 5,
    title: "사용자마다 보이는 정보·기능을 다르게 설정(권한 관리)한 경험이 있다",
    simpleExplanation: "\"관리자는 다 보고, 일반 사용자는 일부만 보게\" 권한을 나눠본 적 있나요?",
    example: "관리자·일반 화면 분리, 특정 팀만 수정 가능하게 설정 등"
  },
  {
    id: "Q4-6",
    stageIndex: 4,
    questionNumber: 6,
    title: "외부 API나 웹훅을 연결해 앱이 다른 서비스와 데이터를 주고받게 만든 경험이 있다",
    simpleExplanation: "웹훅(어떤 일이 생기면 자동으로 신호를 보내주는 기능)으로 앱끼리 연결해본 적 있나요?",
    example: "슬랙으로 앱 알림 보내기, 외부 데이터 자동 불러오기 등"
  },
  {
    id: "Q4-7",
    stageIndex: 4,
    questionNumber: 7,
    title: "만든 앱·도구를 실제 운영 환경에 배포해 사람들이 반복 사용하게 한 경험이 있다",
    simpleExplanation: "시험용이 아니라, 팀·고객이 매일 진짜로 쓰는 앱을 운영해본 적 있나요?",
    example: "팀 전체가 매일 쓰는 업무 앱 운영, 고객 페이지 정식 서비스 등"
  },

  // 5단계 — AI 활용 자동화 (고급)
  {
    id: "Q5-1",
    stageIndex: 5,
    questionNumber: 1,
    title: "자동화 도구로 두 가지 이상의 서비스를 연결한 흐름을 완성한 경험이 있다",
    simpleExplanation: "자동화 도구(Zapier·Make 등, 앱끼리 자동으로 일을 시키는 도구)로 여러 앱을 연결해본 적 있나요?",
    example: "메일 도착 → 자동 저장 → 알림 전송까지 자동으로 연결 등"
  },
  {
    id: "Q5-2",
    stageIndex: 5,
    questionNumber: 2,
    title: "반복 수작업을 자동화로 바꿔 실제로 시간을 아낀 경험이 있다",
    simpleExplanation: "매번 손으로 하던 귀찮은 일을 자동으로 돌아가게 만들어 시간을 아껴본 적 있나요?",
    example: "주간 보고서 자동 취합·발송, SNS 예약 발행, 정기 백업 자동화 등"
  },
  {
    id: "Q5-3",
    stageIndex: 5,
    questionNumber: 3,
    title: "AI API를 직접 불러와 AI 기능을 다른 흐름에 연결한 경험이 있다",
    simpleExplanation: "자동화 흐름 안에서 AI를 호출(API로 AI에게 일을 시킴)해 자동으로 작동하게 해본 적 있나요?",
    example: "자동화 안에서 AI로 자동 요약 생성, AI 답변 자동 삽입 등"
  },
  {
    id: "Q5-4",
    stageIndex: 5,
    questionNumber: 4,
    title: "조건에 따라 다르게 작동하는(분기) 복잡한 자동화를 직접 설계한 경험이 있다",
    simpleExplanation: "\"VIP면 담당자에게, 일반이면 자동 메일\"처럼 상황별로 갈라지는 자동화를 짜본 적 있나요?",
    example: "\"새 주문 → VIP면 알림, 일반이면 자동 메일\" 같은 갈래 설계"
  },
  {
    id: "Q5-5",
    stageIndex: 5,
    questionNumber: 5,
    title: "Python·JavaScript 코드를 직접 고치거나 써서 자동화·데이터 처리에 활용한 경험이 있다",
    simpleExplanation: "프로그래밍 코드를 직접 손봐서 자동화나 데이터 정리에 써본 적 있나요?",
    example: "파이썬으로 엑셀 자동 정리, 코드 일부 수정으로 기능 바꾸기 등"
  },
  {
    id: "Q5-6",
    stageIndex: 5,
    questionNumber: 6,
    title: "AI와 자동화를 합친 새 업무 방식을 직접 기획하고 운영한 경험이 있다",
    simpleExplanation: "\"문의 들어옴 → AI가 분류 → 담당자 배정 → 답변 초안 생성\"처럼 새 흐름을 직접 만들어 운영한 적 있나요?",
    example: "문의 분류 → 자동 배분 → 답변 초안 → 발송 승인 흐름 구현"
  },
  {
    id: "Q5-7",
    stageIndex: 5,
    questionNumber: 7,
    title: "운영 중인 자동화에 오류가 났을 때 원인을 찾아 고치고 다시 돌린 경험이 있다",
    simpleExplanation: "자동화가 멈췄을 때 원인을 직접 찾아 고치고 다시 작동시킨 적 있나요?",
    example: "기록 확인 후 만료된 연결키 갱신, 갈래 오류 수정 후 재가동 등"
  }
];

// 초등학생 비유 버전의 고품질 질문 답변 가이드 데이터
export const EXPLANATION_DICT: { [key: string]: string } = {
  "OS": "OS(운영체제)는 컴퓨터나 스마트폰이 작동할 수 있게 뼈대를 잡아주는 가장 기본 프로그램이에요. 컴퓨터의 윈도우(Windows)나 스마트폰의 안드로이드, 아이폰의 iOS 같은 것들이 바로 OS랍니다. 컴퓨터의 두뇌가 일할 수 있도록 해주는 핵심 집사라고 보시면 돼요!",
  "API": "API(에이피아이)는 쉽게 말해서 '서로 다른 앱들이 서로 자동으로 안전하게 대화하고 정보를 주고받을 수 있는 연결 창구'예요. 예를 들어 날씨 앱이 기상청 서버에 자동으로 물어봐서 날씨 정보를 쏙 빼오는 것처럼, 프로그램끼리 심부름을 주고받는 정식 통로랍니다.",
  "웹훅": "웹훅(Webhook)은 '어떤 일이 일어나자마자 특정 장소에 바로 딩동~ 하고 실시간으로 무선 신호를 보내주는 기능'이에요. 예를 들어 쇼핑몰에서 물건을 사면(사건 발생), 내 핸드폰 카톡으로 '주문 완료!' 알림이 즉시 오는 것과 같아요. 이벤트가 생겼을 때 자동으로 소식을 전하는 우편배달부지요.",
  "프롬프트": "프롬프트(Prompt)는 인공지능(AI) 친구에게 '이것 좀 해줘' 하고 던지는 질문이나 구체적인 지시문을 뜻해요. 똑똑한 비서에게 일을 똑 부러지게 시키기 위해 적는 지시 카드와 같아요. 질문을 구체적으로 잘 적을수록 더 멋진 대답을 돌려받을 수 있답니다.",
  "시스템 프롬프트": "시스템 프롬프트는 AI에게 '너는 이제부터 다른 대답은 하지 말고 아주 친절한 빵집 주인이 되어줘' 하고, 대화가 시작되기 전에 성격, 기본 말투, 꼭 지켜야 할 비밀 규칙 등을 미리 머릿속에 심어주는 특수 규칙이에요. AI의 성격과 역할을 영구적으로 세팅하는 작업이지요.",
  "노코드": "노코드(No-Code)는 '복잡하고 영어가 잔뜩 들어간 프로그래밍 코드를 전혀 짜지 않고도, 마우스로 그림을 그리고 블록을 조립하듯이 나만의 스마트폰 앱이나 웹사이트를 뚝딱 만드는 최신 도구'들이에요. 코딩 지식이 전혀 없는 누구나 똑같이 멋진 앱을 완성할 수 있어요!",
  "데이터베이스": "데이터베이스(DB)는 수많은 정보를 서랍장 속에 딱 정해진 규칙대로 아주 깔끔하게 정리정돈해 놓은 '스마트 정보 창고'예요. 엑셀 표처럼 가로 세로 칸을 나눠서 고객 연락처나 상품 목록을 잘 정리해두면, 나중에 필요한 것만 눈 깜짝할 사이에 찾아낼 수 있는 최고의 서랍장이지요.",
  "자동화": "자동화는 '매번 똑같이 반복해야 하는 귀찮은 일들을, 컴퓨터가 처음부터 끝까지 혼자서 알아서 하도록 연결 고리를 만들어 두는 것'이에요. 예를 들어 매일 아침 구글 시트의 내용을 요약해서 팀원들에게 메일로 알아서 싹 보내주는 스마트한 로봇 직원을 두는 것과 같아요."
};

export const STUDY_GUIDES: { [stageIndex: number]: string[] } = {
  0: [
    "유튜브에서 '컴퓨터 기본 파일 정리법'이나 '윈도우 포맷 방법'을 10분만 시청해보세요. 눈으로 한 번 보는 것만으로도 두려움이 절반으로 줄어들어요!",
    "클라우드 드라이브(구글 드라이브나 네이버 MyBox 등)를 무료로 가입해 보고, 내 컴퓨터의 사진 폴더 하나를 수동으로 올려 동기화해 보세요.",
    "주변 디지털 기기(블루투스 이어폰, Wi-Fi 공유기 등)의 뒷면에 적힌 설명서를 차분히 읽고 직접 다시 연결해 보는 것부터 시작하세요."
  ],
  1: [
    "ChatGPT나 Claude 무료 계정을 만들고 오늘 저녁 메뉴 추천이나 친구 생일 축하 메시지 작성을 가볍게 부탁해보세요.",
    "AI가 엉뚱한 대답(환각 현상)을 하는 것을 직접 경험하기 위해, 조금 어려운 내 전문 분야에 대해 질문해보고 오답을 찾아내 수정해보세요.",
    "무료 AI 이미지 생성 사이트(Bing Image Creator 등)에서 '우주를 날아다니는 고양이' 같은 재미있는 문장을 적어 그림을 1장 그려보세요."
  ],
  2: [
    "AI에게 질문할 때 '너는 15년 차 베테랑 카피라이터야'라고 역할을 명확하게 주고, '아래 조건을 지켜서 3줄로 요약해줘'라고 형식을 통제해보세요.",
    "AI가 똑똑한 대답을 도출하도록 '단계별로 생각해서 논리적으로 설명해줘(Chain of Thought)'라는 주문을 덧붙여 비교해보세요.",
    "내가 자주 쓰는 질문(예: 맞춤법 검사, 영문 이메일 정중하게 바꾸기)을 텍스트 파일에 저장해두고, 필요할 때 복사-붙여넣기해 쓰는 템플릿 서랍을 만들어 보세요."
  ],
  3: [
    "ChatGPT Plus의 'GPTs' 메뉴를 눌러 나만을 위해 동작하는 챗봇(예: 내 말투를 흉내 내는 소셜 미디어 글쓰기 비서)을 첫걸음으로 빌드해보세요.",
    "자주 참고하는 업무 가이드북이나 전공 PDF 문서 하나를 업로드하여 '여기에 적힌 규칙에 의해서만 상담해줘'라고 규칙을 테스트해 보세요.",
    "내가 만든 나만의 AI를 공유용 링크로 만들어 가족이나 동료에게 전송하고 피드백을 받아 더 똑똑하게 다듬어 보세요."
  ],
  4: [
    "구글 폼(Google Forms)을 하나 개설해 간단한 설문을 만들고, 설문 응답이 구글 스프레드시트에 실시간으로 차곡차곡 쌓이는 흐름을 직접 관찰해 보세요.",
    "노션(Notion)의 '데이터베이스' 기능을 활용해 나의 개인 책 목록이나 할 일 관리 테이블을 설계하고, 보기 방식을 '갤러리'나 '보드' 형태로 다양하게 전환해 보세요.",
    "노코드 툴 Glide나 Softr의 5분 튜토리얼 영상을 시청하며, 스프레드시트 하나만으로 모바일 화면이 만들어지는 신기한 원리를 파악해 보세요."
  ],
  5: [
    "자동화 툴인 Zapier나 Make 무료 계정을 만들고 '내가 특정 폴더에 파일을 올리면 내 메일로 알림이 오도록' 하는 2단계 자동화를 설계해보세요.",
    "자주 사용하는 슬랙(Slack)이나 카카오톡 오픈채팅방에 구글 폼 응답이 자동으로 딩동! 하고 도착하는 실시간 신호 연동(웹훅)을 경험해 보세요.",
    "자동화가 가끔 막혔을 때 에러 로그(기록)를 열어보고, 어떤 데이터 형식이 잘못 들어갔는지 차근차근 추적하는 연습을 해보세요."
  ]
};

// 가상 페르소나 자동 생성 규칙
export function generatePersonaScores(description: string): { [qId: string]: number } {
  const scores: { [qId: string]: number } = {};
  const descLower = description.toLowerCase();

  // 기본 점수 템플릿
  // 1: 경험 없음, 2: 1~2회 시도, 3: 서툼, 4: 잘함, 5: 고수
  
  let baseLevels = [3, 2, 1, 1, 1, 1]; // 기본 초급자 수준 (0단계~5단계)

  if (descLower.includes("전문가") || descLower.includes("개발자") || descLower.includes("it 직군") || descLower.includes("엔지니어") || descLower.includes("테크") || descLower.includes("고수") || descLower.includes("고급")) {
    baseLevels = [5, 5, 5, 4, 4, 4];
  } else if (descLower.includes("기획자") || descLower.includes("마케터") || descLower.includes("사무직") || descLower.includes("대리") || descLower.includes("과장")) {
    baseLevels = [4, 4, 3, 2, 2, 2];
  } else if (descLower.includes("대학생") || descLower.includes("청년") || descLower.includes("20대")) {
    baseLevels = [4, 4, 3, 2, 1, 1];
  } else if (descLower.includes("50대") || descLower.includes("60대") || descLower.includes("시니어") || descLower.includes("상담사") || descLower.includes("초보") || descLower.includes("일반인")) {
    baseLevels = [3, 2, 1, 1, 1, 1];
  }

  // 42문항 점수 생성
  QUESTIONS.forEach(q => {
    const stage = q.stageIndex;
    const baseVal = baseLevels[stage];
    
    // 무작위 변동폭 (-1 ~ +1)을 주어 자연스럽게 생성하되 범위를 1~5로 제한
    const rand = Math.floor(Math.random() * 3) - 1; // -1, 0, 1
    let val = baseVal + rand;
    
    // 특정 문항 특징 부여
    // 예를 들어 0단계 컴퓨터 다루는 것 중 Q0-1(OS설치)는 조금 어려우므로 약간 차감
    if (q.id === "Q0-1") val -= 1;
    // Q0-2(앱설치), Q0-7(Wi-Fi 기기연결)은 실생활이라 좀 더 잘할 수 있음
    if (q.id === "Q0-2" || q.id === "Q0-7") val += 1;

    // AI 도구 중 Q1-1(ChatGPT 써봄)은 기본적으로 1점보다 높을 가능성 큼
    if (q.id === "Q1-1" && val < 2) val = 2;

    // 최종 보정
    if (val < 1) val = 1;
    if (val > 5) val = 5;

    scores[q.id] = val;
  });

  return scores;
}
