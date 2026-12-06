"use client";
// 서버(수퍼베이스)에 저장되는 기능들. 키가 없으면 같은 화면이 데모 모드로 동작합니다.
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession, useRows, useStored, rpc, day, isLive, type Row } from "@/lib/store";
import { polls, cageFees, pointPacks, heads, politicians } from "@/lib/data";
import { NeedLogin } from "@/components/widgets";
import { Ph, won } from "@/components/ui-kit";

const Err = ({ m }: { m: string | null }) => (m ? <div className="notice" style={{ borderColor: "#e6b0b0", color: "#a02c2c", marginBottom: 10 }}>{m}</div> : null);

/* ───────── 로그인·가입 ───────── */
export function LoginForm({ signup = false }: { signup?: boolean }) {
  const s = useSession(); const router = useRouter();
  const [id, setId] = useState(""); const [pw, setPw] = useState(""); const [nick, setNick] = useState(""); const [ref, setRef] = useState(""); const [agree, setAgree] = useState(false); const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const submit = async () => { setBusy(true); const e = signup ? await s.signup(id.trim(), pw, nick.trim() || id.trim(), ref.trim()) : await s.login(id.trim(), pw); setBusy(false); if (e) setErr(e); else router.push("/"); };
  const ok = id.trim() && (!isLive || pw.length >= 6) && (!signup || agree);
  return (
    <div className="module" style={{ maxWidth: 460, margin: "0 auto", width: "100%" }}>
      <div className="eyebrow">MEMBER</div><h1 className="h1" style={{ marginBottom: 16 }}>{signup ? "회원가입" : "로그인"}</h1>
      {!isLive && <div className="demo-flag" style={{ marginBottom: 14 }}>데모 모드입니다. 아이디만 입력하면 들어갑니다. 수퍼베이스 키를 넣으면 실제 인증으로 바뀝니다.</div>}
      <Err m={err} />
      <div className="field"><label>{isLive ? "이메일" : "아이디"}</label><input className="input" value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" /></div>
      <div className="field"><label>비밀번호 {isLive && <span className="meta">(6자 이상)</span>}</label><input className="input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} disabled={!isLive} placeholder={isLive ? "" : "데모 모드에서는 사용하지 않습니다"} autoComplete={signup ? "new-password" : "current-password"} /></div>
      {signup && (<><div className="field"><label>닉네임</label><input className="input" value={nick} onChange={(e) => setNick(e.target.value)} placeholder="활동에 표시될 이름" /></div><div className="field"><label>추천인 코드 (선택)</label><input className="input" value={ref} onChange={(e) => setRef(e.target.value)} /></div><label className="row" style={{ fontSize: 13, marginBottom: 12 }}><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> <span><Link href="/policy" style={{ textDecoration: "underline" }}>운영정책</Link>과 <Link href="/privacy" style={{ textDecoration: "underline" }}>개인정보처리방침</Link>에 동의합니다.</span></label></>)}
      <button className="btn primary block" disabled={!ok || busy} onClick={submit}>{busy ? "처리 중…" : signup ? "가입하기" : "로그인"}</button>
      {!signup && <Link className="btn block" style={{ marginTop: 8 }} href="/signup">회원가입</Link>}
      <div className="row" style={{ justifyContent: "center", margin: "14px 0", fontSize: 13 }}><Link href="/account-recovery">아이디 찾기</Link>·<Link href="/account-recovery">비밀번호 찾기</Link></div>
      <div className="meta" style={{ textAlign: "center", marginBottom: 8 }}>간편 로그인</div>
      <div className="row" style={{ justifyContent: "center" }}><button className="btn sm" onClick={async () => { const e = await s.oauth("kakao"); if (e) setErr(e); else if (!isLive) router.push("/"); }}>카카오</button><button className="btn sm" onClick={async () => { const e = await s.oauth("google"); if (e) setErr(e); else if (!isLive) router.push("/"); }}>Google</button></div>
    </div>
  );
}

/* ───────── 정치인 상세 액션 ───────── */
export function PersonActions({ id }: { id: string }) {
  const { user } = useSession(); const router = useRouter();
  const fav = useRows("favorites", { eq: { kind: "politician", target_id: id }, mine: true });
  const cheers = useRows("cheers", { eq: { politician_id: id } });
  const [, setRecent] = useStored<string[]>("my:recent", []);
  useEffect(() => { setRecent((r) => [id, ...r.filter((x) => x !== id)].slice(0, 4)); }, [id, setRecent]);
  const on = fav.rows.length > 0; const need = () => router.push("/login");
  return (
    <div className="row">
      <Link className="btn sm" href="/now">목록으로</Link>
      <button className="btn sm" onClick={() => (!user ? need() : on ? fav.remove({ kind: "politician", target_id: id }) : fav.insert({ kind: "politician", target_id: id }))}>{on ? "★ 즐겨찾기됨" : "☆ 즐겨찾기"}</button>
      <Link className="btn sm" href={`/compare?ids=${id}`}>비교하기</Link>
      <button className="btn sm primary" onClick={() => (user ? cheers.insert({ politician_id: id }) : need())}>♥ 응원하기 {cheers.rows.length || ""}</button>
    </div>
  );
}
export function CheerLine({ id }: { id: string }) {
  const { user } = useSession(); const { rows, insert } = useRows("cheer_lines", { eq: { politician_id: id } }); const [t, setT] = useState("");
  return (
    <div className="grid">
      {rows.length === 0 && <div className="muted">아직 한줄응원이 없습니다.</div>}
      {rows.map((l) => (<div key={String(l.id)} className="li"><b>{l.nick}</b><span className="grow">{l.body}</span><span className="meta">{day(l.created_at)}</span></div>))}
      {user ? (<form className="row" onSubmit={async (e) => { e.preventDefault(); if (t.trim()) { await insert({ politician_id: id, body: t.trim() }); setT(""); } }}><input className="input" style={{ flex: 1 }} maxLength={60} value={t} onChange={(e) => setT(e.target.value)} placeholder="한줄응원을 남겨보세요" /><button className="btn primary">등록</button></form>) : <NeedLogin what="한줄응원" />}
    </div>
  );
}

/* ───────── 투표 ───────── */
export function PollList({ limit }: { limit?: number }) {
  const { user } = useSession(); const mine = useRows("poll_votes", { mine: true }); const counts = useRows(isLive ? "poll_counts" : "poll_votes");
  const tally = (pid: string, i: number, base: number) => isLive ? Number(counts.rows.find((r) => r.poll_id === pid && r.option_idx === i)?.votes ?? 0) + base : counts.rows.filter((r) => r.poll_id === pid && r.option_idx === i).length + base;
  return (
    <div className="grid">
      {polls.slice(0, limit).map((p, n) => {
        const my = mine.rows.find((r) => r.poll_id === p.id); const picked = my ? Number(my.option_idx) : undefined; const votes = p.options.map((_, i) => tally(p.id, i, p.votes[i])); const total = votes.reduce((a, b) => a + b, 0);
        return (
          <div className="module" key={p.id}>
            <div className="eyebrow">{String(n + 1).padStart(2, "0")} · 진행중 · {total}명 참여</div>
            <h3 className="h2">{p.title}</h3><p className="muted" style={{ margin: "4px 0 12px" }}>{p.desc}</p>
            <div className="grid">{p.options.map((o, i) => { const pct = total ? Math.round((votes[i] / total) * 100) : 0; return (
              <button key={o} className="stat" style={{ textAlign: "left", background: picked === i ? "var(--brand-soft)" : "#fff" }} disabled={!user || picked !== undefined} onClick={async () => { await mine.insert({ poll_id: p.id, option_idx: i }); counts.reload(); }}>
                <div className="row between"><span style={{ color: "var(--text)", fontSize: 14 }}>{o}</span><b style={{ fontSize: 14, display: "inline" }}>{pct}%</b></div><div className="bar" style={{ marginTop: 6 }}><i style={{ width: `${pct}%` }} /></div>
              </button>); })}</div>
            <div className="meta" style={{ marginTop: 10 }}>{!user ? "투표는 로그인 후 참여할 수 있습니다." : picked !== undefined ? "투표가 기록되었습니다. (1인 1표)" : "보기를 눌러 투표하세요."}</div>
          </div>);
      })}
    </div>
  );
}

/* ───────── 대나무숲 ───────── */
export function Bamboo() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const { rows, insert } = useRows("bamboo", { since: today.toISOString(), asc: true }); const [t, setT] = useState("");
  return (
    <div className="grid">
      <div className="chat" style={{ height: 200 }}>{rows.length === 0 ? <div className="muted" style={{ alignSelf: "center", justifySelf: "center" }}>아직 이야기가 없어요. 첫 글을 남겨보세요.</div> : rows.map((x) => (<div key={String(x.id)} className="notice">{x.body}</div>))}</div>
      <textarea className="textarea" style={{ minHeight: 70 }} maxLength={200} value={t} onChange={(e) => setT(e.target.value)} placeholder="자유롭게 남겨주세요. (최대 200자)" />
      <div className="row between"><span className="meta">{t.length} / 200</span><button className="btn dark sm" onClick={async () => { if (t.trim()) { await insert({ body: t.trim() }); setT(""); } }}>전송</button></div>
      <div className="meta">로그인 없이 이용 · 작성자 정보 미수집 · 매일 밤 12시에 모든 글이 사라집니다.</div>
    </div>
  );
}

/* ───────── 글쓰기·목록·댓글 ───────── */
export function WriteForm({ board, withHead = false, allowCage = false }: { board: string; withHead?: boolean; allowCage?: boolean }) {
  const { user, addPointsLocal } = useSession(); const router = useRouter(); const sp = useSearchParams();
  const [mode, setMode] = useState<"post" | "cage">(allowCage && sp.get("mode") === "cage" ? "cage" : "post"); const [title, setTitle] = useState(""); const [body, setBody] = useState(""); const [head, setHead] = useState(""); const [fee, setFee] = useState(cageFees[0].p); const [err, setErr] = useState<string | null>(null);
  const posts = useRows("posts"); const cages = useRows("cages");
  if (!user) return <NeedLogin what="글쓰기" />;
  const earn = mode === "post" && body.replace(/\s/g, "").length >= 50; const lack = mode === "cage" && user.points < fee;
  const submit = async () => {
    if (!title.trim() || !body.trim() || (withHead && !head)) return setErr("제목, 내용" + (withHead ? ", 말머리" : "") + "를 모두 입력해 주세요.");
    let e: string | null;
    if (mode === "cage") { const f = cageFees.find((x) => x.p === fee)!; e = await rpc("open_cage", { p_title: title, p_body: body, p_fee: fee, p_minutes: f.min }, () => { cages.insert({ title, body, fee, minutes: f.min }); addPointsLocal(-fee); }); }
    else { e = await posts.insert({ board, title, body, head: head || null }); if (!e && earn) addPointsLocal(100); }
    if (e) setErr(e); else router.push(board === "itsme" ? "/itsme" : "/community");
  };
  return (
    <div className="module">
      {allowCage && <div className="pills"><button className={mode === "post" ? "on" : ""} onClick={() => setMode("post")}>일반 게시글</button><button className={mode === "cage" ? "on" : ""} onClick={() => setMode("cage")}>케이지 열기</button></div>}
      <Err m={err} />
      {mode === "cage" && (<div className="field"><label>사용 포인트 (보유 {user.points.toLocaleString()} P)</label><select className="select" value={fee} onChange={(e) => setFee(+e.target.value)}>{cageFees.map((f) => (<option key={f.p} value={f.p}>{f.p.toLocaleString()} P · {f.min}분</option>))}</select><span className="meta">등록 즉시 시작하며 최대 60분 동안 참여할 수 있습니다.</span></div>)}
      <div className="field"><label>{withHead ? "제안 제목" : "제목"}</label><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} /></div>
      {withHead && <div className="field"><label>말머리</label><select className="select" value={head} onChange={(e) => setHead(e.target.value)}><option value="">말머리를 선택해 주세요</option>{heads.map((h) => (<option key={h}>{h}</option>))}</select></div>}
      <div className="field"><label>내용</label><textarea className="textarea" value={body} onChange={(e) => setBody(e.target.value)} /></div>
      {mode === "post" && <div className="notice"><b>활동 포인트 100P</b> · 50자 이상의 의미 있는 게시글 · 하루 합산 2,000P · 작성 간격 30초. 짧은 글도 등록할 수 있으며 포인트만 적립되지 않습니다. {earn ? "✓ 적립 대상" : ""}</div>}
      <div className="row between" style={{ marginTop: 14 }}><button className="btn" onClick={() => router.back()}>목록으로</button><button className="btn primary" disabled={lack} onClick={submit}>{mode === "cage" ? (lack ? "포인트 부족" : "포인트 사용 · 케이지 열기") : "게시글 등록"}</button></div>
    </div>
  );
}
export function BoardPosts({ board, hrefBase }: { board: string; hrefBase?: string }) {
  const { rows } = useRows("posts", { eq: { board } });
  if (rows.length === 0) return null;
  return <div className="list">{rows.map((s) => { const inner = (<><span className="chip">회원 글</span><div className="grow"><div className="t">{s.head ? `[${s.head}] ` : ""}{s.title}</div><div className="meta">{s.nick} · {day(s.created_at)}</div></div></>); return hrefBase ? <Link className="li" key={String(s.id)} href={`/community/view?id=${s.id}`}>{inner}</Link> : <div className="li" key={String(s.id)}>{inner}</div>; })}</div>;
}
export function UserCages() {
  const { rows } = useRows("cages");
  return <>{rows.map((c) => (<Link className="li" key={String(c.id)} href={`/community/view?id=${c.id}`}><span className="chip">케이지</span><div className="grow"><div className="t">{c.title}</div><div className="meta">{c.nick} · {day(c.created_at)} · {c.minutes}분</div></div></Link>))}</>;
}
/** 회원이 쓴 글·케이지의 상세. 예시 데이터에 없는 id일 때 사용합니다. */
export function LivePost({ id }: { id: string }) {
  const post = useRows("posts", { eq: { id } }); const cage = useRows("cages", { eq: { id } });
  const p = post.rows[0]; const c = cage.rows[0];
  if (c) return (<div className="grid"><div className="module"><div className="eyebrow">THE CAGE</div><h1 className="h1">{c.title}</h1><p className="lead">{c.body}</p><div className="meta" style={{ marginTop: 8 }}>{c.nick} · {day(c.created_at)} · {c.minutes}분 · {Number(c.fee).toLocaleString()} P</div></div><div className="module"><CageJoin cageId={id} /></div></div>);
  if (p) return (<div className="grid"><div className="module"><div className="eyebrow">{p.head || "커뮤니티"}</div><h1 className="h1">{p.title}</h1><div className="meta">{p.nick} · {day(p.created_at)}</div><p style={{ margin: "14px 0", whiteSpace: "pre-wrap" }}>{p.body}</p><Link className="btn sm" href="/community">목록으로</Link></div><div className="module"><Comments postId={id} /></div></div>);
  return <div className="module"><p className="muted">글을 불러오는 중이거나, 삭제된 글입니다.</p><Link className="btn sm" style={{ marginTop: 10 }} href="/community">목록으로</Link></div>;
}
export function Comments({ postId }: { postId: string }) {
  const { user, addPointsLocal } = useSession(); const { rows, insert } = useRows("comments", { eq: { post_id: postId }, asc: true }); const [t, setT] = useState("");
  return (
    <div className="grid">
      <h2 className="h2">댓글 {rows.length}</h2>
      {rows.map((c) => (<div className="li" key={String(c.id)}><b>{c.nick}</b><span className="grow">{c.body}</span><span className="meta">{day(c.created_at)}</span></div>))}
      {user ? (<form className="row" onSubmit={async (e) => { e.preventDefault(); const v = t.trim(); if (!v) return; await insert({ post_id: postId, body: v }); if (v.length >= 15) addPointsLocal(50); setT(""); }}><input className="input" style={{ flex: 1 }} value={t} onChange={(e) => setT(e.target.value)} placeholder="댓글을 남겨보세요 (15자 이상 50P)" /><button className="btn primary">등록</button></form>) : <NeedLogin what="댓글 작성" />}
    </div>
  );
}

/* ───────── 케이지 참여 ───────── */
export function CageJoin({ cageId }: { cageId: string }) {
  const { user, addPointsLocal } = useSession(); const [side, setSide] = useState<"left" | "right" | null>(null); const [t, setT] = useState("");
  const { rows, insert } = useRows("cage_entries", { eq: { cage_id: cageId } });
  const l = rows.filter((r) => r.side === "left").length, r = rows.length - l;
  return (
    <div className="grid">
      {rows.length > 0 && <div className="meta">회원 참여 {rows.length}건 · 진보 {l} : 보수 {r}</div>}
      {!user ? <NeedLogin what="케이지 참여" /> : (<>
        <b>어느 진영에 힘을 보태시겠어요?</b>
        <div className="grid g2"><button className="btn" style={side === "left" ? { background: "#1d5fbf", color: "#fff" } : {}} onClick={() => setSide("left")}>진보진영 힘보태기</button><button className="btn" style={side === "right" ? { background: "#d22c3c", color: "#fff" } : {}} onClick={() => setSide("right")}>보수진영 힘보태기</button></div>
        <textarea className="textarea" style={{ minHeight: 80 }} value={t} onChange={(e) => setT(e.target.value)} placeholder={side ? "의견을 작성해 주세요." : "진영을 선택한 뒤 의견을 작성해 주세요."} disabled={!side} />
        <div className="row between"><span className="meta">활동 포인트 50P · 15자 이상의 의미 있는 댓글</span><button className="btn primary" disabled={!side || !t.trim()} onClick={async () => { const v = t.trim(); await insert({ cage_id: cageId, side: side!, body: v }); if (v.length >= 15) addPointsLocal(50); setT(""); }}>의견 쓰기</button></div></>)}
      {rows.map((m) => (<div className="li" key={String(m.id)}><span className={m.side === "left" ? "side-l" : "side-r"}>{m.side === "left" ? "진보" : "보수"}</span><span className="grow">{m.body}</span><span className="meta">{m.nick}</span></div>))}
    </div>
  );
}

/* ───────── 포인트 ───────── */
export function PointShop() {
  const { user } = useSession(); const [pick, setPick] = useState<number | null>(null); const [name, setName] = useState("");
  const reqs = useRows("charge_requests", { mine: true }); const ledger = useRows("point_ledger", { mine: true });
  const today = new Date().toDateString(); const earned = ledger.rows.filter((r) => Number(r.delta) > 0 && r.reason !== "충전" && new Date(String(r.created_at)).toDateString() === today).reduce((a, r) => a + Number(r.delta), 0);
  return (
    <div className="grid">
      <div className="hero dark"><div className="eyebrow">POINT SHOP</div><h2 className="h1">목소리에 힘을 충전하세요</h2><p className="lead">포인트로 직접 케이지를 열고, 토론의 주제를 만들어보세요.</p><div className="row" style={{ marginTop: 14 }}><b style={{ fontSize: 26 }}>{(user?.points ?? 0).toLocaleString()} P</b><span className="meta" style={{ color: "#cbbfe0" }}>1P = 100원 · 50만 원 +5% · 100만 원 +10%</span></div></div>
      <div className="grid g3 m2">{pointPacks.map((k, i) => (<button key={k.p} className="stat" style={{ textAlign: "left", background: pick === i ? "var(--brand-soft)" : "#fff" }} onClick={() => setPick(i)}><b>{k.p.toLocaleString()} P</b><span>{won(k.won)} · {k.bonus || "기본 포인트"}</span></button>))}</div>
      <div className="module"><h2 className="h2">계좌이체로 충전하기</h2><p className="muted" style={{ margin: "6px 0 12px" }}>입금 계좌: (은행·계좌번호·예금주 입력 자리)</p>
        {user ? (<><div className="field"><label>입금자명</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></div><button className="btn primary" disabled={pick === null || !name.trim()} onClick={async () => { const k = pointPacks[pick!]; await reqs.insert({ points: k.p, amount: k.won, depositor: name.trim(), status: "입금 확인 대기" }); setPick(null); setName(""); }}>{pick === null ? "상품을 선택해 주세요" : "충전 신청"}</button></>) : <NeedLogin what="충전 신청" />}
        <p className="meta" style={{ marginTop: 10 }}>신청 후 안내된 계좌로 이체해 주세요. 관리자 입금 확인 후 포인트가 지급됩니다.</p></div>
      <div className="module"><h2 className="h2">내 활동 포인트</h2><div className="grid g3" style={{ marginTop: 10 }}><div className="stat"><span>오늘 적립 인정</span><b>{earned.toLocaleString()}P</b></div><div className="stat"><span>오늘 남은 한도</span><b>{Math.max(0, 2000 - earned).toLocaleString()}P</b></div><div className="stat"><span>게시글 100P · 댓글 50P</span><b>하루 2,000P</b></div></div></div>
      <div className="module"><h2 className="h2">내 충전 신청</h2>{reqs.rows.length === 0 ? <p className="muted">충전 신청 내역이 없습니다.</p> : <table className="table"><tbody>{reqs.rows.map((r) => (<tr key={String(r.id)}><td>{day(r.created_at)}</td><td>{Number(r.points).toLocaleString()} P</td><td>{won(Number(r.amount))}</td><td>{r.depositor}</td><td><span className="chip gray">{r.status}</span></td></tr>))}</tbody></table>}</div>
      {ledger.rows.length > 0 && <div className="module"><h2 className="h2">내 포인트 이용 내역</h2><table className="table"><tbody>{ledger.rows.slice(0, 30).map((r) => (<tr key={String(r.id)}><td>{day(r.created_at)}</td><td>{r.reason}</td><td style={{ textAlign: "right" }}><b>{Number(r.delta) > 0 ? "+" : ""}{Number(r.delta).toLocaleString()} P</b></td></tr>))}</tbody></table></div>}
    </div>
  );
}

/* ───────── 마이페이지 ───────── */
export function MyPage() {
  const { user, logout, rename } = useSession(); const posts = useRows("posts", { mine: true }); const comments = useRows("comments", { mine: true }); const favs = useRows("favorites", { mine: true }); const [nick, setNick] = useState("");
  if (!user) return <NeedLogin what="마이페이지" />;
  return (
    <div className="grid">
      <div className="module"><div className="row between"><div><div className="eyebrow">MY PAGE</div><h2 className="h1">{user.nick}님</h2><div className="meta">{user.grade}{user.isAdmin ? " · 관리자" : ""}</div></div><div className="row">{user.isAdmin && <Link className="btn sm" href="/admin">관리자</Link>}<button className="btn sm" onClick={logout}>로그아웃</button></div></div>
        <div className="row" style={{ marginTop: 12 }}><input className="input" style={{ width: 220 }} value={nick} onChange={(e) => setNick(e.target.value)} placeholder="새 닉네임" maxLength={20} /><button className="btn sm" disabled={!nick.trim()} onClick={async () => { await rename(nick.trim()); setNick(""); }}>닉네임 변경</button></div>
        {user.code && <div className="notice row between" style={{ marginTop: 12 }}><span>내 추천인코드 <b>{user.code}</b></span><button className="btn sm" onClick={() => navigator.clipboard?.writeText(user.code)}>복사</button></div>}</div>
      <div className="module"><div className="module-head"><h2 className="h2">내 배지 컬렉션</h2><Link className="more-link" href="/mypage/activity">배지 관리 ›</Link></div><p className="muted">대표 1개와 전시 3개 설정</p></div>
      <div className="module"><div className="module-head"><h2 className="h2">내 포인트</h2><Link className="more-link" href="/points">포인트 충전 · 내역 ›</Link></div><div className="stat"><span>보유 포인트</span><b>{user.points.toLocaleString()} P</b></div></div>
      <div className="module"><h2 className="h2">내가 쓴 게시글 <span className="meta">{posts.rows.length}</span></h2>{posts.rows.length === 0 ? <p className="muted">해당 내역이 없습니다.</p> : <div className="list">{posts.rows.map((p) => (<Link className="li" key={String(p.id)} href={`/community/view?id=${p.id}`}><span className="chip gray">{p.board}</span><span className="grow">{p.title}</span><span className="meta">{day(p.created_at)}</span></Link>))}</div>}</div>
      <div className="module"><h2 className="h2">내가 쓴 댓글 <span className="meta">{comments.rows.length}</span></h2>{comments.rows.length === 0 ? <p className="muted">작성한 댓글이 없습니다.</p> : <div className="list">{comments.rows.map((c) => (<div className="li" key={String(c.id)}><span className="grow">{c.body}</span><span className="meta">{day(c.created_at)}</span></div>))}</div>}</div>
      <div className="module"><h2 className="h2">즐겨찾기한 정치인 <span className="meta">{favs.rows.length}</span></h2>{favs.rows.length === 0 ? <p className="muted">즐겨찾기한 정치인이 없습니다.</p> : <div className="list">{favs.rows.map((f) => { const p = politicians.find((x) => x.id === f.target_id); return p ? (<Link className="li" key={String(f.id)} href={`/person/${p.id}`}><span className="grow">{p.name}</span><span className="meta">{p.party.name}</span></Link>) : null; })}</div>}</div>
    </div>
  );
}

/* ───────── 접수형 게시판 (문의·정치인 요청·파트너스) ───────── */
export function SimpleBoard({ table, fields, button, emptyText, loginNeeded = true, withPrivacy = false, showList = true }: { table: string; fields: { name: string; label: string; area?: boolean }[]; button: string; emptyText: string; loginNeeded?: boolean; withPrivacy?: boolean; showList?: boolean }) {
  const { user } = useSession(); const { rows, insert } = useRows(table); const [form, setForm] = useState<Record<string, string>>({}); const [priv, setPriv] = useState(false); const [done, setDone] = useState(false); const [err, setErr] = useState<string | null>(null);
  const ok = fields.every((f) => (form[f.name] || "").trim());
  return (
    <div className="grid">
      {loginNeeded && !user ? <NeedLogin /> : (<div className="module"><Err m={err} />{done && <div className="notice" style={{ marginBottom: 10 }}>접수되었습니다.</div>}{fields.map((f) => (<div className="field" key={f.name}><label>{f.label}</label>{f.area ? <textarea className="textarea" style={{ minHeight: 100 }} value={form[f.name] || ""} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} /> : <input className="input" value={form[f.name] || ""} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />}</div>))}{withPrivacy && <label className="row" style={{ fontSize: 13, marginBottom: 12 }}><input type="checkbox" checked={priv} onChange={(e) => setPriv(e.target.checked)} /> 비공개 문의 (작성자 본인과 관리자만 확인)</label>}<button className="btn primary" disabled={!ok} onClick={async () => { const row: Row = { ...form }; if (withPrivacy) row.is_private = priv; const e = await insert(row); setErr(e); if (!e) { setForm({}); setDone(true); } }}>{button}</button></div>)}
      {showList && <div className="module"><h2 className="h2">접수 현황</h2>{rows.length === 0 ? <p className="muted">{emptyText}</p> : <div className="list">{rows.map((it) => (<div className="li" key={String(it.id)}><span className="grow">{it.is_private ? "🔒 비공개 문의" : it[fields[0].name]}</span><span className="chip gray">{it.status || "접수"}</span><span className="meta">{day(it.created_at)}</span></div>))}</div>}</div>}
    </div>
  );
}

/* ───────── 카페 ───────── */
const allBoards = ["공지사항", "가입인사", "자유게시판", "토론방", "활동 사진", "정책 읽는 방", "우리 동네 의제"];
export function CafeWizard() {
  const { user } = useSession(); const router = useRouter(); const [step, setStep] = useState(0); const cafes = useRows("cafes"); const [err, setErr] = useState<string | null>(null);
  const [f, setF] = useState({ name: "", intro: "", topic: "", open: "공개", join: "자유가입", rule: "", color: "#753bbd", boards: ["공지사항", "가입인사", "자유게시판", "토론방"] as string[] });
  if (!user) return <NeedLogin what="카페 만들기" />;
  return (
    <div className="pair">
      <div className="module">
        <div className="steps">{["1. 기본 정보", "2. 디자인", "3. 게시판 구성"].map((s, i) => (<span key={s} className={step === i ? "on" : ""}>{s}</span>))}</div><Err m={err} />
        {step === 0 && (<><div className="field"><label>카페 이름</label><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={40} /></div><div className="field"><label>카페 소개</label><input className="input" value={f.intro} onChange={(e) => setF({ ...f, intro: e.target.value })} /></div><div className="field"><label>주제</label><input className="input" value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })} placeholder="#정치 #지역" /></div><div className="field"><label>공개 범위</label><select className="select" value={f.open} onChange={(e) => setF({ ...f, open: e.target.value })}><option value="공개">공개 — 비회원 열람·검색 가능</option><option value="회원 전용">회원 전용 — 소개만 공개</option><option value="비공개">비공개 — 초대 가입</option></select></div><div className="field"><label>가입 방식</label><select className="select" value={f.join} onChange={(e) => setF({ ...f, join: e.target.value })}><option>자유가입</option><option>운영진 승인 후 가입</option></select></div><div className="field"><label>운영 규칙</label><textarea className="textarea" style={{ minHeight: 80 }} value={f.rule} onChange={(e) => setF({ ...f, rule: e.target.value })} /></div></>)}
        {step === 1 && (<div className="field"><label>대표 색상</label><div className="row">{["#753bbd", "#1d5fbf", "#d22c3c", "#0f8a5f", "#e07b00", "#1c1821"].map((c) => (<button key={c} onClick={() => setF({ ...f, color: c })} style={{ width: 36, height: 36, borderRadius: 8, background: c, border: f.color === c ? "3px solid #111" : "1px solid #ddd" }} aria-label={c} />))}</div><div style={{ marginTop: 12 }}><Ph label="대문 이미지 업로드 자리" h={90} /></div></div>)}
        {step === 2 && (<div className="field"><label>게시판 선택</label>{allBoards.map((b) => (<label key={b} className="row" style={{ fontSize: 14 }}><input type="checkbox" checked={f.boards.includes(b)} onChange={(e) => setF({ ...f, boards: e.target.checked ? [...f.boards, b] : f.boards.filter((x) => x !== b) })} /> {b}</label>))}</div>)}
        <div className="row between"><button className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>이전</button>{step < 2 ? <button className="btn primary" disabled={!f.name.trim()} onClick={() => setStep(step + 1)}>다음</button> : <button className="btn primary" onClick={async () => { const e = await cafes.insert({ name: f.name.trim(), intro: f.intro, topic: f.topic, open_scope: f.open, join_type: f.join, rule: f.rule, color: f.color, boards: f.boards.join(",") }); if (e) setErr(e); else router.push("/cafes"); }}>카페 만들기</button>}</div>
      </div>
      <div className="module"><div className="eyebrow">실제 화면 미리보기</div><div style={{ borderTop: `4px solid ${f.color}`, marginTop: 8, paddingTop: 12 }}><b style={{ fontSize: 18 }}>{f.name || "나의 카페"}</b><p className="muted">{f.intro || "우리 카페를 소개하는 문장이 이곳에 표시됩니다."}</p><div className="row" style={{ margin: "10px 0" }}><span className="chip gray">{f.open} 카페</span><span className="chip gray">{f.join}</span></div><div className="list">{f.boards.map((b) => (<div className="li" key={b}><span className="grow">{b}</span><span className="meta">0</span></div>))}</div><button className="btn block" style={{ marginTop: 10, background: f.color, color: "#fff" }}>카페 글쓰기</button></div></div>
    </div>
  );
}
export function UserCafes() {
  const { rows } = useRows("cafes");
  return <>{rows.map((c) => (<Link key={String(c.id)} href={`/cafes/view?id=${c.id}`} className="module" style={{ borderTop: `4px solid ${c.color || "#753bbd"}` }}><div className="meta">{c.topic} · {c.open_scope}</div><h3 className="h2">{c.name}</h3><p className="muted">{c.intro}</p><div className="meta">카페장 {c.nick} · {day(c.created_at)} 개설</div></Link>))}</>;
}
/** 카페 내부: 게시판 탭 + 글쓰기 + 가입 */
export function CafeRoom({ id, fallbackName, fallbackIntro }: { id: string; fallbackName?: string; fallbackIntro?: string }) {
  const { user } = useSession(); const cafe = useRows("cafes", { eq: { id } }); const c = cafe.rows[0];
  const boards = c?.boards ? String(c.boards).split(",") : ["공지사항", "가입인사", "자유게시판", "토론방"]; const [tab, setTab] = useState("전체 글");
  const posts = useRows("posts", tab === "전체 글" ? {} : { eq: { board: `cafe:${id}:${tab}` } }); const list = posts.rows.filter((p) => String(p.board).startsWith(`cafe:${id}:`));
  const members = useRows("cafe_members", { eq: { cafe_id: id } }); const joined = !!user && members.rows.some((m) => m.user_id === user.id || m.user_id === "local");
  const [title, setTitle] = useState(""); const [body, setBody] = useState(""); const color = String(c?.color || "#753bbd");
  const name = c?.name ?? fallbackName; if (!name) return <div className="module"><p className="muted">카페를 불러오는 중이거나, 없는 카페입니다.</p></div>;
  return (
    <div className="pair">
      <div className="grid">
        <div className="module" style={{ borderTop: `4px solid ${color}` }}><div className="eyebrow">CAFE</div><h1 className="h1">{name}</h1><p className="lead">{c?.intro ?? fallbackIntro}</p></div>
        <div className="tabs">{["전체 글", ...boards].map((t) => (<button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</button>))}</div>
        <div className="module">{list.length === 0 ? <p className="muted">아직 등록된 글이 없습니다.</p> : <div className="list">{list.map((p) => (<Link className="li" key={String(p.id)} href={`/community/view?id=${p.id}`}><span className="chip gray">{String(p.board).split(":")[2]}</span><div className="grow"><div className="t">{p.title}</div><div className="meta">{p.nick} · {day(p.created_at)}</div></div></Link>))}</div>}</div>
        {tab !== "전체 글" && (joined ? (<div className="module"><h2 className="h2">{tab} 글쓰기</h2><div className="field" style={{ marginTop: 10 }}><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="제목" /></div><div className="field"><textarea className="textarea" style={{ minHeight: 100 }} value={body} onChange={(e) => setBody(e.target.value)} placeholder="내용" /></div><button className="btn primary" disabled={!title.trim() || !body.trim()} onClick={async () => { await posts.insert({ board: `cafe:${id}:${tab}`, title: title.trim(), body }); setTitle(""); setBody(""); }}>등록</button></div>) : <div className="notice">카페에 가입하면 글을 쓸 수 있습니다.</div>)}
      </div>
      <div className="grid" style={{ alignContent: "start" }}>
        <div className="module"><b>카페장 · {c?.nick ?? "관리자"}</b><div className="meta">카페 성장 등급 <span className="chip">씨앗</span></div><div className="grid g2" style={{ margin: "12px 0" }}><div className="stat"><span>멤버</span><b>{members.rows.length + 1}</b></div><div className="stat"><span>게시글</span><b>{list.length}</b></div></div><div className="row"><span className="chip gray">{c?.open_scope ?? "공개"} 카페</span><span className="chip gray">{c?.join_type ?? "자유가입"}</span></div>
          {!user ? <Link className="btn primary block" style={{ marginTop: 12 }} href="/login">로그인하고 가입하기</Link> : joined ? <button className="btn block" style={{ marginTop: 12 }} onClick={() => members.remove({ cafe_id: id })}>가입됨 · 탈퇴하기</button> : <button className="btn primary block" style={{ marginTop: 12, background: color, borderColor: color }} onClick={() => members.insert({ cafe_id: id })}>카페 가입하기</button>}
          <button className="btn block" style={{ marginTop: 6 }} onClick={() => navigator.clipboard?.writeText(location.href)}>카페 공유</button></div>
        {c?.rule && <div className="module"><h2 className="h2">운영 규칙</h2><p className="muted" style={{ whiteSpace: "pre-wrap" }}>{c.rule}</p></div>}
      </div>
    </div>
  );
}

/* ───────── 관리자 ───────── */
export function AdminPanel() {
  const { user, ready } = useSession(); const [tab, setTab] = useState(0);
  const charges = useRows("charge_requests"); const inq = useRows("inquiries"); const req = useRows("politician_requests"); const part = useRows("partner_applications");
  if (!ready) return <p className="muted">확인 중…</p>;
  if (!user?.isAdmin) return <div className="notice">관리자만 볼 수 있는 화면입니다.</div>;
  const tabs = [`충전 신청 ${charges.rows.filter((r) => r.status === "입금 확인 대기").length}`, `1:1 문의 ${inq.rows.length}`, `정치인 요청 ${req.rows.length}`, `파트너스 ${part.rows.length}`];
  return (
    <div className="module">
      <div className="tabs">{tabs.map((t, i) => (<button key={t} className={tab === i ? "on" : ""} onClick={() => setTab(i)}>{t}</button>))}</div>
      {tab === 0 && <table className="table"><thead><tr><th>신청일</th><th>회원</th><th>입금자명</th><th>금액</th><th>포인트</th><th>상태</th><th /></tr></thead><tbody>{charges.rows.map((r) => (<tr key={String(r.id)}><td>{day(r.created_at)}</td><td>{r.nick}</td><td>{r.depositor}</td><td>{won(Number(r.amount))}</td><td>{Number(r.points).toLocaleString()} P</td><td><span className="chip gray">{r.status}</span></td><td>{r.status === "입금 확인 대기" && (<div className="row"><button className="btn sm primary" onClick={() => charges.update(r.id as string, { status: "지급 완료" })}>입금 확인·지급</button><button className="btn sm" onClick={() => charges.update(r.id as string, { status: "반려" })}>반려</button></div>)}</td></tr>))}</tbody></table>}
      {tab === 1 && <div className="list">{inq.rows.map((r) => (<div className="li" key={String(r.id)}><div className="grow"><div className="t">{r.is_private ? "🔒 " : ""}{r.title}</div><div className="muted">{r.body}</div></div><span className="meta">{day(r.created_at)}</span></div>))}</div>}
      {tab === 2 && <div className="list">{req.rows.map((r) => (<div className="li" key={String(r.id)}><span className="grow">{r.name}</span><span className="chip gray">{r.status || "접수"}</span><button className="btn sm" onClick={() => req.update(r.id as string, { status: "등록 완료" })}>등록 완료 처리</button></div>))}</div>}
      {tab === 3 && <div className="list">{part.rows.map((r) => (<div className="li" key={String(r.id)}><div className="grow"><div className="t">{r.name} · {r.tel}</div><div className="muted">{r.intro}</div></div><span className="meta">{day(r.created_at)}</span></div>))}</div>}
      {!isLive && <p className="meta" style={{ marginTop: 12 }}>데모 모드: 이 브라우저에 저장된 내역만 보입니다. 지급 처리 시 포인트는 수퍼베이스 연결 후 자동 반영됩니다.</p>}
    </div>
  );
}

export function LivePostById() { const id = useSearchParams().get("id") ?? ""; return <LivePost id={id} />; }
export function CafeRoomById() { const id = useSearchParams().get("id") ?? ""; return <CafeRoom id={id} />; }
