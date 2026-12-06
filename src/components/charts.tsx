import { rnd } from "@/lib/data";
/** 이슈 생애주기: 가로=보도 날짜, 세로=기사 수, 원 크기=매체 수 */
export function IssueChart({ seed }: { seed: number }) {
  const pts = Array.from({ length: 10 }, (_, i) => ({ x: 40 + i * 62, n: Math.round(rnd(seed + i * 3) * 4), m: 1 + Math.round(rnd(seed + i * 5) * 4), recent: i >= 8 }));
  return (
    <svg viewBox="0 0 660 190" width="100%" role="img" aria-label="이슈 생애주기 차트">
      {[0, 2, 4].map((v) => (<g key={v}><line x1="30" x2="650" y1={150 - v * 30} y2={150 - v * 30} stroke="#eee9f3" /><text x="6" y={154 - v * 30} fontSize="11" fill="#6a7772">{v}</text></g>))}
      {pts.map((p, i) => (<g key={i}><circle cx={p.x} cy={150 - p.n * 30} r={4 + p.m * 3} fill={p.recent ? "#e2c77e" : "#753bbd"} opacity=".75" /><text x={p.x} y="176" fontSize="10" fill="#6a7772" textAnchor="middle">D-{(9 - i) * 3}</text></g>))}
      <text x="340" y="188" fontSize="10" fill="#6a7772" textAnchor="middle">원 크기: 매체 수 · 높이: 기사 수 · 금색: 최근 관측</text>
    </svg>
  );
}
/** 지역 생활의제 맵: 인구 비중을 면적으로 */
export function AgendaMap() {
  const items: [string, string, number, string][] = [["#재도전·전직", "40~50대", 36.8, "#753bbd"], ["#실버산업·돌봄", "60대 이상", 35.3, "#9b6bd6"], ["#결혼·육아", "30대", 15.4, "#b998e3"], ["#취업·진로", "20대", 12.5, "#d6c4ef"]];
  return (<div style={{ display: "flex", gap: 4, height: 120, marginTop: 4 }}>{items.map(([t, a, v, c]) => (<div key={t} style={{ flex: v, background: c, borderRadius: 8, padding: 10, color: v > 20 ? "#fff" : "#2a1445", fontSize: 12, overflow: "hidden" }}><b style={{ display: "block", fontSize: 13 }}>{t}</b>{a} · {v}%</div>))}</div>);
}
/** 시도 타일 지도 (대략적인 지리 배치) */
export const tiles: Record<string, [number, number]> = { 인천: [0, 1], 서울: [1, 1], 경기: [1, 2], 강원: [2, 1], 세종: [1, 3], 충북: [2, 2], 충남: [0, 3], 대전: [1, 4], 경북: [2, 3], 대구: [2, 4], 전북: [0, 4], 울산: [3, 4], 광주: [0, 5], 경남: [1, 5], 부산: [2, 5], 전남: [0, 6], 제주: [0, 8] };
export function TileMap({ value, onPick, colorOf }: { value: string; onPick: (r: string) => void; colorOf: (r: string) => string }) {
  return (
    <svg viewBox="0 0 250 500" width="100%" style={{ maxWidth: 260 }} role="img" aria-label="시도 지도">
      {Object.entries(tiles).map(([r, [c, y]]) => (<g key={r} onClick={() => onPick(r)} style={{ cursor: "pointer" }}><rect x={c * 60 + 6} y={y * 52 + 4} width="54" height="46" rx="10" fill={colorOf(r)} stroke={value === r ? "#1c1821" : "#fff"} strokeWidth={value === r ? 3 : 1} /><text x={c * 60 + 33} y={y * 52 + 32} textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff">{r}</text></g>))}
    </svg>
  );
}
