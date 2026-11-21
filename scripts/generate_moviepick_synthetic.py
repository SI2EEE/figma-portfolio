# Educational synthetic data for MoviePick UX research. Not real respondents.
import csv
import json
import random
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
random.seed(21)

AGES = ["18-24세", "25-34세", "35-44세", "45세 이상"]
JOBS = ["학생", "직장인", "프리랜서", "그 외"]
DEVICES = ["스마트폰", "PC", "태블릿"]
FREQS = ["주 1회 미만", "주 1-2회", "주 3회 이상"]
SERVICES = ["넷플릭스", "왓챠", "티빙", "극장 또는 기타", "아직 정하지 않음"]
INFOS = ["장르", "줄거리", "평점", "개봉연도", "출연진"]
SAVES = ["저장하고 나중에 다시 본다", "저장하지만 잘 다시 보지 않는다", "저장하지 않는다"]
FRICTIONS = [
    "특별히 막힌 순간은 없었다",
    "무엇을 검색할지 정할 때",
    "목록에서 하나를 고를 때",
    "상세 정보를 볼 때",
    "저장하거나 다시 찾을 때",
]
SCALE_FIELDS = ["ease_find", "detail_sufficiency", "rating_trust", "return_intent"]
ALLOWED = {
    "age_group": set(AGES),
    "occupation": set(JOBS),
    "device": set(DEVICES),
    "frequency": set(FREQS),
    "primary_service": set(SERVICES),
    "important_info": set(INFOS),
    "save_behavior": set(SAVES),
    "friction": set(FRICTIONS),
}

QUESTIONS = {
    "IQ01": "최근에 영화를 하나 고르기까지 어떤 순서로 찾아보셨는지 처음부터 이야기해 주세요.",
    "IQ02": "후보가 여러 개일 때 무엇을 보고 하나를 고르시나요?",
    "IQ03": "영화 정보를 볼 때 꼭 확인하고 싶은 것과, 없어도 되는 것은 무엇인가요?",
    "IQ04": "당장 보지 않을 영화는 어떻게 기억하거나 남겨 두시나요? 나중에 다시 찾는 방식이 있다면 함께 이야기해 주세요.",
    "IQ05": "최근에 영화를 고르는 과정이 순조로웠다고 느낀 순간이 있다면, 그때 무엇이 도움이 되었나요?",
    "IQ06": "영화를 고르다 흐름이 길어진 적이 있다면, 어느 장면에서 그랬는지 자유롭게 이야기해 주세요. 그런 적이 없다면 그 이유도 괜찮습니다.",
    "IQ07": "영화를 찾을 때 쓰는 기기와, 함께 열어 보는 다른 앱이나 사이트가 있나요?",
    "IQ08": "본인에게 좋은 영화 고르기 경험은 어떤 상태인지 한두 문장으로 말해 주세요.",
}


def pick(weights):
    keys = list(weights)
    return random.choices(keys, weights=[weights[k] for k in keys], k=1)[0]


def scale(low, high):
    return random.randint(low, high)


def particle(word, josa_pair):
    """Choose Korean particle by batchim. josa_pair like ('을','를') or ('으로','로')."""
    last = word[-1]
    code = ord(last)
    if 0xAC00 <= code <= 0xD7A3:
        has_batchim = (code - 0xAC00) % 28 != 0
    else:
        has_batchim = True
    return josa_pair[0] if has_batchim else josa_pair[1]


rows = []
for i in range(1, 121):
    segment = pick({"satisfied": 48, "comparer": 42, "saver": 30})
    if segment == "satisfied":
        age = pick({"18-24세": 3, "25-34세": 4, "35-44세": 2, "45세 이상": 1})
        job = pick({"학생": 2, "직장인": 5, "프리랜서": 2, "그 외": 1})
        device = pick({"스마트폰": 6, "PC": 3, "태블릿": 1})
        freq = pick({"주 1회 미만": 2, "주 1-2회": 5, "주 3회 이상": 2})
        service = pick({"넷플릭스": 5, "왓챠": 2, "티빙": 2, "극장 또는 기타": 1, "아직 정하지 않음": 1})
        info = pick({"장르": 4, "줄거리": 3, "평점": 2, "개봉연도": 1, "출연진": 1})
        ease, detail, trust, ret = scale(4, 5), scale(4, 5), scale(3, 5), scale(4, 5)
        save = pick({"저장하고 나중에 다시 본다": 4, "저장하지만 잘 다시 보지 않는다": 2, "저장하지 않는다": 2})
        friction = pick({
            "특별히 막힌 순간은 없었다": 7,
            "무엇을 검색할지 정할 때": 1,
            "목록에서 하나를 고를 때": 1,
            "상세 정보를 볼 때": 1,
            "저장하거나 다시 찾을 때": 1,
        })
    elif segment == "comparer":
        age = pick({"18-24세": 3, "25-34세": 5, "35-44세": 2, "45세 이상": 1})
        job = pick({"학생": 3, "직장인": 4, "프리랜서": 2, "그 외": 1})
        device = pick({"스마트폰": 4, "PC": 4, "태블릿": 1})
        freq = pick({"주 1회 미만": 1, "주 1-2회": 4, "주 3회 이상": 3})
        service = pick({"넷플릭스": 3, "왓챠": 3, "티빙": 2, "극장 또는 기타": 1, "아직 정하지 않음": 1})
        info = pick({"장르": 1, "줄거리": 2, "평점": 5, "개봉연도": 2, "출연진": 1})
        ease, detail, trust, ret = scale(2, 4), scale(1, 3), scale(1, 3), scale(2, 4)
        save = pick({"저장하고 나중에 다시 본다": 2, "저장하지만 잘 다시 보지 않는다": 3, "저장하지 않는다": 2})
        friction = pick({
            "특별히 막힌 순간은 없었다": 1,
            "무엇을 검색할지 정할 때": 2,
            "목록에서 하나를 고를 때": 4,
            "상세 정보를 볼 때": 4,
            "저장하거나 다시 찾을 때": 1,
        })
    else:
        age = pick({"18-24세": 2, "25-34세": 4, "35-44세": 3, "45세 이상": 1})
        job = pick({"학생": 2, "직장인": 4, "프리랜서": 2, "그 외": 1})
        device = pick({"스마트폰": 5, "PC": 2, "태블릿": 2})
        freq = pick({"주 1회 미만": 3, "주 1-2회": 4, "주 3회 이상": 1})
        service = pick({"넷플릭스": 4, "왓챠": 2, "티빙": 1, "극장 또는 기타": 2, "아직 정하지 않음": 1})
        info = pick({"장르": 3, "줄거리": 3, "평점": 1, "개봉연도": 1, "출연진": 2})
        ease, detail, trust, ret = scale(3, 5), scale(3, 5), scale(3, 5), scale(2, 4)
        save = pick({"저장하고 나중에 다시 본다": 2, "저장하지만 잘 다시 보지 않는다": 5, "저장하지 않는다": 1})
        friction = pick({
            "특별히 막힌 순간은 없었다": 1,
            "무엇을 검색할지 정할 때": 1,
            "목록에서 하나를 고를 때": 1,
            "상세 정보를 볼 때": 1,
            "저장하거나 다시 찾을 때": 6,
        })
    rows.append({
        "respondent_id": f"S{i:03d}",
        "data_type": "synthetic",
        "segment_for_generation": segment,
        "age_group": age,
        "occupation": job,
        "device": device,
        "frequency": freq,
        "primary_service": service,
        "important_info": info,
        "ease_find": ease,
        "detail_sufficiency": detail,
        "rating_trust": trust,
        "save_behavior": save,
        "friction": friction,
        "return_intent": ret,
    })

by_seg = defaultdict(list)
for r in rows:
    by_seg[r["segment_for_generation"]].append(r["respondent_id"])

selected = (
    by_seg["satisfied"][:3]
    + by_seg["comparer"][:3]
    + by_seg["saver"][:2]
)
selected_rows = {r["respondent_id"]: r for r in rows if r["respondent_id"] in selected}

names = {
    selected[0]: "민서",
    selected[1]: "지훈",
    selected[2]: "하은",
    selected[3]: "도윤",
    selected[4]: "서연",
    selected[5]: "유진",
    selected[6]: "하늘",
    selected[7]: "다은",
}


def answers(r):
    seg = r["segment_for_generation"]
    device = r["device"]
    service = r["primary_service"]
    info = r["important_info"]
    freq = r["frequency"]
    eu = particle(device, ("으로", "로"))
    eul = particle(info, ("을", "를"))
    eul_dev = particle(device, ("을", "를"))
    a = {}

    if service == "아직 정하지 않음":
        a["IQ01"] = (
            f"보통 {device}{eu} 앱을 열어 두고, 어디서 볼지는 나중에 정한다. "
            f"최근에는 {freq} 정도로 목록을 훑고, 먼저 {info}{eul} 본다."
        )
    elif service == "극장 또는 기타":
        a["IQ01"] = (
            f"{device}{eu} 상영 일정이나 예매 화면을 먼저 연다. "
            f"빈도는 {freq}이고, 후보를 좁힐 때 {info}{eul} 먼저 확인한다."
        )
    else:
        a["IQ01"] = (
            f"{device}{eu} {service}를 연 뒤 홈이나 검색으로 들어간다. "
            f"빈도는 {freq}이고, 먼저 {info}{eul} 본다."
        )

    a["IQ02"] = (
        f"후보가 세 개 이상이면 {info}{eul} 기준으로 하나씩 지운다. "
        f"마지막 두 개만 남으면 짧은 줄거리와 평점을 다시 대조한다."
    )

    if info == "출연진":
        a["IQ03"] = "출연진은 꼭 보고, 긴 제작 노트나 수상 이력은 없어도 고를 수 있다."
    elif info == "평점":
        a["IQ03"] = "평점과 짧은 한줄 요약은 꼭 보고, 긴 리뷰 전문은 없어도 된다."
    elif info == "줄거리":
        a["IQ03"] = "꼭 보는 정보는 줄거리이다. 출연진 전체 목록은 없어도 고를 수 있다."
    elif info == "장르":
        a["IQ03"] = "장르와 러닝타임은 꼭 보고, 제작사 정보는 없어도 된다."
    else:
        a["IQ03"] = f"꼭 보는 정보는 {info}이다. 세부 제작 노트는 없어도 고를 수 있다."

    if r["save_behavior"] == "저장하고 나중에 다시 본다":
        a["IQ04"] = "관심 영화는 저장해 두고, 주말에 그 목록을 다시 연다."
    elif r["save_behavior"] == "저장하지만 잘 다시 보지 않는다":
        a["IQ04"] = "일단 저장하지만, 나중에 그 목록에서 무엇을 저장했는지 다시 더듬게 된다."
    else:
        a["IQ04"] = "따로 저장하지 않고, 볼 때가 되면 다시 검색한다."

    if seg == "satisfied":
        a["IQ05"] = "장르가 먼저 보여서 후보를 빨리 좁힐 때 순조롭다고 느낀다."
        a["IQ06"] = "최근에는 길게 멈춘 장면이 없었다. 원하는 장르로 바로 들어갔다."
        a["IQ08"] = "조금만 둘러보고, 오늘 볼 영화가 바로 정해지는 상태."
    elif seg == "comparer":
        a["IQ05"] = "평점과 줄거리가 나란히 보일 때 비교가 짧아졌다."
        a["IQ06"] = "목록이나 상세에서 평점의 기준이 보이지 않으면 다른 앱을 연다."
        a["IQ08"] = "여러 후보의 평점과 줄거리를 한 화면에서 비교하고 확신이 드는 상태."
    else:
        a["IQ05"] = "저장한 영화가 목록 위에 남아 있을 때 다시 찾기가 쉬웠다."
        a["IQ06"] = "저장은 했는데 저장됐는지, 어디서 다시 보는지가 바로 안 보일 때 흐름이 길어진다."
        a["IQ08"] = "지금 안 봐도, 저장한 영화를 나중에 바로 이어서 고를 수 있는 상태."

    if service == "아직 정하지 않음":
        a["IQ07"] = f"주로 {device}{eul_dev} 쓰고, 여러 OTT 앱을 번갈아 연다."
    else:
        a["IQ07"] = f"주로 {device}{eul_dev} 쓰고, {service}를 함께 연다."
    return a


interviews = []
for n, rid in enumerate(selected, start=1):
    r = selected_rows[rid]
    ans = answers(r)
    for qid, q in QUESTIONS.items():
        interviews.append({
            "interview_id": f"I{n:03d}",
            "respondent_id": rid,
            "display_name_fictional": names[rid],
            "data_type": "synthetic_reconstruction",
            "segment_for_generation": r["segment_for_generation"],
            "question_id": qid,
            "question": q,
            "answer": ans[qid],
        })

DATA.mkdir(parents=True, exist_ok=True)
survey_fields = [
    "respondent_id", "data_type", "age_group", "occupation", "device", "frequency",
    "primary_service", "important_info", "ease_find", "detail_sufficiency",
    "rating_trust", "save_behavior", "friction", "return_intent",
]
with (DATA / "moviepick_survey_120.csv").open("w", newline="", encoding="utf-8-sig") as f:
    w = csv.DictWriter(f, fieldnames=survey_fields)
    w.writeheader()
    for r in rows:
        w.writerow({k: r[k] for k in survey_fields})

interview_fields = [
    "interview_id", "respondent_id", "display_name_fictional", "data_type",
    "question_id", "question", "answer",
]
with (DATA / "moviepick_interview_8.csv").open("w", newline="", encoding="utf-8-sig") as f:
    w = csv.DictWriter(f, fieldnames=interview_fields)
    w.writeheader()
    for row in interviews:
        w.writerow({k: row[k] for k in interview_fields})


def dist(key):
    c = Counter(r[key] for r in rows)
    return {k: {"n": c[k], "pct": round(c[k] / 120 * 100, 1)} for k in c}


def mean(key):
    return round(sum(r[key] for r in rows) / 120, 2)


def band(key, pred):
    n = sum(1 for r in rows if pred(r[key]))
    return {"n": n, "pct": round(n / 120 * 100, 1)}


age_freq = {}
for age in AGES:
    sub = [r for r in rows if r["age_group"] == age]
    c = Counter(r["frequency"] for r in sub)
    age_freq[age] = {"n": len(sub), **{k: c[k] for k in FREQS}}

# Validation
invalid_choice = []
for r in rows:
    for k, allowed in ALLOWED.items():
        if r[k] not in allowed:
            invalid_choice.append({"id": r["respondent_id"], "field": k, "value": r[k]})
scale_out = [
    {"id": r["respondent_id"], "field": k, "value": r[k]}
    for r in rows for k in SCALE_FIELDS
    if not isinstance(r[k], int) or r[k] < 1 or r[k] > 5
]
survey_ids = [r["respondent_id"] for r in rows]
expected_ids = [f"S{i:03d}" for i in range(1, 121)]
id_set_ok = survey_ids == expected_ids
interview_ids = sorted({row["interview_id"] for row in interviews})
interview_link_ok = all(
    row["respondent_id"] in {r["respondent_id"] for r in rows} for row in interviews
)
answers_per_person = Counter(row["interview_id"] for row in interviews)
qids_ok = all(
    sorted(row["question_id"] for row in interviews if row["interview_id"] == iid)
    == [f"IQ{i:02d}" for i in range(1, 9)]
    for iid in interview_ids
)

summary = {
    "survey_n": len(rows),
    "interview_rows": len(interviews),
    "interview_people": len(selected),
    "duplicate_survey_ids": len(survey_ids) - len(set(survey_ids)),
    "duplicate_interview_ids_people": len(interview_ids) - len(set(interview_ids)),
    "missing_survey_cells": sum(1 for r in rows for k in survey_fields if r[k] == "" or r[k] is None),
    "missing_interview_cells": sum(1 for r in interviews for k in interview_fields if r[k] == "" or r[k] is None),
    "invalid_choice_count": len(invalid_choice),
    "scale_out_of_range": len(scale_out),
    "survey_id_sequence_ok": id_set_ok,
    "interview_ids": interview_ids,
    "interview_link_ok": interview_link_ok,
    "answers_per_person": dict(answers_per_person),
    "question_set_ok": qids_ok,
    "means": {k: mean(k) for k in SCALE_FIELDS},
    "low_1_2": {k: band(k, lambda v: v <= 2) for k in SCALE_FIELDS},
    "high_4_5": {k: band(k, lambda v: v >= 4) for k in SCALE_FIELDS},
    "dist": {k: dist(k) for k in [
        "age_group", "occupation", "device", "frequency",
        "primary_service", "important_info", "save_behavior", "friction",
    ]},
    "age_freq": age_freq,
    "selected": [
        {
            "interview_id": f"I{n:03d}",
            "respondent_id": rid,
            "name": names[rid],
            "segment": selected_rows[rid]["segment_for_generation"],
        }
        for n, rid in enumerate(selected, start=1)
    ],
    "segment_counts": {k: len(v) for k, v in by_seg.items()},
}
(DATA / "_synthetic_summary.json").write_text(
    json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8"
)
print(json.dumps(summary, ensure_ascii=False, indent=2))
