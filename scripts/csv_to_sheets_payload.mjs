import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "..", "data");
const outDir = path.join(__dirname, "..", ".tmp_sheets");

function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let i = 0;
  let inQ = false;
  while (i < text.length) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 2;
          continue;
        }
        inQ = false;
        i++;
        continue;
      }
      cell += c;
      i++;
      continue;
    }
    if (c === '"') {
      inQ = true;
      i++;
      continue;
    }
    if (c === ",") {
      row.push(cell);
      cell = "";
      i++;
      continue;
    }
    if (c === "\r") {
      i++;
      continue;
    }
    if (c === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      i++;
      continue;
    }
    cell += c;
    i++;
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((v) => String(v).length > 0));
}

fs.mkdirSync(outDir, { recursive: true });
const stripBom = (rows) => {
  if (rows[0]?.[0]) rows[0][0] = rows[0][0].replace(/^\uFEFF/, "");
  return rows;
};
const survey = stripBom(
  parseCSV(
    fs.readFileSync(path.join(dataDir, "moviepick_survey_120.csv"), "utf8")
  )
);
const interview = stripBom(
  parseCSV(
    fs.readFileSync(path.join(dataDir, "moviepick_interview_8.csv"), "utf8")
  )
);

fs.writeFileSync(path.join(outDir, "survey_values.json"), JSON.stringify(survey));
fs.writeFileSync(
  path.join(outDir, "interview_values.json"),
  JSON.stringify(interview)
);

const dict = [
  ["column", "sheet", "meaning", "allowed_values", "note"],
  [
    "NOTE",
    "ALL",
    "교육용 합성 데이터",
    "synthetic / synthetic_reconstruction",
    "실제 사용자 조사 결과가 아님. STEP 02 CSV 원본을 수정하지 않음.",
  ],
  [
    "respondent_id",
    "Survey_Raw, Interview_Raw",
    "응답자 ID (연결 키)",
    "S001-S120",
    "유지 필수",
  ],
  ["data_type", "Survey_Raw", "데이터 성격", "synthetic", "실제 응답이 아님"],
  [
    "age_group",
    "Survey_Raw",
    "SQ01 연령대",
    "18-24세 / 25-34세 / 35-44세 / 45세 이상",
    "",
  ],
  [
    "occupation",
    "Survey_Raw",
    "SQ02 역할",
    "학생 / 직장인 / 프리랜서 / 그 외",
    "",
  ],
  ["device", "Survey_Raw", "SQ03 주 사용 기기", "스마트폰 / PC / 태블릿", ""],
  [
    "frequency",
    "Survey_Raw",
    "SQ04 탐색 빈도",
    "주 1회 미만 / 주 1-2회 / 주 3회 이상",
    "",
  ],
  [
    "primary_service",
    "Survey_Raw",
    "SQ05 주 시청 서비스",
    "넷플릭스 / 왓챠 / 티빙 / 극장 또는 기타 / 아직 정하지 않음",
    "",
  ],
  [
    "important_info",
    "Survey_Raw",
    "SQ06 우선 정보",
    "장르 / 줄거리 / 평점 / 개봉연도 / 출연진",
    "",
  ],
  [
    "ease_find",
    "Survey_Raw",
    "SQ07 찾기 수월함",
    "정수 1-5",
    "1 전혀 아니다, 5 매우 그렇다",
  ],
  [
    "detail_sufficiency",
    "Survey_Raw",
    "SQ08 상세 정보 충분함",
    "정수 1-5",
    "",
  ],
  ["rating_trust", "Survey_Raw", "SQ09 평점 신뢰", "정수 1-5", ""],
  [
    "save_behavior",
    "Survey_Raw",
    "SQ10 저장 행동",
    "저장하고 나중에 다시 본다 / 저장하지만 잘 다시 보지 않는다 / 저장하지 않는다",
    "",
  ],
  [
    "friction",
    "Survey_Raw",
    "SQ11 오래 멈추는 지점",
    "특별히 막힌 순간은 없었다 / 무엇을 검색할지 정할 때 / 목록에서 하나를 고를 때 / 상세 정보를 볼 때 / 저장하거나 다시 찾을 때",
    "불편을 전제하지 않음",
  ],
  ["return_intent", "Survey_Raw", "SQ12 재방문 의향", "정수 1-5", ""],
  ["interview_id", "Interview_Raw", "인터뷰 ID", "I001-I008", ""],
  [
    "display_name_fictional",
    "Interview_Raw",
    "가상 표시 이름",
    "민서 등",
    "실존 인물이 아님",
  ],
  [
    "data_type",
    "Interview_Raw",
    "답변 성격",
    "synthetic_reconstruction",
    "원문 인용이 아님",
  ],
  [
    "question_id",
    "Interview_Raw",
    "질문 ID",
    "IQ01-IQ08",
    "research/01_research_plan.md",
  ],
  ["question", "Interview_Raw", "질문 문장", "텍스트", ""],
  ["answer", "Interview_Raw", "합성 재구성 답변", "텍스트", ""],
];

fs.writeFileSync(path.join(outDir, "dictionary_values.json"), JSON.stringify(dict));

console.log(
  JSON.stringify(
    {
      surveyRows: survey.length,
      interviewRows: interview.length,
      dictRows: dict.length,
      surveyHeader: survey[0],
      interviewHeader: interview[0],
      surveyFirstId: survey[1][0],
      surveyLastId: survey[survey.length - 1][0],
      interviewFirst: [interview[1][0], interview[1][1], interview[1][4]],
      interviewLast: [
        interview[interview.length - 1][0],
        interview[interview.length - 1][1],
        interview[interview.length - 1][4],
      ],
    },
    null,
    2
  )
);
