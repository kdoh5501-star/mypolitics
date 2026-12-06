import { notFound } from "next/navigation";
import Link from "next/link";
import { Page, Module, Ph } from "@/components/ui-kit";
import { comics } from "@/lib/data";
export function generateStaticParams() { return comics.map((x) => ({ id: x.id })); }
export default async function P({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; const i = comics.findIndex((x) => x.id === id); if (i < 0) notFound(); const c = comics[i]; return (<Page eyebrow={`EP. ${c.ep} · ${c.date}`} title={c.title}><Module><div className="grid g2">{[1, 2, 3, 4].map((n) => (<Ph key={n} label={`${n}컷`} h={260} />))}</div><div className="row between" style={{ marginTop: 14 }}>{comics[i + 1] ? <Link className="btn sm" href={`/political-comic/${comics[i + 1].id}`}>‹ 이전 화</Link> : <span />}<Link className="btn sm" href="/political-comic">목록</Link>{comics[i - 1] ? <Link className="btn sm" href={`/political-comic/${comics[i - 1].id}`}>다음 화 ›</Link> : <span />}</div></Module></Page>); }
