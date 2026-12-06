import { Page, Module } from "@/components/ui-kit";
import { SurveyPanel } from "@/components/widgets";
export default function P() { return (<Page eyebrow="HUMAN ↔ AI POLL" title="여론조사" lead="AI 가상패널 결과와 외부 조사기관 결과를 나란히 비교합니다."><Module><SurveyPanel full /></Module><div className="notice">AI 가상패널 수치는 실제 여론조사가 아닙니다. 공표 전 선거여론조사 관련 규정을 확인하세요.</div></Page>); }
