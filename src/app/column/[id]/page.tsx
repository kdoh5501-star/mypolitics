import { notFound } from "next/navigation";
import { Page, Module, Ph } from "@/components/ui-kit";
import { columns } from "@/lib/data";
export function generateStaticParams() { return columns.map((x) => ({ id: x.id })); }
export default async function P({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; const c = columns.find((x) => x.id === id); if (!c) notFound(); return (<Page eyebrow="COLUMN" title={c.title} lead={`${c.author} · ${c.date}`}><Module><Ph label="대표 이미지" h={220} /><p style={{ marginTop: 14 }}>{c.body}</p></Module></Page>); }
