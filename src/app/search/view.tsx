"use client";
import { useSearchParams } from "next/navigation";
import { Page } from "@/components/ui-kit";
import { Search } from "@/components/widgets2";
export default function V() { const q = useSearchParams().get("q") ?? ""; return (<Page eyebrow="SEARCH" title="검색"><Search q={q} key={q} /></Page>); }
