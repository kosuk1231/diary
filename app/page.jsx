"use client";

import React, { useState } from "react";
import {
  ORGS, SETTINGS0, PEOPLE0, seedEntries,
  addDays, between, dayList, fmtK,
  statusOf, LABEL, CLS, maskPhone,
} from "@/lib/data";

/* ══════════════════════════════════════════════════════════
   참가자 — 로그인
   전화번호 + 생년월일 6자리.
   비밀번호를 전화번호 뒷자리로 두면 번호를 아는 사람이 누구나 일기를 엽니다.
   ══════════════════════════════════════════════════════════ */
function Login({ people, st, onIn }) {
  const [phone, setPhone] = useState("");
  const [b6, setB6] = useState("");
  const [msg, setMsg] = useState("");

  const go = () => {
    const digits = phone.replace(/\D/g, "");
    const hit = people.find((p) => p.phone.replace(/\D/g, "") === digits);
    if (!hit) {
      setMsg("신청 명단에 없는 번호입니다. 기관 담당자에게 문의해 주세요.");
      return;
    }
    if (hit.b6 !== b6.trim()) {
      setMsg("생년월일이 맞지 않습니다. 6자리로 입력해 주세요. 예) 1948년 3월 15일 → 480315");
      return;
    }
    setMsg("");
    onIn(hit.id);
  };

  const onKey = (e) => { if (e.key === "Enter") go(); };

  return (
    <div className="wrap narrow big">
      <div className="hd">
        <div>
          <div className="eyebrow">온기동행 · 감탄위크 마라톤</div>
          <h1 className="h1 serif">감탄일기 로그인</h1>
          <p className="sub">실천기간 {fmtK(st.runFrom)} ~ {fmtK(st.runTo)}</p>
        </div>
      </div>

      <div className="card">
        <label className="f" htmlFor="phone">휴대전화번호</label>
        <input id="phone" className="t mono" value={phone} onKeyDown={onKey}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="010-0000-0000" inputMode="tel" autoComplete="tel" />

        <label className="f" htmlFor="b6">생년월일 <span>6자리</span></label>
        <input id="b6" className="t mono" value={b6} onKeyDown={onKey}
          onChange={(e) => setB6(e.target.value)}
          placeholder="480315" inputMode="numeric" maxLength={6} />
        <p className="hint">1948년 3월 15일에 태어나셨다면 480315 로 적어 주세요.</p>

        {msg && <div className="err">{msg}</div>}
        <div style={{ height: 18 }} />
        <button className="btn wide" onClick={go}>로그인하기</button>
        <p className="hint" style={{ marginTop: 14 }}>
          로그인이 어려우시면 기관 담당자가 문자로 개인 링크를 다시 보내 드립니다.
        </p>
      </div>

      <div className="note" style={{ marginTop: 16 }}>
        <b>이전 방식과 달라진 점</b><br />
        비밀번호를 전화번호 뒷 4자리로 두면 번호를 아는 사람이 누구나 일기를 열 수 있습니다.
        생년월일은 전화번호에서 알아낼 수 없어 그 문제가 사라집니다.
      </div>

      <div className="note quiet" style={{ marginTop: 12 }}>
        <b>시연용 계정</b><br />
        <span className="mono">010-0100-1111 / 480315</span> — 김순자, 7일 코스 완주<br />
        <span className="mono">010-0300-1111 / 441105</span> — 한금자, 일기는 다 썼지만 사진 미제출<br />
        <span className="mono">010-0500-1111 / 500508</span> — 서정희, 아직 시작 전
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   도장판 — 온라인 기록과 종이 일기가 한 판에 섞여 보입니다
   ══════════════════════════════════════════════════════════ */
function StampCard({ person, entries, st, today }) {
  const days = dayList(st.runFrom, st.runTo);
  const byDate = {};
  for (const e of entries) if (e.pid === person.id) byDate[e.date] = e;

  return (
    <>
      <div className="stamp">
        {days.map((d) => {
          const e = byDate[d];
          const isToday = d === today;
          const past = d < today;
          const s = e
            ? (e.source === "paper" ? "off" : "on")
            : isToday ? "today" : past ? "miss" : "future";
          const title =
            fmtK(d) + (e ? (e.source === "paper" ? " · 종이 일기" : " · 온라인 기록") : "");
          return (
            <div key={d} className="cell" data-s={s} title={title}>
              <span className="d">{+d.slice(8)}</span>
              <span className="m">
                {e ? (e.source === "paper" ? "✎" : "✓") : isToday ? "오늘" : ""}
              </span>
              {e?.photo && <span className="pin" />}
            </div>
          );
        })}
      </div>
      <div className="legend">
        <span><i style={{ background: "var(--moss)" }} />온라인 기록</span>
        <span><i style={{ background: "#fff", border: "1.5px solid var(--moss)" }} />종이 일기 (✎)</span>
        <span><i style={{ background: "#fff", border: "1.5px solid #E7CFCB" }} />안 쓴 날</span>
        <span>
          <i style={{ background: "var(--persimmon)", borderRadius: "50%", width: 9, height: 9 }} />
          인증사진 있음
        </span>
      </div>
    </>
  );
}

function ParticipantHome({ person, entries, st, today, onWrite, onOut }) {
  const s = statusOf(person, entries, st, today);
  const org = ORGS.find((o) => o.id === person.org);
  const wroteToday = entries.some((e) => e.pid === person.id && e.date === today);
  const inRun = between(today, st.runFrom, st.runTo);

  return (
    <div className="wrap narrow big">
      <div className="hd">
        <div>
          <div className="eyebrow">{org?.name}</div>
          <h1 className="h1 serif">{person.name}님의 감탄위크</h1>
          <p className="sub">{person.days}일 코스 · {LABEL[s.key]}</p>
        </div>
        <button className="btn ghost sm" onClick={onOut}>로그아웃</button>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
          <b style={{ fontSize: 17 }}>{Math.min(s.counted, person.days)} / {person.days}일</b>
          <span style={{ color: "var(--ink2)", fontSize: 14 }}>{s.pct}%</span>
        </div>
        <div className="bar"><i style={{ width: s.pct + "%" }} /></div>

        {s.key === "wait" && (
          <div className="note" style={{ marginTop: 16 }}>
            <b>일기는 다 쓰셨습니다.</b> 완주를 위해 실천 인증사진 1장만 올려 주세요.
            얼굴이 나오지 않아도 괜찮습니다.
          </div>
        )}
        {s.key === "done" && (
          <div className="note ok" style={{ marginTop: 16 }}>
            <b>완주하셨습니다.</b> {person.days}일 기록과 인증사진이 모두 확인되었습니다.
          </div>
        )}
      </div>

      <div className="card">
        <div className="h2" style={{ marginTop: 0 }}>나의 도장판</div>
        <StampCard person={person} entries={entries} st={st} today={today} />
      </div>

      <div className="card">
        <div style={{ fontSize: 15, marginBottom: 12 }}>
          {!inRun ? "오늘은 실천기간이 아닙니다."
            : wroteToday
              ? <>오늘 <b>{fmtK(today)}</b> 기록을 남기셨습니다. 오늘 안에는 다시 고칠 수 있어요.</>
              : <>오늘 <b>{fmtK(today)}</b> 기록이 아직 없습니다.</>}
        </div>
        <button className="btn wide" disabled={!inRun} onClick={onWrite}>
          {wroteToday ? "오늘의 감탄일기 고치기" : "오늘의 감탄일기 쓰기"}
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   참가자 — 일기 작성 (같은 날짜는 1건으로 유지)
   ══════════════════════════════════════════════════════════ */
function DiaryForm({ person, entries, st, today, onSave, onBack }) {
  const prev = entries.find((e) => e.pid === person.id && e.date === today);
  const [picked, setPicked] = useState(prev?.actions ?? []);
  const [text, setText] = useState(prev?.text ?? "");
  const [photo, setPhoto] = useState(Boolean(prev?.photo));
  const nth = dayList(st.runFrom, today).length;
  const ok = picked.length > 0 && text.trim().length >= 10;

  const toggle = (i) =>
    setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));

  return (
    <div className="wrap narrow big">
      <div className="hd">
        <div>
          <div className="eyebrow">{nth}일차 · {fmtK(today)}</div>
          <h1 className="h1 serif">오늘의 감탄일기</h1>
        </div>
        <button className="btn ghost sm" onClick={onBack}>← 도장판으로</button>
      </div>

      <div className="card">
        <label className="f">오늘 실천한 행동 <span>하나 이상 골라 주세요</span></label>
        {st.actions.map((a, i) => (
          <button key={i} className="chk" data-on={picked.includes(i) ? 1 : 0}
            onClick={() => toggle(i)} aria-pressed={picked.includes(i)}>
            <span className="box">{picked.includes(i) ? "✓" : ""}</span>{a}
          </button>
        ))}

        <label className="f" htmlFor="diary">감탄일기 <span>10자 이상</span></label>
        <textarea id="diary" className="t" value={text} maxLength={500}
          onChange={(e) => setText(e.target.value)}
          placeholder="오늘 실천하며 느낀 것을 편하게 적어 주세요." />
        <p className="hint">{text.length}자 / 500자</p>

        <div className="divider" />
        <label className="f">실천 인증사진 <span>완주에 1장 필요합니다</span></label>
        <button className="chk" data-on={photo ? 1 : 0}
          onClick={() => setPhoto(!photo)} aria-pressed={photo}>
          <span className="box">{photo ? "✓" : ""}</span>
          {photo ? "사진을 올렸습니다" : "사진 고르기 (시연에서는 누르면 올린 것으로 처리됩니다)"}
        </button>
        <p className="hint">
          휴대폰 사진은 용량이 큽니다. 실제 구현에서는 올리기 전에 크기를 줄여야
          실패하지 않고, 저장 용량도 아낍니다.
        </p>

        {!ok && <div className="err">실천한 행동을 고르고, 일기를 10자 이상 적어 주세요.</div>}
        <div style={{ height: 16 }} />
        <button className="btn wide" disabled={!ok}
          onClick={() => onSave({ actions: picked, text: text.trim(), photo })}>
          오늘의 기록 저장하기
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   관리자 — 오늘 현황 (담당자가 매일 실제로 쓰는 화면)
   ══════════════════════════════════════════════════════════ */
function TodayView({ people, entries, st, today, scope }) {
  const list = people.map((p) => ({ p, s: statusOf(p, entries, st, today) }));
  const ids = new Set(people.map((p) => p.id));
  const yesterday = addDays(today, -1);
  const nYesterday = entries.filter((e) => e.date === yesterday && ids.has(e.pid)).length;
  const nToday = entries.filter((e) => e.date === today && ids.has(e.pid)).length;
  const stale = list.filter(({ s }) => s.key !== "done" && (s.gap === null || s.gap >= 3));
  const waiting = list.filter(({ s }) => s.key === "wait");

  return (
    <>
      <div className="row">
        <div className="stat"><div className="k">어제 기록</div><div className="v">{nYesterday}건</div></div>
        <div className="stat"><div className="k">오늘 기록</div><div className="v">{nToday}건</div></div>
        <div className="stat">
          <div className="k">3일 이상 안 쓴 분</div>
          <div className="v" style={{ color: stale.length ? "var(--clay)" : undefined }}>{stale.length}명</div>
        </div>
        <div className="stat">
          <div className="k">사진만 남은 분</div>
          <div className="v" style={{ color: waiting.length ? "var(--persimmon)" : undefined }}>{waiting.length}명</div>
        </div>
      </div>

      <div className="h2">지금 연락할 분 · 3일 이상 기록 없음</div>
      {stale.length === 0 ? (
        <div className="card empty">모두 최근에 기록을 남겼습니다.</div>
      ) : (
        <div className="tw">
          <table>
            <thead><tr><th>이름</th><th>기관</th><th>연락처</th><th>마지막 기록</th><th>진행</th></tr></thead>
            <tbody>
              {stale.map(({ p, s }) => (
                <tr key={p.id}>
                  <td><b>{p.name}</b></td>
                  <td>{ORGS.find((o) => o.id === p.org)?.name}</td>
                  <td className="mono">{p.phone}</td>
                  <td>{s.last ? `${fmtK(s.last)} (${s.gap}일 전)` : "아직 없음"}</td>
                  <td className="mono">{s.counted}/{p.days}일</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="hint">
        이 화면은 전화를 걸기 위한 명단이라 전체 번호를 보여줍니다.
        참가자 목록에서는 가려서 표시합니다.
      </p>

      {waiting.length > 0 && (
        <>
          <div className="h2">일기는 끝, 사진만 남은 분</div>
          <div className="card">
            <p style={{ margin: "0 0 12px", fontSize: 14, color: "var(--ink2)" }}>
              사진 1장만 받으면 완주 처리됩니다. 실천기간이 끝나기 전에 연락하세요.
            </p>
            <div className="chipset">
              {waiting.map(({ p }) => (
                <span key={p.id} className="chip">
                  {p.name} · <span className="mono">{p.phone}</span>
                </span>
              ))}
            </div>
          </div>
        </>
      )}

      <p className="hint" style={{ marginTop: 14 }}>보이는 범위 : {scope}</p>
    </>
  );
}

/* ══════════════════════════════════════════════════════════
   관리자 — 참가자 목록 (전화번호 기본 마스킹)
   ══════════════════════════════════════════════════════════ */
function ListView({ people, entries, st, today }) {
  const [q, setQ] = useState("");
  const [flt, setFlt] = useState("all");
  const [open, setOpen] = useState(null);

  const rows = people
    .map((p) => ({ p, s: statusOf(p, entries, st, today) }))
    .filter(({ p, s }) => {
      const hit = !q || p.name.includes(q) || p.phone.includes(q);
      return hit && (flt === "all" || s.key === flt);
    });

  return (
    <>
      <div className="card" style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <input className="t" style={{ flex: "2 1 200px", fontSize: 14, padding: "10px 12px" }}
          placeholder="이름 또는 전화번호 검색" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="t" style={{ flex: "1 1 150px", fontSize: 14, padding: "10px 12px" }}
          value={flt} onChange={(e) => setFlt(e.target.value)} aria-label="상태로 걸러보기">
          <option value="all">전체 상태</option>
          {Object.entries(LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button className="btn ghost sm">엑셀 내려받기</button>
      </div>

      <div style={{ height: 14 }} />
      <div className="tw">
        <table>
          <thead>
            <tr><th>이름</th><th>기관</th><th>코스</th><th>진행</th><th>상태</th><th>사진</th><th /></tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={7}><div className="empty">조건에 맞는 참가자가 없습니다.</div></td></tr>
            )}
            {rows.map(({ p, s }) => (
              <React.Fragment key={p.id}>
                <tr>
                  <td>
                    <b>{p.name}</b>
                    <div className="mono mask" style={{ fontSize: 12 }}>{maskPhone(p.phone)}</div>
                  </td>
                  <td>{ORGS.find((o) => o.id === p.org)?.name}</td>
                  <td className="mono">{p.days}일</td>
                  <td style={{ minWidth: 130 }}>
                    <div className="mono" style={{ fontSize: 12, marginBottom: 4 }}>{s.counted}/{p.days}일</div>
                    <div className="bar"><i style={{ width: s.pct + "%" }} /></div>
                  </td>
                  <td><span className={"pill " + CLS[s.key]}>{LABEL[s.key]}</span></td>
                  <td className="mono">{s.photo ? "있음" : "없음"}</td>
                  <td>
                    <button className="btn ghost sm" onClick={() => setOpen(open === p.id ? null : p.id)}>
                      {open === p.id ? "닫기" : "보기"}
                    </button>
                  </td>
                </tr>
                {open === p.id && (
                  <tr>
                    <td colSpan={7} style={{ background: "#F8FBF7" }}>
                      <div style={{ fontSize: 13, marginBottom: 10 }}>
                        연락처 <b className="mono">{p.phone}</b>
                        <span style={{ color: "var(--ink2)" }}> · 상세보기에서만 전체 번호를 보여줍니다</span>
                      </div>
                      <StampCard person={p} entries={entries} st={st} today={today} />
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ══════════════════════════════════════════════════════════
   관리자 — 종이 일기 입력
   원본 사진이 진본, 자동 인식은 초안, 확정은 사람이.
   ══════════════════════════════════════════════════════════ */
function PaperView({ people, entries, st, today, onSave, who }) {
  const [pid, setPid] = useState(people[0]?.id ?? "");
  const [date, setDate] = useState(today);
  const [draft, setDraft] = useState("");
  const [picked, setPicked] = useState([]);
  const [img, setImg] = useState(null);
  const [read, setRead] = useState(false);
  const [done, setDone] = useState("");

  const person = people.find((p) => p.id === pid);
  const dup = entries.find((e) => e.pid === pid && e.date === date);

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setImg({ name: f.name, url: URL.createObjectURL(f) });
    setRead(false);
    setDraft("");
    setDone("");
  };

  /* 실제 구현에서는 여기서 글씨 인식 API를 호출합니다.
     이 시연은 인식하지 않고, 검수 흐름만 보여줍니다. */
  const makeDraft = () => {
    setRead(true);
    setDraft("아침에 손수건을 챙겨 나갔다. 시장까지 걸어서 다녀왔고, 저녁에는 안 쓰는 콘센트를 뽑았다.");
    setPicked([0, 1, 4]);
  };

  const save = () => {
    onSave({
      pid, date, actions: picked, text: draft.trim(),
      source: "paper", photo: false, verifiedBy: who,
    });
    setDone(`${person?.name}님 ${fmtK(date)} 기록을 저장했습니다.`);
    setImg(null); setRead(false); setDraft(""); setPicked([]);
  };

  return (
    <>
      <div className="note">
        <b>원칙</b> — 올린 사진이 진본입니다. 자동 인식 결과는 초안일 뿐이고,
        저장은 담당자가 확인한 뒤에만 됩니다. 어르신 손글씨는 그럴싸하게 틀리는 경우가 있습니다.
      </div>

      <div style={{ height: 14 }} />
      <div className="row">
        <div className="card">
          <div className="h2" style={{ marginTop: 0 }}>1. 누가 · 언제 쓴 일기인가</div>
          <label className="f" htmlFor="who">참가자</label>
          <select id="who" className="t" value={pid} onChange={(e) => setPid(e.target.value)}>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({ORGS.find((o) => o.id === p.org)?.name} · {p.days}일)
              </option>
            ))}
          </select>

          <label className="f" htmlFor="when">날짜</label>
          <select id="when" className="t" value={date} onChange={(e) => setDate(e.target.value)}>
            {dayList(st.runFrom, st.runTo).map((d) => (
              <option key={d} value={d}>{fmtK(d)}</option>
            ))}
          </select>

          {dup && (
            <div className="err">
              이 날짜에 이미 기록이 있습니다. 저장하면 기존 내용을 덮어씁니다.
              같은 날짜는 항상 1건으로 유지됩니다.
            </div>
          )}
          <p className="hint" style={{ marginTop: 12 }}>
            종이 양식 위쪽에 참가자 코드나 QR을 인쇄해 두면 이 두 칸이 자동으로 채워집니다.
            그게 없으면 담당자가 100장을 하나하나 찍어야 합니다.
          </p>
        </div>

        <div className="card">
          <div className="h2" style={{ marginTop: 0 }}>2. 사진 올리기</div>
          <input type="file" accept="image/*" onChange={pickFile}
            style={{ fontSize: 14 }} aria-label="일기 사진 고르기" />
          {img && (
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 14 }}>
              <img className="thumb" src={img.url} alt="올린 일기 사진" />
              <div style={{ fontSize: 13 }}>
                <div style={{ wordBreak: "break-all" }}>{img.name}</div>
                <div style={{ color: "var(--ink2)", marginTop: 4 }}>
                  원본은 지우지 않고 함께 보관합니다.
                </div>
              </div>
            </div>
          )}
          {img && !read && (
            <>
              <div style={{ height: 14 }} />
              <button className="btn ghost wide" onClick={makeDraft}>글씨 읽어서 초안 만들기</button>
              <p className="hint">
                이 시연은 실제로 인식하지 않고, 예시 문장을 넣어 검수 흐름만 보여줍니다.
              </p>
            </>
          )}
          {!img && <p className="hint" style={{ marginTop: 12 }}>사진을 고르면 다음 단계가 열립니다.</p>}
        </div>
      </div>

      {read && (
        <div className="card">
          <div className="h2" style={{ marginTop: 0 }}>3. 담당자 확인 후 저장</div>
          <label className="f">실천한 행동 <span>체크박스는 손글씨보다 잘 읽힙니다</span></label>
          {st.actions.map((a, i) => (
            <button key={i} className="chk" data-on={picked.includes(i) ? 1 : 0}
              aria-pressed={picked.includes(i)}
              onClick={() => setPicked((p) => p.includes(i) ? p.filter((x) => x !== i) : [...p, i])}>
              <span className="box">{picked.includes(i) ? "✓" : ""}</span>{a}
            </button>
          ))}
          <label className="f" htmlFor="ocr">
            일기 내용 <span>인식 초안 — 사진과 대조해 고쳐 주세요</span>
          </label>
          <textarea id="ocr" className="t" value={draft} onChange={(e) => setDraft(e.target.value)} />
          <div style={{ height: 14 }} />
          <button className="btn" disabled={!draft.trim() || picked.length === 0} onClick={save}>
            확인했습니다 · 저장
          </button>
          <p className="hint">
            저장하면 기록에 <b>종이 일기</b>로 표시되고, 확인한 사람 이름이 남습니다.
          </p>
        </div>
      )}

      {done && <div className="note ok" style={{ marginTop: 14 }}>{done}</div>}
    </>
  );
}

/* ══════════════════════════════════════════════════════════
   주관기관 — 기관별 현황
   ══════════════════════════════════════════════════════════ */
function OrgStats({ people, entries, st, today }) {
  const rows = ORGS.map((o) => {
    const mine = people.filter((p) => p.org === o.id);
    const ss = mine.map((p) => statusOf(p, entries, st, today));
    const avg = ss.length ? Math.round(ss.reduce((a, s) => a + s.pct, 0) / ss.length) : 0;
    return {
      o, n: mine.length, avg,
      done: ss.filter((s) => s.key === "done").length,
      wait: ss.filter((s) => s.key === "wait").length,
      stale: ss.filter((s) => s.key !== "done" && (s.gap === null || s.gap >= 3)).length,
    };
  }).filter((r) => r.n > 0);

  const allDone = rows.reduce((a, r) => a + r.done, 0);
  const paper = entries.filter((e) => e.source === "paper").length;

  return (
    <>
      <div className="row">
        <div className="stat">
          <div className="k">참가자</div><div className="v">{people.length}명</div>
          <div className="hint">정원 {st.capacity}명 · 잔여 {st.capacity - people.length}명</div>
        </div>
        <div className="stat"><div className="k">완주</div><div className="v">{allDone}명</div></div>
        <div className="stat">
          <div className="k">전체 일기</div><div className="v">{entries.length}건</div>
          <div className="hint">종이 {paper}건 · 온라인 {entries.length - paper}건</div>
        </div>
        <div className="stat"><div className="k">참여 기관</div><div className="v">{rows.length}개</div></div>
      </div>

      <div className="h2">기관별 현황</div>
      <div className="tw">
        <table>
          <thead>
            <tr><th>기관</th><th>참가자</th><th>평균 달성률</th><th>완주</th><th>사진 대기</th><th>3일+ 미기록</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.o.id}>
                <td>
                  <b>{r.o.name}</b>
                  {r.o.host && <span className="pill p-run" style={{ marginLeft: 8 }}>주관</span>}
                </td>
                <td className="mono">{r.n}명</td>
                <td style={{ minWidth: 140 }}>
                  <div className="mono" style={{ fontSize: 12, marginBottom: 4 }}>{r.avg}%</div>
                  <div className="bar"><i style={{ width: r.avg + "%" }} /></div>
                </td>
                <td className="mono">{r.done}</td>
                <td className="mono" style={{ color: r.wait ? "var(--persimmon)" : undefined }}>{r.wait}</td>
                <td className="mono" style={{ color: r.stale ? "var(--clay)" : undefined }}>{r.stale}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint" style={{ marginTop: 12 }}>
        이 화면은 주관기관만 볼 수 있습니다. 기관 담당자에게는 자기 기관 행만 보입니다.
      </p>
    </>
  );
}

/* ══════════════════════════════════════════════════════════
   주관기관 — 기관 초대
   ══════════════════════════════════════════════════════════ */
function InviteView({ invites, onAdd }) {
  const [name, setName] = useState("");
  return (
    <>
      <div className="card">
        <div className="h2" style={{ marginTop: 0 }}>기관 초대링크 발급</div>
        <p className="sub" style={{ marginTop: 0 }}>
          링크를 받은 기관이 직접 가입하면 자기 기관 참가자만 보이는 계정이 만들어집니다.
          명륜이 계정을 하나하나 만들어 줄 필요가 없습니다.
        </p>
        <label className="f" htmlFor="orgname">기관 이름</label>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input id="orgname" className="t" style={{ flex: "2 1 220px" }} value={name}
            onChange={(e) => setName(e.target.value)} placeholder="예) 원주시립중앙도서관" />
          <button className="btn" disabled={!name.trim()}
            onClick={() => { onAdd(name.trim()); setName(""); }}>링크 만들기</button>
        </div>
      </div>

      {invites.length > 0 && (
        <>
          <div className="h2">발급한 링크</div>
          <div className="tw">
            <table>
              <thead><tr><th>기관</th><th>링크</th><th>상태</th></tr></thead>
              <tbody>
                {invites.map((iv) => (
                  <tr key={iv.token}>
                    <td><b>{iv.name}</b></td>
                    <td className="mono" style={{ fontSize: 12, wordBreak: "break-all" }}>
                      gamthan.app/join/{iv.token}
                    </td>
                    <td><span className="pill p-pre">가입 대기</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

/* ══════════════════════════════════════════════════════════
   주관기관 — 설정 (코드에 박혀 있으면 안 되는 값들)
   ══════════════════════════════════════════════════════════ */
function SettingsView({ st, setSt }) {
  const [d, setD] = useState(st);
  const [saved, setSaved] = useState(false);
  const up = (k, v) => { setD({ ...d, [k]: v }); setSaved(false); };
  const upAct = (i, v) => { const a = [...d.actions]; a[i] = v; up("actions", a); };

  return (
    <>
      <div className="note">
        <b>기간 연장과 정원 증원은 거의 반드시 생깁니다.</b> 이 값들이 코드에 박혀 있으면
        하필 담당자가 급할 때 개발자에게 전화를 해야 합니다.
      </div>

      <div style={{ height: 14 }} />
      <div className="row">
        <div className="card">
          <div className="h2" style={{ marginTop: 0 }}>기간과 정원</div>
          <label className="f">신청기간</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input className="t" type="date" value={d.applyFrom}
              onChange={(e) => up("applyFrom", e.target.value)} aria-label="신청 시작일" />
            <input className="t" type="date" value={d.applyTo}
              onChange={(e) => up("applyTo", e.target.value)} aria-label="신청 종료일" />
          </div>
          <label className="f">실천기간</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input className="t" type="date" value={d.runFrom}
              onChange={(e) => up("runFrom", e.target.value)} aria-label="실천 시작일" />
            <input className="t" type="date" value={d.runTo}
              onChange={(e) => up("runTo", e.target.value)} aria-label="실천 종료일" />
          </div>
          <label className="f">정원</label>
          <input className="t mono" type="number" min={1} value={d.capacity}
            onChange={(e) => up("capacity", Math.max(1, Number(e.target.value) || 1))} />
        </div>

        <div className="card">
          <div className="h2" style={{ marginTop: 0 }}>완주 기준</div>
          <label className="f">일수 계산 방식</label>
          <button className="chk" data-on={d.mode === "cumulative" ? 1 : 0}
            aria-pressed={d.mode === "cumulative"} onClick={() => up("mode", "cumulative")}>
            <span className="box">{d.mode === "cumulative" ? "✓" : ""}</span>
            기간 내 누적 — 하루 빠져도 이어집니다
          </button>
          <button className="chk" data-on={d.mode === "streak" ? 1 : 0}
            aria-pressed={d.mode === "streak"} onClick={() => up("mode", "streak")}>
            <span className="box">{d.mode === "streak" ? "✓" : ""}</span>
            연속 — 하루 빠지면 처음부터
          </button>
          <p className="hint">
            어르신 대상에서는 누적을 권합니다. 연속 조건은 하루 빠지면 포기하게 만듭니다.
          </p>

          <label className="f">인증사진</label>
          <button className="chk" data-on={d.requirePhoto ? 1 : 0}
            aria-pressed={d.requirePhoto} onClick={() => up("requirePhoto", !d.requirePhoto)}>
            <span className="box">{d.requirePhoto ? "✓" : ""}</span>
            완주에 사진 1장을 필수로 함
          </button>

          <label className="f">코스 <span>쉼표로 구분</span></label>
          <input className="t mono" value={d.courses.join(", ")}
            onChange={(e) => up("courses",
              e.target.value.split(",").map((n) => Number(n.trim())).filter(Boolean))} />
        </div>
      </div>

      <div className="card">
        <div className="h2" style={{ marginTop: 0 }}>실천항목</div>
        <p className="sub" style={{ marginTop: 0 }}>
          여기서 고치면 어르신 일기 화면에 바로 반영됩니다.
        </p>
        {d.actions.map((a, i) => (
          <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <input className="t" value={a} onChange={(e) => upAct(i, e.target.value)}
              aria-label={`실천항목 ${i + 1}`} />
            <button className="btn ghost sm"
              onClick={() => up("actions", d.actions.filter((_, j) => j !== i))}>삭제</button>
          </div>
        ))}
        <button className="btn ghost sm"
          onClick={() => up("actions", [...d.actions, "새 실천항목"])}>항목 추가</button>
      </div>

      <div style={{ marginTop: 16, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <button className="btn" onClick={() => { setSt(d); setSaved(true); }}>설정 저장하기</button>
        <button className="btn ghost" onClick={() => { setD(st); setSaved(false); }}>되돌리기</button>
        {saved && (
          <span style={{ color: "var(--moss)", fontWeight: 700, fontSize: 14 }}>저장했습니다.</span>
        )}
      </div>
    </>
  );
}

/* ══════════════════════════════════════════════════════════
   관리자 셸 — 권한에 따라 탭과 범위가 달라집니다
   ══════════════════════════════════════════════════════════ */
function AdminShell(props) {
  const { role, orgId, people, entries, st, setSt, today, onSavePaper, invites, onInvite } = props;
  const isHost = role === "host";
  const scoped = isHost ? people : people.filter((p) => p.org === orgId);
  const org = ORGS.find((o) => o.id === orgId);

  const tabs = isHost
    ? [["today", "오늘 현황"], ["list", "참가자"], ["paper", "종이 일기"],
       ["stats", "기관별 현황"], ["invite", "기관 초대"], ["set", "설정"]]
    : [["today", "오늘 현황"], ["list", "참가자"], ["paper", "종이 일기"]];

  const [tab, setTab] = useState("today");
  const cur = tabs.some(([k]) => k === tab) ? tab : "today";

  return (
    <div className="wrap">
      <div className="hd">
        <div>
          <div className="eyebrow">{isHost ? "주관기관 · 전체 관리" : "기관 담당자"}</div>
          <h1 className="h1 serif">{isHost ? "감탄위크 통합 현황" : org?.name}</h1>
          <p className="sub">
            기준일 {fmtK(today)} · {isHost
              ? "모든 기관을 볼 수 있습니다"
              : `${org?.name} 참가자 ${scoped.length}명만 보입니다`}
          </p>
        </div>
      </div>

      <div className="tabs" role="tablist">
        {tabs.map(([k, v]) => (
          <button key={k} className="tab" data-on={cur === k ? 1 : 0}
            role="tab" aria-selected={cur === k} onClick={() => setTab(k)}>{v}</button>
        ))}
      </div>

      {cur === "today" && (
        <TodayView people={scoped} entries={entries} st={st} today={today}
          scope={isHost ? "전체 기관" : `${org?.name} 소속 참가자만`} />
      )}
      {cur === "list" && <ListView people={scoped} entries={entries} st={st} today={today} />}
      {cur === "paper" && (
        <PaperView people={scoped} entries={entries} st={st} today={today}
          onSave={onSavePaper} who={isHost ? "주관기관 담당자" : `${org?.name} 담당자`} />
      )}
      {cur === "stats" && isHost && <OrgStats people={people} entries={entries} st={st} today={today} />}
      {cur === "invite" && isHost && <InviteView invites={invites} onAdd={onInvite} />}
      {cur === "set" && isHost && <SettingsView st={st} setSt={setSt} />}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   페이지
   ══════════════════════════════════════════════════════════ */
export default function Page() {
  const [st, setSt] = useState(SETTINGS0);
  const [people] = useState(PEOPLE0);
  const [entries, setEntries] = useState(seedEntries);
  const [today, setToday] = useState("2026-10-08");
  const [role, setRole] = useState("member");
  const [orgId, setOrgId] = useState("o1");
  const [me, setMe] = useState(null);
  const [writing, setWriting] = useState(false);
  const [invites, setInvites] = useState([]);

  /* 같은 날짜는 항상 1건 (upsert).
     실제 구현에서는 (participant_id, entry_date) 유니크 제약으로 DB가 보장해야 합니다. */
  const upsert = (row) =>
    setEntries((prev) => {
      const i = prev.findIndex((e) => e.pid === row.pid && e.date === row.date);
      if (i < 0) return [...prev, { ...row, id: "e" + Date.now() }];
      const next = [...prev];
      next[i] = { ...next[i], ...row };
      return next;
    });

  const reset = () => {
    setSt(SETTINGS0);
    setEntries(seedEntries());
    setToday("2026-10-08");
    setInvites([]);
    setMe(null);
    setWriting(false);
  };

  const person = people.find((p) => p.id === me);

  return (
    <>
      {/* 시연용 막대 — 실제 서비스에는 없습니다 */}
      <div className="pv">
        <b>시연</b>
        <div className="pv-seg" role="group" aria-label="역할 전환">
          {[["member", "참가자"], ["org", "기관 담당자"], ["host", "주관기관"]].map(([k, v]) => (
            <button key={k} data-on={role === k ? 1 : 0}
              onClick={() => { setRole(k); setWriting(false); }}>{v}</button>
          ))}
        </div>

        {role === "org" && (
          <select value={orgId} onChange={(e) => setOrgId(e.target.value)} aria-label="기관 선택">
            {ORGS.filter((o) => !o.host).concat(ORGS.filter((o) => o.host)).map((o) => (
              <option key={o.id} value={o.id}>{o.name}</option>
            ))}
          </select>
        )}

        <span className="pv-right">
          오늘 <b className="mono">{today}</b>
          <button onClick={() => setToday(addDays(today, -1))} aria-label="하루 전">−</button>
          <button onClick={() => setToday(addDays(today, 1))} aria-label="하루 후">+</button>
          <button onClick={reset}>처음으로</button>
        </span>
      </div>

      {role === "member" ? (
        !person ? (
          <Login people={people} st={st} onIn={setMe} />
        ) : writing ? (
          <DiaryForm person={person} entries={entries} st={st} today={today}
            onBack={() => setWriting(false)}
            onSave={(d) => {
              upsert({ pid: person.id, date: today, source: "online", verifiedBy: null, ...d });
              setWriting(false);
            }} />
        ) : (
          <ParticipantHome person={person} entries={entries} st={st} today={today}
            onWrite={() => setWriting(true)} onOut={() => setMe(null)} />
        )
      ) : (
        <AdminShell role={role} orgId={role === "host" ? null : orgId}
          people={people} entries={entries} st={st} setSt={setSt} today={today}
          onSavePaper={upsert} invites={invites}
          onInvite={(name) =>
            setInvites((v) => [...v, { name, token: Math.random().toString(36).slice(2, 10) }])} />
      )}

      <div className="foot">
        시연용 프로토타입입니다. 데이터는 브라우저 메모리에만 있고 새로고침하면 처음으로 돌아갑니다.
        화면의 이름과 전화번호는 모두 가상 데이터이며, 실제 참가자 정보가 아닙니다.<br />
        명륜종합사회복지관 × 온기동행 · 감탄위크 마라톤 개선안
      </div>
    </>
  );
}
