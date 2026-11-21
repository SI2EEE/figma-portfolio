# STEP 03 — Google Sheets 저장

- 작성일: 2026-11-21
- 성격: 교육용 합성 데이터 저장. 실제 사용자 조사 결과가 아니다.
- 원본: `data/moviepick_survey_120.csv`, `data/moviepick_interview_8.csv` (원본 CSV는 수정하지 않음)

## 저장 방식

서비스 계정으로 **새 스프레드시트 생성은 Permission denied(403)** 였다.  
이미 공유된 스프레드시트 제목을 `MoviePick_UX_Research_Week03`으로 설정하고, 아래 시트를 갱신했다.

| 항목 | 내용 |
|---|---|
| 스프레드시트 제목 | MoviePick_UX_Research_Week03 |
| spreadsheetId | `1u3ZM7rxKdTchl8mXcVgqO5u20kS98wNGk_zY5fvtTV4` |
| 공유 | anyone reader |
| 첫 행 | 컬럼명 |
| 합성 표기 | Survey `data_type=synthetic`, Interview `data_type=synthetic_reconstruction` |

## URL

https://docs.google.com/spreadsheets/d/1u3ZM7rxKdTchl8mXcVgqO5u20kS98wNGk_zY5fvtTV4

## 시트별 데이터 건수

| 시트 | 헤더 | 데이터 건수 | 비고 |
|---|---|---|---|
| Survey_Raw | 1행 | **120건** (`S001`–`S120`) | 설문 응답 |
| Interview_Raw | 1행 | **64건** (8명 × 8문항, `I001`–`I008`) | `respondent_id`로 설문 연결 |
| Data_Dictionary | 1행 | **21행 설명** (+ NOTE) | 컬럼·허용값·합성 표시 |

## 검증 결과 (저장 후 재읽기)

Google Sheets API로 다시 읽고, Google Sheets MCP(`gsheets_read_range`)로도 확인했다.

| 검사 | 결과 |
|---|---|
| Survey 데이터 건수 | 120 (통과) |
| Survey ID 연속성 `S001`–`S120` | 통과 |
| Survey `data_type=synthetic` 전체 | 통과 |
| Survey 빈 셀 | 0 |
| Interview 데이터 건수 | 64 (통과) |
| Interview 인원 `I001`–`I008` | 8 (통과) |
| Interview `data_type=synthetic_reconstruction` 전체 | 통과 |
| Interview → Survey `respondent_id` 연결 | 통과 |
| Interview 빈 셀 | 0 |
| CSV 행 수와 시트 행 수 일치 | 통과 |
| 샘플 인터뷰 답변 CSV 일치 | 통과 |
| Data_Dictionary 합성 데이터 표기 | 통과 |
| 원본 CSV 수정 | 없음 |

## 산출물

- 스프레드시트: 위 URL
- 기록: `research/03_data_storage.md`
