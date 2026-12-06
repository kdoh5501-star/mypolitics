import Link from "next/link";
import { Page, Module } from "@/components/ui-kit";
export default function P() { return (<Page eyebrow="AI MODEL ASSEMBLY" title="AI 모의법안 발의" lead="가상 의원 300명의 모의표결과 정당별 판단을 확인하세요."><Module><div className="list"><Link className="li" href="/mock-bill/bill-001"><span className="no">001</span><div className="grow"><div className="t">모의법안 제목 예시</div><div className="meta">제안자 · 첫 평가일</div></div><span className="btn sm">본회의장 입장</span></Link></div></Module></Page>); }
