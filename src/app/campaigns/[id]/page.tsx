import { notFound } from "next/navigation";
import Link from "next/link";
import { Page, Module, Ph, won } from "@/components/ui-kit";
import { campaigns } from "@/lib/data";
export function generateStaticParams() { return campaigns.map((x) => ({ id: x.id })); }
export default async function P({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; const c = campaigns.find((x) => x.id === id); if (!c) notFound(); const pct = Math.round((c.raised / c.goal) * 100);
  return (<Page eyebrow={c.tag} title={c.title} lead={`${c.person} · ${c.role}`} aside={<Module title="모금 현황"><b style={{ fontSize: 24 }}>{won(c.raised)}</b><div className="meta">목표 {won(c.goal)} · {pct}%</div><div className="bar" style={{ margin: "10px 0" }}><i style={{ width: `${Math.min(100, pct)}%` }} /></div><button className="btn primary block">후원 참여 (결제 연결 자리)</button><button className="btn block" style={{ marginTop: 6 }}>공유하기</button><Link className="btn block" style={{ marginTop: 6 }} href="/campaigns">캠페인 전체보기</Link></Module>}><Ph label="대표 이미지" h={260} />{["왜 이 캠페인인가", "인물 · 활동 소개", "세 가지 약속"].map((s, i) => (<Module key={s} eyebrow={`0${i + 1}`} title={s}><p className="muted">본문 문구 자리. 캠페인 개설자가 직접 작성합니다.</p></Module>))}<div className="notice">활동과 제안을 살펴보고, 판단은 여러분이 합니다.</div></Page>); }
