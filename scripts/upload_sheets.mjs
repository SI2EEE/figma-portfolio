import fs from "fs";
import path from "path";
import { createRequire } from "module";

const require = createRequire("C:/Users/Lenovo/Desktop/figma/google-mcp/sheets/package.json");
const { google } = require("googleapis");

const root = path.resolve("google-mcp/sheets");
const auth = new google.auth.GoogleAuth({
  keyFile: path.join(root, "credentials.json"),
  scopes: [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/drive",
  ],
});
const sheets = google.sheets({ version: "v4", auth });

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
        if (text[i + 1] === '"') { cur += '"'; i++; }
        else q = false;
      } else cur += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; }
    else if (c !== "\r") cur += c;
  }
  if (cur.length || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((cell) => cell !== ""));
}

function fixKo(s) {
  return s
    .replaceAll("스마트폰로", "스마트폰으로")
    .replaceAll("태블릿로", "태블릿으로")
    .replaceAll("스마트폰를", "스마트폰을")
    .replaceAll("태블릿를", "태블릿을")
    .replaceAll("티빙를", "티빙을");
}

const survey = parseCsv(fs.readFileSync("data/moviepick_survey_120.csv", "utf8"));
const interview = parseCsv(fs.readFileSync("data/moviepick_interview_8.csv", "utf8")).map((r) => r.map(fixKo));
const dictionary = [
  ["column", "sheet", "meaning", "values", "note"],
  ["respondent_id", "Survey_Raw, Interview_Raw", "합성 응답자 ID", "S001-S120", "교육용 합성 데이터"],
  ["data_type", "Survey_Raw", "데이터 성격", "synthetic", "실제 응답이 아님"],
  ["age_group", "Survey_Raw", "SQ01 연령대", "18-24세, 25-34세, 35-44세, 45세 이상", ""],
  ["occupation", "Survey_Raw", "SQ02 역할", "학생, 직장인, 프리랜서, 그 외", ""],
  ["device", "Survey_Raw", "SQ03 주 사용 기기", "스마트폰, PC, 태블릿", ""],
  ["frequency", "Survey_Raw", "SQ04 탐색 빈도", "주 1회 미만, 주 1-2회, 주 3회 이상", ""],
  ["primary_service", "Survey_Raw", "SQ05 주 시청 서비스", "넷플릭스, 왓챠, 티빙, 극장 또는 기타, 아직 정하지 않음", ""],
  ["important_info", "Survey_Raw", "SQ06 우선 정보", "장르, 줄거리, 평점, 개봉연도, 출연진", ""],
  ["ease_find", "Survey_Raw", "SQ07 찾기 수월함", "1-5", "1 전혀 아니다, 5 매우 그렇다"],
  ["detail_sufficiency", "Survey_Raw", "SQ08 상세 정보 충분함", "1-5", ""],
  ["rating_trust", "Survey_Raw", "SQ09 평점 신뢰", "1-5", ""],
  ["save_behavior", "Survey_Raw", "SQ10 저장 행동", "저장하고 나중에 다시 본다 / 저장하지만 잘 다시 보지 않는다 / 저장하지 않는다", ""],
  ["friction", "Survey_Raw", "SQ11 오래 멈추는 지점", "특별히 막힌 순간은 없었다 포함 5개", "불편을 전제하지 않음"],
  ["return_intent", "Survey_Raw", "SQ12 재방문 의향", "1-5", ""],
  ["interview_id", "Interview_Raw", "인터뷰 ID", "I001-I008", ""],
  ["display_name_fictional", "Interview_Raw", "가상 이름", "민서 등", "실존 인물이 아님"],
  ["data_type", "Interview_Raw", "답변 성격", "synthetic_reconstruction", "원문 인용이 아님"],
  ["question_id", "Interview_Raw", "질문 ID", "IQ01-IQ08", "research/01_research_plan.md"],
  ["question", "Interview_Raw", "질문 문장", "텍스트", ""],
  ["answer", "Interview_Raw", "합성 재구성 답변", "텍스트", ""],
];
const journey = [
  ["stage", "doing", "thinking_source", "pain_point", "evidence", "as_is_score", "as_is_basis", "to_be_score", "to_be_basis"],
  ["1 영화 탐색", "홈에서 제목을 입력하고 검색한다", "합성 인터뷰 IQ01: 기기와 서비스에서 영화를 찾는다", "홈 첫 화면 접근성 트리에 인기 영화 카드가 없었다", "Playwright 홈 스냅샷 status=인기 영화를 살펴보세요, 카드 없음", "3.7", "가설. 합성 SQ07 평균 3.73을 그대로 대응. 측정된 감정 아님", "4.5", "검증 전 목표"],
  ["2 검색 결과 확인", "제목, 포스터, 별점, 날짜가 있는 카드를 본다", "합성 IQ02: 우선 정보로 하나를 남긴다", "비슷한 제목이 장르 없이 나란히 나온다", "Playwright 기생충 검색 4건. 장르 텍스트 없음", "3.2", "가설. 합성 SQ11 목록 20%와 상세 22.5%를 근거로 한 연구자 판단", "4.5", "검증 전 목표"],
  ["3 상세 정보 확인", "줄거리, 개봉일, 평점을 읽는다", "합성 IQ06: 평점 기준이 없으면 다른 앱을 연다", "평점 숫자만 있고 출처와 장르가 없다", "Playwright 상세: 개봉일 2019-05-30 / 평점 8.5. 장르 없음. 푸터에만 TMDB", "3.2", "가설. 합성 SQ09 평균 3.23, 1-2점 33/120", "4.5", "검증 전 목표"],
  ["4 관심 영화 저장", "♡ 저장을 누르고 즐겨찾기 목록을 확인한다", "합성 IQ04: 저장 후 다시 찾는 방식이 갈린다", "비로그인 저장은 완료되지 않고 로그인 안내만 나온다", "Playwright status=즐겨찾기를 사용하려면 로그인하세요. 즐겨찾기 0 유지", "2.8", "가설. 합성 SQ10 저장하지만 잘 다시 보지 않는다 57/120", "4.5", "검증 전 목표"],
];
const goals = [
  ["problem", "user_need", "ux_goal", "evidence", "judgment_type"],
  ["평점 출처가 보이지 않음", "믿고 고르고 싶다", "Trust", "SQ09 평균 3.23, 1-2점 33/120. Playwright 평점 8.5에 출처 라벨 없음", "빈도=합성 집계, 화면=자동화 관찰, 목표 연결=연구자 판단"],
  ["비슷한 제목을 장르 없이 구분", "후보를 명확히 비교하고 싶다", "Clarity", "SQ06 장르 26/120, 줄거리 31/120. 검색 카드에 장르 없음", "빈도=합성 집계, 화면=자동화 관찰"],
  ["원하는 영화를 더 빨리 좁히기", "탐색이 수월하면 좋겠다", "Discovery", "SQ07 평균 3.73, 4-5점 74/120. 검색 자체는 결과를 반환함", "탐색 성공은 관찰. Discovery를 결함으로 단정하지 않음"],
  ["저장 결과가 버튼과 목록에 안 보임", "저장한 영화를 다시 찾고 싶다", "Feedback", "SQ10 저장 후 잘 안 봄 57/120. 저장 클릭 후 로그인 안내, 목록 0", "화면=자동화 관찰. 로그인 없이는 저장 완료를 검증하지 않음"],
];

const spreadsheetId = "1u3ZM7rxKdTchl8mXcVgqO5u20kS98wNGk_zY5fvtTV4";
const existing = await sheets.spreadsheets.get({ spreadsheetId });
const have = new Set(existing.data.sheets.map((s) => s.properties.title));
const needed = ["Survey_Raw", "Interview_Raw", "Data_Dictionary", "MoviePick_User_Journey", "UX_Goal_Mapping"].filter((title) => !have.has(title));
if (needed.length) {
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: { requests: needed.map((title) => ({ addSheet: { properties: { title } } })) },
  });
}
await sheets.spreadsheets.batchUpdate({
  spreadsheetId,
  requestBody: {
    requests: [{
      updateSpreadsheetProperties: {
        properties: { title: "MoviePick_UX_Research_Week03" },
        fields: "title",
      },
    }],
  },
});
const url = `https://docs.google.com/spreadsheets/d/${spreadsheetId}`;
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
await sheets.spreadsheets.values.update({
  spreadsheetId,
  range: "MoviePick_User_Journey!A1",
  valueInputOption: "RAW",
  requestBody: { values: journey },
});
await sheets.spreadsheets.values.update({
  spreadsheetId,
  range: "UX_Goal_Mapping!A1",
  valueInputOption: "RAW",
  requestBody: { values: goals },
});

let share = "not_shared";
try {
  const drive = google.drive({ version: "v3", auth });
  await drive.permissions.create({
    fileId: spreadsheetId,
    requestBody: { role: "reader", type: "anyone" },
  });
  share = "anyone_reader";
} catch (error) {
  share = error instanceof Error ? error.message : String(error);
}
fs.writeFileSync("data/_sheet.json", JSON.stringify({ spreadsheetId, url, share, surveyRows: survey.length, interviewRows: interview.length }, null, 2));
console.log(JSON.stringify({ spreadsheetId, url, share, surveyRows: survey.length, interviewRows: interview.length }));
