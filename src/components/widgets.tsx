"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useStored } from "@/lib/store";
import { categories, parties, politicians, surveys, calendarEvents, taxiStories, badges, rnd, type Category, type Politician } from "@/lib/data";
import { PRow, PCard, Ph, PartyBadge } from "@/components/ui-kit";
import { TileMap } from "@/components/charts";

/* ───────── 공통 ───────── */
export function NeedLogin({ what = "이 기능" }: { what?: string }) {
  return <div className="notice row between"><span>{what}은 로그인 후 이용할 수 있습니다.</span><Link className="btn sm" href="/login">로그인</Link></div>;
}

/* ───────── 여론조사 ───────── */
function SurveyCards() {
  return (
    <div className="grid g4 hscroll wide">
      {surveys.map((s) => (
        <div key={s.org} className={`poll-card ${s.kind === "AI" ? "ai" : ""}`}>
          <div className="eyebrow">{s.kind}</div><b>{s.org}</b>
          <div className="nums"><span className="pos"><small>긍정</small>{s.pos}%</span><span className="neg"><small>부정</small>{s.neg}%</span><span><small>유보</small>{s.hold}%</span></div>
          <div className="split"><i style={{ width: `${s.pos}%`, background: "#3b5fb5" }} /><i style={{ width: `${s.neg}%`, background: "#c9605d" }} /><i style={{ width: `${s.hold}%`, background: "#ddd" }} /></div>
          <div className="meta">{s.note}</div>
        </div>
      ))}
    </div>
  );
}
export function SurveyPanel({ full = false }: { full?: boolean }) {
  const topics = ["대통령 직무평가", "정당 지지도", "블라인드 리서치", "예보"];
  const [t, setT] = useState(0);
  const [sub, setSub] = useState(0);
  return (
    <div>
      <div className="tabs">{topics.map((x, i) => (<button key={x} className={t === i ? "on" : ""} onClick={() => setT(i)}>{x}</button>))}</div>
      {full && t < 2 && <div className="pills">{["전체 비교", "AI 패널", "과거 조사", "응답 이유"].map((x, i) => (<button key={x} className={sub === i ? "on" : ""} onClick={() => setSub(i)}>{x}</button>))}</div>}
      {t === 0 && (sub === 0 ? <><div className="muted" style={{ marginBottom: 10 }}>대통령 직무 평가</div><SurveyCards /></> : <SubPanel sub={sub} />)}
      {t === 1 && (sub === 0 ? (
        <div className="grid">{parties.map((p, i) => { const v = [38, 33, 6, 4, 19][i]; return (<div key={p.id} className="row"><span className="party" style={{ background: p.color }}>{p.short}</span><span style={{ width: 70, fontSize: 14 }}>{p.name}</span><div className="bar" style={{ flex: 1 }}><i style={{ width: `${v * 2}%`, background: p.color }} /></div><b style={{ width: 44, textAlign: "right" }}>{v}%</b></div>); })}</div>
      ) : <SubPanel sub={sub} />)}
      {t === 2 && <BlindResearch />}
      {t === 3 && <div className="grid g3">{["다음 주 긍정 평가", "다음 주 부정 평가", "정당 격차"].map((x, i) => (<div className="stat" key={x}><span>{x} 예측</span><b>{[39.4, 50.1, 5.2][i]}{i < 2 ? "%" : "%p"}</b><span>AI 패널 추세 기반 · 예시</span></div>))}</div>}
    </div>
  );
}
function SubPanel({ sub }: { sub: number }) {
  if (sub === 1) return <div className="grid g4">{["20대", "30대", "40대", "50대", "60대+", "남성", "여성", "수도권"].map((g, i) => (<div className="stat" key={g}><span>{g} 패널</span><b>{Math.round(30 + rnd(i + 70) * 40)}%</b><span>긍정 응답</span></div>))}</div>;
  if (sub === 2) return <table className="table"><thead><tr><th>회차</th><th>긍정</th><th>부정</th><th>유보</th></tr></thead><tbody>{Array.from({ length: 6 }, (_, i) => (<tr key={i}><td>{6 - i}회차</td><td>{(38 + rnd(i) * 5).toFixed(1)}%</td><td>{(48 + rnd(i + 1) * 5).toFixed(1)}%</td><td>{(8 + rnd(i + 2) * 4).toFixed(1)}%</td></tr>))}</tbody></table>;
  return <div className="list">{["경제·민생", "인사", "외교·안보", "소통"].map((r, i) => (<div className="li" key={r}><div className="grow"><div className="t">{r}</div><div className="meta">AI 패널이 답한 이유 요약이 들어갑니다.</div></div><b>{[31, 24, 22, 14][i]}%</b></div>))}</div>;
}
export function BlindResearch() {
  const list = politicians.slice(0, 8);
  return (
    <div className="grid">
      <div className="notice">택시 게임에서 쌓인 정치인별 동승 기록과, 정당명을 가린 정책 선택 결과입니다.</div>
      <div className="list">{list.map((p, i) => (<Link className="li" key={p.id} href={`/person/${p.id}?tab=taxi`}><span className="no">{i + 1}</span><div className="grow"><div className="t">{p.name}</div><div className="meta">총 운행 {300 + Math.floor(rnd(i + 90) * 150)}회 · 완주 {40 + Math.floor(rnd(i + 91) * 70)}회</div></div><b>{(400 + rnd(i + 92) * 240).toFixed(2)} km</b></Link>))}</div>
      <div className="grid g3">{parties.slice(0, 3).map((p, i) => (<div className="stat" key={p.id}><span>{p.name} · 블라인드 선택</span><b>{[38.5, 43.9, 7.2][i]}%</b><span>보기 노출 {[118, 131, 30][i]}회</span></div>))}</div>
    </div>
  );
}

/* ───────── 비교 ───────── */
export function ComparePicker({ compact = false, initial = [] as string[] }: { compact?: boolean; initial?: string[] }) {
  const router = useRouter();
  const [ids, setIds] = useState<string[]>(initial);
  const [q, setQ] = useState("");
  const [run, setRun] = useState(initial.length === 2);
  const found = useMemo(() => (q ? politicians.filter((p) => (p.name + p.party.name + p.district).includes(q)).slice(0, 8) : []), [q]);
  const picked = ids.map((id) => politicians.find((p) => p.id === id)).filter(Boolean) as Politician[];
  if (compact) return (
    <div className="grid">
      <div className="grid g2">{[0, 1].map((i) => (<Link key={i} href="/compare" className="pcard" style={{ minHeight: 120 }}><div className="avatar">＋</div><span>비교할 정치인 선택</span></Link>))}</div>
      <button className="btn block" onClick={() => router.push("/compare")}>비교분석</button>
    </div>
  );
  const rows: [string, (p: Politician) => string | number][] = [["전체 순위", (p) => p.rank + "위"], ["NOW 점수", (p) => p.score], ["정당", (p) => p.party.name], ["지역", (p) => p.district], ["선수", (p) => p.terms], ["브랜드 선명도", (p) => Math.round(40 + rnd(p.rank) * 55)], ["30일 뉴스", (p) => Math.round(rnd(p.rank + 3) * 160) + "건"], ["검색 관심", (p) => (rnd(p.rank + 5) * 5).toFixed(1) + "K"]];
  return (
    <div className="grid">
      <div className="row between"><b>{picked.length} / 2명 선택</b><span className="chip">1:1 전용</span></div>
      <div className="row"><input className="input" style={{ flex: 1 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="정치인 이름·정당·지역 검색" /></div>
      {found.length > 0 && <div className="list module" style={{ padding: 8 }}>{found.map((p) => (<button key={p.id} className="li" style={{ background: "none", border: 0, textAlign: "left", width: "100%" }} disabled={ids.length >= 2 || ids.includes(p.id)} onClick={() => { setIds([...ids, p.id]); setQ(""); setRun(false); }}><PartyBadge p={p} /><span className="grow">{p.name} <span className="meta">{p.party.name} · {p.district}</span></span><span className="meta">추가</span></button>))}</div>}
      <div className="grid g2">{[0, 1].map((i) => { const p = picked[i]; return (<div key={i} className="pcard" style={{ minHeight: 150 }}>{p ? (<><PartyBadge p={p} /><div className="avatar">{p.name.slice(-3)}</div><b>{p.name}</b><span>{p.party.name} · {p.district}</span><button className="btn sm" onClick={() => { setIds(ids.filter((x) => x !== p.id)); setRun(false); }}>비교에서 빼기</button></>) : (<><div className="avatar">＋</div><span>비교 대상 {i + 1}</span></>)}</div>); })}</div>
      <button className="btn primary block" disabled={picked.length < 2} onClick={() => { setRun(true); router.replace(`/compare?ids=${ids.join(",")}&run=1`); }}>비교하기</button>
      {run && picked.length === 2 && (<table className="table"><thead><tr><th>항목</th><th>{picked[0].name}</th><th>{picked[1].name}</th></tr></thead><tbody>{rows.map(([label, f]) => (<tr key={label}><td>{label}</td><td><b>{f(picked[0])}</b></td><td><b>{f(picked[1])}</b></td></tr>))}</tbody></table>)}
    </div>
  );
}

/* ───────── 순위 ───────── */
export function RankBoard() {
  const [cat, setCat] = useState<Category>("assembly");
  const [page, setPage] = useState(0);
  const list = politicians.filter((p) => p.category === cat);
  const size = 30; const shown = list.slice(page * size, page * size + size);
  return (
    <div>
      <div className="grid g5 hscroll" style={{ marginBottom: 14 }}>{categories.map((c) => (<button key={c.id} className="stat" style={{ background: cat === c.id ? "var(--brand-soft)" : "#fff", textAlign: "left" }} onClick={() => { setCat(c.id); setPage(0); }}><span>{c.label}</span><b>{c.slots}</b><span>개 슬롯</span></button>))}</div>
      <div className="list">{shown.map((p, i) => (<PRow key={p.id} p={{ ...p, rank: page * size + i + 1 }} right={<div style={{ textAlign: "right" }}><b>NOW {p.score}</b><div className="meta">전체 {p.rank}위</div></div>} />))}</div>
      <div className="row between" style={{ marginTop: 12 }}><span className="meta">{page * size + 1}–{Math.min(list.length, page * size + size)} / {list.length}</span><div className="row"><button className="btn sm" disabled={page === 0} onClick={() => setPage(page - 1)}>이전 30명</button><button className="btn sm" disabled={(page + 1) * size >= list.length} onClick={() => setPage(page + 1)}>다음 30명</button></div></div>
    </div>
  );
}
export function TopCarousel() {
  const [pg, setPg] = useState(0);
  const list = politicians.slice(pg * 10, pg * 10 + 10);
  return (
    <div style={{ position: "relative" }}>
      <div className="grid g5 hscroll">{list.map((p) => (<PCard key={p.id} p={p} rank={p.rank} />))}</div>
      <div className="row between" style={{ marginTop: 10 }}><button className="btn sm" disabled={pg === 0} onClick={() => setPg(pg - 1)}>‹ 이전</button><span className="meta">{pg * 10 + 1}–{pg * 10 + 10}위 / TOP100</span><button className="btn sm" disabled={pg >= 9} onClick={() => setPg(pg + 1)}>다음 ›</button></div>
    </div>
  );
}

/* ───────── 정치인 상세 액션 ───────── */
/* ───────── 투표 ───────── */
/* ───────── 대나무숲 ───────── */
/* ───────── 캘린더 ───────── */
export function Calendar({ full = false }: { full?: boolean }) {
  const [ym, setYm] = useState({ y: 2026, m: 11 });
  const [sel, setSel] = useState<number | null>(null);
  const [kind, setKind] = useState("모든 일정");
  const first = new Date(ym.y, ym.m, 1).getDay(); const days = new Date(ym.y, ym.m + 1, 0).getDate();
  const now = new Date(); const isNow = now.getFullYear() === ym.y && now.getMonth() === ym.m;
  const evs = ym.y === 2026 && ym.m === 11 ? calendarEvents.filter((e) => kind === "모든 일정" || e.kind === kind) : [];
  const move = (d: number) => { const dt = new Date(ym.y, ym.m + d, 1); setYm({ y: dt.getFullYear(), m: dt.getMonth() }); setSel(null); };
  return (
    <div className="grid">
      <div className="row between"><button className="btn sm" onClick={() => move(-1)}>이전</button><b>{ym.y}년 {ym.m + 1}월</b><div className="row"><button className="btn sm" onClick={() => move(1)}>다음</button><button className="btn sm" onClick={() => { setYm({ y: now.getFullYear(), m: now.getMonth() }); setSel(now.getDate()); }}>오늘</button></div></div>
      {full && <div className="pills">{["모든 일정", "국경일", "공휴일", "정치·민주주의 역사", "주요 일정"].map((k) => (<button key={k} className={kind === k ? "on" : ""} onClick={() => setKind(k)}>{k}</button>))}</div>}
      <div className="cal">
        {["일", "월", "화", "수", "목", "금", "토"].map((d, i) => (<div key={d} className={`hd ${i === 0 ? "sun" : ""}`}>{d}</div>))}
        {Array.from({ length: first }, (_, i) => (<div key={"e" + i} />))}
        {Array.from({ length: days }, (_, i) => { const d = i + 1; const has = evs.some((e) => e.day === d); return (<div key={d} className={`${isNow && now.getDate() === d ? "today" : ""} ${has ? "dot" : ""} ${(first + i) % 7 === 0 ? "sun" : ""}`}><button onClick={() => setSel(d)} style={{ fontWeight: sel === d ? 800 : undefined }}>{d}</button></div>); })}
      </div>
      {(full || sel) && <div className="list">{evs.filter((e) => !sel || e.day === sel).map((e) => (<div className="li" key={e.day}><div className="grow"><div className="meta">{e.kind} · {ym.y}-{ym.m + 1}-{String(e.day).padStart(2, "0")}</div><div className="t">{e.title}</div><div className="meta">{e.src}</div></div><span className="more-link">출처 보기</span></div>))}{evs.filter((e) => !sel || e.day === sel).length === 0 && <div className="muted">선택한 날짜에 기록이 없습니다.</div>}</div>}
      {!full && <div className="meta">점이 있는 날짜를 누르면 기록을 볼 수 있습니다.</div>}
    </div>
  );
}

/* ───────── 모의법안 표결 ───────── */
export function VoteSim() {
  const total = 300;
  const plan = useMemo(() => Array.from({ length: total }, (_, i) => { const r = rnd(i + 500); return r < 0.573 ? "y" : r < 0.936 ? "n" : "a"; }), []);
  const [n, setN] = useState(0); const [tab, setTab] = useState(0); const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const start = () => { setN(0); if (timer.current) clearInterval(timer.current); timer.current = setInterval(() => setN((v) => { if (v >= total) { if (timer.current) clearInterval(timer.current); return total; } return v + 6; }), 60); };
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  const shown = plan.slice(0, n); const y = shown.filter((x) => x === "y").length, no = shown.filter((x) => x === "n").length, a = shown.filter((x) => x === "a").length;
  const color = { y: "#2f9e6e", n: "#d04a4a", a: "#c9a23a" } as const;
  return (
    <div className="grid">
      <div className="grid g3"><div className="stat"><span>찬성</span><b style={{ color: color.y }}>{y}</b></div><div className="stat"><span>반대</span><b style={{ color: color.n }}>{no}</b></div><div className="stat"><span>기권</span><b style={{ color: color.a }}>{a}</b></div></div>
      <div className="seats">{plan.map((v, i) => (<i key={i} style={i < n ? { background: color[v as "y" | "n" | "a"] } : undefined} />))}</div>
      <div className="row between"><span className="muted">{n === 0 ? "결과 보기를 누르면 표결이 시작됩니다." : n < total ? "표결 진행 중…" : `표결 완료. ${y >= 151 ? "가결 기준 충족" : "부결"} (찬성 151명 이상 필요)`}</span><button className="btn primary" onClick={start}>{n >= total ? "표결 다시 보기" : "결과 보기"}</button></div>
      <div className="tabs">{["정당별 표결", "법안 내용"].map((x, i) => (<button key={x} className={tab === i ? "on" : ""} onClick={() => setTab(i)}>{x}</button>))}</div>
      {tab === 0 ? <table className="table"><thead><tr><th>정당</th><th>찬성</th><th>반대</th><th>기권</th></tr></thead><tbody>{parties.map((p, i) => (<tr key={p.id}><td><span className="party" style={{ background: p.color }}>{p.short}</span> {p.name}</td><td>{n >= total ? [150, 8, 10, 3, 1][i] : "–"}</td><td>{n >= total ? [5, 95, 2, 1, 6][i] : "–"}</td><td>{n >= total ? [8, 6, 2, 1, 2][i] : "–"}</td></tr>))}</tbody></table> : <div className="notice">법안의 제안 이유와 주요 내용이 들어가는 자리입니다. 실제 국회 의안 또는 표결이 아님을 화면에 항상 표시합니다.</div>}
    </div>
  );
}

/* ───────── 택시 게임 ───────── */
export function TaxiGame() {
  const [step, setStep] = useState(-1); const [speed, setSpeed] = useState(1); const [km, setKm] = useState(0); const [done, setDone] = useState(false);
  const [log, setLog] = useStored<{ name: string; km: number }[]>("my:taxi", []);
  const passenger = useMemo(() => politicians[Math.floor(Math.random() * 20)], [step === -1]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (step < 0 || done) return; const t = setInterval(() => setKm((k) => +(k + 0.01 * speed).toFixed(2)), 300); return () => clearInterval(t); }, [step, done, speed]);
  const skies = ["linear-gradient(#1b2a4a,#44557d)", "linear-gradient(#5aa7e0,#bfe2f7)", "linear-gradient(#5b6b7a,#9aa9b5)", "linear-gradient(#f08a4b,#f7c59f)", "linear-gradient(#0d1326,#27304f)"];
  const finish = () => { setDone(true); setLog([{ name: passenger.name, km }, ...log].slice(0, 20)); };
  return (
    <div className="grid">
      <div className="taxi" style={{ background: step < 0 ? "linear-gradient(140deg,#11081a,#2a1445)" : skies[step] }}>
        <div className="row between"><span className="chip gray">{step < 0 ? "대기 중" : taxiStories[step].time}</span><b>{km.toFixed(2)} km</b></div>
        {step < 0 ? (<div><h2 className="h1">이름 모를 손님, 익숙하지 않은 진짜 이야기</h2><p style={{ opacity: .8, marginTop: 8 }}>이름을 모르는 승객을 태우고 이야기를 듣습니다. 하차 후 실제 인물과 기록을 확인합니다.</p></div>)
          : done ? (<div className="bubble"><div className="eyebrow" style={{ color: "#fff" }}>오늘의 승객은</div><h2 className="h1">{passenger.name}</h2><p>{passenger.party.name} · {passenger.district}</p><div className="row" style={{ marginTop: 12 }}><Link className="btn sm" style={{ color: "#111" }} href={`/person/${passenger.id}`}>기록 확인하기</Link><button className="btn sm" style={{ color: "#111" }} onClick={() => navigator.clipboard?.writeText(location.href)}>링크 복사</button></div></div>)
          : (<div className="bubble">{taxiStories[step].text}</div>)}
        <div className="row between">
          {step < 0 ? <button className="btn primary" onClick={() => { setStep(0); setKm(0); setDone(false); }}>운행 시작하기</button>
            : done ? <button className="btn primary" onClick={() => setStep(-1)}>새 승객 태우기</button>
            : (<div className="row"><button className="btn" style={{ color: "#111" }} onClick={finish}>내려주기</button>{step < 4 ? <button className="btn primary" onClick={() => setStep(step + 1)}>운행 이어가기</button> : <button className="btn primary" onClick={finish}>운행 마치기</button>}</div>)}
          <div className="row">{[1, 1.5, 2].map((s) => (<button key={s} className="btn sm" style={{ color: "#111", background: speed === s ? "var(--gold)" : "#fff" }} onClick={() => setSpeed(s)}>{s}배속</button>))}</div>
        </div>
      </div>
      <div className="module"><div className="module-head"><h2 className="h2">운행 일지</h2><button className="btn sm" onClick={() => setLog([])}>초기화</button></div>{log.length === 0 ? <div className="muted">아직 운행 기록이 없습니다.</div> : <div className="list">{log.map((l, i) => (<div className="li" key={i}><span className="grow">{l.name}</span><b>{l.km} km</b></div>))}</div>}<div className="meta" style={{ marginTop: 8 }}>거리는 지지도나 성향 점수가 아닙니다. 음성 낭독·효과음은 오디오 파일 연결 후 동작합니다.</div></div>
    </div>
  );
}

/* ───────── 글쓰기 ───────── */
/* ───────── 케이지 참여 ───────── */
/* ───────── 포인트 ───────── */
export function SupportCheck() {
  const [v, setV] = useState("");
  return (<div className="grid"><div className="check"><div className="eyebrow">마음을 담는 백지수표</div><div className="row between" style={{ marginTop: 10 }}><b>받는 곳 · 운영팀</b><div className="row">₩ <input className="input" style={{ width: 180 }} inputMode="numeric" value={v} onChange={(e) => setV(e.target.value.replace(/\D/g, ""))} placeholder="자유롭게" /> 원</div></div></div><div className="notice">후원 계좌: (은행·계좌번호·예금주 입력 자리)<br />수표에 금액을 적어도 자동으로 결제되지 않습니다. 후원은 포인트 충전과 별개이며 포인트가 지급되지 않습니다.</div></div>);
}

/* ───────── 지도 ───────── */
export function MapView({ compact = false }: { compact?: boolean }) {
  const [region, setRegion] = useState("전국"); const [role, setRole] = useState("전체"); const [q, setQ] = useState("");
  const roleMap: Record<string, Category | null> = { 전체: null, 국회의원: "assembly", 광역단체장: "governor", 기초단체장: "mayor" };
  const list = politicians.filter((p) => ["assembly", "governor", "mayor"].includes(p.category) && (region === "전국" || p.region === region) && (!roleMap[role] || p.category === roleMap[role]) && (!q || (p.name + p.district).includes(q)));
  const counts = parties.map((pt) => ({ pt, n: list.filter((p) => p.party.id === pt.id).length })).filter((c) => c.n).sort((a, b) => b.n - a.n);
  const dday = Math.ceil((new Date("2030-03-27").getTime() - Date.now()) / 86400000);
  return (
    <div className="grid">
      <div className="tabs">{Object.keys(roleMap).map((r) => (<button key={r} className={role === r ? "on" : ""} onClick={() => setRole(r)}>{r}</button>))}</div>
      <div className="notice row between"><span>대통령선거</span><b style={{ color: "var(--brand)" }}>D−{dday}</b><span className="meta">2030.03.27 예정</span></div>
      <div className={compact ? "grid" : "pair"}>
        <div style={{ display: "grid", justifyItems: "center", gap: 8 }}><TileMap value={region} onPick={setRegion} colorOf={(r) => { const dom = politicians.filter((p) => p.region === r && p.category === "assembly"); const a = dom.filter((p) => p.party.id === "a").length, b = dom.filter((p) => p.party.id === "b").length; return a >= b ? "#3f78d0" : "#d9505c"; }} /><button className="btn sm" onClick={() => setRegion("전국")}>전국으로</button></div>
        <div><div className="row between"><b>{region} · {role}</b><b style={{ fontSize: 22 }}>{list.length}명</b></div><div className="grid" style={{ marginTop: 8 }}>{counts.map(({ pt, n }) => (<div key={pt.id} className="row"><span className="party" style={{ background: pt.color }}>{pt.short}</span><span style={{ width: 64, fontSize: 13 }}>{pt.name}</span><div className="bar" style={{ flex: 1 }}><i style={{ width: `${(n / list.length) * 100}%`, background: pt.color }} /></div><b style={{ fontSize: 13 }}>{n}명</b></div>))}</div></div>
      </div>
      {!compact && (<><input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="이름 또는 지역 검색" /><div className="list">{list.slice(0, 24).map((p) => (<PRow key={p.id} p={p} right={<span className="chip gray">{p.title}</span>} />))}</div></>)}
    </div>
  );
}
export { Ph };
export const badgeList = badges;
