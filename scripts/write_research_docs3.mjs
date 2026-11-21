import fs from "fs";
const w = (p, s) => fs.writeFileSync(p, s.trim() + "\n", "utf8");
const fig = "https://www.figma.com/slides/n7wJJ6fcVgsB2c60WakvYa";
const sheet = "https://docs.google.com/spreadsheets/d/1u3ZM7rxKdTchl8mXcVgqO5u20kS98wNGk_zY5fvtTV4";
const n9 = "https://app.notion.com/p/MoviePick-09-Problem-Definition-Solution-41f795bbd74081bdab56f9dd75af8fc7";
const n10 = "https://app.notion.com/p/MoviePick-10-Goal-UX-Concept-41f795bbd74081f5b445cb6cecb093ff";

w("research/17_problem_definition.md", `
# Problem Definition

해결책을 정의 문장에 넣지 않는다. 발언은 합성 재구성이다.

## 1 평점
Evidence: SQ09 평균 3.23, 1–2점 33/120. 상세 화면 "평점: 8.5". I005 IQ06 합성 재구성 "평점의 기준이 보이지 않으면 다른 앱을 연다."
Pain: 숫자를 믿기 전에 기준을 확인하고 싶어진다.
Problem Definition: 영화를 고르는 사람은 평점이 무엇을 기준으로 한 숫자인지 그 자리에서 알 수 없다.
HMW: 영화를 고르는 사람이 평점의 의미를 비교 도중에 알게 할 수 있을까?

## 2 식별
Evidence: 기생충 검색 4건에 장르가 없다. SQ06 줄거리 31/120, 장르 26/120.
Pain: 비슷한 제목 사이에서 원하는 영화를 골라야 한다.
Problem Definition: 검색 결과만으로는 비슷한 제목의 영화를 서로 구분하기 어렵다.
HMW: 검색 결과에서 원하는 영화를 더 짧게 구분하게 할 수 있을까?

## 3 저장
Evidence: SQ10 57/120은 저장해도 잘 다시 보지 않는다. 비로그인 클릭은 로그인 안내만 나오고 목록은 0이다. I005 IQ04 합성 재구성은 주말에 목록을 다시 연다고 했다.
Pain: 저장했다는 확신이 목록에서 이어지지 않는다.
Problem Definition: 관심 영화를 남기려는 사람은 저장이 되었는지, 어디서 다시 보는지 바로 알 수 없다.
HMW: 저장한 영화를 다시 찾을 때 흐름이 끊기지 않게 할 수 있을까?
`);

w("research/18_problem_solution.md", `
# UX Solution

효과는 검증 전 가설이다. 현재 구현과 제안을 구분한다.

## 1 평점 → 출처 표시
현재: 숫자와 날짜만 있다. 제안: 평점 옆에 출처와 만점 기준을 붙인다. 별점 설명 한 줄을 상세에 둔다.
원리: 다른 앱을 열기 전에 기준을 본다.
난이도: 낮음. 데이터에 출처가 있다면 표기만 바꾸면 된다. 우선순위 1.

## 2 식별 → 카드 정보
현재: 포스터, 제목, 별점, 날짜. 제안: 장르, 연도, 한 줄 줄거리.
원리: 제목이 비슷해도 장르와 줄거리로 남긴다.
난이도: 중간. 우선순위 2.

## 3 저장 → 상태 피드백
현재: ♡ 저장은 비로그인에서 안내만 반환한다. 제안: 로그인 전 버튼 문구를 바꾸고, 로그인 후 목록 반영을 보여 준다.
원리: 저장과 재방문이 한 흐름이 된다.
난이도: 중간. 로그인 후 동작은 아직 검증하지 않았다. 우선순위 3.
`);

w("research/19_problem_documentation.md", `
# 문제 정의 문서화

Notion: ${n9}
Figma: ${fig} 프레임 09 / PROBLEM DEFINITION & SOLUTION, node 4:5
로컬: research/14_problem_evidence.md 부터 research/18_problem_solution.md
`);

w("research/20_figma_problem_definition.md", `
# Figma Problem slide

프레임 09 / PROBLEM DEFINITION & SOLUTION, node 4:5, 1920×1080, 3열.
각 카드는 합성 발언, Problem Definition, UX Solution을 색으로 구분한다. 기존 슬라이드는 수정하지 않았다.
파일 ${fig}
`);

w("research/21_ux_strategy_evidence.md", `
# UX 전략 근거

| User need | Pain | Problem | Solution |
|---|---|---|---|
| 믿고 고르고 싶다 | 평점 신뢰 평균 3.23 | 기준을 그 자리에서 알 수 없다 | 출처와 척도 표기. 제안 |
| 후보를 구분하고 싶다 | 카드에 장르 없음 | 비슷한 제목을 구분하기 어렵다 | 장르, 연도, 한 줄 줄거리. 제안 |
| 저장한 영화를 다시 찾고 싶다 | 저장 후 미재방문 57/120, 비로그인 목록 0 | 저장 완료와 다시 찾는 위치가 안 보인다 | 버튼 상태와 목록 반영. 제안 |

서연의 목표는 비교 후 확신과 주말 재방문이다. 위 세 줄과 맞다.
`);

w("research/22_ux_goal_mapping.md", `
# UX Goal mapping

시트 UX_Goal_Mapping. ${sheet}
MCP로 Survey_Raw A1과 Interview_Raw A65를 다시 읽어 원본 건수가 유지된 것을 확인했다. 값은 바꾸지 않았다.

| Problem | User need | UX Goal | Evidence |
|---|---|---|---|
| 평점 출처 없음 | 믿고 고른다 | Trust | SQ09 33/120, 상세 평점 8.5 |
| 장르 없는 카드 | 명확히 비교한다 | Clarity | 검색 4건, SQ06 장르 26/120 |
| 탐색 시작 | 후보를 좁힌다 | Discovery | SQ07 평균 3.73, 검색은 결과를 반환. 결함으로 단정하지 않음 |
| 저장 피드백 없음 | 다시 찾는다 | Feedback | SQ10 57/120, 로그인 안내 후 목록 0 |

네 목표를 맞추려고 숫자를 바꾸지 않았다. Discovery는 근거가 상대적으로 약해 가설로 표시한다.
`);

w("research/23_ux_concept.md", `
# UX Concept

| Concept | User value | Design principle | UI application |
|---|---|---|---|
| Clarity | 원하는 영화를 바로 구분한다 | 식별 정보를 카드에서 끝낸다 | 장르, 연도, 한 줄 줄거리. 제안 |
| Trust | 평점을 믿고 고른다 | 숫자에 출처와 기준을 붙인다 | 평점 옆 출처. 제안 |
| Discovery | 검색으로 후보를 좁힌다 | 검색 결과를 비교 가능한 단위로 보여 준다 | 현재 검색은 동작. 카드 정보 보강은 제안 |
| Feedback | 저장 결과를 확인한다 | 행동 직후 상태를 버튼과 목록에 보여 준다 | 로그인 전 문구, 저장 후 목록. 제안 |

네 원칙은 식별, 신뢰, 탐색, 피드백으로 겹치지 않는다. Discovery는 검색 성공을 근거로 하되 개선 효과는 가설이다.
`);

w("research/24_ux_concept_validation.md", `
# UX 원칙 화면 검토

경쟁 서비스는 이전 단계에서 선정되지 않았다. 새 경쟁사를 추가하지 않았다.

| Concept | AS-IS evidence | Reference | Proposed improvement |
|---|---|---|---|
| Clarity | 카드에 제목, 포스터, 별점, 날짜. 장르 없음 | 선정된 경쟁 화면 없음 | 장르와 연도를 카드에. 제안 |
| Trust | 평점 8.5, 출처는 그 줄에 없음. 푸터 TMDB | 없음 | 평점 옆에 출처. 제안 |
| Discovery | 기생충 검색이 4건을 반환 | 없음 | 검색은 유지하고 카드 비교 정보를 더한다. 제안 |
| Feedback | 저장 클릭 후 로그인 안내, 목록 0 | 없음 | 버튼 상태와 목록 반영. 제안 |

자동화 결과를 만족도 검증으로 쓰지 않는다. 네 원칙은 유지하되 Discovery는 결함이 아니라 보강 가설이다.
`);

w("research/25_ux_goal_final.md", `
# 최종 UX Goal

## Goal
영화를 고르는 사람이 후보를 구분하고, 평점을 이해한 뒤, 저장 결과를 확인하며 선택을 끝낸다.

## Concept
- Clarity: 후보를 한눈에 구분한다.
- Trust: 평점의 출처를 알고 고른다.
- Discovery: 검색으로 후보를 좁힌다.
- Feedback: 저장 결과를 바로 확인한다.

## 핵심 메시지
더 빠르게 발견하고, 더 명확하게 비교하며, 확신을 갖고 저장하는 영화 탐색 경험.

이 문장은 Discovery, Clarity, Trust, Feedback과 각각 대응한다. 효과는 아직 검증 전이다. UX Goal은 경험의 도착점이고, 네 Concept은 그 도착점을 만드는 원칙이다.
`);

w("research/26_ux_strategy_documentation.md", `
# UX 전략 문서화

Notion: ${n10}
로컬: research/21_ux_strategy_evidence.md 부터 research/25_ux_goal_final.md
`);

w("research/27_figma_ux_concept.md", `
# Figma UX Concept

프레임 10 / GOAL & UX CONCEPT, node 4:6, 1920×1080.
상단 4열 Clarity, Trust, Discovery, Feedback. 가운데 점선이 MoviePick UX Renewal로 모인다. 하단에 최종 메시지.
점선 곡선 패스는 Figma API에서 거절되어, 가로 점선으로 수렴을 표현했다.
파일 ${fig}
`);

w("PROJECT_HISTORY.md", `
# MoviePick PROJECT HISTORY

교육용 합성 리서치와 화면 검증 기록. 실제 사용자 조사 결과가 아니다.

## STEP 01 — Research Planning
- 2026-11-21. 목적 3개, 설문 SQ01–SQ12, 인터뷰 IQ01–IQ08.
- 산출물: research/01_research_plan.md

## STEP 02 — Synthetic data
- 설문 120, 인터뷰 8명 64답변. 중복 ID 0, 빈 셀 0.
- data/moviepick_survey_120.csv, data/moviepick_interview_8.csv, research/02_synthetic_data.md

## STEP 03 — Sheets
- 새 파일 생성은 서비스 계정 403. 공유된 시트를 MoviePick_UX_Research_Week03으로 바꾸고 검증했다.
- https://docs.google.com/spreadsheets/d/1u3ZM7rxKdTchl8mXcVgqO5u20kS98wNGk_zY5fvtTV4
- research/03_data_storage.md

## STEP 04 — Analysis
- 평점 신뢰가 가장 낮고(평균 3.23), 저장 후 미재방문이 57/120이다.
- research/04_research_analysis.md

## STEP 05 — Persona
- 가상 인물 서연, S004 / I005. Notion ${"https://app.notion.com/p/MoviePick-07-Persona-41f795bbd74081c8a369f77fe8fc2058"}
- research/05_persona_definition.md

## STEP 06 — Figma Persona
- ${fig} 프레임 07 / PERSONA (4:2)
- 폴더 projectId는 거절되어 드래프트에 있다.
- research/06_figma_persona.md

## Journey
- 계획 research/07_journey_plan.md
- Playwright research/08_playwright_journey.md
- Firecrawl research/09_firecrawl_journey.md
- 분석 research/10_journey_analysis.md
- 개선안 research/11_journey_solution.md
- Notion https://app.notion.com/p/MoviePick-08-User-Journey-Map-41f795bbd7408169a073da18df51c729
- 슬라이드 08 / USER JOURNEY MAP (4:4)

## Problem
- 핵심 3개: 평점 출처, 카드 식별, 저장 피드백.
- Notion https://app.notion.com/p/MoviePick-09-Problem-Definition-Solution-41f795bbd74081bdab56f9dd75af8fc7
- 슬라이드 09 / PROBLEM DEFINITION & SOLUTION (4:5)

## UX Goal
- Clarity, Trust, Discovery, Feedback.
- 메시지: 더 빠르게 발견하고, 더 명확하게 비교하며, 확신을 갖고 저장하는 영화 탐색 경험.
- Notion https://app.notion.com/p/MoviePick-10-Goal-UX-Concept-41f795bbd74081f5b445cb6cecb093ff
- 슬라이드 10 / GOAL & UX CONCEPT (4:6)

## 하지 않은 일
- Slack 게시. 채널 미지정, 폼 URL 없음. 초안은 moviepick_slack_history.md
- Google Form. API 500.
- 로그인 계정 생성과 로그인 후 저장 검증.
- 경쟁 서비스 추가. 이전에 선정된 서비스가 없다.
`);
