import { Page, Module } from "@/components/ui-kit";
import { VoteSim } from "@/components/widgets";
export function generateStaticParams() { return [{ id: "bill-001" }]; }
export default function P() { return (<Page eyebrow="제001호 모의의안" title="모의법안 제목 예시" lead="제안자 · 법안 한 줄 설명"><Module><VoteSim /></Module><div className="notice">AI 모의법안 발의 · 실제 국회 의안 또는 표결이 아닙니다.</div></Page>); }
