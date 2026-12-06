import { Page, Module } from "@/components/ui-kit";
import { proposals } from "@/lib/data";
import { LivePost, Comments } from "@/components/live";
export function generateStaticParams() { return proposals.map((x) => ({ id: x.id })); }
export default async function P({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; const p = proposals.find((x) => x.id === id); if (!p) return (<main className="wrap layout single"><LivePost id={id} /></main>); return (<Page eyebrow={p.head} title={p.title}><Module><p>{p.body}</p><div className="meta" style={{ marginTop: 12 }}>{p.author} · {p.date}</div><div className="row" style={{ marginTop: 12 }}><button className="btn sm">♥ 좋아요 {p.likes}</button><button className="btn sm">☆ 즐겨찾기</button></div></Module><Module><Comments postId={id} /></Module></Page>); }
