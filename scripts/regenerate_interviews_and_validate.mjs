// Rebuild interview CSV from existing survey CSV + write validation summary.
// Educational synthetic data only — not real respondents.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(path.resolve(__dirname, ".."), "data");

function parseCsv(text) {
  const rows = [];
  let i = 0;
  const len = text.length;
  const fields = [];
  let field = "";
  let row = [];
  let inQuotes = false;
  while (i < len) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += ch;
      i += 1;
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      i += 1;
      continue;
    }
    if (ch === ",") {
      row.push(field);
      field = "";
      i += 1;
      continue;
    }
    if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      row.push(field);
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
      field = "";
      i += 1;
      continue;
    }
    field += ch;
    i += 1;
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  const header = rows[0].map((h) => h.replace(/^\ufeff/, ""));
  return rows.slice(1).map((r) => {
    const obj = {};
    header.forEach((h, idx) => {
      obj[h] = r[idx] ?? "";
    });
    return obj;
  });
}

function csvEscape(v) {
  const s = String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function writeCsv(filePath, fields, data) {
  const lines = [fields.join(",")];
  for (const row of data) {
    lines.push(fields.map((f) => csvEscape(row[f])).join(","));
  }
  fs.writeFileSync(filePath, "\ufeff" + lines.join("\n") + "\n", "utf8");
}

function particle(word, [withBatchim, withoutBatchim]) {
  const last = word[word.length - 1];
  const code = last.codePointAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) {
    return (code - 0xac00) % 28 !== 0 ? withBatchim : withoutBatchim;
  }
  return withBatchim;
}

const QUESTIONS = {
  IQ01: "최근에 영화를 하나 고르기까지 어떤 순서로 찾아보셨는지 처음부터 이야기해 주세요.",
  IQ02: "후보가 여러 개일 때 무엇을 보고 하나를 고르시나요?",
  IQ03: "영화 정보를 볼 때 꼭 확인하고 싶은 것과, 없어도 되는 것은 무엇인가요?",
  IQ04: "당장 보지 않을 영화는 어떻게 기억하거나 남겨 두시나요? 나중에 다시 찾는 방식이 있다면 함께 이야기해 주세요.",
  IQ05: "최근에 영화를 고르는 과정이 순조로웠다고 느낀 순간이 있다면, 그때 무엇이 도움이 되었나요?",
  IQ06: "영화를 고르다 흐름이 길어진 적이 있다면, 어느 장면에서 그랬는지 자유롭게 이야기해 주세요. 그런 적이 없다면 그 이유도 괜찮습니다.",
  IQ07: "영화를 찾을 때 쓰는 기기와, 함께 열어 보는 다른 앱이나 사이트가 있나요?",
  IQ08: "본인에게 좋은 영화 고르기 경험은 어떤 상태인지 한두 문장으로 말해 주세요.",
};

const AGES = ["18-24세", "25-34세", "35-44세", "45세 이상"];
const JOBS = ["학생", "직장인", "프리랜서", "그 외"];
const DEVICES = ["스마트폰", "PC", "태블릿"];
const FREQS = ["주 1회 미만", "주 1-2회", "주 3회 이상"];
const SERVICES = ["넷플릭스", "왓챠", "티빙", "극장 또는 기타", "아직 정하지 않음"];
const INFOS = ["장르", "줄거리", "평점", "개봉연도", "출연진"];
const SAVES = ["저장하고 나중에 다시 본다", "저장하지만 잘 다시 보지 않는다", "저장하지 않는다"];
const FRICTIONS = [
  "특별히 막힌 순간은 없었다",
  "무엇을 검색할지 정할 때",
  "목록에서 하나를 고를 때",
  "상세 정보를 볼 때",
  "저장하거나 다시 찾을 때",
];
const ALLOWED = {
  age_group: new Set(AGES),
  occupation: new Set(JOBS),
  device: new Set(DEVICES),
  frequency: new Set(FREQS),
  primary_service: new Set(SERVICES),
  important_info: new Set(INFOS),
  save_behavior: new Set(SAVES),
  friction: new Set(FRICTIONS),
};
const SCALE_FIELDS = ["ease_find", "detail_sufficiency", "rating_trust", "return_intent"];

const surveyPath = path.join(DATA, "moviepick_survey_120.csv");
const rows = parseCsv(fs.readFileSync(surveyPath, "utf8"));

// Infer generation segment from response pattern (for interview tone only; not a survey column).
function inferSegment(r) {
  const ease = Number(r.ease_find);
  const detail = Number(r.detail_sufficiency);
  const trust = Number(r.rating_trust);
  const friction = r.friction;
  if (friction === "저장하거나 다시 찾을 때" && r.save_behavior === "저장하지만 잘 다시 보지 않는다") {
    return "saver";
  }
  if (detail <= 3 && trust <= 3 && (friction === "상세 정보를 볼 때" || friction === "목록에서 하나를 고를 때" || friction === "무엇을 검색할지 정할 때")) {
    return "comparer";
  }
  if (ease >= 4 && detail >= 4 && (friction === "특별히 막힌 순간은 없었다" || ease === 5)) {
    return "satisfied";
  }
  if (trust <= 2 || detail <= 2) return "comparer";
  if (r.save_behavior === "저장하지만 잘 다시 보지 않는다") return "saver";
  return "satisfied";
}

// Fixed interview roster matching prior STEP linkage (persona S004 / I005 서연).
const roster = [
  { interview_id: "I001", respondent_id: "S001", name: "민서" },
  { interview_id: "I002", respondent_id: "S006", name: "지훈" },
  { interview_id: "I003", respondent_id: "S007", name: "하은" },
  { interview_id: "I004", respondent_id: "S003", name: "도윤" },
  { interview_id: "I005", respondent_id: "S004", name: "서연" },
  { interview_id: "I006", respondent_id: "S010", name: "유진" },
  { interview_id: "I007", respondent_id: "S002", name: "하늘" },
  { interview_id: "I008", respondent_id: "S005", name: "다은" },
];

const byId = Object.fromEntries(rows.map((r) => [r.respondent_id, r]));

function answers(r, segment) {
  const device = r.device;
  const service = r.primary_service;
  const info = r.important_info;
  const freq = r.frequency;
  const eu = particle(device, ["으로", "로"]);
  const eul = particle(info, ["을", "를"]);
  const eulDev = particle(device, ["을", "를"]);
  const a = {};

  if (service === "아직 정하지 않음") {
    a.IQ01 = `보통 ${device}${eu} 앱을 열어 두고, 어디서 볼지는 나중에 정한다. 최근에는 ${freq} 정도로 목록을 훑고, 먼저 ${info}${eul} 본다.`;
  } else if (service === "극장 또는 기타") {
    a.IQ01 = `${device}${eu} 상영 일정이나 예매 화면을 먼저 연다. 빈도는 ${freq}이고, 후보를 좁힐 때 ${info}${eul} 먼저 확인한다.`;
  } else {
    a.IQ01 = `${device}${eu} ${service}를 연 뒤 홈이나 검색으로 들어간다. 빈도는 ${freq}이고, 먼저 ${info}${eul} 본다.`;
  }

  a.IQ02 = `후보가 세 개 이상이면 ${info}${eul} 기준으로 하나씩 지운다. 마지막 두 개만 남으면 짧은 줄거리와 평점을 다시 대조한다.`;

  if (info === "출연진") {
    a.IQ03 = "출연진은 꼭 보고, 긴 제작 노트나 수상 이력은 없어도 고를 수 있다.";
  } else if (info === "평점") {
    a.IQ03 = "평점과 짧은 한줄 요약은 꼭 보고, 긴 리뷰 전문은 없어도 된다.";
  } else if (info === "줄거리") {
    a.IQ03 = "꼭 보는 정보는 줄거리이다. 출연진 전체 목록은 없어도 고를 수 있다.";
  } else if (info === "장르") {
    a.IQ03 = "장르와 러닝타임은 꼭 보고, 제작사 정보는 없어도 된다.";
  } else {
    a.IQ03 = `꼭 보는 정보는 ${info}이다. 세부 제작 노트는 없어도 고를 수 있다.`;
  }

  if (r.save_behavior === "저장하고 나중에 다시 본다") {
    a.IQ04 = "관심 영화는 저장해 두고, 주말에 그 목록을 다시 연다.";
  } else if (r.save_behavior === "저장하지만 잘 다시 보지 않는다") {
    a.IQ04 = "일단 저장하지만, 나중에 그 목록에서 무엇을 저장했는지 다시 더듬게 된다.";
  } else {
    a.IQ04 = "따로 저장하지 않고, 볼 때가 되면 다시 검색한다.";
  }

  // Tone locked to roster roles used in later persona/analysis docs.
  const roleById = {
    S001: "satisfied",
    S006: "satisfied",
    S007: "satisfied",
    S003: "comparer",
    S004: "comparer",
    S010: "comparer",
    S002: "saver",
    S005: "saver",
  };
  const seg = roleById[r.respondent_id] || segment;

  if (seg === "satisfied") {
    a.IQ05 = "장르가 먼저 보여서 후보를 빨리 좁힐 때 순조롭다고 느낀다.";
    a.IQ06 = "최근에는 길게 멈춘 장면이 없었다. 원하는 장르로 바로 들어갔다.";
    a.IQ08 = "조금만 둘러보고, 오늘 볼 영화가 바로 정해지는 상태.";
  } else if (seg === "comparer") {
    a.IQ05 = "평점과 줄거리가 나란히 보일 때 비교가 짧아졌다.";
    a.IQ06 = "목록이나 상세에서 평점의 기준이 보이지 않으면 다른 앱을 연다.";
    a.IQ08 = "여러 후보의 평점과 줄거리를 한 화면에서 비교하고 확신이 드는 상태.";
  } else {
    a.IQ05 = "저장한 영화가 목록 위에 남아 있을 때 다시 찾기가 쉬웠다.";
    a.IQ06 = "저장은 했는데 저장됐는지, 어디서 다시 보는지가 바로 안 보일 때 흐름이 길어진다.";
    a.IQ08 = "지금 안 봐도, 저장한 영화를 나중에 바로 이어서 고를 수 있는 상태.";
  }

  if (service === "아직 정하지 않음") {
    a.IQ07 = `주로 ${device}${eulDev} 쓰고, 여러 OTT 앱을 번갈아 연다.`;
  } else {
    a.IQ07 = `주로 ${device}${eulDev} 쓰고, ${service}를 함께 연다.`;
  }
  return a;
}

const interviews = [];
for (const person of roster) {
  const r = byId[person.respondent_id];
  if (!r) throw new Error(`Missing survey row ${person.respondent_id}`);
  const seg = inferSegment(r);
  const ans = answers(r, seg);
  for (const [qid, q] of Object.entries(QUESTIONS)) {
    interviews.push({
      interview_id: person.interview_id,
      respondent_id: person.respondent_id,
      display_name_fictional: person.name,
      data_type: "synthetic_reconstruction",
      question_id: qid,
      question: q,
      answer: ans[qid],
    });
  }
}

const interviewFields = [
  "interview_id",
  "respondent_id",
  "display_name_fictional",
  "data_type",
  "question_id",
  "question",
  "answer",
];
const interviewOut = path.join(DATA, "moviepick_interview_8.csv");
const interviewTmp = path.join(DATA, "moviepick_interview_8.tmp.csv");
writeCsv(interviewTmp, interviewFields, interviews);
try {
  fs.copyFileSync(interviewTmp, interviewOut);
  fs.unlinkSync(interviewTmp);
} catch (err) {
  console.error("WARN: could not overwrite locked interview CSV; wrote", interviewTmp, err.code);
}

// ---- validation ----
function counter(arr) {
  const c = {};
  for (const v of arr) c[v] = (c[v] || 0) + 1;
  return c;
}

const surveyFields = [
  "respondent_id", "data_type", "age_group", "occupation", "device", "frequency",
  "primary_service", "important_info", "ease_find", "detail_sufficiency",
  "rating_trust", "save_behavior", "friction", "return_intent",
];

let invalid_choice = 0;
for (const r of rows) {
  for (const [k, allowed] of Object.entries(ALLOWED)) {
    if (!allowed.has(r[k])) invalid_choice += 1;
  }
}
let scale_out = 0;
for (const r of rows) {
  for (const k of SCALE_FIELDS) {
    const n = Number(r[k]);
    if (!Number.isInteger(n) || n < 1 || n > 5) scale_out += 1;
  }
}

const surveyIds = rows.map((r) => r.respondent_id);
const expectedIds = Array.from({ length: 120 }, (_, i) => `S${String(i + 1).padStart(3, "0")}`);
const interviewIds = [...new Set(interviews.map((r) => r.interview_id))].sort();
const answersPerPerson = counter(interviews.map((r) => r.interview_id));
const surveyIdSet = new Set(surveyIds);

function mean(key) {
  return Math.round((rows.reduce((s, r) => s + Number(r[key]), 0) / rows.length) * 100) / 100;
}
function band(key, pred) {
  const n = rows.filter((r) => pred(Number(r[key]))).length;
  return { n, pct: Math.round((n / rows.length) * 1000) / 10 };
}
function dist(key) {
  const c = counter(rows.map((r) => r[key]));
  const out = {};
  for (const [k, n] of Object.entries(c)) {
    out[k] = { n, pct: Math.round((n / rows.length) * 1000) / 10 };
  }
  return out;
}

const age_freq = {};
for (const age of AGES) {
  const sub = rows.filter((r) => r.age_group === age);
  const c = counter(sub.map((r) => r.frequency));
  age_freq[age] = { n: sub.length };
  for (const f of FREQS) age_freq[age][f] = c[f] || 0;
}

const satisfiedLike = rows.filter((r) => Number(r.ease_find) >= 4 && r.friction === "특별히 막힌 순간은 없었다").length;
const frictioned = rows.filter((r) => r.friction !== "특별히 막힌 순간은 없었다").length;

const summary = {
  survey_n: rows.length,
  interview_rows: interviews.length,
  interview_people: roster.length,
  duplicate_survey_ids: surveyIds.length - new Set(surveyIds).size,
  duplicate_interview_people: interviewIds.length - new Set(interviewIds).size,
  missing_survey_cells: rows.reduce(
    (n, r) => n + surveyFields.filter((k) => r[k] === "" || r[k] == null).length,
    0
  ),
  missing_interview_cells: interviews.reduce(
    (n, r) => n + interviewFields.filter((k) => r[k] === "" || r[k] == null).length,
    0
  ),
  invalid_choice_count: invalid_choice,
  scale_out_of_range: scale_out,
  survey_id_sequence_ok: JSON.stringify(surveyIds) === JSON.stringify(expectedIds),
  interview_ids: interviewIds,
  interview_link_ok: interviews.every((r) => surveyIdSet.has(r.respondent_id)),
  answers_per_person: answersPerPerson,
  question_set_ok: interviewIds.every((iid) => {
    const qids = interviews.filter((r) => r.interview_id === iid).map((r) => r.question_id);
    return JSON.stringify(qids) === JSON.stringify(["IQ01", "IQ02", "IQ03", "IQ04", "IQ05", "IQ06", "IQ07", "IQ08"]);
  }),
  data_type_survey_ok: rows.every((r) => r.data_type === "synthetic"),
  data_type_interview_ok: interviews.every((r) => r.data_type === "synthetic_reconstruction"),
  satisfied_like_n: satisfiedLike,
  with_friction_n: frictioned,
  means: Object.fromEntries(SCALE_FIELDS.map((k) => [k, mean(k)])),
  low_1_2: Object.fromEntries(SCALE_FIELDS.map((k) => [k, band(k, (v) => v <= 2)])),
  high_4_5: Object.fromEntries(SCALE_FIELDS.map((k) => [k, band(k, (v) => v >= 4)])),
  dist: Object.fromEntries(
    ["age_group", "occupation", "device", "frequency", "primary_service", "important_info", "save_behavior", "friction"].map(
      (k) => [k, dist(k)]
    )
  ),
  age_freq,
  selected: roster.map((p) => ({
    interview_id: p.interview_id,
    respondent_id: p.respondent_id,
    name: p.name,
  })),
};

fs.writeFileSync(path.join(DATA, "_synthetic_summary.json"), JSON.stringify(summary, null, 2), "utf8");
console.log(JSON.stringify(summary, null, 2));
