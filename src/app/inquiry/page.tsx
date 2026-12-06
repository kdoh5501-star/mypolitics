import { Page } from "@/components/ui-kit";
import { SimpleBoard } from "@/components/live";
export default function P() { return (<Page eyebrow="HELP · 1:1 INQUIRY" title="1:1 문의하기" lead="공개 문의는 누구나 볼 수 있으며, 비공개 문의는 작성자 본인과 관리자만 확인합니다."><SimpleBoard table="inquiries" withPrivacy fields={[{ name: "title", label: "제목" }, { name: "body", label: "문의 내용", area: true }]} button="문의 작성" emptyText="등록된 문의가 없습니다" /></Page>); }
