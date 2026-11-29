(() => {
  const ATTENDANCE_KEY = 'pzs2_attendance_v1';
  const GRADES_KEY = 'pzs2_grades_v1';
  const PINS_KEY = 'pzs2_plan_pins_v1';
  const HIGHSCORE_KEY = 'pzs2_pizza_rush_best_v1';

  const GRADE_VALUES = [
    { label: '1', val: 1.0 },
    { label: '1+', val: 1.5 },
    { label: '2-', val: 1.75 },
    { label: '2', val: 2.0 },
    { label: '2+', val: 2.5 },
    { label: '3-', val: 2.75 },
    { label: '3', val: 3.0 },
    { label: '3+', val: 3.5 },
    { label: '4-', val: 3.75 },
    { label: '4', val: 4.0 },
    { label: '4+', val: 4.5 },
    { label: '5-', val: 4.75 },
    { label: '5', val: 5.0 },
    { label: '5+', val: 5.5 },
    { label: '6', val: 6.0 }
  ];

  let activeTab = 'attendance';
  let selectedGradeSubjectIdx = 0;
  let pendingGradeVal = '5';
  let pendingGradeWeight = 3;
  let targetAvgGoal = 4.75;
  let semesterWeeks = 18;
  let gameInstance = null;

  function esc(v) {
    return String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function loadJson(key, fallback) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || 'null');
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  function getPins() {
    const list = loadJson(PINS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function addPin(pin) {
    const list = getPins();
    list.unshift({
      id: `pin-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: Date.now(),
      done: false,
      ...pin
    });
    saveJson(PINS_KEY, list);
    window.dispatchEvent(new CustomEvent('rolbuda:pins-updated'));
  }

  function togglePinDone(id) {
    const list = getPins().map(p => p.id === id ? { ...p, done: !p.done } : p);
    saveJson(PINS_KEY, list);
    window.dispatchEvent(new CustomEvent('rolbuda:pins-updated'));
  }

  function deletePin(id) {
    const list = getPins().filter(p => p.id !== id);
    saveJson(PINS_KEY, list);
    window.dispatchEvent(new CustomEvent('rolbuda:pins-updated'));
  }

  function getPinsForSlot(className, dayName, lessonNr) {
    const normCls = String(className || '').toLowerCase().replace(/\s+/g, '');
    const normDay = String(dayName || '').toLowerCase();
    return getPins().filter(p =>
      !p.done &&
      String(p.className || '').toLowerCase().replace(/\s+/g, '') === normCls &&
      String(p.dayName || '').toLowerCase() === normDay &&
      Number(p.lessonNr) === Number(lessonNr)
    );
  }

  function extractWeeklySubjectsFromPlan(planData, group = 'all') {
    const core = window.RolbudaCore;
    if (!core || !Array.isArray(planData?.rows)) return [];
    const counts = new Map();

    planData.rows.slice(1).forEach(row => {
      if (!Array.isArray(row) || row.length < 3) return;
      for (let col = 2; col <= 6; col++) {
        const cell = row[col];
        const lines = (Array.isArray(cell) ? cell : String(cell || '').split(/\n+/))
          .map(s => String(s).trim())
          .filter(Boolean)
          .filter(line => {
            if (!group || group === 'all') return true;
            const m = line.match(/\b([1-3])\s*\/\s*([2-3])\b/);
            return !m || m[1] === String(group);
          });

        lines.forEach(line => {
          const p = core.parsePlanLine(line);
          if (!p) return;
          const name = p.subjectFull;
          counts.set(name, (counts.get(name) || 0) + 1);
        });
      }
    });

    return [...counts.entries()]
      .map(([name, weekly]) => ({
        name,
        weekly,
        elapsed: Math.max(weekly * 10, weekly),
        absent: Math.floor(weekly * 1.5)
      }))
      .sort((a, b) => b.weekly - a.weekly);
  }

  function loadAttendanceItems(planData, group) {
    const saved = loadJson(ATTENDANCE_KEY, null);
    if (Array.isArray(saved) && saved.length) return saved;
    const fromPlan = extractWeeklySubjectsFromPlan(planData, group);
    if (fromPlan.length) {
      saveJson(ATTENDANCE_KEY, fromPlan);
      return fromPlan;
    }
    return [
      { name: 'Programowanie aplikacji internetowych', weekly: 4, elapsed: 40, absent: 6 },
      { name: 'Matematyka', weekly: 3, elapsed: 30, absent: 5 },
      { name: 'Język polski', weekly: 3, elapsed: 30, absent: 4 },
      { name: 'Sieci komputerowe', weekly: 2, elapsed: 20, absent: 3 },
      { name: 'Historia', weekly: 1, elapsed: 11, absent: 4 }
    ];
  }

  function loadGradeSubjects(planData, group) {
    const saved = loadJson(GRADES_KEY, null);
    if (Array.isArray(saved) && saved.length) return saved;
    const fromPlan = extractWeeklySubjectsFromPlan(planData, group).slice(0, 8).map(s => ({
      name: s.name,
      grades: [
        { label: '4', val: 4.0, weight: 3 },
        { label: '5', val: 5.0, weight: 2 }
      ]
    }));
    if (fromPlan.length) {
      saveJson(GRADES_KEY, fromPlan);
      return fromPlan;
    }
    return [
      { name: 'Witryny i aplikacje internetowe', grades: [{ label: '5', val: 5, weight: 3 }, { label: '4+', val: 4.5, weight: 2 }] },
      { name: 'Matematyka', grades: [{ label: '3+', val: 3.5, weight: 3 }, { label: '4', val: 4, weight: 1 }] },
      { name: 'Język angielski', grades: [{ label: '5', val: 5, weight: 3 }, { label: '5-', val: 4.75, weight: 2 }] }
    ];
  }

  function computeWeightedAvg(grades) {
    if (!Array.isArray(grades) || !grades.length) return null;
    let sum = 0;
    let wSum = 0;
    grades.forEach(g => {
      const w = Number(g.weight) || 1;
      sum += Number(g.val) * w;
      wSum += w;
    });
    return wSum > 0 ? { avg: sum / wSum, weightSum: wSum, weightedPoints: sum } : null;
  }

  function suggestedPolishGrade(avg) {
    if (avg == null) return '—';
    if (avg >= 5.5) return '6 (celujący)';
    if (avg >= 4.75) return '5 (bardzo dobry)';
    if (avg >= 3.75) return '4 (dobry)';
    if (avg >= 2.75) return '3 (dostateczny)';
    if (avg >= 1.75) return '2 (dopuszczający)';
    return '1 (zagrożenie)';
  }

  function exportPlanToIcs(planData, className, group = 'all') {
    const core = window.RolbudaCore;
    if (!core || !Array.isArray(planData?.rows) || planData.rows.length < 2) return false;

    const now = core.getNow();
    const dayOfWeek = now.getDay();
    const diffToMonday = dayOfWeek === 0 ? 1 : (dayOfWeek === 6 ? 2 : 1 - dayOfWeek);
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday);

    const pad = n => String(n).padStart(2, '0');
    const formatIcsLocal = (d, hm) => {
      const [hh, mm] = String(hm || '08:00').split(':').map(Number);
      return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(hh || 8)}${pad(mm || 0)}00`;
    };

    const events = [];
    planData.rows.slice(1).forEach(row => {
      const nrMatch = String(Array.isArray(row[0]) ? row[0].join(' ') : row[0] || '').match(/\b(\d{1,2})\b/);
      if (!nrMatch) return;
      const nr = Number(nrMatch[1]);
      const bell = core.BELL_SCHEDULE.find(b => b.nr === nr);
      if (!bell) return;

      for (let wdIdx = 0; wdIdx < 5; wdIdx++) {
        const col = wdIdx + 2;
        const cell = row[col];
        const lines = (Array.isArray(cell) ? cell : String(cell || '').split(/\n+/))
          .map(s => String(s).trim())
          .filter(Boolean)
          .filter(line => {
            if (!group || group === 'all') return true;
            const m = line.match(/\b([1-3])\s*\/\s*([2-3])\b/);
            return !m || m[1] === String(group);
          });

        if (!lines.length) continue;
        const parsed = lines.map(l => core.parsePlanLine(l)).filter(Boolean);
        const dayDate = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + wdIdx);
        const summary = parsed.map(p => `${p.subjectFull}${p.room ? ` [s. ${p.room}]` : ''}`).join(' / ');
        const location = parsed.map(p => p.roomInfo ? `${p.roomInfo.building.name} (${p.room})` : '').filter(Boolean).join(', ') || 'PZS2 Pszczyna, Szymanowskiego 12';
        const desc = parsed.map(p => `Przedmiot: ${p.subjectFull} | Nauczyciel: ${p.teacherCode || '-'} | Grupa: ${p.group || 'cała'}`).join('\\n');

        events.push([
          'BEGIN:VEVENT',
          `UID:rolbuda-${className}-${wdIdx}-${nr}-${Date.now()}@rolbuda.pl`,
          `DTSTAMP:${formatIcsLocal(now, '08:00')}Z`,
          `DTSTART:${formatIcsLocal(dayDate, bell.start)}`,
          `DTEND:${formatIcsLocal(dayDate, bell.end)}`,
          'RRULE:FREQ=WEEKLY;COUNT=16',
          `SUMMARY:${summary.replace(/[,;]/g, ' ')}`,
          `LOCATION:${location.replace(/[,;]/g, ' ')}`,
          `DESCRIPTION:${desc}`,
          'END:VEVENT'
        ].join('\r\n'));
      }
    });

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Rolbuda PZS2 Pszczyna//Plan Lekcji 2.0//PL',
      'CALSCALE:GREGORIAN',
      ...events,
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `plan-${String(className || 'rolbuda').toLowerCase()}-grupa-${group}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return true;
  }

  function renderAttendanceTab(planData, group) {
    const items = loadAttendanceItems(planData, group);
    let totalElapsed = 0;
    let totalAbsent = 0;
    items.forEach(i => {
      totalElapsed += Number(i.elapsed) || 0;
      totalAbsent += Number(i.absent) || 0;
    });
    const overallPct = totalElapsed > 0 ? Math.round(((totalElapsed - totalAbsent) / totalElapsed) * 1000) / 10 : 100;

    return `
      <div class="toolkit-pane">
        <div class="toolkit-pane-head">
          <div>
            <h4>Kalkulator Frekwencji i Bezpiecznego Progu 50%+</h4>
            <p>Symuluj obecności z każdego przedmiotu, sprawdzaj ile godzin możesz jeszcze opuścić w semestrze (${semesterWeeks} tyg.) i chroń się przed NKL.</p>
          </div>
          <div class="toolkit-head-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-att-sync-plan>🔄 Wczytaj przedmioty z planu klasy</button>
            <span class="att-overall-pill ${overallPct < 55 ? 'danger' : overallPct < 75 ? 'warn' : 'ok'}">Łącznie: ${overallPct}%</span>
          </div>
        </div>

        <div class="att-grid">
          ${items.map((item, idx) => {
            const elapsed = Math.max(1, Number(item.elapsed) || 1);
            const absent = Math.max(0, Math.min(elapsed, Number(item.absent) || 0));
            const present = elapsed - absent;
            const pct = Math.round((present / elapsed) * 1000) / 10;
            const semTotal = Math.max(elapsed, (Number(item.weekly) || 1) * semesterWeeks);
            const maxAbsentSem = Math.floor((semTotal - 1) / 2);
            const remainingSkipSem = maxAbsentSem - absent;
            const currentBuffer = present - absent - 1;

            let advice = '';
            if (pct <= 50) {
              const needed = absent - present + 1;
              advice = `🚨 Poniżej progu klasyfikacji! Musisz być na min. ${needed} kolejnych lekcjach z rzędu.`;
            } else if (currentBuffer <= 1) {
              advice = `⚠️ Na styk teraz (bufor: ${Math.max(0, currentBuffer)}h). W skali semestru zostało ${Math.max(0, remainingSkipSem)}h limitu.`;
            } else {
              advice = `✅ Teraz bezpiecznie (+${currentBuffer}h nad 50%). Do końca semestru limit nieobecności: jeszcze ${Math.max(0, remainingSkipSem)}h z ${semTotal}h.`;
            }

            return `
              <article class="att-card ${pct <= 50 ? 'att-danger' : pct < 65 ? 'att-warn' : ''}">
                <div class="att-card-top">
                  <div>
                    <strong>${esc(item.name)}</strong>
                    <small>${item.weekly || 1}h/tydz. · odbyło się ${elapsed}h · nieobecności: ${absent}h</small>
                  </div>
                  <span class="att-pct-badge">${pct}%</span>
                </div>
                <div class="att-bar">
                  <div class="att-bar-fill" style="width:${Math.min(100, Math.max(0, pct))}%"></div>
                  <div class="att-bar-threshold" title="Próg klasyfikacji 50%"></div>
                </div>
                <div class="att-advice">${esc(advice)}</div>
                <div class="att-controls">
                  <button type="button" class="chip-btn" data-att-act="present" data-idx="${idx}">+1h Obecność</button>
                  <button type="button" class="chip-btn chip-btn-warn" data-att-act="absent" data-idx="${idx}">+1h Nieobecność</button>
                  <button type="button" class="chip-btn" data-att-act="undo-abs" data-idx="${idx}">-1h Nieob.</button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderGradesTab(planData, group) {
    const subjects = loadGradeSubjects(planData, group);
    if (selectedGradeSubjectIdx >= subjects.length) selectedGradeSubjectIdx = 0;
    const active = subjects[selectedGradeSubjectIdx] || subjects[0];
    const calc = active ? computeWeightedAvg(active.grades) : null;

    const allAvgs = subjects.map(s => computeWeightedAvg(s.grades)?.avg).filter(v => v != null);
    const schoolAvg = allAvgs.length ? (allAvgs.reduce((a, b) => a + b, 0) / allAvgs.length) : 0;

    let rescueText = 'Dodaj oceny, aby policzyć symulację ratunkową.';
    if (calc) {
      if (calc.avg >= targetAvgGoal) {
        rescueText = `🎯 Cel osiągnięty! Masz średnią ${calc.avg.toFixed(2)} (próg docelowy: ${targetAvgGoal.toFixed(2)}).`;
      } else {
        const weight = 3;
        const testGrade = 5.0;
        if (testGrade <= targetAvgGoal) {
          const neededSixes = Math.ceil((targetAvgGoal * calc.weightSum - calc.weightedPoints) / ((6.0 - targetAvgGoal) * weight));
          rescueText = `Aby dobić do ${targetAvgGoal.toFixed(2)}, potrzebujesz ok. ${Math.max(1, neededSixes)} ocen 6 (waga 3).`;
        } else {
          const neededFives = Math.ceil((targetAvgGoal * calc.weightSum - calc.weightedPoints) / ((5.0 - targetAvgGoal) * weight));
          rescueText = `💡 Aby podciągnąć średnią z ${calc.avg.toFixed(2)} na ${targetAvgGoal.toFixed(2)}, potrzebujesz ${Math.max(1, neededFives)}× piątki z wagi 3.`;
        }
      }
    }

    return `
      <div class="toolkit-pane">
        <div class="toolkit-pane-head">
          <div>
            <h4>Symulator Średniej Ważonej PZS2 (system VULCAN)</h4>
            <p>Testuj wpływ sprawdzianów i odpowiedzi zanim wpadną do e-dziennika. Średnia z przedmiotów: <strong>${schoolAvg ? schoolAvg.toFixed(2) : '—'}</strong> ${schoolAvg >= 4.75 ? '🏅 Pasek!' : ''}</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-grades-sync-plan>🔄 Załaduj przedmioty z planu</button>
        </div>

        <div class="grades-layout">
          <div class="grades-subject-list">
            ${subjects.map((s, idx) => {
              const c = computeWeightedAvg(s.grades);
              return `
                <button type="button" class="grade-subj-btn ${idx === selectedGradeSubjectIdx ? 'active' : ''}" data-grade-subj="${idx}">
                  <span>${esc(s.name)}</span>
                  <strong>${c ? c.avg.toFixed(2) : '—'}</strong>
                </button>
              `;
            }).join('')}
          </div>

          ${active ? `
            <div class="grades-workspace">
              <div class="grades-summary-banner">
                <div>
                  <span class="radar-kicker">${esc(active.name)}</span>
                  <h4>Średnia ważona: ${calc ? calc.avg.toFixed(2) : '—'}</h4>
                  <p>Proponowana ocena: <strong>${esc(suggestedPolishGrade(calc?.avg))}</strong></p>
                </div>
                <div class="goal-picker">
                  <label>Cel średniej:</label>
                  <select class="radar-select" data-grade-goal>
                    <option value="1.75" ${targetAvgGoal === 1.75 ? 'selected' : ''}>1.75 (na 2)</option>
                    <option value="2.75" ${targetAvgGoal === 2.75 ? 'selected' : ''}>2.75 (na 3)</option>
                    <option value="3.75" ${targetAvgGoal === 3.75 ? 'selected' : ''}>3.75 (na 4)</option>
                    <option value="4.75" ${targetAvgGoal === 4.75 ? 'selected' : ''}>4.75 (na 5)</option>
                  </select>
                </div>
              </div>

              <div class="rescue-box">${esc(rescueText)}</div>

              <div class="current-grades-pills">
                ${active.grades.length ? active.grades.map((g, gIdx) => `
                  <button type="button" class="grade-chip w-${g.weight}" data-remove-grade="${gIdx}" title="Kliknij, aby usunąć ocenę">
                    <strong>${esc(g.label)}</strong>
                    <small>waga ${g.weight} ✕</small>
                  </button>
                `).join('') : `<span class="muted-note">Brak ocen — dodaj pierwszą poniżej.</span>`}
              </div>

              <div class="grade-adder-bar">
                <select class="radar-select" data-new-grade-val>
                  ${GRADE_VALUES.map(gv => `<option value="${gv.label}" ${gv.label === pendingGradeVal ? 'selected' : ''}>Ocena ${gv.label} (${gv.val})</option>`).join('')}
                </select>
                <select class="radar-select" data-new-grade-weight>
                  ${[1, 2, 3, 4, 5].map(w => `<option value="${w}" ${w === pendingGradeWeight ? 'selected' : ''}>Waga ${w} ${w === 3 ? '(Sprawdzian)' : w === 2 ? '(Kartkówka/Odp.)' : w === 1 ? '(Aktywność)' : '(Projekt/Egz.)'}</option>`).join('')}
                </select>
                <button type="button" class="btn btn-primary btn-sm" data-add-grade-btn>+ Dodaj ocenę</button>
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  function renderPinsTab(className) {
    const pins = getPins();
    const weekdays = ['poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek'];

    return `
      <div class="toolkit-pane">
        <div class="toolkit-pane-head">
          <div>
            <h4>Terminarz Klasowy i Przypinki w Planie Lekcji</h4>
            <p>Przypnij sprawdzian, kartkówkę, projekt INF.03 albo strój na basen — znacznik pojawi się bezpośrednio na kafelku lekcji w Twoim planie!</p>
          </div>
        </div>

        <form class="pin-add-form" data-pin-form>
          <select class="radar-select" name="type">
            <option value="Sprawdzian">🔥 Sprawdzian</option>
            <option value="Kartkówka">📝 Kartkówka</option>
            <option value="Projekt / Lab">💻 Projekt / Lab</option>
            <option value="Zadanie">📘 Zadanie domowe</option>
            <option value="Basen / WF">🏊 Strój Basen / WF</option>
          </select>
          <select class="radar-select" name="dayName">
            ${weekdays.map(d => `<option value="${d}">${d.charAt(0).toUpperCase() + d.slice(1)}</option>`).join('')}
          </select>
          <select class="radar-select" name="lessonNr">
            ${Array.from({ length: 10 }, (_, i) => `<option value="${i}" ${i === 3 ? 'selected' : ''}>Lekcja ${i}</option>`).join('')}
          </select>
          <input type="text" class="radar-search-input" name="note" placeholder="Np. Bazy danych SQL JOINy / przynieść czepek..." required maxlength="90" />
          <button type="submit" class="btn btn-primary btn-sm">Przypnij do planu (${esc(className || '4Ti')})</button>
        </form>

        <div class="pins-list">
          ${pins.length ? pins.map(p => `
            <div class="pin-row ${p.done ? 'is-done' : ''}">
              <button type="button" class="pin-check" data-pin-toggle="${esc(p.id)}">${p.done ? '✓' : ''}</button>
              <div class="pin-body">
                <strong>${esc(p.type)} · ${esc(p.className || 'Klasa')} · ${esc(p.dayName)} lek. ${esc(p.lessonNr)}</strong>
                <span>${esc(p.note)}</span>
              </div>
              <button type="button" class="chip-btn" data-pin-del="${esc(p.id)}">Usuń</button>
            </div>
          `).join('') : `<div class="sub-empty">Brak przypiętych wpisów. Możesz dodać wpis powyżej albo kliknąć dowolną lekcję w Planie Lekcji!</div>`}
        </div>
      </div>
    `;
  }

  function renderCountdownsTab(planData, className, group) {
    const core = window.RolbudaCore;
    const milestones = core ? core.getUpcomingMilestones() : [];

    return `
      <div class="toolkit-pane">
        <div class="toolkit-pane-head">
          <div>
            <h4>Zegar Odliczań Szkolnych 2026/2027 i Eksport Kalendarza</h4>
            <p>Najważniejsze daty dla uczniów PZS2 Pszczyna oraz eksport Twojego planu lekcji do telefonu (.ics).</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-export-ics>📅 Pobierz plan ${esc(className || '')} do Kalendarza (.ics)</button>
        </div>

        <div class="milestones-grid">
          ${milestones.map(m => `
            <article class="milestone-card cat-${esc(m.category)}">
              <div class="milestone-icon">${m.icon}</div>
              <div class="milestone-info">
                <strong>${esc(m.title)}</strong>
                <p>${esc(m.subtitle)}</p>
              </div>
              <div class="milestone-counter">
                <span>${m.days <= 0 ? 'DZIŚ!' : `${m.days} dni`}</span>
                <small>${new Date(m.targetMs).toLocaleDateString('pl-PL', { day: '2-digit', month: 'short', year: 'numeric' })}</small>
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderArcadeTab(className) {
    const best = Number(localStorage.getItem(HIGHSCORE_KEY) || 0);
    return `
      <div class="toolkit-pane arcade-pane">
        <div class="toolkit-pane-head">
          <div>
            <h4>🍕 ROLNICZOK: PIZZA RUSH — Mini-gra Przerwowa 4Ti</h4>
            <p>Masz 15-minutową przerwę pod PZS2! Zbieraj ciepłą pizzę 🍕 i tokeny INF.03 💻 między Głównym a Internatem i222k, unikaj niezapowiedzianych kartkówek 📄! Sterowanie: <strong>WASD / Strzałki</strong> lub <strong>dotyk na ekranie</strong>.</p>
          </div>
          <div class="arcade-score-hud">
            <span>Rekord (${esc(className || '4Ti')}): <strong id="pizzaBestScore">${best}</strong> pkt</span>
            <button type="button" class="btn btn-primary btn-sm" id="pizzaStartBtn">▶ Start / Restart</button>
          </div>
        </div>

        <div class="arcade-stage-wrap">
          <canvas id="pizzaRushCanvas" width="760" height="320"></canvas>
          <div class="arcade-touch-hint">Dotknij lub przeciągnij palcem po planszy na telefonie · Spacja = Sprint do i222k</div>
        </div>
      </div>
    `;
  }

  function startPizzaRushGame() {
    if (gameInstance && gameInstance.stop) gameInstance.stop();
    const canvas = document.getElementById('pizzaRushCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const bestEl = document.getElementById('pizzaBestScore');

    let running = true;
    let rafId = 0;
    let score = 0;
    let combo = 1;
    let timeLeft = 45;
    let gameOver = false;
    let lastTs = performance.now();

    const player = { x: 380, y: 245, r: 16, vx: 0, vy: 0, speed: 255, sprint: 100 };
    const keys = new Set();
    let pointerTarget = null;
    const items = [];
    const hazards = [];
    const particles = [];

    function spawnItem() {
      const kindRoll = Math.random();
      const kind = kindRoll > 0.78 ? 'inf03' : kindRoll > 0.58 ? 'energy' : 'pizza';
      items.push({
        x: 40 + Math.random() * (canvas.width - 80),
        y: -20,
        vy: 85 + Math.random() * 75,
        r: 14,
        kind,
        emoji: kind === 'inf03' ? '💻' : kind === 'energy' ? '⚡' : '🍕',
        pts: kind === 'inf03' ? 35 : kind === 'energy' ? 20 : 15
      });
    }

    function spawnHazard() {
      hazards.push({
        x: 30 + Math.random() * (canvas.width - 60),
        y: -24,
        vx: (Math.random() - 0.5) * 70,
        vy: 115 + Math.random() * 95 + Math.min(90, score * 0.25),
        r: 14,
        emoji: Math.random() > 0.4 ? '📄' : '⏰'
      });
    }

    function burst(x, y, color) {
      for (let i = 0; i < 10; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 40 + Math.random() * 110;
        particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45, color });
      }
    }

    const onKeyDown = e => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        if (document.activeElement?.tagName !== 'INPUT') e.preventDefault();
      }
      keys.add(e.key.toLowerCase());
    };
    const onKeyUp = e => keys.delete(e.key.toLowerCase());

    const updatePointer = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      pointerTarget = {
        x: ((clientX - rect.left) / rect.width) * canvas.width,
        y: ((clientY - rect.top) / rect.height) * canvas.height
      };
    };

    const onPointerDown = e => {
      if (gameOver) {
        startPizzaRushGame();
        return;
      }
      updatePointer(e.clientX, e.clientY);
    };
    const onPointerMove = e => {
      if (e.buttons > 0 || e.pointerType === 'touch') updatePointer(e.clientX, e.clientY);
    };
    const onPointerUp = () => { pointerTarget = null; };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    let spawnTimer = 0;
    let hazardTimer = 0;

    function loop(ts) {
      if (!running) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (!gameOver) {
        timeLeft -= dt;
        if (timeLeft <= 0) {
          timeLeft = 0;
          gameOver = true;
          window.RolbudaCore?.playSynth('bell');
        }

        const sprinting = keys.has(' ') && player.sprint > 5;
        if (sprinting) player.sprint = Math.max(0, player.sprint - 45 * dt);
        else player.sprint = Math.min(100, player.sprint + 22 * dt);
        const spd = player.speed * (sprinting ? 1.55 : 1);

        let dx = 0;
        let dy = 0;
        if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
        if (keys.has('arrowright') || keys.has('d')) dx += 1;
        if (keys.has('arrowup') || keys.has('w')) dy -= 1;
        if (keys.has('arrowdown') || keys.has('s')) dy += 1;

        if (pointerTarget) {
          const pdx = pointerTarget.x - player.x;
          const pdy = pointerTarget.y - player.y;
          const dist = Math.hypot(pdx, pdy);
          if (dist > 6) {
            dx = pdx / dist;
            dy = pdy / dist;
          }
        } else if (dx || dy) {
          const len = Math.hypot(dx, dy);
          dx /= len;
          dy /= len;
        }

        player.x = Math.max(24, Math.min(canvas.width - 24, player.x + dx * spd * dt));
        player.y = Math.max(44, Math.min(canvas.height - 24, player.y + dy * spd * dt));

        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnItem();
          spawnTimer = 0.55;
        }

        hazardTimer -= dt;
        if (hazardTimer <= 0) {
          spawnHazard();
          hazardTimer = Math.max(0.32, 0.78 - score * 0.001);
        }

        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i];
          it.y += it.vy * dt;
          if (Math.hypot(it.x - player.x, it.y - player.y) < it.r + player.r) {
            score += Math.round(it.pts * combo);
            combo = Math.min(5, +(combo + 0.25).toFixed(2));
            if (it.kind === 'energy') player.sprint = 100;
            burst(it.x, it.y, '#38bdf8');
            window.RolbudaCore?.playSynth('success');
            items.splice(i, 1);
            const prevBest = Number(localStorage.getItem(HIGHSCORE_KEY) || 0);
            if (score > prevBest) {
              localStorage.setItem(HIGHSCORE_KEY, String(score));
              if (bestEl) bestEl.textContent = String(score);
            }
            continue;
          }
          if (it.y > canvas.height + 30) {
            combo = 1;
            items.splice(i, 1);
          }
        }

        for (let i = hazards.length - 1; i >= 0; i--) {
          const hz = hazards[i];
          hz.x += hz.vx * dt;
          hz.y += hz.vy * dt;
          if (hz.x < 20 || hz.x > canvas.width - 20) hz.vx *= -1;
          if (Math.hypot(hz.x - player.x, hz.y - player.y) < hz.r + player.r - 3) {
            burst(player.x, player.y, '#f43f5e');
            combo = 1;
            timeLeft = Math.max(0, timeLeft - 6);
            hazards.splice(i, 1);
            window.RolbudaCore?.playSynth('tap');
            if (timeLeft <= 0) gameOver = true;
            continue;
          }
          if (hz.y > canvas.height + 30) hazards.splice(i, 1);
        }

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt;
          if (p.life <= 0) particles.splice(i, 1);
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#0b1526');
      grad.addColorStop(1, '#13233d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < canvas.width; gx += 38) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, canvas.height); ctx.stroke();
      }
      for (let gy = 0; gy < canvas.height; gy += 38) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(canvas.width, gy); ctx.stroke();
      }

      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.fillRect(14, canvas.height - 46, 130, 32);
      ctx.fillStyle = 'rgba(129, 140, 248, 0.16)';
      ctx.fillRect(canvas.width - 154, canvas.height - 46, 140, 32);
      ctx.fillStyle = '#93c5fd';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.fillText('🏫 GŁÓWNY 31k', 26, canvas.height - 26);
      ctx.fillText('🏢 INTERNAT i222k', canvas.width - 142, canvas.height - 26);

      ctx.font = '22px system-ui, Apple Color Emoji, Segoe UI Emoji';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      items.forEach(it => ctx.fillText(it.emoji, it.x, it.y));
      hazards.forEach(hz => ctx.fillText(hz.emoji, hz.x, hz.y));

      particles.forEach(p => {
        ctx.globalAlpha = Math.max(0, p.life * 2);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      ctx.beginPath();
      ctx.arc(player.x, player.y, player.r + 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
      ctx.fill();
      ctx.font = '24px system-ui, Apple Color Emoji, Segoe UI Emoji';
      ctx.fillText('🧑‍💻', player.x, player.y);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillText(`Wynik: ${score} pkt   ·   Combo: x${combo.toFixed(1)}`, 18, 22);
      ctx.textAlign = 'right';
      ctx.fillStyle = timeLeft < 10 ? '#fda4af' : '#7dd3fc';
      ctx.fillText(`Dzwonek za: ${timeLeft.toFixed(1)}s   ·   Sprint: ${Math.round(player.sprint)}%`, canvas.width - 18, 22);

      if (gameOver) {
        ctx.fillStyle = 'rgba(7, 12, 22, 0.82)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 26px system-ui, sans-serif';
        ctx.fillText('🔔 DZWONEK NA LEKCJĘ!', canvas.width / 2, canvas.height / 2 - 26);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 17px system-ui, sans-serif';
        ctx.fillText(`Zdobyto ${score} pkt na długiej przerwie!`, canvas.width / 2, canvas.height / 2 + 8);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '14px system-ui, sans-serif';
        ctx.fillText('Kliknij planszę lub przycisk Start, aby zagrać kolejną przerwę', canvas.width / 2, canvas.height / 2 + 38);
      }

      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);

    gameInstance = {
      stop() {
        running = false;
        cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('pointerup', onPointerUp);
      }
    };
  }

  function renderToolkitMount(container, ctx = {}) {
    if (!container) return;
    if (activeTab !== 'arcade' && gameInstance) {
      gameInstance.stop();
      gameInstance = null;
    }

    const { planData = null, className = '4Ti', group = 'all' } = ctx;
    const pinsCount = getPins().filter(p => !p.done).length;

    container.innerHTML = `
      <div class="toolkit-shell">
        <div class="toolkit-tabs pill-group">
          <button type="button" class="pill-btn pill-btn-lg ${activeTab === 'attendance' ? 'active' : ''}" data-tk-tab="attendance">
            🛡️ Frekwencja 50%+
          </button>
          <button type="button" class="pill-btn pill-btn-lg ${activeTab === 'grades' ? 'active' : ''}" data-tk-tab="grades">
            📊 Średnia Ważona
          </button>
          <button type="button" class="pill-btn pill-btn-lg ${activeTab === 'pins' ? 'active' : ''}" data-tk-tab="pins">
            📌 Sprawdziany i Przypinki ${pinsCount ? `(${pinsCount})` : ''}
          </button>
          <button type="button" class="pill-btn pill-btn-lg ${activeTab === 'countdowns' ? 'active' : ''}" data-tk-tab="countdowns">
            ⏳ Odliczania i Eksport .ics
          </button>
          <button type="button" class="pill-btn pill-btn-lg ${activeTab === 'exam' ? 'active' : ''}" data-tk-tab="exam">
            🎓 Egzaminator CKE i 4Ti Lab
          </button>
          <button type="button" class="pill-btn pill-btn-lg ${activeTab === 'arcade' ? 'active' : ''}" data-tk-tab="arcade">
            🍕 Przerwa 4Ti (Gra)
          </button>
        </div>

        <div class="toolkit-content">
          ${activeTab === 'attendance'
            ? renderAttendanceTab(planData, group)
            : activeTab === 'grades'
              ? renderGradesTab(planData, group)
              : activeTab === 'pins'
                ? renderPinsTab(className)
                : activeTab === 'countdowns'
                  ? renderCountdownsTab(planData, className, group)
                  : activeTab === 'exam'
                    ? '<div id="examBenchMount"></div>'
                    : renderArcadeTab(className)
          }
        </div>
      </div>
    `;

    bindToolkitEvents(container, ctx);
    if (activeTab === 'exam') {
      const mount = container.querySelector('#examBenchMount');
      if (mount && window.RolbudaExamLab) {
        window.RolbudaExamLab.renderExamBench(mount);
      }
    }
    if (activeTab === 'arcade') {
      startPizzaRushGame();
    }
  }

  function bindToolkitEvents(container, ctx) {
    const rerender = () => {
      window.RolbudaCore?.playSynth('tap');
      renderToolkitMount(container, ctx);
    };

    container.querySelectorAll('[data-tk-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tkTab;
        rerender();
      });
    });

    const syncAttBtn = container.querySelector('[data-att-sync-plan]');
    if (syncAttBtn) {
      syncAttBtn.addEventListener('click', () => {
        const fresh = extractWeeklySubjectsFromPlan(ctx.planData, ctx.group);
        if (fresh.length) {
          saveJson(ATTENDANCE_KEY, fresh);
          rerender();
        }
      });
    }

    container.querySelectorAll('[data-att-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        const items = loadAttendanceItems(ctx.planData, ctx.group);
        const idx = Number(btn.dataset.idx);
        const act = btn.dataset.attAct;
        const item = items[idx];
        if (!item) return;
        if (act === 'present') item.elapsed = (Number(item.elapsed) || 0) + 1;
        else if (act === 'absent') {
          item.elapsed = (Number(item.elapsed) || 0) + 1;
          item.absent = (Number(item.absent) || 0) + 1;
        } else if (act === 'undo-abs' && item.absent > 0) {
          item.absent = Math.max(0, Number(item.absent) - 1);
          item.elapsed = Math.max(1, Number(item.elapsed) - 1);
        }
        saveJson(ATTENDANCE_KEY, items);
        rerender();
      });
    });

    const syncGradesBtn = container.querySelector('[data-grades-sync-plan]');
    if (syncGradesBtn) {
      syncGradesBtn.addEventListener('click', () => {
        localStorage.removeItem(GRADES_KEY);
        selectedGradeSubjectIdx = 0;
        rerender();
      });
    }

    container.querySelectorAll('[data-grade-subj]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedGradeSubjectIdx = Number(btn.dataset.gradeSubj);
        rerender();
      });
    });

    const goalSel = container.querySelector('[data-grade-goal]');
    if (goalSel) {
      goalSel.addEventListener('change', () => {
        targetAvgGoal = Number(goalSel.value);
        rerender();
      });
    }

    const gValSel = container.querySelector('[data-new-grade-val]');
    if (gValSel) gValSel.addEventListener('change', () => { pendingGradeVal = gValSel.value; });

    const gWeightSel = container.querySelector('[data-new-grade-weight]');
    if (gWeightSel) gWeightSel.addEventListener('change', () => { pendingGradeWeight = Number(gWeightSel.value); });

    const addGradeBtn = container.querySelector('[data-add-grade-btn]');
    if (addGradeBtn) {
      addGradeBtn.addEventListener('click', () => {
        const subjects = loadGradeSubjects(ctx.planData, ctx.group);
        const subj = subjects[selectedGradeSubjectIdx];
        const found = GRADE_VALUES.find(g => g.label === pendingGradeVal) || GRADE_VALUES[12];
        if (subj) {
          subj.grades.push({ label: found.label, val: found.val, weight: pendingGradeWeight });
          saveJson(GRADES_KEY, subjects);
          rerender();
        }
      });
    }

    container.querySelectorAll('[data-remove-grade]').forEach(btn => {
      btn.addEventListener('click', () => {
        const subjects = loadGradeSubjects(ctx.planData, ctx.group);
        const subj = subjects[selectedGradeSubjectIdx];
        const gIdx = Number(btn.dataset.removeGrade);
        if (subj && subj.grades[gIdx]) {
          subj.grades.splice(gIdx, 1);
          saveJson(GRADES_KEY, subjects);
          rerender();
        }
      });
    });

    const pinForm = container.querySelector('[data-pin-form]');
    if (pinForm) {
      pinForm.addEventListener('submit', e => {
        e.preventDefault();
        const fd = new FormData(pinForm);
        const note = String(fd.get('note') || '').trim();
        if (!note) return;
        addPin({
          className: ctx.className || '4Ti',
          type: String(fd.get('type') || 'Sprawdzian'),
          dayName: String(fd.get('dayName') || 'poniedziałek'),
          lessonNr: Number(fd.get('lessonNr') || 1),
          note
        });
        rerender();
      });
    }

    container.querySelectorAll('[data-pin-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        togglePinDone(btn.dataset.pinToggle);
        rerender();
      });
    });

    container.querySelectorAll('[data-pin-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        deletePin(btn.dataset.pinDel);
        rerender();
      });
    });

    const icsBtn = container.querySelector('[data-export-ics]');
    if (icsBtn) {
      icsBtn.addEventListener('click', () => {
        const ok = exportPlanToIcs(ctx.planData, ctx.className, ctx.group);
        if (!ok) alert('Wybierz najpierw klasę, aby wyeksportować jej plan lekcji.');
      });
    }

    const startPizzaBtn = container.querySelector('#pizzaStartBtn');
    if (startPizzaBtn) {
      startPizzaBtn.addEventListener('click', startPizzaRushGame);
    }
  }

  function openToolkitTab(tabName) {
    activeTab = tabName;
    const section = document.getElementById('narzedzia');
    if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  window.RolbudaToolkit = {
    getPins,
    addPin,
    deletePin,
    getPinsForSlot,
    exportPlanToIcs,
    renderToolkitMount,
    openToolkitTab
  };
})();
