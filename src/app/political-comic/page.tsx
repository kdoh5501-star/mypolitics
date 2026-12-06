import Link from "next/link";
import { Page, Module, Ph } from "@/components/ui-kit";
import { comics } from "@/lib/data";
export default function P() { return (<Page eyebrow="TOON" title="정치4컷"><Module><div className="grid g4">{comics.map((c) => (<Link key={c.id} href={`/political-comic/${c.id}`} className="grid" style={{ gap: 6 }}><Ph label="4컷 썸네일" h={130} /><span className="eyebrow">EP. {c.ep} · {c.date}</span><b style={{ fontSize: 14 }}>{c.title}</b></Link>))}</div></Module></Page>); }
