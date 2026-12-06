import { notFound } from "next/navigation";
import Link from "next/link";
import { Page, Module, Ph } from "@/components/ui-kit";
import { products } from "@/lib/data";
export function generateStaticParams() { return products.map((x) => ({ id: x.id })); }
export default async function P({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; const p = products.find((x) => x.id === id); if (!p) notFound(); return (<Page eyebrow={`CHEER SHOP / ${p.kind}`} title={p.name} lead="제품 한 줄 소개 문구 자리"><div className="notice">해당 페이지는 이해를 돕기 위한 페이지입니다. 실제 제품이 아닙니다.</div><Module><div className="pair"><Ph label="제품 디자인 시안" h={320} /><div className="grid" style={{ alignContent: "start" }}><span className="chip gray">출시 준비 중</span><p>제품 설명 문구 자리. 형태와 기능 구성을 소개합니다.</p><div className="list">{["특징 1", "특징 2", "특징 3"].map((f) => (<div className="li" key={f}>{f}</div>))}</div><Link className="btn" href="/shop">전체 상품 보기</Link></div></div></Module>{["브랜드 스토리", "사용 장면", "기능 소개"].map((s) => (<Module key={s} title={s}><Ph label={`${s} 이미지`} h={200} /><p className="muted" style={{ marginTop: 10 }}>{s} 문구 자리</p></Module>))}</Page>); }
