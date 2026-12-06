import { CafeRoom } from "@/components/live";
import { cafes } from "@/lib/data";
export function generateStaticParams() { return cafes.map((x) => ({ id: x.id })); }
export default async function P({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; const c = cafes.find((x) => x.id === id); return (<main className="wrap layout single"><CafeRoom id={id} fallbackName={c?.name} fallbackIntro={c?.intro} /></main>); }
