import { Page } from "@/components/ui-kit";
import { SimpleBoard } from "@/components/live";
export default function P() { return (<Page eyebrow="PARTNERS" title="파트너스 신청" lead="신청 내용은 공개되지 않으며 관리자만 열람할 수 있습니다."><SimpleBoard table="partner_applications" showList={false} loginNeeded={false} withPrivacy={false} fields={[{ name: "name", label: "이름 / 단체명" }, { name: "tel", label: "연락처" }, { name: "intro", label: "소개", area: true }]} button="신청" emptyText="신청 내역은 관리자 화면에서만 확인합니다." /></Page>); }
