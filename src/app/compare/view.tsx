"use client";
import { useSearchParams } from "next/navigation";
import { Page, Module } from "@/components/ui-kit";
import { ComparePicker } from "@/components/widgets";
export default function V() { const ids = useSearchParams().get("ids") ?? ""; const init = (ids || "").split(",").filter(Boolean).slice(0, 2); return (<Page eyebrow="정치인 비교분석" title="정치인 1:1 비교" lead="두 정치인의 공개 진단 항목을 1:1로 비교합니다."><Module eyebrow="SELECTED PROFILES" title="비교 대상"><ComparePicker initial={init} key={init.join()} /></Module></Page>); }
