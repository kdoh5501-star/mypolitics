"use client";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Page, Module } from "@/components/ui-kit";
import { BoardPosts } from "@/components/live";
import { proposals, heads } from "@/lib/data";
export default function V() { const head = useSearchParams().get("head") ?? undefined; const list = proposals.filter((p) => !head || p.head === head); return (<Page eyebrow="IT’S ME · POLICY PROPOSAL" title="IT’S ME" lead="“내가 대통령이라면, 내가 국회의원이라면…”을 말머리로 정책과 아이디어를 직접 제안하는 참여 게시판입니다."><div className="row between"><div className="pills" style={{ margin: 0 }}><Link className={head ? "" : "on"} href="/itsme">전체</Link>{heads.map((h) => (<Link key={h} className={head === h ? "on" : ""} href={`/itsme?head=${encodeURIComponent(h)}`}>{h}</Link>))}</div><Link className="btn primary" href="/itsme/write">정책 제안하기</Link></div><Module><BoardPosts board="itsme" hrefBase="/itsme" /><div className="list">{list.map((p) => (<Link className="li" key={p.id} href={`/itsme/${p.id}`}><div className="grow"><span className="chip">{p.head}</span><div className="t" style={{ marginTop: 4 }}>{p.title}</div><div className="muted">{p.body}</div><div className="meta">{p.author} · {p.date} · 좋아요 {p.likes}</div></div></Link>))}</div></Module></Page>); }
