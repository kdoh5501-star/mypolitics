import { Suspense } from "react";
import View from "./view";
import { politicians } from "@/lib/data";
export function generateStaticParams() { return politicians.map((p) => ({ id: p.id })); }
export default async function P({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return (<Suspense><View id={id} /></Suspense>); }
