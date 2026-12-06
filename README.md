# 마이정치 (가칭) — 정치 참여 플랫폼 프런트엔드

AI Website Cloner Template(Next.js 16 + Tailwind 4) 기반으로 만든 화면 뼈대입니다.
레이아웃·화면 구성·동작만 구현했고, 문구·이미지·데이터는 전부 자리표시입니다.

데모: https://kdoh5501-star.github.io/mypolitics/ (데모 모드 — 입력한 내용은 각자 브라우저에만 저장됩니다)

![홈 화면](docs/home.png)

## 실행
```
npm install
npm run dev      # http://localhost:3000
npm run build    # 정적 파일을 out/ 폴더에 생성
# GitHub Pages용: NEXT_PUBLIC_BASE_PATH=/mypolitics npm run build 후 out/ 을 gh-pages 브랜치에 올립니다
```
Node 22 이상.

## 고칠 곳
- 브랜드명·슬로건·메뉴: `src/lib/site.ts`
- 예시 데이터(정치인·게시글·투표·상품 등): `src/lib/data.ts`
- 색·간격 등 디자인 토큰: `src/app/globals.css` 상단 `:root`
- 빗금 박스(`Ph`)는 이미지가 들어갈 자리입니다.

## 실제 서버 연결 (수퍼베이스)
1. supabase.com 에서 새 프로젝트를 만듭니다.
2. SQL Editor 에 `supabase/schema.sql` 전체를 붙여넣고 실행합니다.
3. `.env.example` 을 `.env.local` 로 복사해 프로젝트 URL과 anon 키를 넣습니다.
4. 간편 로그인을 쓰려면 Authentication > Providers 에서 Google·Kakao 를 켭니다.
5. 가입 후 `schema.sql` 맨 아래 주석의 SQL로 본인 계정을 관리자로 지정합니다. 관리자 화면은 `/admin` 입니다.

키를 넣으면 로그인·글·댓글·케이지·투표·즐겨찾기·응원·포인트·충전 신청·문의·카페가 DB에 저장됩니다.
키가 없으면 같은 화면이 브라우저 저장소로 동작하는 데모 모드입니다.

포인트는 서버에서만 움직입니다: 글 100P·댓글 50P(하루 2,000P, 30초 간격), 케이지 개설 차감, 충전은 관리자가 입금 확인하면 지급.

## 아직 연결이 필요한 것
- 정치인 실데이터, 뉴스·검색량 수집, AI 패널·진단 로직 (`src/lib/data.ts` 를 API로 교체)
- 라이브 방송 송출(WebRTC), 웹 푸시 서버, 날씨·집회 일정 API
- 결제(PG). 지금은 계좌이체 + 관리자 수동 확인 방식입니다.
- 택시 일지·최근 본 정치인·운세 프로필은 기기별 기록이라 브라우저에만 저장합니다.
