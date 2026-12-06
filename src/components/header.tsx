"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { site, quickNav, moreNav } from "@/lib/site";
import { useSession } from "@/lib/store";

export function Header() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();
  const { user } = useSession();
  useEffect(() => { const close = () => setOpen(false); window.addEventListener("click", close); return () => window.removeEventListener("click", close); }, []);
  return (
    <header className="wrap">
      <div className="topbar">
        <Link href="/" className="logo"><span className="logo-mark" />{site.name}</Link>
        <div className="top-actions">
          <Link href="/notifications" className="btn sm" aria-label="알림">알림</Link>
          {user ? <Link href="/mypage" className="btn sm">마이페이지</Link> : <Link href="/login" className="btn sm">로그인</Link>}
        </div>
      </div>
      <form className="searchbar" onSubmit={(e) => { e.preventDefault(); router.push(`/search?q=${encodeURIComponent(q)}`); }}>
        <span className="logo-mark" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="정치인, 정당, 언론사를 검색하세요." aria-label="검색" />
        <button type="submit" style={{ background: "none", border: 0 }} aria-label="검색 실행">⌕</button>
      </form>
      <nav className="quick">
        {quickNav.map((n) => (<Link key={n.href} href={n.href}><i>{n.icon}</i>{n.label}</Link>))}
        <button onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}><i>⋯</i>더보기</button>
        {open && (<div className="more-panel">{moreNav.map((n) => (<Link key={n.href} href={n.href}>{n.label}</Link>))}</div>)}
      </nav>
    </header>
  );
}
