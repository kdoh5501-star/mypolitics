"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "@/lib/store";

/** 모바일 전용 하단 탭 */
export function TabBar() {
  const path = usePathname(); const { user } = useSession();
  const tabs = [
    { href: "/", label: "홈", icon: "⌂", on: path === "/" },
    { href: "/now", label: "순위", icon: "▲", on: path.startsWith("/now") || path.startsWith("/person") },
    { href: "/community", label: "커뮤", icon: "✉", on: path.startsWith("/community") || path.startsWith("/cafes") || path.startsWith("/itsme") },
    { href: "/ai-panel", label: "여론", icon: "◔", on: path.startsWith("/ai-panel") || path.startsWith("/poll") },
    user ? { href: "/mypage", label: "마이", icon: "◇", on: path.startsWith("/mypage") || path.startsWith("/points") } : { href: "/login", label: "로그인", icon: "◇", on: path.startsWith("/login") || path.startsWith("/signup") },
  ];
  return (<nav className="tabbar" aria-label="하단 메뉴">{tabs.map((t) => (<Link key={t.label} href={t.href} className={t.on ? "on" : ""}><i>{t.icon}</i>{t.label}</Link>))}</nav>);
}
