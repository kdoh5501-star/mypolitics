import { Page } from "@/components/ui-kit";
import { Suspense } from "react";
import { WriteForm } from "@/components/live";
export default function P() { return (<Page eyebrow="IT’S ME / 글쓰기" title="이야기를 시작해 주세요"><Suspense><WriteForm board="itsme" withHead /></Suspense></Page>); }
