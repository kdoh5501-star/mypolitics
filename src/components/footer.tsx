import Link from "next/link";
import { site } from "@/lib/site";
export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap row between">
        <div className="logo"><span className="logo-mark" />{site.name} <span className="meta">{site.slogan}</span></div>
        <div className="links">
          <Link href="/inquiry">1:1 문의하기</Link><Link href="/privacy">개인정보처리방침</Link><Link href="/policy">운영정책</Link>
          <Link href="/traffic">트래픽</Link><Link href="/partners">고객/광고주센터</Link>
        </div>
      </div>
      <div className="wrap meta" style={{ marginTop: 10 }}>{site.company}</div>
    </footer>
  );
}
