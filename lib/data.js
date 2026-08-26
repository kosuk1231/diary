/* ═══════════════════════════════════════════════════════════
   데이터 모델과 계산 규칙

   이 파일만 Supabase 호출로 바꾸면 실제 서비스가 됩니다.
   화면(app/page.jsx)은 이 파일의 함수만 씁니다.

   주의 : 여기 나오는 이름·전화번호는 전부 가상입니다.
   ═══════════════════════════════════════════════════════════ */

/* ── 날짜는 항상 KST 기준, 문자열(YYYY-MM-DD)로만 다룬다 ──
   서버가 UTC면 아침에 쓴 일기가 전날로 기록됩니다.
   오류 메시지 없이 달성률만 틀리는 종류의 버그라 발견이 늦습니다.
   날짜 계산을 이 세 함수 밖에서 하지 마세요. */

export const kstToday = () => {
  const now = new Date();
  return new Date(now.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 10);
};

export const addDays = (s, n) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};

export const between = (s, a, b) => s >= a && s <= b;

export const dayList = (a, b) => {
  const out = [];
  for (let s = a; s <= b && out.length < 400; s = addDays(s, 1)) out.push(s);
  return out;
};

export const fmtK = (s) => {
  const [y, m, d] = s.split("-");
  return `${y}년 ${+m}월 ${+d}일`;
};

/* ── 참여 기관 ── */
export const ORGS = [
  { id: "o1", name: "명륜종합사회복지관", host: true },
  { id: "o2", name: "원주시청소년수련관" },
  { id: "o3", name: "원주신용협동조합" },
  { id: "o4", name: "강원의료복지사회적협동조합" },
  { id: "o5", name: "원주지속가능발전협의회" },
  { id: "o6", name: "플라워럼프" },
];

/* ── 설정 : 코드에 박아두면 안 되는 값들 ── */
export const SETTINGS0 = {
  applyFrom: "2026-09-01",
  applyTo: "2026-09-30",
  runFrom: "2026-10-01",
  runTo: "2026-10-30",
  capacity: 100,
  courses: [7, 14, 21, 28],
  actions: [
    "걷기로 탄소 다이어트하기",
    "화장지 대신 손수건 사용하기",
    "텀블러 쓰기",
    "목욕은 간단히, 양치컵 사용하기",
    "안 쓰는 콘센트 뽑기",
    "잔반 없이 식사하기",
    "일상에서 줍기 활동하기",
    "기타 나만의 탄소 줄이기 활동",
  ],
  requirePhoto: true,
  mode: "cumulative", // cumulative(기간 내 누적) | streak(연속)
};

/* ── 참가자 (가상 데이터) ──
   수집 항목은 네 가지로 끝냅니다.
   이름 · 전화번호 · 생년월일 6자리 · 소속기관
   주민번호는 절대, 주소와 이메일도 이 사업에 필요 없습니다. */
export const PEOPLE0 = [
  { id: "p1", org: "o1", name: "김순자", phone: "010-0100-1111", b6: "480315", days: 7 },
  { id: "p2", org: "o1", name: "박영호", phone: "010-0100-2222", b6: "510902", days: 14 },
  { id: "p3", org: "o1", name: "최말순", phone: "010-0100-3333", b6: "460127", days: 7 },
  { id: "p4", org: "o2", name: "정복순", phone: "010-0200-1111", b6: "530611", days: 28 },
  { id: "p5", org: "o2", name: "이강수", phone: "010-0200-2222", b6: "490420", days: 14 },
  { id: "p6", org: "o3", name: "한금자", phone: "010-0300-1111", b6: "441105", days: 7 },
  { id: "p7", org: "o3", name: "오태식", phone: "010-0300-2222", b6: "520718", days: 14 },
  { id: "p8", org: "o4", name: "윤분이", phone: "010-0400-1111", b6: "471230", days: 21 },
  { id: "p9", org: "o5", name: "서정희", phone: "010-0500-1111", b6: "500508", days: 7 },
  { id: "p10", org: "o6", name: "장복동", phone: "010-0600-1111", b6: "430922", days: 14 },
];

/* ── 기록 시드 : 네 가지 상태가 모두 나오도록 구성 ── */
export function seedEntries() {
  const pattern = {
    p1: [1, 2, 3, 4, 5, 6, 7], // 완주
    p2: [1, 2, 3, 5, 6, 7, 8],
    p3: [1, 2], // 3일 이상 미기록
    p4: [1, 2, 3, 4, 5, 6, 7, 8],
    p5: [1, 3, 4, 6, 7, 8],
    p6: [1, 2, 3, 4, 5, 6, 7], // 일기 완료 · 사진 미제출
    p7: [2, 3, 4],
    p8: [1, 2, 3, 4, 5],
    p9: [], // 시작 전
    p10: [1, 4, 5, 7, 8],
  };
  const withPhoto = new Set(["p1", "p4", "p8"]);
  const onPaper = { p3: [1, 2], p6: [4, 5, 6] };

  const out = [];
  let n = 0;
  for (const [pid, ds] of Object.entries(pattern)) {
    for (const d of ds) {
      const paper = (onPaper[pid] || []).includes(d);
      out.push({
        id: "e" + ++n,
        pid,
        date: addDays(SETTINGS0.runFrom, d - 1),
        actions: [0, 2, 4].slice(0, 2 + (d % 3)),
        text: paper
          ? "손수건을 챙겨 다녔고 저녁에는 콘센트를 뽑았다. 손으로 적은 것을 옮겨 적었다."
          : "오늘도 텀블러를 챙겨 나갔다. 걸어서 시장까지 다녀오니 기분이 좋았다.",
        source: paper ? "paper" : "online",
        photo: withPhoto.has(pid) && d === ds[0],
        verifiedBy: paper ? "명륜 담당자" : null,
      });
    }
  }
  return out;
}

/* ── 상태 계산 ──
   완주 = 일기 N건 AND (사진 필수면) 인증사진 1장 이상
   "일기 완료 · 사진 미제출"을 따로 두어야 담당자가 마지막에 사진을 받아낼 수 있습니다. */
export function statusOf(person, entries, st, today) {
  const inRange = entries.filter(
    (e) => e.pid === person.id && between(e.date, st.runFrom, st.runTo)
  );
  const dates = [...new Set(inRange.map((e) => e.date))].sort();

  let counted = dates.length;
  if (st.mode === "streak") {
    let best = 0, run = 0, prev = null;
    for (const d of dates) {
      run = prev && addDays(prev, 1) === d ? run + 1 : 1;
      best = Math.max(best, run);
      prev = d;
    }
    counted = best;
  }

  const photo = inRange.some((e) => e.photo);
  const diaryDone = counted >= person.days;

  let key = "pre";
  if (diaryDone && (!st.requirePhoto || photo)) key = "done";
  else if (diaryDone) key = "wait";
  else if (counted > 0) key = "run";

  const last = dates.length ? dates[dates.length - 1] : null;
  const gap = last ? Math.round((Date.parse(today) - Date.parse(last)) / 86400000) : null;

  return {
    key,
    counted,
    photo,
    dates,
    last,
    gap,
    pct: Math.min(100, Math.round((counted / person.days) * 100)),
  };
}

export const LABEL = {
  pre: "시작 전",
  run: "진행 중",
  wait: "일기 완료 · 사진 미제출",
  done: "완주",
};

export const CLS = { pre: "p-pre", run: "p-run", wait: "p-wait", done: "p-done" };

/* 목록에서는 가리고, 상세보기에서만 전체 번호를 보여줍니다. */
export const maskPhone = (p) => p.replace(/^(\d{3})-(\d{4})-(\d{4})$/, "$1-****-$3");
