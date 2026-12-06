import Link from "next/link";
import { Page } from "@/components/ui-kit";
import { UserCafes } from "@/components/live";
import { cafes } from "@/lib/data";
export default function P() { return (<Page eyebrow="CAFE" title="카페" lead="생각과 경험을 나누는 우리만의 공간"><div className="row between"><div className="pills" style={{ margin: 0 }}><span className="on" style={{ border: "1px solid", borderRadius: 999, padding: "6px 14px", fontSize: 13, background: "var(--text)", color: "#fff" }}>카페 둘러보기</span></div><Link className="btn primary" href="/cafes/new">카페 만들기</Link></div><input className="input" placeholder="게시글 검색" /><UserCafes />{cafes.map((c) => (<Link key={c.id} href={`/cafes/${c.id}`} className="module"><div className="meta">{c.tags.map((t) => "#" + t).join(" ")} · {c.open}</div><h3 className="h2">{c.name}</h3><p className="muted">{c.intro}</p><div className="meta">회원 {c.members} · 글 {c.posts}</div></Link>))}</Page>); }
