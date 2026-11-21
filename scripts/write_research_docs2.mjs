import fs from "fs";
const w = (p, s) => fs.writeFileSync(p, s.trim() + "\n", "utf8");
const fig = "https://www.figma.com/slides/n7wJJ6fcVgsB2c60WakvYa";
const sheet = "https://docs.google.com/spreadsheets/d/1u3ZM7rxKdTchl8mXcVgqO5u20kS98wNGk_zY5fvtTV4";
const n7 = "https://app.notion.com/p/MoviePick-07-Persona-41f795bbd74081c8a369f77fe8fc2058";
const n8 = "https://app.notion.com/p/MoviePick-08-User-Journey-Map-41f795bbd7408169a073da18df51c729";
const n9 = "https://app.notion.com/p/MoviePick-09-Problem-Definition-Solution-41f795bbd74081bdab56f9dd75af8fc7";
const n10 = "https://app.notion.com/p/MoviePick-10-Goal-UX-Concept-41f795bbd74081f5b445cb6cecb093ff";

w("research/06_figma_persona.md", `
# STEP 06 — Figma Persona

## 결과
파일: ${fig}
프레임: 07 / PERSONA, node 4:2, 1920×1080
위치: Figma_ 팀. projectId 6853883477는 Invalid planKey로 거절되어 폴더가 아니라 드래프트에 생성되었다. 기존 MoviePick 포트폴리오 파일은 워크스페이스에서 찾지 못했다.

## 디자인 결정
다크 네이비 #0B1220, 시안 #2DE2E6, 카드 #1A2538. 글꼴 IBM Plex Sans KR. 텍스트는 모두 수정 가능한 텍스트 레이어다. 사진은 제공되지 않아 이니셜 원을 썼다. 합성 리서치 표기를 상단에 넣었다. 기존 슬라이드는 없어서 수정하지 않았다.
`);

w("research/07_journey_plan.md", `
# 사용자 여정 계획

페르소나 서연(S004, I005)과 맞춘다. 데이터에 없는 감정은 가설로 둔다.

| 단계 | 목적 | 주요 행동 | 관찰 항목 |
|---|---|---|---|
| 영화 탐색 | 볼 영화를 찾기 시작한다 | 홈에서 제목을 입력한다 | 검색창, 영화 목록, 메뉴 |
| 검색 결과 확인 | 후보를 구분한다 | 카드의 제목, 포스터, 연도, 평점을 본다 | 식별 정보가 카드에 있는지 |
| 상세 정보 확인 | 하나를 판단한다 | 줄거리, 장르, 평점, 개봉 정보를 읽는다 | 실제로 있는 필드만 기록 |
| 관심 영화 저장 | 나중에 다시 찾는다 | 저장을 누르고 목록을 확인한다 | 버튼 의미, 완료 피드백, 목록 반영 |
`);

w("research/08_playwright_journey.md", `
# Playwright 여정 검증

대상 https://moviepick-web.vercel.app/ . 자동화 관찰이며 사용자 감정이 아니다. 계정은 만들지 않았다.

| 단계 | 행동 | 화면 증거 | 결과 | 문제 |
|---|---|---|---|---|
| 홈 | 접속 | research/evidence/01_home.png, 접근성 트리 | 검색창, 로그인, 즐겨찾기 0, 영화관 찾기, 클릭 통계 | 접근성 트리에 인기 영화 카드가 없었다. favicon 404 |
| 검색 | 기생충 검색 | research/evidence/02_search_parasite.png | 상태 "검색 완료". 카드 4개 | 장르 없음. 제목만으로 구분 |
| 상세 | 첫 카드 상세 | 스냅샷 heading 기생충 | 줄거리, 개봉일 2019-05-30, 평점 8.5 | 장르와 평점 출처 라벨 없음. 푸터에만 TMDB |
| 저장 | ♡ 저장 클릭 | 상태 문구 | "즐겨찾기를 사용하려면 로그인하세요." 목록 0 유지 | 저장 완료가 아님. 로그인 전 기능으로 단정하지 않음 |

같은 세션에서 https://moviepick-api.onrender.com/events/click 가 503이었다. 저장 실패의 원인으로 단정하지 않고 별도 오류로 적는다.
`);

w("research/09_firecrawl_journey.md", `
# Firecrawl 정보 구조

홈 https://moviepick-web.vercel.app/ 를 추출했다. 상태 200. 영화 카드는 클라이언트 렌더로 본문에 없었다. 이 한계를 적는다.

| 화면 | 추출된 내용 | 한계 |
|---|---|---|
| 홈 | 제목 MoviePick, 로그인/회원가입, 영화 찾기, 검색, 즐겨찾기 0, 로그인하면 저장 가능, 영화관 찾기, 클릭 통계, TMDB 고지 | 인기 영화 카드 미추출 |
| 검색 결과 | 정적 추출 없음 | Playwright에서만 확인 |
| 상세 | 정적 추출 없음 | Playwright에서만 확인 |
| 저장 | "로그인하면 즐겨찾기를 저장할 수 있습니다." | 로그인 후 화면은 추출하지 않음 |

Playwright와 충돌하는 사실은 없다. Firecrawl은 검색 카드를 못 봤고, Playwright는 검색 후 카드를 봤다.
`);

w("research/10_journey_analysis.md", `
# Journey 분석

시트 MoviePick_User_Journey에 같은 내용을 저장했다. ${sheet}

| 단계 | Doing | Thinking | Pain | Evidence | AS-IS | TO-BE |
|---|---|---|---|---|---|---|
| 탐색 | 제목 검색 | 오늘 볼 영화를 정하고 싶다 | 홈에서 인기 카드가 안 보임 | Playwright 홈 스냅샷 | 3.7 가설. SQ07 평균 3.73 | 4.5 목표 |
| 결과 | 카드 비교 | 비슷한 제목 중 하나를 고른다 | 장르 없음 | 기생충 검색 4건 | 3.2 가설 | 4.5 목표 |
| 상세 | 줄거리와 평점 | 평점 기준이 궁금하다 | 출처 없는 8.5 | 상세 스냅샷, SQ09 평균 3.23 | 3.2 가설 | 4.5 목표 |
| 저장 | 저장 클릭 | 나중에 다시 찾고 싶다 | 로그인 안내, 목록 0 | Playwright 상태 문구, SQ10 57/120 | 2.8 가설 | 4.5 목표 |

AS-IS는 측정된 감정이 아니다. 합성 척도 또는 연구자 판단을 대응한 가설이다. TO-BE는 검증 전 목표다.
`);

w("research/11_journey_solution.md", `
# Journey 개선안

| Stage | Pain | Root cause | Solution | Expected outcome |
|---|---|---|---|---|
| 탐색 | 첫 화면에서 영화 카드가 안 보임 | 목록이 검색 뒤에만 나타남. 구현 원인은 코드로 확정하지 않음 | 인기 영화를 검색 위에 보여 준다. 제안 | 시작 행동이 줄어든다는 가설 |
| 결과 | 비슷한 제목 구분 | 카드에 장르가 없음. 화면에서 확인 | 장르와 연도를 카드에 표시. 제안 | 비교가 짧아진다는 가설 |
| 상세 | 평점 출처 없음 | 숫자만 표시. 푸터 TMDB와 분리 | 평점 옆에 출처와 척도. 제안 | 신뢰가 오른다는 가설 |
| 저장 | 완료 피드백 없음 | 비로그인은 안내만 반환. 관찰된 동작 | 버튼에 로그인 필요를 먼저 쓰고, 로그인 후 목록 반영을 보여 준다. 제안 | 다시 찾는 흐름이 이어진다는 가설 |

TO-BE 4.5는 검증 전 목표다. 서연의 목표인 비교 후 확신, 저장 후 재방문과 맞춘다.
`);

w("research/12_journey_documentation.md", `
# Journey 문서화

Notion: ${n8}
관련 슬라이드: ${fig} 프레임 08 / USER JOURNEY MAP, node 4:4
Playwright 증거: research/evidence/01_home.png, research/evidence/02_search_parasite.png
상세 캡처는 이 세션에서 거절되어 스냅샷 텍스트만 남겼다.
`);

w("research/13_figma_journey.md", `
# Figma Journey

프레임 08 / USER JOURNEY MAP, node 4:4, 1920×1080.
4열에 Doing, Thinking, Pain Point, Solution. 앰버 점 AS-IS, 시안 점 TO-BE. 점수는 가설과 목표로 라벨을 달았다.
파일 ${fig}
`);

w("research/14_problem_evidence.md", `
# 문제 근거

같은 문제를 한 번만 집계한다. 인터뷰는 합성 재구성이다.

| 문제 | 빈도 | 영향 | 근거 |
|---|---|---|---|
| 평점 신뢰가 낮다 | SQ09 1–2점 33/120 (27.5%), 평균 3.23 | 숫자만으로 선택을 끝내지 못함 | S004 trust 2. I005 IQ06 합성 재구성 |
| 상세 또는 목록에서 오래 멈춤 | 상세 27/120, 목록 24/120 | 비교 시간이 김 | SQ11. 화면에는 장르가 없음 |
| 저장 후 다시 잘 안 봄 | 57/120 (47.5%) | 저장이 재방문으로 이어지지 않음 | SQ10. 비로그인 저장은 목록에 안 들어감 |
| 막힘이 없음 | 30/120 (25%) | 문제가 아닌 대조군 | SQ11 |
`);

w("research/15_problem_validation.md", `
# 화면 재검증

| 후보 | 확인된 사실 | 해석 | 확인 못 한 것 |
|---|---|---|---|
| 식별 | 카드에 포스터, 제목, 별점, 날짜가 있다. 장르는 없다 | 제목이 비슷하면 구분이 어렵다 | 장르가 다른 화면에 있는지는 로그인 없이 더 보지 않음 |
| 평점 | 상세에 "평점: 8.5". 출처 단어는 그 줄에 없다. 푸터에 TMDB | 출처가 평점 옆에 붙어 있지 않다 | 툴팁이나 다른 상태는 확인하지 않음 |
| 저장 | 버튼 문구 ♡ 저장. 클릭 후 로그인 안내. 목록 0 | 비로그인에서는 저장이 완료되지 않는다. 기능 고장으로 단정하지 않음 | 로그인 후 저장은 계정이 없어 검증하지 않음 |

자동화 테스트이며 사용자 테스트가 아니다.
`);

w("research/16_problem_prioritization.md", `
# 우선순위

점수는 연구자 판단이다. 빈도는 합성 집계다. 1은 낮고 5는 높다.

| 문제 | 빈도 | 영향 | 심각 | 근거 신뢰 | 합 | 판단 |
|---|---|---|---|---|---|---|
| 평점 출처가 안 보임 | 4. 33/120이 낮은 신뢰 | 4 | 4 | 5. 화면과 합성 척도가 같이 있음 | 17 | 핵심 |
| 카드에 장르가 없음 | 3. 장르 우선 26/120, 화면에서 부재 | 4 | 3 | 5. Playwright로 확인 | 15 | 핵심 |
| 저장 완료가 안 보임 | 5. 저장 후 미재방문 57/120 | 4 | 4 | 4. 비로그인만 확인 | 17 | 핵심 |
| 홈에 인기 카드가 안 보임 | 2. 합성 문항이 아님 | 2 | 2 | 3. 접근성 트리 한정 | 9 | 검증 필요. 핵심 3개에 넣지 않음 |

핵심 3개: 평점 출처, 카드 식별 정보, 저장 피드백.
`);
