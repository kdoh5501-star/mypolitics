import Link from "next/link";
import { Page, Module, Ph } from "@/components/ui-kit";
import { columns } from "@/lib/data";
export default function P() { return (<Page eyebrow="COLUMN" title="오늘 정치에서 읽어야 할 것"><Module><div className="list">{columns.map((c) => (<Link className="li" key={c.id} href={`/column/${c.id}`}><Ph label="썸네일" h={70} style={{ width: 110, flex: "none" }} /><div className="grow"><div className="t">{c.title}</div><div className="meta">{c.author} <span className="chip">칼럼니스트</span> · {c.date}</div></div></Link>))}</div></Module></Page>); }
