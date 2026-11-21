import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const require = createRequire(
  path.join(rootDir, "google-mcp/sheets/package.json")
);
const { google } = require("googleapis");

const auth = new google.auth.GoogleAuth({
  keyFile: path.join(rootDir, "google-mcp/sheets/credentials.json"),
  scopes: [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/drive",
  ],
});
const sheets = google.sheets({ version: "v4", auth });
const drive = google.drive({ version: "v3", auth });

function parseCsv(text) {
  text = text.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cur += '"';
          i++;
        } else q = false;
      } else cur += c;
    } else if (c === '"') q = true;
    else if (c === ",") {
      row.push(cur);
      cur = "";
    } else if (c === "\n") {
      row.push(cur);
      rows.push(row);
      row = [];
      cur = "";
    } else if (c !== "\r") cur += c;
  }
  if (cur.length || row.length) {
    row.push(cur);
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell !== ""));
}

const survey = parseCsv(
  fs.readFileSync(path.join(rootDir, "data/moviepick_survey_120.csv"), "utf8")
);
const interview = parseCsv(
  fs.readFileSync(path.join(rootDir, "data/moviepick_interview_8.csv"), "utf8")
);
const dictionary = [
  ["column", "sheet", "meaning", "allowed_values", "note"],
  [
    "NOTE",
    "ALL",
    "교육용 합성 데이터",
    "synthetic / synthetic_reconstruction",
    "실제 사용자 조사 결과가 아님. STEP 02 CSV 원본은 수정하지 않음.",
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

let createAttempt = null;
try {
  const created = await sheets.spreadsheets.create({
    requestBody: {
      properties: { title: "MoviePick_UX_Research_Week03" },
      sheets: [
        { properties: { title: "Survey_Raw" } },
        { properties: { title: "Interview_Raw" } },
        { properties: { title: "Data_Dictionary" } },
      ],
    },
  });
  createAttempt = {
    ok: true,
    spreadsheetId: created.data.spreadsheetId,
    url: created.data.spreadsheetUrl,
  };
} catch (error) {
  createAttempt = {
    ok: false,
    error: error instanceof Error ? error.message : String(error),
  };
}

const spreadsheetId =
  createAttempt.ok && createAttempt.spreadsheetId
    ? createAttempt.spreadsheetId
    : "1u3ZM7rxKdTchl8mXcVgqO5u20kS98wNGk_zY5fvtTV4";

const existing = await sheets.spreadsheets.get({ spreadsheetId });
const have = new Set(existing.data.sheets.map((s) => s.properties.title));
const needed = ["Survey_Raw", "Interview_Raw", "Data_Dictionary"].filter(
  (title) => !have.has(title)
);
if (needed.length) {
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: needed.map((title) => ({
        addSheet: { properties: { title } },
      })),
    },
  });
}

await sheets.spreadsheets.batchUpdate({
  spreadsheetId,
  requestBody: {
    requests: [
      {
        updateSpreadsheetProperties: {
          properties: { title: "MoviePick_UX_Research_Week03" },
          fields: "title",
        },
      },
    ],
  },
});

for (const range of ["Survey_Raw", "Interview_Raw", "Data_Dictionary"]) {
  await sheets.spreadsheets.values.clear({ spreadsheetId, range });
}

await sheets.spreadsheets.values.update({
  spreadsheetId,
  range: "Survey_Raw!A1",
  valueInputOption: "RAW",
  requestBody: { values: survey },
});
await sheets.spreadsheets.values.update({
  spreadsheetId,
  range: "Interview_Raw!A1",
  valueInputOption: "RAW",
  requestBody: { values: interview },
});
await sheets.spreadsheets.values.update({
  spreadsheetId,
  range: "Data_Dictionary!A1",
  valueInputOption: "RAW",
  requestBody: { values: dictionary },
});

let share = "unchanged";
try {
  await drive.permissions.create({
    fileId: spreadsheetId,
    requestBody: { role: "reader", type: "anyone" },
  });
  share = "anyone_reader";
} catch (error) {
  share = error instanceof Error ? error.message : String(error);
}

const surveyRead = await sheets.spreadsheets.values.get({
  spreadsheetId,
  range: "Survey_Raw!A:N",
});
const interviewRead = await sheets.spreadsheets.values.get({
  spreadsheetId,
  range: "Interview_Raw!A:G",
});
const dictRead = await sheets.spreadsheets.values.get({
  spreadsheetId,
  range: "Data_Dictionary!A:E",
});

const surveyValues = surveyRead.data.values || [];
const interviewValues = interviewRead.data.values || [];
const dictValues = dictRead.data.values || [];

const surveyIds = surveyValues.slice(1).map((r) => r[0]);
const interviewIds = [
  ...new Set(interviewValues.slice(1).map((r) => r[0])),
];
const linked = interviewValues.slice(1).map((r) => r[1]);
const surveyIdSet = new Set(surveyIds);

function emptyCells(rows) {
  let n = 0;
  for (const row of rows) {
    for (const cell of row) {
      if (cell === undefined || cell === null || String(cell).trim() === "") n++;
    }
  }
  return n;
}

const verification = {
  survey_header: surveyValues[0],
  survey_data_rows: surveyValues.length - 1,
  survey_first_id: surveyValues[1]?.[0] || null,
  survey_last_id: surveyValues[surveyValues.length - 1]?.[0] || null,
  survey_ids_continuous:
    surveyIds.length === 120 &&
    surveyIds.every((id, i) => id === `S${String(i + 1).padStart(3, "0")}`),
  survey_data_type_all_synthetic: surveyValues
    .slice(1)
    .every((r) => r[1] === "synthetic"),
  survey_empty_cells: emptyCells(surveyValues.slice(1)),
  interview_header: interviewValues[0],
  interview_data_rows: interviewValues.length - 1,
  interview_people: interviewIds.length,
  interview_ids: interviewIds,
  interview_data_type_all_reconstruction: interviewValues
    .slice(1)
    .every((r) => r[3] === "synthetic_reconstruction"),
  interview_empty_cells: emptyCells(interviewValues.slice(1)),
  interview_link_ok: linked.every((id) => surveyIdSet.has(id)),
  dictionary_rows: dictValues.length,
  dictionary_has_synthetic_note: dictValues.some(
    (r) =>
      String(r.join(" ")).includes("합성") ||
      String(r.join(" ")).includes("synthetic")
  ),
  csv_unchanged_survey_rows: survey.length,
  csv_unchanged_interview_rows: interview.length,
  matches_csv_survey_count: surveyValues.length === survey.length,
  matches_csv_interview_count: interviewValues.length === interview.length,
  sample_interview_answer_matches_csv:
    interviewValues[1]?.[6] === interview[1]?.[6],
};

const url = `https://docs.google.com/spreadsheets/d/${spreadsheetId}`;
const result = {
  createAttempt,
  spreadsheetId,
  url,
  title: "MoviePick_UX_Research_Week03",
  share,
  verification,
  pass:
    verification.survey_data_rows === 120 &&
    verification.interview_data_rows === 64 &&
    verification.survey_ids_continuous &&
    verification.survey_data_type_all_synthetic &&
    verification.survey_empty_cells === 0 &&
    verification.interview_people === 8 &&
    verification.interview_data_type_all_reconstruction &&
    verification.interview_empty_cells === 0 &&
    verification.interview_link_ok &&
    verification.dictionary_has_synthetic_note &&
    verification.matches_csv_survey_count &&
    verification.matches_csv_interview_count &&
    verification.sample_interview_answer_matches_csv,
};

fs.writeFileSync(
  path.join(rootDir, "data/_sheet.json"),
  JSON.stringify(
    {
      spreadsheetId,
      url,
      share,
      surveyRows: survey.length,
      interviewRows: interview.length,
      verificationPass: result.pass,
      createAttempt,
    },
    null,
    2
  )
);
fs.writeFileSync(
  path.join(rootDir, ".tmp_sheets/step03_verify.json"),
  JSON.stringify(result, null, 2)
);
console.log(JSON.stringify(result, null, 2));
