"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession, useStored } from "@/lib/store";
import { badges, politicians, cages } from "@/lib/data";
import { NeedLogin } from "@/components/widgets";
import { Ph } from "@/components/ui-kit";

export function UserBox() {
  const { user, logout } = useSession();
  if (!user) return (<div className="module"><div className="row between"><b>로그인하고 참여하세요</b><Link className="btn sm primary" href="/login">로그인</Link></div><div className="meta" style={{ marginTop: 6 }}>글쓰기·투표·응원·즐겨찾기를 이용할 수 있습니다.</div></div>);
  return (
    <div className="module">
      <div className="row between"><div className="row"><div className="avatar sm">◇</div><div><b>{user.nick}님</b><div className="meta">보유 포인트 <b>{user.points.toLocaleString()} P</b> · <Link href="/points">충전</Link></div></div></div><button className="btn sm" onClick={logout}>로그아웃</button></div>
      <div className="grid g4" style={{ marginTop: 12, textAlign: "center", fontSize: 13 }}><Link href="/mypage">내글</Link><Link href="/mypage">즐겨찾기</Link><Link href="/mypage/activity">배지</Link><Link href="/mypage">내댓글</Link></div>
    </div>
  );
}
export function RecentPoliticians() {
  const [recent] = useStored<string[]>("my:recent", []);
  const list = recent.map((id) => politicians.find((p) => p.id === id)).filter(Boolean);
  return <div className="list">{list.length === 0 ? <div className="muted">최근 본 인물 기록 없음</div> : list.map((p) => (<Link key={p!.id} className="li" href={`/person/${p!.id}`}><div className="avatar sm">{p!.name.slice(-3)}</div><div className="grow"><div className="t">{p!.name}</div><div className="meta">{p!.party.name} · {p!.title}</div></div></Link>))}</div>;
}
export function Fortune() {
  const { user } = useSession(); const [birth, setBirth] = useStored<string>("my:birth", ""); const [v, setV] = useState("");
  if (!user) return <div className="grid"><p className="muted">로그인하면 오늘의 종합운과 금전·사업·인간관계 흐름을 확인할 수 있어요.</p><Link className="btn block" href="/login">로그인하고 보기</Link></div>;
  if (!birth) return <div className="grid"><b>내 운세 프로필을 완성해보세요</b><input className="input" type="date" value={v} onChange={(e) => setV(e.target.value)} /><button className="btn block" disabled={!v} onClick={() => setBirth(v)}>운세 시작하기</button></div>;
  return <div className="grid g2">{["종합", "금전", "사업", "인간관계"].map((k) => (<div className="stat" key={k}><span>{k}운</span><b>★★★☆☆</b><span>운세 문구 자리</span></div>))}</div>;
}
export function CageWidget() {
  const c = cages[0]; const l = Math.round((c.left / (c.left + c.right)) * 100);
  return (<div className="grid"><div className="row between"><span className="eyebrow">케이지</span><span className="meta">게시글전 {c.left + c.right}개</span></div><b>{c.title}</b><Ph label="케이지 대표 이미지 자리" h={130} /><div className="vs"><span className="l">{l}%</span><span className="r">{100 - l}%</span></div><div className="vsbar"><i className="l" style={{ width: `${l}%` }} /><i className="r" style={{ width: `${100 - l}%` }} /></div><Link className="btn block" href={`/community/${c.id}`}>케이지 참여하기</Link></div>);
}
export function Rally() {
  const [city, setCity] = useState("서울"); const [d, setD] = useState(0);
  return (<div className="grid"><div className="row between"><b>집회 일정</b><select className="select" style={{ width: 90 }} value={city} onChange={(e) => setCity(e.target.value)}><option>서울</option><option>부산</option></select></div><div className="pills">{["오늘", "내일", "이번 주"].map((x, i) => (<button key={x} className={d === i ? "on" : ""} onClick={() => setD(i)}>{x}</button>))}</div><div className="muted" style={{ textAlign: "center", padding: "30px 0" }}>{city} · 집회 일정 데이터 연결 자리 (경찰청 공개자료)</div></div>);
}

export function BadgeBoard() {
  return (<div className="grid"><div className="notice"><b>0개 획득 · 총 {badges.length}종(예시)</b> · 대표 1개 · 전시 3개를 선택하면 메인 사이드바에 표시됩니다.</div><div className="grid g3">{badges.map((b) => (<div className="stat" key={b.id}><span>{b.cat}</span><b style={{ fontSize: 16 }}>{b.name}</b><span>{b.cond}</span><div className="chip gray" style={{ marginTop: 8 }}>미획득</div></div>))}</div></div>);
}
export function NotifyPanel() {
  const [state, setState] = useState<string>("아직 알림이 꺼져 있습니다. 아래 버튼으로 허용해 주세요.");
  const on = async () => { if (!("Notification" in window)) return setState("이 브라우저는 웹 알림을 지원하지 않습니다."); const r = await Notification.requestPermission(); setState(r === "granted" ? "알림이 켜졌습니다." : "알림 권한이 허용되지 않았습니다."); };
  const test = () => { if ("Notification" in window && Notification.permission === "granted") new Notification("테스트 알림", { body: "알림이 정상적으로 도착했습니다." }); else setState("먼저 알림을 켜 주세요."); };
  return (<div className="module"><h2 className="h2">이 기기의 웹 알림</h2><p className="muted" style={{ margin: "6px 0 12px" }}>{state}</p><div className="row"><button className="btn primary" onClick={on}>알림 켜기</button><button className="btn" onClick={test}>내 기기로 테스트 알림 보내기</button></div><p className="meta" style={{ marginTop: 12 }}>설정은 브라우저별로 적용됩니다. 실제 푸시 발송은 서버(Web Push) 연결 후 동작합니다.</p></div>);
}
export function StudioRoom() {
  const { user } = useSession(); const [msgs, setMsgs] = useState<{ n: string; t: string }[]>([]); const [t, setT] = useState(""); const [hearts, setHearts] = useState(0);
  return (
    <div className="pair">
      <div className="grid"><div className="module" style={{ background: "#11081a", color: "#fff", borderColor: "#2a1f3a" }}><div className="row between" style={{ marginBottom: 10 }}><span className="chip gray">방송 대기 중</span><span className="meta" style={{ color: "#b7abc9" }}>참여자 0</span></div><div className="studio-stage">{["진행자 연결 대기", "출연자 연결 대기", "출연자 연결 대기"].map((x, i) => (<div className="ph" key={i}>{x}<br />음성 대기</div>))}</div><div className="row" style={{ marginTop: 10 }}><button className="btn sm" style={{ color: "#111" }}>전체화면</button><button className="btn sm" style={{ color: "#111" }} onClick={() => navigator.clipboard?.writeText(location.href)}>방송 공유하기</button></div></div>
        <div className="grid g2"><div className="module"><h2 className="h2">후원 목표</h2><p className="muted">방송 준비 중</p><div className="bar" style={{ marginTop: 8 }}><i style={{ width: "0%" }} /></div></div><div className="module"><h2 className="h2">후원랭킹</h2><p className="muted">방송 준비 중 · 상위 3명 표시</p></div></div>
        <div className="notice">영상·음성 송출(WebRTC), 가상 배경, 화면 녹화, 진행자 공지 고정·차단은 방송 서버 연결 후 동작합니다.</div></div>
      <div className="module"><h2 className="h2">채팅</h2><div className="chat" style={{ margin: "10px 0" }}>{msgs.length === 0 && <div className="muted">대화에 참여해주세요</div>}{msgs.map((m, i) => (<div key={i}><b>{m.n}</b> {m.t}</div>))}</div>
        {user ? (<><form className="row" onSubmit={(e) => { e.preventDefault(); if (t.trim()) { setMsgs([...msgs, { n: user.nick, t: t.trim() }]); setT(""); } }}><input className="input" style={{ flex: 1 }} value={t} onChange={(e) => setT(e.target.value)} placeholder="채팅 메시지" /><button className="btn primary">전송</button></form><button className="btn block" style={{ marginTop: 8 }} onClick={() => setHearts(hearts + 1)}>♥ 하트 선물 {hearts || ""}</button></>) : <NeedLogin what="채팅과 하트 선물" />}
        <p className="meta" style={{ marginTop: 8 }}>시청은 로그인 없이 가능합니다.</p></div>
    </div>
  );
}
export function Search({ q }: { q: string }) {
  const [v, setV] = useState(q); const router = useRouter();
  const list = v ? politicians.filter((p) => (p.name + p.party.name + p.district).includes(v)).slice(0, 30) : [];
  return (<div className="grid"><form className="row" onSubmit={(e) => { e.preventDefault(); router.replace(`/search?q=${encodeURIComponent(v)}`); }}><input className="input" style={{ flex: 1 }} value={v} onChange={(e) => setV(e.target.value)} placeholder="정치인, 정당, 지역" /><button className="btn primary">검색</button></form><div className="module">{list.length === 0 ? <p className="muted">{v ? "검색 결과가 없습니다." : "검색어를 입력하세요."}</p> : <div className="list">{list.map((p) => (<Link className="li" key={p.id} href={`/person/${p.id}`}><span className="no">{p.rank}</span><span className="grow">{p.name} <span className="meta">{p.party.name} · {p.district}</span></span><b>NOW {p.score}</b></Link>))}</div>}</div></div>);
}
export function ShopCarousel({ items }: { items: { id: string; name: string; kind: string }[] }) {
  const [pg, setPg] = useState(0); const pages = Math.ceil(items.length / 4);
  return (<div><div className="grid g4">{items.slice(pg * 4, pg * 4 + 4).map((p) => (<Link key={p.id} href={`/shop/${p.id}`} className="grid" style={{ gap: 6 }}><Ph label="상품 이미지" h={110} /><b style={{ fontSize: 13 }}>{p.name}</b></Link>))}</div><div className="row between" style={{ marginTop: 10 }}><button className="btn sm" onClick={() => setPg((pg + pages - 1) % pages)}>‹</button><span className="meta">{pg + 1} / {pages}</span><button className="btn sm" onClick={() => setPg((pg + 1) % pages)}>›</button></div></div>);
}
