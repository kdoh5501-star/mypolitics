// 전부 자리표시용 가상 데이터입니다. 실제 서비스에서는 API/DB로 교체하세요.
export type Party = { id: string; name: string; short: string; color: string };
export const parties: Party[] = [
  { id: "a", name: "가람당", short: "가", color: "#1d5fbf" },
  { id: "b", name: "나래당", short: "나", color: "#d22c3c" },
  { id: "c", name: "다온당", short: "다", color: "#0f8a5f" },
  { id: "d", name: "라온당", short: "라", color: "#e07b00" },
  { id: "x", name: "무소속", short: "무", color: "#59606b" },
];
export const regions = ["서울","부산","대구","인천","광주","대전","울산","세종","경기","강원","충북","충남","전북","전남","경북","경남","제주"];
export type Category = "assembly" | "governor" | "mayor" | "former" | "government";
export const categories: { id: Category; label: string; slots: number }[] = [
  { id: "government", label: "대통령·정부", slots: 33 },
  { id: "assembly", label: "국회의원", slots: 300 },
  { id: "governor", label: "광역단체장", slots: 16 },
  { id: "mayor", label: "기초단체장", slots: 227 },
  { id: "former", label: "비현직 정치인", slots: 46 },
];
export type Politician = {
  id: string; name: string; party: Party; region: string; district: string;
  category: Category; title: string; terms: string; score: number; rank: number; delta: number;
};
// 결정적 의사난수 (서버·클라이언트 결과 동일)
export function rnd(seed: number) { const x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x); }
const termLabel = ["초선","재선","3선","4선","5선"];
function make(): Politician[] {
  const list: Politician[] = [];
  let n = 0;
  for (const c of categories) {
    const count = Math.min(c.slots, c.id === "assembly" ? 120 : c.id === "mayor" ? 60 : c.slots);
    for (let i = 0; i < count; i++) {
      n++;
      const party = parties[Math.floor(rnd(n) * 100) % (rnd(n + 7) > 0.9 ? 5 : 2 + (rnd(n + 3) > 0.85 ? 2 : 0))];
      const region = regions[Math.floor(rnd(n + 11) * regions.length)];
      list.push({
        id: `${c.id}-${String(i + 1).padStart(3, "0")}`,
        name: `정치인 ${String(n).padStart(3, "0")}`,
        party, region,
        district: c.id === "assembly" ? `${region} 제${1 + Math.floor(rnd(n + 5) * 9)}선거구` : c.id === "government" ? "정부" : region,
        category: c.id,
        title: c.id === "assembly" ? "국회의원" : c.id === "governor" ? "광역단체장" : c.id === "mayor" ? "기초단체장" : c.id === "former" ? "비현직" : "정부 인사",
        terms: termLabel[Math.floor(rnd(n + 2) * 5)],
        score: Math.round((40 + rnd(n + 1) * 55) * 10) / 10,
        rank: 0,
        delta: Math.round((rnd(n + 9) - 0.4) * 200),
      });
    }
  }
  list.sort((a, b) => b.score - a.score).forEach((p, i) => (p.rank = i + 1));
  return list;
}
export const politicians = make();
export const getPolitician = (id: string) => politicians.find((p) => p.id === id);
export const top = (n: number) => politicians.slice(0, n);

export const polls = [
  { id: "p1", title: "투표 제목을 입력하세요 (예시 1)", desc: "관리자가 등록한 쟁점 설명이 들어가는 자리입니다.", options: ["매우 잘했다","잘했다","보통이다","못했다","매우 못했다"], votes: [3,5,9,4,2] },
  { id: "p2", title: "투표 제목을 입력하세요 (예시 2)", desc: "객관식 보기 3개짜리 예시입니다.", options: ["보기 A","보기 B","보기 C"], votes: [10,2,1] },
  { id: "p3", title: "투표 제목을 입력하세요 (예시 3)", desc: "기능 검수용 기본 설문입니다.", options: ["매우 그렇다","그렇다","보통","아니다","전혀 아니다"], votes: [2,1,2,1,1] },
];
export const surveys = [
  { org: "자체 AI 패널", kind: "AI", pos: 38.9, neg: 50.6, hold: 10.5, note: "AI 가상패널 N1000 · 기준일 예시" },
  { org: "조사기관 A", kind: "HUMAN", pos: 40, neg: 50, hold: 10, note: "발표일·조사기간 예시" },
  { org: "조사기관 B", kind: "HUMAN", pos: 36.3, neg: 60.6, hold: 3.1, note: "발표일·조사기간 예시" },
  { org: "조사기관 C", kind: "HUMAN", pos: 43, neg: 45, hold: 12, note: "발표일·조사기간 예시" },
];
export const heads = ["내가 대통령이라면","내가 국회의원이라면","내가 시장이라면","내가 장관이라면","내가 시/도의원이라면"];
const nick = ["맑은집돌이","라면먹보","내일생각","계란말이","회색부엉이","동네수달","가을야식러","푸른눈팅러","잠많은곰","햇살햄스터"].map((_, i) => `닉네임${i + 1}`);
export const posts = Array.from({ length: 40 }, (_, i) => ({
  id: `post-${40 - i}`, no: 2857 - i, title: `게시글 제목 예시 ${40 - i}`, author: nick[i % nick.length],
  date: `2026. 12. ${String(6 - Math.floor(i / 18)).padStart(2, "0")}.`, views: 1 + Math.floor(rnd(i + 1) * 40), comments: Math.floor(rnd(i + 3) * 5),
  body: "본문 예시입니다. 실제 서비스에서는 회원이 작성한 글이 표시됩니다.",
}));
export const cages = [
  { id: "cage-1", title: "찬반 토론 주제 예시", desc: "케이지 개설자가 쓴 토론 취지가 들어갑니다.", author: "운영자", date: "2026. 09. 09.", views: 213, left: 8, right: 12, cLeft: 3, cRight: 6 },
];
export const cagePosts = Array.from({ length: 18 }, (_, i) => ({
  id: `cp-${i}`, side: rnd(i + 40) > 0.4 ? "right" : "left", title: `진영 의견 예시 ${i + 1}`, author: nick[i % nick.length], date: "2026. 10. 0" + (1 + (i % 9)) + ".", likes: Math.floor(rnd(i + 2) * 3), comments: Math.floor(rnd(i + 5) * 3),
}));
export const proposals = Array.from({ length: 12 }, (_, i) => ({
  id: `itsme-${i + 1}`, head: heads[i % heads.length], title: `정책 제안 제목 예시 ${i + 1}`,
  body: "제안 내용 예시입니다. 어떤 문제를 어떻게 바꾸고 싶은지 회원이 직접 작성합니다.", author: nick[i % nick.length], date: "2026. 11. 06.", likes: Math.floor(rnd(i + 8) * 9),
}));
export const columns = Array.from({ length: 8 }, (_, i) => ({ id: `col-${i + 1}`, title: `칼럼 제목 예시 ${8 - i}`, author: `칼럼니스트 ${1 + (i % 2)}`, date: `2026. 11. ${28 - i * 3}.`, body: "칼럼 본문이 들어가는 자리입니다." }));
export const comics = Array.from({ length: 16 }, (_, i) => ({ id: `ep-${16 - i}`, ep: 16 - i, title: `4컷 만화 제목 예시 ${16 - i}`, date: `2026-11-${String(24 - i).padStart(2, "0")}` }));
export const cafes = [
  { id: "cafe-1", name: "카페 이름 예시 1", intro: "카페 소개 문장이 들어갑니다.", tags: ["정치","지역"], members: 2, posts: 0, open: "공개" },
  { id: "cafe-2", name: "카페 이름 예시 2", intro: "생각과 경험을 나누는 공간입니다.", tags: ["정책","토론"], members: 1, posts: 12, open: "공개" },
];
export const products = [
  ["cheer-a","응원봉 A","LIGHT"],["sweatshirt","맨투맨","APPAREL"],["cheer-b","응원봉 B","LIGHT"],["kids-a","키즈 응원봉 A","KIDS"],
  ["candle","촛불 응원봉","LIGHT"],["pants","팬츠","APPAREL"],["cheer-c","응원봉 C","LIGHT"],["kids-b","키즈 응원봉 B","KIDS"],
  ["cheer-d","응원봉 D","LIGHT"],["hoodie","후디","APPAREL"],["cheer-e","응원봉 E","LIGHT"],["kids-c","키즈 응원봉 C","KIDS"],
  ["tshirt","티셔츠","APPAREL"],["shorts","쇼츠","APPAREL"],["sneakers","스니커즈","APPAREL"],["mint","민트 응원봉","LIGHT"],
].map(([id, name, kind]) => ({ id, name, kind }));
export const campaigns = Array.from({ length: 5 }, (_, i) => ({
  id: `example-00${i + 1}`, tag: ["지역 문화","심야 교통","돌봄 예술","전통시장","지역 일자리"][i], cat: ["culture","politics","culture","politics","business"][i],
  title: `캠페인 제목 예시 ${i + 1}`, person: `가상 인물 ${i + 1}`, role: "직함 · 소속 · 가상 지역",
  raised: [380000,1340000,720000,3280000,5600000][i], goal: [1000000,2000000,3000000,4000000,5000000][i],
}));
export const pointPacks = [
  { p: 100, won: 10000, bonus: "" },{ p: 300, won: 30000, bonus: "" },{ p: 500, won: 50000, bonus: "" },
  { p: 1000, won: 100000, bonus: "" },{ p: 5250, won: 500000, bonus: "+5% 보너스 · 250P" },{ p: 11000, won: 1000000, bonus: "+10% 보너스 · 1,000P" },
];
export const cageFees = [50000,60000,70000,80000,90000,100000].map((p, i) => ({ p, min: 30 + i * 6 }));
export const badges = [
  ["택시","첫 운행","택시 게임에서 8초 이상 동승하고 첫 운행을 마치면 획득"],["택시","끝까지 동행","한 승객의 마지막 이야기까지 운행"],
  ["미니게임","나의 첫 국정운영","미니게임을 완료하면 획득"],["스튜디오","첫 온에어","방송에 10분 참여"],["방송 후원","마음을 보낸 시민","첫 하트 선물"],
  ["택시","이야기 동승자","서로 다른 이야기 5개 듣기"],["시간 미션","점심 알리미","정오 시간대에 접속해 활동"],["커뮤니티","첫 글","첫 게시글 작성"],
  ["커뮤니티","첫 댓글","첫 댓글 작성"],["케이지","첫 참전","케이지에서 진영을 선택해 의견 작성"],["투표","첫 투표","시민 투표 1회 참여"],["즐겨찾기","관심 정치인","정치인 1명 즐겨찾기"],
].map(([cat, name, cond], i) => ({ id: `b${i}`, cat, name, cond }));
export const calendarEvents = [1,2,4,25].flatMap((d, i) => [{ day: d, kind: i === 3 ? "공휴일" : "정치·민주주의 역사", title: `일정 제목 예시 ${d}일`, src: "관련 보도 n건" }]);
export const taxiStories = Array.from({ length: 5 }, (_, i) => ({
  time: ["새벽","점심","오후 소나기","저녁 노을","밤"][i],
  text: `승객 이야기 ${i + 1}번이 들어가는 자리입니다. 이름과 소속을 가린 채, 공개 기록을 바탕으로 재구성한 30초~1분 분량의 대사를 직접 작성해 넣으세요.`,
}));
export const diag = ["정치인 브랜드 진단","세대·성별 지지구조 분석","지역구 민심·메시지 진단","핵심 지지층 결집도 분석","경쟁 정치인 비교 분석","이슈·위기 위험도 진단","언론·온라인 영향력 분석","선거·캠페인 경쟁력 진단","정치 활동·미디어 전환 진단","종합해석"];
