"use client";
import { notFound, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Page, Module, Demo } from "@/components/ui-kit";
import { BlindResearch } from "@/components/widgets";
import { PersonActions, CheerLine } from "@/components/live";
import { IssueChart, AgendaMap } from "@/components/charts";
import { getPolitician, politicians, diag, rnd } from "@/lib/data";

export default function V({ id }: { id: string }) {
  const tab = useSearchParams().get("tab"); const p = getPolitician(id); if (!p) notFound();
  const same = politicians.filter((x) => x.category === p.category); const catRank = same.findIndex((x) => x.id === p.id) + 1;
  const rivals = same.filter((x) => x.id !== p.id).slice(0, 3); const s = (k: number) => Math.round(30 + rnd(p.rank + k) * 65);
  const ages = ["20대", "30대", "40대", "50대", "60대+"];
  return (
    <Page eyebrow="PART 01 · OPEN POLITICAL SNAPSHOT" title="정치인 현재 진단" lead="현재 공개 데이터에서 확인되는 핵심 현상을 간결하게 보여드립니다.">
      <Module>
        <div className="row"><div className="avatar">{p.name.slice(-3)}</div><div className="grow"><h2 className="h1" style={{ fontSize: 22 }}>{p.name}</h2><div className="muted">{p.title} · {p.party.name} · {p.district} · {p.terms}</div></div></div>
        <div style={{ margin: "12px 0" }}><PersonActions id={p.id} /></div>
        <div className="grid g3"><div className="stat"><span>전체 NOW · {politicians.length}명 중</span><b>{p.rank}위</b></div><div className="stat"><span>{p.title} · {same.length}명 중</span><b>{catRank}위</b></div><div className="stat"><span>NOW 점수</span><b>{p.score}</b></div></div>
        <div className="tabs" style={{ marginTop: 14, marginBottom: 0 }}><Link className={tab ? "" : "on"} href={`/person/${p.id}`}>정치인 정보</Link><Link className={tab ? "on" : ""} href={`/person/${p.id}?tab=taxi`}>블라인드 리서치</Link></div>
      </Module>
      {tab ? <Module title="블라인드 리서치"><BlindResearch /></Module> : (<>
        <div className="pills">{diag.map((d, i) => (<a key={d} href={`#d${i + 1}`}>{String(i + 1).padStart(2, "0")}</a>))}</div>
        <Module id="d1" eyebrow="01 · POLITICAL BRAND" title={diag[0]}><div className="grid g4">{["브랜드 선명도", "대표 의제 집중도", "정책·공약 연결도", "보도 프레임 일관성"].map((k, i) => (<div className="stat" key={k}><span>{k}</span><b>{s(i)}</b><div className="bar"><i style={{ width: `${s(i)}%` }} /></div></div>))}</div><div className="grid g3" style={{ marginTop: 12 }}><div className="stat"><span>이미지 일관성 평균</span><b>{s(5)}P</b></div><div className="stat"><span>경쟁자 차별성</span><b>+{s(6) - 40}P</b></div><div className="stat"><span>검색 추이 PC · MOBILE</span><b>{(s(7) / 50).toFixed(2)}K · {(s(8) / 20).toFixed(1)}K</b></div></div><h3 className="h2" style={{ fontSize: 15, margin: "16px 0 8px" }}>한줄응원</h3><CheerLine id={p.id} /></Module>
        <Module id="d2" eyebrow="02 · AGE × GENDER" title={diag[1]}><table className="table"><thead><tr><th>연령</th><th>전체</th><th>남성</th><th>여성</th></tr></thead><tbody>{ages.map((a, i) => (<tr key={a}><td>{a}</td><td><div className="bar"><i style={{ width: `${s(10 + i)}%` }} /></div></td><td>{s(20 + i)}%</td><td>{s(30 + i)}%</td></tr>))}</tbody></table></Module>
        <Module id="d3" eyebrow="03 · LOCAL VOTER × MESSAGE FIT" title={diag[2]}><div className="grid g5">{ages.map((a, i) => (<div className="stat" key={a}><span>{a} 인구</span><b>{(12 + i * 4 + rnd(i) * 3).toFixed(1)}%</b></div>))}</div><div className="pills" style={{ marginTop: 12 }}>{["#주거·부동산", "#취업·진로", "#결혼·육아", "#돌봄", "#재도전"].map((t) => (<span key={t} className="chip gray">{t}</span>))}</div><AgendaMap /></Module>
        <Module id="d4" eyebrow="04 · SUPPORT COMPOSITION" title={diag[3]}><div className="grid g3">{["코어 결집", "유동층 이동", "이탈 위험"].map((k, i) => (<div className="stat" key={k}><span>{k}</span><b>{[s(40), s(41) - 20, Math.round(s(42) / 6)][i]}</b><span>INDEX</span></div>))}</div></Module>
        <Module id="d5" eyebrow="05 · DIRECT COMPETITOR MATRIX" title={diag[4]}><div className="pills"><span className="chip">24H</span><span className="chip gray">7D</span><span className="chip gray">30D</span></div><table className="table"><thead><tr><th>인물</th><th>순위</th><th>검색</th><th>30D 뉴스</th><th>긍정·중립·부정</th></tr></thead><tbody>{[p, ...rivals].map((r, i) => (<tr key={r.id}><td><Link href={`/person/${r.id}`}><b>{r.name}</b></Link>{i === 0 && <span className="chip" style={{ marginLeft: 6 }}>본인</span>}</td><td>{r.rank}위</td><td>{(rnd(r.rank) * 5).toFixed(1)}K</td><td>{Math.round(rnd(r.rank + 1) * 160)}건</td><td>{Math.round(rnd(r.rank + 2) * 5)} · {Math.round(rnd(r.rank + 3) * 9)} · {Math.round(rnd(r.rank + 4) * 2)}</td></tr>))}</tbody></table></Module>
        <Module id="d6" eyebrow="06 · ISSUE DIRECTION × LIFECYCLE" title={diag[5]}><IssueChart seed={p.rank} /><div className="list" style={{ marginTop: 10 }}>{[1, 2, 3].map((i) => (<div className="li" key={i}><span className="grow">관측 이슈 헤드라인 자리 {i}</span><span className="meta">기사 n건 · 매체 n곳</span></div>))}</div></Module>
        <Module id="d7" eyebrow="07 · MEDIA REACH × OWNED CHANNEL" title={diag[6]}><div className="grid g4"><div className="stat"><span>집계 기사</span><b>{s(50)}건</b></div><div className="stat"><span>보도 매체</span><b>{Math.round(s(51) / 4)}개</b></div><div className="stat"><span>본인 주도</span><b>{s(52) - 20}%</b></div><div className="stat"><span>외부 발생</span><b>{120 - s(52)}%</b></div></div><div className="grid g6" style={{ marginTop: 12 }}>{["유튜브", "페이스북", "블로그", "X", "스레드", "인스타그램"].map((c) => (<div className="stat" key={c}><span>{c}</span><b>—</b></div>))}</div><p className="meta" style={{ marginTop: 8 }}>뉴스 수집 출처와 수집 시각을 여기에 표기합니다.</p></Module>
        <Module id="d8" eyebrow="08 · POLITICAL FOUNDATION" title={diag[7]}><div className="grid g4">{["공식 경력", "지역 기반", "지지 기반", "현재 경쟁력"].map((k, i) => (<div className="stat" key={k}><span>{k}</span><b>{s(60 + i)}</b><div className="bar"><i style={{ width: `${s(60 + i)}%` }} /></div></div>))}</div></Module>
        <Module id="d9" eyebrow="09 · POLITICAL ACTION → MEDIA IMPACT" title={diag[8]}><div className="grid g4"><div className="stat"><span>관측 활동</span><b>8건</b></div><div className="stat"><span>직접 선점</span><b>3건</b></div><div className="stat"><span>이슈 합류</span><b>5건</b></div><div className="stat"><span>관련 보도</span><b>8건</b></div></div></Module>
        <Module id="d10" eyebrow="10 · TOTAL DIAGNOSIS" title={diag[9]}><div className="notice">01~09 진단을 요약한 종합 해석 문구가 들어가는 자리입니다. 진단 로직과 문구는 직접 설계해 채우세요.</div><div className="grid g3" style={{ marginTop: 12 }}><div className="stat"><span>위험</span><b>0</b></div><div className="stat"><span>중립</span><b>—</b></div><div className="stat"><span>기회</span><b>9</b></div></div></Module>
        <Module eyebrow="RECENT NEWS" title="대표 뉴스 헤드라인"><div className="list">{Array.from({ length: 5 }, (_, i) => (<div className="li" key={i}><span className="no">0{i + 1}</span><div className="grow"><div className="t">뉴스 헤드라인 자리 {i + 1}</div><div className="meta">매체명 · 날짜 · 분류</div></div><span>↗</span></div>))}</div></Module>
        <Demo>모든 수치는 화면 구성을 위한 예시입니다.</Demo></>)}
    </Page>
  );
}
