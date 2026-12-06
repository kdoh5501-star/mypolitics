import Link from "next/link";
import { Page, Module } from "@/components/ui-kit";
import { CageJoin, LivePost, Comments } from "@/components/live";
import { posts, cages, cagePosts } from "@/lib/data";
export function generateStaticParams() { return [...posts, ...cages].map((x) => ({ id: x.id })); }
export default async function P({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const c = cages.find((x) => x.id === id);
  if (c) { const l = Math.round((c.left / (c.left + c.right)) * 100); const best = (s: string) => [...cagePosts].filter((x) => x.side === s).sort((a, b) => b.likes - a.likes)[0];
    return (<Page eyebrow="THE CAGE" title={c.title} lead={c.desc}>
      <Module title="이 케이지의 참여 집계"><div className="grid g2"><div className="stat"><span>게시글전</span><b>{c.left + c.right}개</b></div><div className="stat"><span>댓글전</span><b>{c.cLeft + c.cRight}개</b></div></div><div className="vs" style={{ marginTop: 12 }}><span className="l">{l}%</span><span className="r">{100 - l}%</span></div><div className="vsbar"><i className="l" style={{ width: `${l}%` }} /><i className="r" style={{ width: `${100 - l}%` }} /></div><p className="meta" style={{ marginTop: 8 }}>{c.right > c.left ? "보수" : "진보"}진영이 게시글 {Math.abs(c.right - c.left)}개 앞서고 있습니다 · 게시글·댓글 각각 집계</p><div className="row" style={{ marginTop: 10 }}><button className="btn sm">♥ 좋아요</button><button className="btn sm">☆ 즐겨찾기</button><Link className="btn sm" href="/community">목록으로</Link></div></Module>
      <Module title="진영별 최다 좋아요 게시글 · 유효타"><div className="grid g2">{(["left", "right"] as const).map((s) => { const b = best(s); return (<div className="stat" key={s}><span className={s === "left" ? "side-l" : "side-r"}>{s === "left" ? "진보진영" : "보수진영"} 유효타</span><b style={{ fontSize: 15 }}>{b?.title}</b><span>{b?.author} · 좋아요 {b?.likes}</span></div>); })}</div></Module>
      <Module><CageJoin cageId={c.id} /></Module>
      <Module title={`케이지 게시글 ${cagePosts.length}개`}><div className="list">{cagePosts.map((x) => (<div className="li" key={x.id}><span className={x.side === "left" ? "side-l" : "side-r"}>{x.side === "left" ? "진보" : "보수"}</span><div className="grow"><div className="t">{x.title}</div><div className="meta">{x.author} · {x.date} · 댓글 {x.comments}</div></div><span className="meta">♥ {x.likes}</span></div>))}</div></Module></Page>); }
  const p = posts.find((x) => x.id === id); if (!p) return (<main className="wrap layout single"><LivePost id={id} /></main>);
  return (<Page eyebrow="커뮤니티" title={p.title}><Module><div className="meta">{p.author} · {p.date} · 조회 {p.views}</div><p style={{ margin: "14px 0" }}>{p.body}</p><div className="row"><button className="btn sm">♥ 좋아요</button><button className="btn sm">☆ 즐겨찾기</button><button className="btn sm">신고</button><Link className="btn sm" href="/community">목록으로</Link></div></Module><Module><Comments postId={id} /></Module></Page>);
}
