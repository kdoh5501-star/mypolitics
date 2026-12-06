import { Page, Module } from "@/components/ui-kit";
export default function P() { return (<Page eyebrow="MEMBER" title="아이디 · 비밀번호 찾기"><Module><div className="field"><label>가입 이메일 또는 휴대폰</label><input className="input" /></div><button className="btn primary" disabled>인증 요청 (백엔드 연결 후 동작)</button></Module></Page>); }
