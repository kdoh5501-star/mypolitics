import { Page } from "@/components/ui-kit";
import { SimpleBoard } from "@/components/live";
export default function P() { return (<Page eyebrow="POLITICIAN REQUEST" title="찾는 정치인이 없나요?"><SimpleBoard table="politician_requests" fields={[{ name: "name", label: "정치인 이름" }]} button="등록 요청" emptyText="접수된 정치인 등록 요청이 없습니다." /></Page>); }
