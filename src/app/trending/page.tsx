import Link from "next/link";
import { Page, Module } from "@/components/ui-kit";
import { politicians } from "@/lib/data";
export default function P() { const list = [...politicians].sort((a, b) => b.delta - a.delta).slice(0, 100); return (<Page eyebrow="RISING POLITICIANS" title="현재 급상승한 정치인" lead="이전 게시 순위 대비 상승폭 · 최대 100명"><Module><div className="list">{list.map((p, i) => (<Link className="li" key={p.id} href={`/person/${p.id}`}><span className="no">{i + 1}</span><span className="party" style={{ background: p.party.color }}>{p.party.short}</span><div className="grow"><div className="t">{p.name}</div><div className="meta">{p.party.name} · {p.district}</div></div><b style={{ color: "#c0392b" }}>▲{p.delta}</b></Link>))}</div></Module></Page>); }
