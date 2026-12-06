import { Page, Module } from "@/components/ui-kit";
import { NotifyPanel } from "@/components/widgets2";
export default function P() { return (<Page eyebrow="STAY CONNECTED" title="소식이 도착하는 곳." lead="모임의 공지와 소식을 휴대폰 알림으로 받아보세요."><NotifyPanel /><div className="grid g2"><Module eyebrow="ANDROID" title="삼성인터넷 · Chrome"><p className="muted">사이트 접속 → 로그인 → 알림 켜기 → 브라우저 알림 허용 → 테스트 알림 확인</p></Module><Module eyebrow="iPHONE · iOS 16.4 이상" title="Safari에서 홈 화면으로"><p className="muted">공유 버튼 → 홈 화면에 추가 → 홈 화면 아이콘으로 실행 → 알림 켜기</p></Module></div></Page>); }
