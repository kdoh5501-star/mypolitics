import Link from "next/link";
import { Module, Ph, Demo } from "@/components/ui-kit";
import { TopCarousel, SurveyPanel, ComparePicker, Calendar, MapView } from "@/components/widgets";
import { Bamboo } from "@/components/live";
import { UserBox, RecentPoliticians, Fortune, CageWidget, Rally, ShopCarousel } from "@/components/widgets2";
import { comics, columns, posts, proposals, products, polls, politicians, cages } from "@/lib/data";
import { site } from "@/lib/site";

export default function Home() {
  const rising = [...politicians].sort((a, b) => b.delta - a.delta).slice(0, 5);
  return (
    <main className="wrap layout">
      <div className="col">
        <section className="hero row between banner"><div><div className="eyebrow">{site.short}</div><h2 className="h1">메인 배너 문구 자리</h2><Link className="btn primary sm" style={{ marginTop: 10 }} href="/shop">쇼핑몰 바로가기 →</Link></div><Ph label="배너 이미지" h={110} style={{ width: 260 }} /></section>
        <Module eyebrow="NOW RANK TOP100" title="지금 가장 주목받는 정치인" more={{ href: "/now", label: "전체보기" }}><TopCarousel /></Module>
        <Module eyebrow="HUMAN ↔ AI POLL" title="여론조사" more={{ href: "/ai-panel", label: "상세보기" }}><SurveyPanel /></Module>
        <div className="pair">
          <Module eyebrow="COMPARE" title="정치인 비교분석"><ComparePicker compact /></Module>
          <section className="hero dark" style={{ display: "grid", alignContent: "end", minHeight: 260 }}><Ph label="택시 일러스트 자리" h={110} style={{ background: "#241836", borderColor: "#3a2c50", marginBottom: 14 }} /><div className="eyebrow">{site.name}</div><h2 className="h2">리얼택시</h2><p className="lead" style={{ fontSize: 13 }}>이름 모를 손님, 익숙하지 않은 진짜 이야기</p><Link className="btn sm" style={{ color: "#111", marginTop: 10, justifySelf: "start" }} href="/mine">운행 시작하기</Link></section>
        </div>
        <Module eyebrow="POLITICAL TOON" title="정치4컷" more={{ href: "/political-comic", label: "전체 회차" }}><div className="grid g4 hscroll wide">{comics.slice(0, 8).map((c) => (<Link key={c.id} href={`/political-comic/${c.id}`} className="grid" style={{ gap: 6 }}><Ph label="4컷 썸네일" h={110} /><span className="eyebrow">EP.{c.ep}</span><b style={{ fontSize: 14 }}>{c.title}</b></Link>))}</div></Module>
        <Module eyebrow="STUDIO" title="스튜디오" more={{ href: "/studio", label: "입장하기" }}><div className="hero row between"><div><b>진행자와 두 출연자가 함께하는 라이브</b><div className="meta">● 방송 대기 중 · 라이브 시청 · 채팅 · 하트 응원</div><Link className="btn sm" style={{ marginTop: 10 }} href="/studio">스튜디오 입장하기</Link></div><Ph label="스튜디오 이미지" h={90} style={{ width: 200 }} /></div></Module>
        <Module eyebrow="AI MODEL ASSEMBLY" title="AI 모의법안 발의"><div className="hero row between"><div><div className="meta">제001호 · 제안자</div><h3 className="h1" style={{ fontSize: 22 }}>모의법안 제목 예시</h3><p className="lead">AI 가상 국회 시뮬레이션</p></div><Link className="btn" href="/mock-bill/bill-001">본회의장 입장하기</Link></div></Module>
        <Module eyebrow="COLUMN" title="오늘 정치에서 읽어야 할 것" more={{ href: "/column", label: "칼럼 전체보기" }}><div className="grid g2 m1">{columns.slice(0, 4).map((c) => (<Link key={c.id} href={`/column/${c.id}`} className="row" style={{ flexWrap: "nowrap", alignItems: "flex-start" }}><Ph label="썸네일" h={64} style={{ width: 96, flex: "none" }} /><div><b style={{ fontSize: 14 }}>{c.title}</b><div className="meta">{c.author} · {c.date}</div></div></Link>))}</div></Module>
        <Module eyebrow="COMMUNITY" title="커뮤니티" more={{ href: "/community", label: "전체보기" }}><div className="list"><Link className="li" href={`/community/${cages[0].id}`}><span className="no">01</span><div className="grow"><div className="t"><span className="chip">케이지</span> {cages[0].title}</div><div className="meta">{cages[0].author} · {cages[0].date}</div></div><span className="meta">조회 {cages[0].views}</span></Link>{posts.slice(0, 4).map((p, i) => (<Link className="li" key={p.id} href={`/community/${p.id}`}><span className="no">0{i + 2}</span><div className="grow"><div className="t">{p.title}</div><div className="meta">{p.author} · {p.date}</div></div><span className="meta">조회 {p.views}</span></Link>))}</div></Module>
        <Module eyebrow="CHEER SHOP" title="당신의 목소리에 빛을 더하세요" more={{ href: "/shop", label: "아이템 더보기" }}><ShopCarousel items={products} /></Module>
        <Module eyebrow="IT’S ME" title="나는 이렇게 제안합니다" more={{ href: "/itsme", label: "정책 제안 전체보기" }}><div className="grid g2">{proposals.slice(0, 4).map((p) => (<Link key={p.id} href={`/itsme/${p.id}`} className="stat"><span className="chip">{p.head}</span><b style={{ fontSize: 15, marginTop: 6 }}>{p.title}</b><span>{p.author} · 좋아요 {p.likes}</span></Link>))}</div></Module>
        <Demo />
      </div>
      <aside className="col">
        <UserBox />
        <Link href="/partners" className="hero dark" style={{ minHeight: 150, display: "grid", alignContent: "center" }}><div className="eyebrow">AD</div><b style={{ fontSize: 20 }}>광고 배너 자리</b><span className="meta" style={{ color: "#cbbfe0" }}>광고주 모집 →</span></Link>
        <Module title="정치캘린더" more={{ href: "/political-calendar", label: "전체 보기" }}><Calendar /></Module>
        <div className="grid g2"><Link className="module" href="/about" style={{ padding: 12, fontSize: 13 }}><span className="meta">마음으로 함께</span><br /><b>응원하기</b></Link><Link className="module" href="/points?view=support" style={{ padding: 12, fontSize: 13 }}><span className="meta">더 나은 내일을</span><br /><b>후원하기</b></Link></div>
        <Module title="날씨"><div className="row between"><b style={{ fontSize: 26 }}>–°</b><span className="muted">날씨 API 연결 자리</span></div></Module>
        <Module eyebrow="DAILY FORTUNE" title="오늘의 운세"><Fortune /></Module>
        <Module title="대나무숲"><Bamboo /></Module>
        <Module><CageWidget /></Module>
        <Module><Rally /></Module>
        <Module eyebrow="POLITICAL MAP" title="정치지도" more={{ href: "/political-map", label: "전체 보기" }}><MapView compact /></Module>
        <Module title="최근 본 정치인"><RecentPoliticians /></Module>
        <Module eyebrow="CITIZENS’ CHOICE" title="시티즌 초이스"><div className="chip">투표 진행 중</div><b style={{ display: "block", margin: "8px 0" }}>{polls[0].title}</b><Link className="btn block" href="/poll">투표하러 가기</Link></Module>
        <Module title="실시간 급상승 정치인" more={{ href: "/trending", label: "더보기" }}><div className="list">{rising.map((p, i) => (<Link className="li" key={p.id} href={`/person/${p.id}`}><span className="no">{i + 1}</span><div className="grow"><div className="t">{p.name}</div><div className="meta">{p.party.name} · {p.district}</div></div><b style={{ color: "#c0392b", fontSize: 13 }}>▲ {p.delta}계단</b></Link>))}</div></Module>
      </aside>
    </main>
  );
}
