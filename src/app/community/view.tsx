"use client";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Page, Module } from "@/components/ui-kit";
import { BoardPosts, UserCages } from "@/components/live";
import { posts, cages } from "@/lib/data";
export default function V() {
  const sp = useSearchParams(); const tab = sp.get("tab") ?? "all"; const page = sp.get("page") ?? "1"; const pg = Math.max(1, +page || 1); const size = 20; const c = cages[0]; const l = Math.round((c.left / (c.left + c.right)) * 100);
  return (<Page eyebrow="COMMUNITY × CAGE" title="커뮤니티 X 케이지" lead="생각을 나누고, 참여로 힘을 보태는 곳.">
    <div className="row between"><div className="pills" style={{ margin: 0 }}>{[["all", "전체 글"], ["notice", "공지"], ["cage", "케이지"]].map(([k, v]) => (<Link key={k} className={tab === k ? "on" : ""} href={`/community?tab=${k}`}>{v}</Link>))}</div><div className="row"><Link className="btn primary" href="/community/write">글쓰기</Link><Link className="btn" href="/community/write?mode=cage">케이지 개설</Link></div></div>
    <Module><div className="meta" style={{ marginBottom: 6 }}>고정글 우선 · 최신순</div><div className="list">
      {tab !== "notice" && (<Link className="li" href={`/community/${c.id}`}><span className="chip">케이지</span><div className="grow"><div className="t">{c.title} <span className="meta">[{c.cLeft + c.cRight}]</span></div><div className="meta">{c.author} · {c.date} · <span className="side-l">진보 {l}%</span> <span className="side-r">보수 {100 - l}%</span></div></div><span className="meta">조회 {c.views}</span></Link>)}
      {tab !== "notice" && <UserCages />}
      {tab === "all" && <BoardPosts board="community" hrefBase="/community" />}
      {tab === "all" && posts.slice((pg - 1) * size, pg * size).map((p) => (<Link className="li" key={p.id} href={`/community/${p.id}`}><span className="no">{p.no}</span><div className="grow"><div className="t">{p.title}</div><div className="meta">{p.author} · {p.date}</div></div><span className="meta">조회 {p.views}</span></Link>))}
      {tab === "notice" && <div className="muted" style={{ padding: 12 }}>등록된 공지가 없습니다.</div>}
    </div>{tab === "all" && <div className="row" style={{ justifyContent: "center", marginTop: 12 }}>{[1, 2].map((n) => (<Link key={n} className={`btn sm ${pg === n ? "primary" : ""}`} href={`/community?page=${n}`}>{n}</Link>))}</div>}</Module></Page>);
}
