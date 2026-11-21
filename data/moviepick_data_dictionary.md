# MoviePick Data Dictionary

교육용 합성 데이터 사전이다. 실제 사용자 응답이 아니다. 문항·선택지는 `research/01_research_plan.md` STEP 01 설계를 따른다.

## 파일

| 파일 | 건수 | 설명 |
|---|---|---|
| `moviepick_survey_120.csv` | 120행 (+헤더) | 설문 응답. ID `S001`–`S120` |
| `moviepick_interview_8.csv` | 64행 (+헤더) | 인터뷰 재구성 답변. 8명 × 8문항 (`I001`–`I008`) |

연결 키: 인터뷰의 `respondent_id`는 설문의 `respondent_id`와 동일하다.

## 설문 컬럼 (`moviepick_survey_120.csv`)

| 컬럼 | 문항 ID | 타입 | 허용 값 |
|---|---|---|---|
| `respondent_id` | — | 문자열 | `S001`–`S120` |
| `data_type` | — | 문자열 | `synthetic` |
| `age_group` | SQ01 | 객관식 단일 | `18-24세` / `25-34세` / `35-44세` / `45세 이상` |
| `occupation` | SQ02 | 객관식 단일 | `학생` / `직장인` / `프리랜서` / `그 외` |
| `device` | SQ03 | 객관식 단일 | `스마트폰` / `PC` / `태블릿` |
| `frequency` | SQ04 | 객관식 단일 | `주 1회 미만` / `주 1-2회` / `주 3회 이상` |
| `primary_service` | SQ05 | 객관식 단일 | `넷플릭스` / `왓챠` / `티빙` / `극장 또는 기타` / `아직 정하지 않음` |
| `important_info` | SQ06 | 객관식 단일 | `장르` / `줄거리` / `평점` / `개봉연도` / `출연진` |
| `ease_find` | SQ07 | 5점 척도 | 정수 1–5 |
| `detail_sufficiency` | SQ08 | 5점 척도 | 정수 1–5 |
| `rating_trust` | SQ09 | 5점 척도 | 정수 1–5 |
| `save_behavior` | SQ10 | 객관식 단일 | `저장하고 나중에 다시 본다` / `저장하지만 잘 다시 보지 않는다` / `저장하지 않는다` |
| `friction` | SQ11 | 객관식 단일 | `특별히 막힌 순간은 없었다` / `무엇을 검색할지 정할 때` / `목록에서 하나를 고를 때` / `상세 정보를 볼 때` / `저장하거나 다시 찾을 때` |
| `return_intent` | SQ12 | 5점 척도 | 정수 1–5 |

척도 해석: 1 = 전혀 아니다, 5 = 매우 그렇다.

## 인터뷰 컬럼 (`moviepick_interview_8.csv`)

| 컬럼 | 의미 |
|---|---|
| `interview_id` | `I001`–`I008` |
| `respondent_id` | 연결 설문 ID (`S###`) |
| `display_name_fictional` | 가상 표시 이름 (교육용) |
| `data_type` | `synthetic_reconstruction` (원문 인용이 아님) |
| `question_id` | `IQ01`–`IQ08` |
| `question` | STEP 01 인터뷰 문항 전문 |
| `answer` | 해당 설문 응답 프로파일에 맞춘 재구성 답변 |

## 인터뷰–설문 매핑

| interview_id | respondent_id | 가상 이름 |
|---|---|---|
| I001 | S001 | 민서 |
| I002 | S006 | 지훈 |
| I003 | S007 | 하은 |
| I004 | S003 | 도윤 |
| I005 | S004 | 서연 |
| I006 | S010 | 유진 |
| I007 | S002 | 하늘 |
| I008 | S005 | 다은 |
