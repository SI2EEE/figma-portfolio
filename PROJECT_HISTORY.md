# MoviePick PROJECT HISTORY

교육용 합성 리서치와 화면 검증 기록. 실제 사용자 조사 결과가 아니다.

## STEP 01 — Research Planning
- 2026-11-21. UX 리서치 목적 3개(RP01 탐색 행동 / RP02 선택 기준 / RP03 저장·재방문·흐름).
- 설문 12문항(SQ01–SQ12): 객관식 8 + 5점 척도 4. 유도 질문 배제(SQ11에 ‘막힘 없음’ 포함).
- 인터뷰 8문항(IQ01–IQ08): 전부 개방형. 질문별 페르소나 항목 매핑 포함.
- 산출물: research/01_research_plan.md

## STEP 02 — Synthetic data
- 2026-11-21. 교육용 합성 데이터. 실제 사용자 조사가 아니다.
- 설문 120 (`S001`–`S120`), 인터뷰 8명×8문항=64 (`I001`–`I008`). `respondent_id`로 연결.
- 다양성: 연령·직업·기기·빈도·서비스 혼합. 막힘 없음 30 / 멈춤 있음 90. 인터뷰 I001–I003 수월, I004–I006 비교, I007–I008 저장 이탈.
- 검증: 중복 ID 0, 빈 셀 0, 선택지·척도 STEP 01 일치, 척도 범위 1–5, ID 연속·인터뷰 연결 통과.
- 산출물: data/moviepick_survey_120.csv, data/moviepick_interview_8.csv, data/moviepick_data_dictionary.md, research/02_synthetic_data.md

## STEP 03 — Google Sheets storage
- 2026-11-21. 교육용 합성 데이터. 실제 사용자 조사가 아니다.
- 새 파일 생성은 서비스 계정 403. 공유된 시트를 `MoviePick_UX_Research_Week03`으로 설정 후 CSV를 저장·재검증했다.
- Survey_Raw 120건, Interview_Raw 64건, Data_Dictionary 컬럼 정의. `respondent_id` 유지, 원본 CSV 미수정.
- 검증 통과: ID 연속, 빈 셀 0, `synthetic` / `synthetic_reconstruction` 표기, 인터뷰→설문 연결, MCP 재읽기 확인.
- URL: https://docs.google.com/spreadsheets/d/1u3ZM7rxKdTchl8mXcVgqO5u20kS98wNGk_zY5fvtTV4
- 산출물: research/03_data_storage.md

## STEP 04 — Analysis
- 2026-11-21. 교육용 합성 데이터 분석. 실제 사용자 조사 결과가 아니다.
- Google Sheets MCP로 Survey_Raw 120건 / Interview_Raw 64건 재읽기 후 정량·정성 분리 분석.
- 정량(분모 120): 주 1–2회 66, 스마트폰 58, 넷플릭스 49, 우선정보 줄거리 31·평점 29·장르 26. 평점 신뢰 평균 3.23(최저). 저장 후 미재방문 57. 막힘 없음 30 / 상세 27 / 저장·재찾기 26 / 목록 24.
- 정성(재구성): 장르로 후보 축소(I001–I003), 평점 기준 없으면 타 앱(I004–I006), 저장 위치 불명으로 흐름 지연(I007–I008).
- 유형 3개: 바로 고르는 탐색자(막힘 없음 30/120), 비교 확인자(목록+상세 51/120), 저장 후 이탈 보관자(57/120). 각 Behavior/Needs/Pain Points/Goals 포함.
- 산출물: research/04_research_analysis.md

## STEP 05 — Persona
- 2026-11-21. 교육용 합성 데이터 기반 가상 페르소나. 실제 사용자·실제 인물 아님.
- 선정: 유형 2 「비교하며 확인하는 선택자」(목록+상세 멈춤 51/120). 앵커 S004 / I005.
- 가상 프로필: 서연, 29세(25–34세 구간 내 설정), 프리랜서, 취미(가상) 주말 OTT·짧은 리뷰.
- 행동: 스마트폰·주 1–2회·티빙. 줄거리 우선 → 평점 대조. SQ08=1, SQ09=2, 저장 후 주말 재방문(SQ10·SQ12=4).
- Scenario: 검색(검색어 고민 SQ11) → 비교(줄거리·평점, 기준 없으면 타 앱) → 저장 → 재방문.
- Motive/Goal/Problem 각 4. Personality·Skill은 서술만(점수·숙련도 수치 없음). Favorite Apps: 티빙 + 평점용 ‘다른 앱’.
- Quote는 I005 IQ08 합성 재구성(원문 아님). 설문 SQ11과 재구성 IQ06 차이 명시.
- Notion(비공개 초안): https://app.notion.com/p/41f01b1681f1818382f2c499b4a24bb6
- 산출물: research/05_persona_definition.md

## STEP 06 — Figma Persona
- Design: https://www.figma.com/design/mv9iEH2KALR2vWgah9M2xB 프레임 07 / PERSONA (2:2)
- 폴더: Figma_ / 26.11_FIGMA_MCP (`projectId` 685883477). editorType=design.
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
