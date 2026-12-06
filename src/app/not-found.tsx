import Link from "next/link";
export default function NotFound() { return (<main className="wrap layout single"><div className="module" style={{ textAlign: "center", padding: 60 }}><h1 className="h1">페이지를 찾을 수 없습니다</h1><Link className="btn primary" style={{ marginTop: 16 }} href="/">홈으로</Link></div></main>); }
