"use client";
import { useSearchParams } from "next/navigation";
import { Page } from "@/components/ui-kit";
import { SupportCheck } from "@/components/widgets";
import { PointShop } from "@/components/live";
export default function V() { const view = useSearchParams().get("view"); return view === "support" ? (<Page eyebrow="SUPPORT" title="후원하기" lead="내일에, 당신의 마음을 더해주세요."><SupportCheck /></Page>) : (<Page eyebrow="POINT" title="포인트"><PointShop /></Page>); }
