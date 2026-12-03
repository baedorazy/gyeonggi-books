# 책 쉼표 — 경기도서관 전자책 검색

경기도서관 소장형 전자책을 제목으로 검색하는 개인용 Next.js / React 서비스입니다.

서비스: https://gyeonggi-books.vercel.app/

## 기능

- 제목 검색, 10권 단위 페이지 이동, 로딩·오류·결과 없음 안내
- 같은 페이지의 같은 책을 한 카드로 묶고 최신 판본부터 표시
- API의 COVER_URL로 실제 표지 표시 및 이미지 실패 시 제목 표지 표시
- 판본별 도서관 상세 페이지 연결
- 검색용 메타 정보, Open Graph, robots.txt, sitemap.xml
- 환경변수로 설정하는 Google Analytics

## 실행

Node.js 22 이상이 필요합니다.

```sh
npm ci
```

프로젝트 루트에 `.env.local` 파일을 만들고 아래 값을 입력하세요. 환경변수 파일은 저장소에 포함하지 않습니다.

```dotenv
LIBRARY_API_KEY=발급받은_새_API_키
GA_MEASUREMENT_ID=
```

```sh
npm run dev
```

http://localhost:3000 에 접속합니다. 환경변수 변경 후 서버를 재시작하세요. Next.js가 `.env.local`을 자동으로 읽으므로 별도 dotenv 설정은 필요하지 않습니다.

```sh
npm test
npm run build
npm start
```

## Vercel 배포

저장소를 Vercel에서 가져오고 Next.js 프레임워크를 선택합니다. 환경변수에 `LIBRARY_API_KEY`를 등록합니다. GA를 사용할 경우 `GA_MEASUREMENT_ID`도 추가합니다. GA는 프로덕션 환경에서만 활성화됩니다. 설정을 바꾸면 다시 배포하세요.

다른 도메인으로 배포할 때는 `app/layout.js`, `app/robots.js`, `app/sitemap.js`의 서비스 주소도 수정하세요.

## API와 키 보호

공식 명세: https://ebook.library.kr/info/open-search

- 서버의 `/api/books`가 공식 API를 호출합니다. API 키에 `NEXT_PUBLIC_` 접두어를 붙이지 마세요.
- `.env`로 시작하는 모든 파일과 `.next`, `node_modules`, `.vercel`은 Git에서 제외합니다.
- 대화 등에 노출된 API 키는 폐기하고 재발급하세요.
- 제목, 저자, 출판사, 출판일, ISBN, 납품사, 분류, 식별자, 표지 주소를 사용합니다.
- 대출 가능 여부와 소장 권수는 API에서 제공되지 않습니다. 대출·예약은 도서관 상세 페이지에서 확인합니다.
- 상세 링크는 실제 확인한 `EB-` 식별자 형식을 사용합니다. 다른 식별자는 도서관 검색으로 연결합니다.
- 판본 묶기는 현재 페이지 내에서 적용되며 전체 검색 결과를 합쳐 정렬하지 않습니다.
- 공개 서비스에는 별도 사용자 인증이나 분산 속도 제한이 없습니다.

## 검증

2026-12-02에 실제 검색 성공, 최신·이전 판본의 표지 로딩 및 상세 링크, Vercel 배포를 확인했습니다. 메타 정보·robots.txt·sitemap.xml 응답도 확인했습니다. 검색 엔진 노출이나 순위를 보장하지는 않습니다.
