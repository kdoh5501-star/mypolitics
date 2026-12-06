import Link from "next/link";
import type { Politician } from "@/lib/data";

export function Module({ eyebrow, title, more, children, id }: { eyebrow?: string; title?: string; more?: { href: string; label: string }; children: React.ReactNode; id?: string }) {
  return (
    <section className="module" id={id}>
      {(title || eyebrow) && (
        <div className="module-head">
          <div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}{title && <h2 className="h2">{title}</h2>}</div>
          {more && <Link className="more-link" href={more.href}>{more.label} ›</Link>}
        </div>
      )}
      {children}
    </section>
  );
}
export function Page({ eyebrow, title, lead, children, aside }: { eyebrow?: string; title: string; lead?: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <main className={`wrap layout ${aside ? "" : "single"}`}>
      <div className="col">
        <div style={{ padding: "4px 2px 6px" }}>
          {eyebrow && <div className="eyebrow">{eyebrow}</div>}
          <h1 className="h1">{title}</h1>
          {lead && <p className="lead">{lead}</p>}
        </div>
        {children}
      </div>
      {aside && <aside className="col">{aside}</aside>}
    </main>
  );
}
export function Ph({ label = "이미지 자리", h = 120, style }: { label?: string; h?: number; style?: React.CSSProperties }) {
  return <div className="ph" style={{ minHeight: h, ...style }}>{label}</div>;
}
export function PartyBadge({ p }: { p: Politician }) { return <span className="party" style={{ background: p.party.color }} title={p.party.name}>{p.party.short}</span>; }
export function PCard({ p, rank }: { p: Politician; rank?: number }) {
  return (
    <Link href={`/person/${p.id}`} className="pcard">
      {rank && <i className="rk" style={{ fontStyle: "normal" }}>{rank}</i>}
      <PartyBadge p={p} />
      <div className="avatar">{p.name.slice(-3)}</div>
      <b>{p.name}</b><span>{p.party.name}</span><span>{p.district}</span>
    </Link>
  );
}
export function PRow({ p, right }: { p: Politician; right?: React.ReactNode }) {
  return (
    <Link href={`/person/${p.id}`} className="li">
      <span className="no">{p.rank}</span>
      <div className="avatar sm">{p.name.slice(-3)}</div>
      <div className="grow"><div className="t">{p.name}</div><div className="meta">{p.party.name} · {p.district} · {p.terms}</div></div>
      {right ?? <div style={{ textAlign: "right" }}><b>NOW {p.score}</b><div className="meta">{p.title}</div></div>}
    </Link>
  );
}
export function Demo({ children = "화면 이해를 돕기 위한 예시 데이터입니다." }: { children?: React.ReactNode }) { return <div className="demo-flag">{children}</div>; }
export const won = (n: number) => n.toLocaleString("ko-KR") + "원";
