(() => {
  const MATRIX_CACHE_KEY = 'pzs2_school_matrix_v2';
  const MATRIX_TTL_MS = 6 * 60 * 60 * 1000;
  const PLAN_ENDPOINT = 'https://rolbuda.vercel.app/api/plan';
  const WEEKDAYS = ['poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek'];

  const state = {
    status: 'idle',
    loadedCount: 0,
    totalCount: 0,
    plansByClass: new Map(),
    roomsIndex: new Map(),
    teachersIndex: new Map(),
    teacherFullNames: new Map(),
    activeTab: 'campus',
    selectedDay: 'piątek',
    selectedLesson: 4,
    selectedBuildingFilter: 'all',
    selectedRoom: '',
    selectedTeacher: '',
    compareClassA: '',
    compareClassB: '',
    searchQuery: ''
  };

  function esc(v) {
    return String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function isNoiseRow(row) {
    const txt = (Array.isArray(row) ? row : [])
      .flatMap(c => Array.isArray(c) ? c : [c])
      .join(' ')
      .toLowerCase();
    return txt.includes('drukuj') || txt.includes('wygenerowano') || txt.includes('plan lekcji') || txt.includes('obowiązuje od');
  }

  function loadCachedMatrix() {
    try {
      const raw = JSON.parse(localStorage.getItem(MATRIX_CACHE_KEY) || 'null');
      if (!raw || !raw.plans || typeof raw.plans !== 'object') return null;
      return raw;
    } catch {
      return null;
    }
  }

  function saveCachedMatrix(plansObj) {
    try {
      localStorage.setItem(MATRIX_CACHE_KEY, JSON.stringify({
        savedAt: Date.now(),
        plans: plansObj
      }));
    } catch {}
  }

  function ingestPlan(classMeta, planData) {
    if (!classMeta?.name || !Array.isArray(planData?.rows)) return;
    const cleanRows = planData.rows.filter(r => Array.isArray(r) && r.length && !isNoiseRow(r));
    if (cleanRows.length < 2) return;
    state.plansByClass.set(classMeta.name, {
      id: classMeta.id,
      name: classMeta.name,
      validFrom: planData.validFrom || '',
      rows: cleanRows
    });
  }

  function rebuildIndices(subData) {
    state.roomsIndex.clear();
    state.teachersIndex.clear();
    state.teacherFullNames.clear();

    const core = window.RolbudaCore;
    if (!core) return;

    const allTeachersFromSubs = new Set();
    if (Array.isArray(subData?.teachers)) {
      subData.teachers.forEach(g => {
        if (g?.teacher) allTeachersFromSubs.add(String(g.teacher).replace(/\*/g, '').replace(/,+$/g, '').trim());
        (g?.entries || []).forEach(e => {
          if (e?.teacher) allTeachersFromSubs.add(String(e.teacher).replace(/\*/g, '').replace(/,+$/g, '').trim());
        });
      });
    }
    if (Array.isArray(subData?.absentTeachers)) {
      subData.absentTeachers.forEach(t => allTeachersFromSubs.add(String(t).trim()));
    }

    for (const [className, plan] of state.plansByClass.entries()) {
      const header = plan.rows[0] || [];
      const dayCols = {};
      WEEKDAYS.forEach((wd, idx) => {
        const found = header.findIndex(c => (Array.isArray(c) ? c.join(' ') : String(c || '')).toLowerCase().includes(wd));
        dayCols[wd] = found >= 0 ? found : idx + 2;
      });

      plan.rows.slice(1).forEach(row => {
        const nrMatch = String(Array.isArray(row[0]) ? row[0].join(' ') : row[0] || '').match(/\b(\d{1,2})\b/);
        if (!nrMatch) return;
        const nr = Number(nrMatch[1]);

        WEEKDAYS.forEach(wd => {
          const col = dayCols[wd];
          const cell = row[col];
          const lines = (Array.isArray(cell) ? cell : String(cell || '').split(/\n+/))
            .map(s => String(s).trim())
            .filter(Boolean);

          lines.forEach(line => {
            const parsed = core.parsePlanLine(line);
            if (!parsed) return;

            if (parsed.room && parsed.room !== '@') {
              const roomKey = parsed.room;
              if (!state.roomsIndex.has(roomKey)) {
                state.roomsIndex.set(roomKey, {
                  code: roomKey,
                  info: parsed.roomInfo,
                  slots: new Map()
                });
              }
              const rEntry = state.roomsIndex.get(roomKey);
              const sKey = `${wd}|${nr}`;
              if (!rEntry.slots.has(sKey)) rEntry.slots.set(sKey, []);
              rEntry.slots.get(sKey).push({
                className,
                lesson: nr,
                day: wd,
                subject: parsed.subjectFull,
                rawSubject: parsed.rawSubject,
                teacherCode: parsed.teacherCode,
                group: parsed.group
              });
            }

            if (parsed.teacherCode) {
              const tCode = parsed.teacherCode;
              if (!state.teachersIndex.has(tCode)) {
                const normTeacher = String(tCode).replace(/[-_]/g, '_').split('').map(ch => ch === '_' ? '_' : core.stripDiacritics(ch)).join('');
                state.teachersIndex.set(tCode, {
                  code: tCode,
                  norm: normTeacher,
                  slots: new Map(),
                  classes: new Set(),
                  subjects: new Set(),
                  rooms: new Set()
                });
              }
              const tEntry = state.teachersIndex.get(tCode);
              tEntry.classes.add(className);
              tEntry.subjects.add(parsed.subjectFull);
              if (parsed.room) tEntry.rooms.add(parsed.room);
              const sKey = `${wd}|${nr}`;
              if (!tEntry.slots.has(sKey)) tEntry.slots.set(sKey, []);
              tEntry.slots.get(sKey).push({
                className,
                lesson: nr,
                day: wd,
                subject: parsed.subjectFull,
                rawSubject: parsed.rawSubject,
                room: parsed.room,
                group: parsed.group
              });
            }
          });
        });
      });
    }

    allTeachersFromSubs.forEach(fullName => {
      const cands = core.getTeacherCodeCandidatesEnhanced(fullName);
      for (const cand of cands) {
        for (const [code, tObj] of state.teachersIndex.entries()) {
          if (tObj.norm === cand && !state.teacherFullNames.has(code)) {
            state.teacherFullNames.set(code, fullName);
            break;
          }
        }
      }
    });
  }

  async function hydrateSchoolMatrix(classesList, subData, onProgress) {
    if (!Array.isArray(classesList) || !classesList.length) return;
    state.totalCount = classesList.length;

    const seedPlans = window.RolbudaSeed?.PLANS_SEED || {};
    classesList.forEach(cls => {
      if (seedPlans[cls.id] && !state.plansByClass.has(cls.name)) {
        ingestPlan(cls, seedPlans[cls.id]);
      }
    });

    const cached = loadCachedMatrix();
    const now = Date.now();
    const isFresh = cached && (now - Number(cached.savedAt || 0) < MATRIX_TTL_MS);

    if (cached?.plans) {
      classesList.forEach(cls => {
        if (cached.plans[cls.name]) {
          ingestPlan(cls, cached.plans[cls.name]);
        }
      });
    }

    state.loadedCount = state.plansByClass.size;
    if (state.loadedCount > 0) {
      rebuildIndices(subData);
      if (onProgress) onProgress(state);
    }
    if (isFresh && state.loadedCount >= Math.min(classesList.length, 40)) {
      state.status = 'ready';
      if (onProgress) onProgress(state);
      return;
    }

    state.status = 'scanning';
    const plansSnapshot = cached?.plans ? { ...cached.plans } : {};
    const queue = classesList.filter(cls => !isFresh || !plansSnapshot[cls.name]);
    let cursor = 0;

    const worker = async () => {
      while (cursor < queue.length) {
        const idx = cursor++;
        const cls = queue[idx];
        try {
          const res = await fetch(`${PLAN_ENDPOINT}?class=${encodeURIComponent(cls.id)}`);
          if (res.ok) {
            const data = await res.json();
            plansSnapshot[cls.name] = data;
            ingestPlan(cls, data);
            state.loadedCount = state.plansByClass.size;
            if (state.loadedCount % 8 === 0 || state.loadedCount === classesList.length) {
              rebuildIndices(subData);
              if (onProgress) onProgress(state);
            }
          }
        } catch {}
      }
    };

    const workers = Array.from({ length: 6 }, () => worker());
    await Promise.all(workers);

    saveCachedMatrix(plansSnapshot);
    rebuildIndices(subData);
    state.status = state.plansByClass.size > 0 ? 'ready' : 'offline';
    if (onProgress) onProgress(state);
  }

  function syncTimeDefaults() {
    const core = window.RolbudaCore;
    if (!core) return;
    const bell = core.getBellState();
    if (WEEKDAYS.includes(bell.targetWeekday)) {
      state.selectedDay = bell.targetWeekday;
    }
    if (bell.currentLesson) {
      state.selectedLesson = bell.currentLesson.nr;
    } else if (bell.nextLesson) {
      state.selectedLesson = bell.nextLesson.nr;
    }
  }

  function getRoomsSnapshot(day, lesson, buildingFilter = 'all') {
    const sKey = `${day}|${lesson}`;
    const list = [];
    for (const [code, roomObj] of state.roomsIndex.entries()) {
      const bId = roomObj.info?.building?.id || 'main';
      if (buildingFilter !== 'all' && bId !== buildingFilter) continue;
      const occupants = roomObj.slots.get(sKey) || [];
      list.push({
        code,
        info: roomObj.info,
        isFree: occupants.length === 0,
        occupants
      });
    }
    list.sort((a, b) => {
      if (a.isFree !== b.isFree) return a.isFree ? -1 : 1;
      return a.code.localeCompare(b.code, 'pl', { numeric: true });
    });
    return list;
  }

  function buildCampusSvg(day, lesson) {
    const sKey = `${day}|${lesson}`;
    const checkRoom = (code) => {
      const r = state.roomsIndex.get(code);
      if (!r) return { exists: false, free: true, occ: [] };
      const occ = r.slots.get(sKey) || [];
      return { exists: true, free: occ.length === 0, occ };
    };

    const pickRoomsByBuilding = (bId, fallbackCodes) => {
      const found = [];
      for (const [code, r] of state.roomsIndex.entries()) {
        if (r.info?.building?.id === bId) found.push(code);
      }
      found.sort((a, b) => a.localeCompare(b, 'pl', { numeric: true }));
      return found.length ? found.slice(0, 14) : fallbackCodes;
    };

    const mainRooms = pickRoomsByBuilding('main', ['12', '15', '21', '24', '25k', '28', '30', '31k', '33', '39', '41k', '42', '52', '54']);
    const internatRooms = pickRoomsByBuilding('internat', ['i5', 'i8', 'i10', 'i15k', 'i108', 'i204', 'i213k', 'i218', 'i222k', 'i225k']);
    const sportRooms = [
      ...pickRoomsByBuilding('pool', ['B1', 'B2', 'B3']),
      ...pickRoomsByBuilding('gym', ['SG1', 'SG2', 'A2']),
      ...pickRoomsByBuilding('range', ['strz']),
      ...pickRoomsByBuilding('posir', ['posir1', 'posir2'])
    ].slice(0, 10);

    const renderRoomPills = (codes, startX, startY, cols, cellW, cellH) => {
      return codes.map((code, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = startX + col * (cellW + 8);
        const y = startY + row * (cellH + 8);
        const st = checkRoom(code);
        const isSelected = state.selectedRoom === code;
        const fill = isSelected
          ? 'rgba(56, 189, 248, 0.36)'
          : st.free
            ? 'rgba(16, 185, 129, 0.20)'
            : 'rgba(245, 158, 11, 0.22)';
        const stroke = isSelected
          ? '#38bdf8'
          : st.free
            ? '#10b981'
            : '#f59e0b';
        const subLabel = st.free ? 'WOLNA' : st.occ.map(o => o.className).join('/');
        return `
          <g class="campus-svg-room" data-campus-room="${esc(code)}" role="button" tabindex="0">
            <rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="${isSelected ? '2.4' : '1.3'}"/>
            <text x="${x + cellW / 2}" y="${y + 18}" text-anchor="middle" class="svg-room-code">${esc(code)}</text>
            <text x="${x + cellW / 2}" y="${y + 32}" text-anchor="middle" class="svg-room-sub">${esc(subLabel.slice(0, 9))}</text>
          </g>
        `;
      }).join('');
    };

    return `
      <svg viewBox="0 0 860 390" class="campus-blueprint-svg" aria-label="Interaktywny schemat kampusu PZS2 Pszczyna">
        <defs>
          <pattern id="blueprintGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" stroke-opacity="0.06" stroke-width="1"/>
          </pattern>
        </defs>
        <rect x="0" y="0" width="860" height="390" rx="22" fill="url(#blueprintGrid)"/>

        <path d="M 380 165 C 425 165, 435 135, 470 135" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="6 5" fill="none" opacity="0.65"/>
        <path d="M 240 278 C 240 315, 470 315, 520 295" stroke="#2dd4bf" stroke-width="2" stroke-dasharray="5 5" fill="none" opacity="0.55"/>

        <g>
          <rect x="20" y="22" width="365" height="252" rx="18" class="svg-zone-box"/>
          <text x="38" y="50" class="svg-zone-title">🏫 BUDYNEK GŁÓWNY · SZYMANOWSKIEGO 12</text>
          <text x="38" y="67" class="svg-zone-sub">Sale 12–55 · Pracownie IT (25k, 31k, 41k) · Biblioteka</text>
          ${renderRoomPills(mainRooms, 36, 82, 5, 60, 40)}
        </g>

        <g>
          <rect x="468" y="22" width="372" height="205" rx="18" class="svg-zone-box"/>
          <text x="486" y="50" class="svg-zone-title">🏢 INTERNAT · PRACOWNIE I LABY</text>
          <text x="486" y="67" class="svg-zone-sub">Sale i5–i225k · II piętro IT (i213k, i222k, i225k)</text>
          ${renderRoomPills(internatRooms, 484, 82, 5, 62, 40)}
        </g>

        <g>
          <rect x="468" y="242" width="372" height="128" rx="18" class="svg-zone-box"/>
          <text x="486" y="268" class="svg-zone-title">🏊 BASEN · SALE GIMN. · STRZELNICA · POSiR</text>
          ${renderRoomPills(sportRooms, 484, 280, 5, 62, 40)}
        </g>

        <g>
          <rect x="20" y="290" width="428" height="80" rx="18" class="svg-zone-box"/>
          <text x="38" y="318" class="svg-zone-title">🚌 PRZYSTANKI SZYMANOWSKIEGO 1 &amp; 2 + STREFA PRZERWY</text>
          <text x="38" y="340" class="svg-zone-sub">Dojście z Głównego ~3 min · z Internatu ~4 min · z POSiR ~6 min · 🍕 Trawnik przed wejściem</text>
          <circle cx="412" cy="328" r="16" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="1.5"/>
          <text x="412" y="333" text-anchor="middle" font-size="14">🍕</text>
        </g>
      </svg>
    `;
  }

  function renderRoomDetailModalInline(roomCode) {
    const r = state.roomsIndex.get(roomCode);
    if (!r) return '';
    const bellList = window.RolbudaCore?.BELL_SCHEDULE?.slice(0, 10) || [];

    return `
      <div class="radar-detail-card">
        <div class="radar-detail-head">
          <div>
            <span class="radar-kicker">${esc(r.info?.building?.icon || '🏫')} ${esc(r.info?.building?.name || 'Kampus')} · ${esc(r.info?.floor || '')}</span>
            <h4>Sala ${esc(r.code)} — pełny rozkład obłożenia</h4>
            <p>${esc(r.info?.type || '')}</p>
          </div>
          <button type="button" class="chip-btn" data-close-room-detail="1">Zamknij salę ✕</button>
        </div>
        <div class="mini-matrix-scroll">
          <table class="mini-matrix-table">
            <thead>
              <tr>
                <th>Lek.</th>
                ${WEEKDAYS.map(d => `<th>${esc(d.slice(0, 3).toUpperCase())}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${bellList.map(b => `
                <tr>
                  <td><strong>${b.nr}</strong><small>${b.start}</small></td>
                  ${WEEKDAYS.map(d => {
                    const occ = r.slots.get(`${d}|${b.nr}`) || [];
                    const isHighlighted = d === state.selectedDay && b.nr === state.selectedLesson;
                    if (!occ.length) {
                      return `<td class="mm-free ${isHighlighted ? 'mm-focus' : ''}">Wolna</td>`;
                    }
                    return `<td class="mm-busy ${isHighlighted ? 'mm-focus' : ''}">
                      ${occ.map(o => `<div><strong>${esc(o.className)}</strong> <span>${esc(o.teacherCode)}</span></div><small>${esc(o.rawSubject)}</small>`).join('')}
                    </td>`;
                  }).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderCampusTab() {
    const rooms = getRoomsSnapshot(state.selectedDay, state.selectedLesson, state.selectedBuildingFilter);
    const freeCount = rooms.filter(r => r.isFree).length;
    const busyCount = rooms.length - freeCount;
    const bellSlot = window.RolbudaCore?.BELL_SCHEDULE?.find(b => b.nr === state.selectedLesson);

    return `
      <div class="radar-Filter-bar">
        <div class="radar-filter-group">
          <label>Dzień</label>
          <div class="pill-group">
            ${WEEKDAYS.map(d => `
              <button type="button" class="pill-btn ${state.selectedDay === d ? 'active' : ''}" data-radar-day="${esc(d)}">
                ${esc(d.slice(0, 3).toUpperCase())}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="radar-filter-group">
          <label>Lekcja (${bellSlot ? `${bellSlot.start}–${bellSlot.end}` : ''})</label>
          <div class="pill-group">
            ${Array.from({ length: 10 }, (_, i) => `
              <button type="button" class="pill-btn ${state.selectedLesson === i ? 'active' : ''}" data-radar-lesson="${i}">
                ${i}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="radar-filter-group">
          <label>Strefa kampusu</label>
          <select class="radar-select" data-radar-building>
            <option value="all" ${state.selectedBuildingFilter === 'all' ? 'selected' : ''}>Cały kampus (${rooms.length})</option>
            <option value="main" ${state.selectedBuildingFilter === 'main' ? 'selected' : ''}>Budynek Główny</option>
            <option value="internat" ${state.selectedBuildingFilter === 'internat' ? 'selected' : ''}>Internat (i...)</option>
            <option value="pool" ${state.selectedBuildingFilter === 'pool' ? 'selected' : ''}>Basen (B1–B3)</option>
            <option value="gym" ${state.selectedBuildingFilter === 'gym' ? 'selected' : ''}>Sale Gimnastyczne</option>
            <option value="posir" ${state.selectedBuildingFilter === 'posir' ? 'selected' : ''}>Hala POSiR</option>
          </select>
        </div>
      </div>

      <div class="campus-blueprint-wrap">
        <div class="campus-legend">
          <span><i class="dot dot-free"></i> Wolne sale: <strong>${freeCount}</strong></span>
          <span><i class="dot dot-busy"></i> Zajęte sale: <strong>${busyCount}</strong></span>
          <span class="campus-hint">Kliknij dowolną salę na schemacie lub liście poniżej, aby otworzyć jej pełny plan tygodnia</span>
        </div>
        ${buildCampusSvg(state.selectedDay, state.selectedLesson)}
      </div>

      ${state.selectedRoom ? renderRoomDetailModalInline(state.selectedRoom) : ''}

      <div class="rooms-grid">
        ${rooms.slice(0, 32).map(r => `
          <button type="button" class="room-tile ${r.isFree ? 'is-free' : 'is-busy'} ${state.selectedRoom === r.code ? 'is-selected' : ''}" data-campus-room="${esc(r.code)}">
            <div class="room-tile-top">
              <strong>${esc(r.code)}</strong>
              <span class="room-status-pill">${r.isFree ? 'WOLNA' : r.occupants.map(o => o.className).join(', ')}</span>
            </div>
            <div class="room-tile-sub">${esc(r.info?.building?.short || '')} · ${esc(r.info?.floor || '')}</div>
            ${!r.isFree ? `<div class="room-tile-occ">${esc(r.occupants[0]?.subject || '')} (${esc(r.occupants[0]?.teacherCode || '')})</div>` : `<div class="room-tile-occ">Dostępna na lek. ${state.selectedLesson}</div>`}
          </button>
        `).join('')}
      </div>
    `;
  }

  function renderTeachersTab(absentTeachers = []) {
    const q = state.searchQuery.trim().toLowerCase();
    const sKey = `${state.selectedDay}|${state.selectedLesson}`;
    const absentNorms = new Set(absentTeachers.map(t => window.RolbudaCore?.stripDiacritics(t) || ''));

    const teachers = [...state.teachersIndex.values()].map(t => {
      const fullName = state.teacherFullNames.get(t.code) || '';
      const isAbsent = fullName
        ? absentNorms.has(window.RolbudaCore?.stripDiacritics(fullName) || '')
        : false;
      const nowSlots = t.slots.get(sKey) || [];
      return {
        ...t,
        fullName,
        isAbsent,
        nowSlots
      };
    }).filter(t => {
      if (!q) return true;
      return (
        t.code.toLowerCase().includes(q) ||
        t.fullName.toLowerCase().includes(q) ||
        [...t.subjects].some(s => s.toLowerCase().includes(q)) ||
        [...t.rooms].some(r => r.toLowerCase().includes(q))
      );
    }).sort((a, b) => a.code.localeCompare(b.code, 'pl'));

    const activeTeacher = state.selectedTeacher ? state.teachersIndex.get(state.selectedTeacher) : teachers[0];
    const activeFullName = activeTeacher ? (state.teacherFullNames.get(activeTeacher.code) || '') : '';
    const bellList = window.RolbudaCore?.BELL_SCHEDULE?.slice(0, 10) || [];

    return `
      <div class="radar-teacher-layout">
        <div class="teacher-sidebar">
          <input type="search" class="radar-search-input" data-teacher-search placeholder="Szukaj kodu (np. SL, MR, KR, PŁ), nazwiska lub przedmiotu..." value="${esc(state.searchQuery)}" />
          <div class="teacher-list-scroll">
            ${teachers.map(t => `
              <button type="button" class="teacher-row-btn ${(activeTeacher?.code === t.code) ? 'active' : ''}" data-select-teacher="${esc(t.code)}">
                <span class="teacher-code-badge ${t.isAbsent ? 'absent' : ''}">${esc(t.code)}</span>
                <div class="teacher-row-meta">
                  <strong>${esc(t.fullName || `Kod planu: ${t.code}`)}</strong>
                  <small>${esc([...t.subjects].slice(0, 2).join(' · ') || 'Nauczyciel PZS2')}</small>
                </div>
                <span class="teacher-now-tag ${t.isAbsent ? 'absent' : t.nowSlots.length ? 'busy' : 'free'}">
                  ${t.isAbsent ? 'Nieobecny' : t.nowSlots.length ? `s. ${esc(t.nowSlots[0].room || '—')} (${esc(t.nowSlots[0].className)})` : 'Okienko'}
                </span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="teacher-schedule-pane">
          ${activeTeacher ? `
            <div class="radar-detail-head">
              <div>
                <span class="radar-kicker">Rozkład nauczyciela we wszystkich 46 klasach</span>
                <h4>${esc(activeFullName ? `${activeFullName} (${activeTeacher.code})` : `Nauczyciel · kod ${activeTeacher.code}`)}</h4>
                <p>Przedmioty: ${esc([...activeTeacher.subjects].join(', '))} · Uczy klasy: ${esc([...activeTeacher.classes].sort().join(', '))}</p>
              </div>
            </div>
            <div class="mini-matrix-scroll">
              <table class="mini-matrix-table">
                <thead>
                  <tr>
                    <th>Lek.</th>
                    ${WEEKDAYS.map(d => `<th>${esc(d.slice(0, 3).toUpperCase())}</th>`).join('')}
                  </tr>
                </thead>
                <tbody>
                  ${bellList.map(b => `
                    <tr>
                      <td><strong>${b.nr}</strong><small>${b.start}</small></td>
                      ${WEEKDAYS.map(d => {
                        const slots = activeTeacher.slots.get(`${d}|${b.nr}`) || [];
                        if (!slots.length) return `<td class="mm-free">—</td>`;
                        return `<td class="mm-busy">
                          ${slots.map(s => `
                            <div>
                              <strong>${esc(s.className)}</strong>
                              ${s.room ? `<span class="mm-room-chip" data-jump-room="${esc(s.room)}">s. ${esc(s.room)}</span>` : ''}
                            </div>
                            <small>${esc(s.rawSubject)}${s.group ? ` (${esc(s.group)})` : ''}</small>
                          `).join('')}
                        </td>`;
                      }).join('')}
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : `<div class="sub-empty">Brak wyników wyszukiwania nauczyciela.</div>`}
        </div>
      </div>
    `;
  }

  function renderCompareTab(savedClassName) {
    const classNames = [...state.plansByClass.keys()].sort((a, b) => {
      const ga = parseInt(a, 10) || 99;
      const gb = parseInt(b, 10) || 99;
      return ga !== gb ? ga - gb : a.localeCompare(b, 'pl');
    });

    if (!state.compareClassA || !state.plansByClass.has(state.compareClassA)) {
      state.compareClassA = (savedClassName && state.plansByClass.has(savedClassName)) ? savedClassName : (classNames.find(c => c === '4Ti') || classNames[0] || '');
    }
    if (!state.compareClassB || !state.plansByClass.has(state.compareClassB)) {
      state.compareClassB = classNames.find(c => c !== state.compareClassA && c.startsWith('5T')) || classNames.find(c => c !== state.compareClassA) || state.compareClassA;
    }

    const planA = state.plansByClass.get(state.compareClassA);
    const planB = state.plansByClass.get(state.compareClassB);
    const core = window.RolbudaCore;
    const bellList = core?.BELL_SCHEDULE?.slice(0, 10) || [];

    const extractDayMap = (plan, wd) => {
      const map = new Map();
      if (!plan) return map;
      const hdr = plan.rows[0] || [];
      let col = hdr.findIndex(c => (Array.isArray(c) ? c.join(' ') : String(c || '')).toLowerCase().includes(wd));
      if (col < 0) col = WEEKDAYS.indexOf(wd) + 2;
      plan.rows.slice(1).forEach(r => {
        const m = String(Array.isArray(r[0]) ? r[0].join(' ') : r[0] || '').match(/\b(\d{1,2})\b/);
        if (!m) return;
        const nr = Number(m[1]);
        const cell = r[col];
        const lines = (Array.isArray(cell) ? cell : String(cell || '').split(/\n+/)).map(s => String(s).trim()).filter(Boolean);
        if (lines.length) map.set(nr, lines.map(l => core.parsePlanLine(l)).filter(Boolean));
      });
      return map;
    };

    const mapA = extractDayMap(planA, state.selectedDay);
    const mapB = extractDayMap(planB, state.selectedDay);

    const endA = Math.max(-1, ...mapA.keys());
    const endB = Math.max(-1, ...mapB.keys());
    let verdict = 'Obie klasy kończą o tej samej porze.';
    if (endA >= 0 && endB >= 0 && endA !== endB) {
      const winner = endA < endB ? state.compareClassA : state.compareClassB;
      const bellW = bellList.find(b => b.nr === Math.min(endA, endB));
      verdict = `🏆 ${winner} kończy wcześniej (po lek. ${Math.min(endA, endB)} o ${bellW?.end || ''})!`;
    }

    return `
      <div class="compare-controls">
        <div class="compare-pick">
          <label>Klasa A</label>
          <select class="radar-select" data-compare-a>
            ${classNames.map(c => `<option value="${esc(c)}" ${c === state.compareClassA ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
        </div>
        <div class="compare-vs">VS</div>
        <div class="compare-pick">
          <label>Klasa B (np. ziomek z innej klasy)</label>
          <select class="radar-select" data-compare-b>
            ${classNames.map(c => `<option value="${esc(c)}" ${c === state.compareClassB ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
        </div>
        <div class="compare-day-pills pill-group">
          ${WEEKDAYS.map(d => `
            <button type="button" class="pill-btn ${state.selectedDay === d ? 'active' : ''}" data-radar-day="${esc(d)}">
              ${esc(d.slice(0, 3).toUpperCase())}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="compare-verdict-banner">${esc(verdict)}</div>

      <div class="mini-matrix-scroll">
        <table class="mini-matrix-table compare-table">
          <thead>
            <tr>
              <th>Lekcja</th>
              <th>${esc(state.compareClassA)}</th>
              <th>Wspólny status na przerwie / lekcji</th>
              <th>${esc(state.compareClassB)}</th>
            </tr>
          </thead>
          <tbody>
            ${bellList.map(b => {
              const aLines = mapA.get(b.nr) || [];
              const bLines = mapB.get(b.nr) || [];
              let syncBadge = '—';
              let syncCls = '';
              if (aLines.length && bLines.length) {
                const bldA = aLines[0]?.roomInfo?.building?.id;
                const bldB = bLines[0]?.roomInfo?.building?.id;
                if (bldA && bldA === bldB) {
                  syncBadge = `🤝 Ten sam budynek (${aLines[0]?.roomInfo?.building?.short})`;
                  syncCls = 'sync-match';
                } else {
                  syncBadge = `${aLines[0]?.roomInfo?.building?.short || 'Główny'} ↔ ${bLines[0]?.roomInfo?.building?.short || 'Główny'}`;
                }
              } else if (!aLines.length && !bLines.length && (b.nr < endA || b.nr < endB)) {
                syncBadge = '🍕 Wspólne wolne / okienko!';
                syncCls = 'sync-free';
              } else if (!aLines.length && bLines.length) {
                syncBadge = `${state.compareClassA} ma wolne`;
              } else if (aLines.length && !bLines.length) {
                syncBadge = `${state.compareClassB} ma wolne`;
              }

              return `
                <tr>
                  <td><strong>${b.nr}</strong><small>${b.start}–${b.end}</small></td>
                  <td class="${aLines.length ? 'mm-busy' : 'mm-free'}">
                    ${aLines.length ? aLines.map(l => `<div><strong>${esc(l.subjectFull)}</strong> <span class="mm-room-chip">s. ${esc(l.room || '—')}</span></div>`).join('') : 'Wolne'}
                  </td>
                  <td class="compare-sync-cell ${syncCls}">${esc(syncBadge)}</td>
                  <td class="${bLines.length ? 'mm-busy' : 'mm-free'}">
                    ${bLines.length ? bLines.map(l => `<div><strong>${esc(l.subjectFull)}</strong> <span class="mm-room-chip">s. ${esc(l.room || '—')}</span></div>`).join('') : 'Wolne'}
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderMatrixMount(container, { savedClassName = '', absentTeachers = [] } = {}) {
    if (!container) return;

    const progressPct = state.totalCount ? Math.round((state.loadedCount / state.totalCount) * 100) : 0;

    container.innerHTML = `
      <div class="radar-shell">
        <div class="radar-top-tabs">
          <div class="pill-group">
            <button type="button" class="pill-btn pill-btn-lg ${state.activeTab === 'campus' ? 'active' : ''}" data-matrix-tab="campus">
              🏫 Mapa Kampusu i Wolne Sale
            </button>
            <button type="button" class="pill-btn pill-btn-lg ${state.activeTab === 'teachers' ? 'active' : ''}" data-matrix-tab="teachers">
              🎓 Radar Nauczycieli (${state.teachersIndex.size})
            </button>
            <button type="button" class="pill-btn pill-btn-lg ${state.activeTab === 'compare' ? 'active' : ''}" data-matrix-tab="compare">
              ⚡ Porównywarka Klas
            </button>
          </div>
          <div class="radar-scan-badge ${state.status === 'ready' ? 'ready' : ''}">
            ${state.status === 'scanning'
              ? `Indeksowanie planów: ${state.loadedCount}/${state.totalCount} (${progressPct}%)`
              : state.plansByClass.size
                ? `Zaindeksowano ${state.plansByClass.size} klas · ${state.roomsIndex.size} sal`
                : 'Oczekiwanie na dane klas...'
            }
          </div>
        </div>

        <div class="radar-body">
          ${state.plansByClass.size === 0
            ? `<div class="sub-empty">Trwa budowanie ogólnoszkolnej macierzy sal i nauczycieli PZS2...</div>`
            : state.activeTab === 'campus'
              ? renderCampusTab()
              : state.activeTab === 'teachers'
                ? renderTeachersTab(absentTeachers)
                : renderCompareTab(savedClassName)
          }
        </div>
      </div>
    `;

    bindMatrixEvents(container, { savedClassName, absentTeachers });
  }

  function bindMatrixEvents(container, ctx) {
    const rerender = () => {
      window.RolbudaCore?.playSynth('tap');
      renderMatrixMount(container, ctx);
    };

    container.querySelectorAll('[data-matrix-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeTab = btn.dataset.matrixTab;
        rerender();
      });
    });

    container.querySelectorAll('[data-radar-day]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedDay = btn.dataset.radarDay;
        rerender();
      });
    });

    container.querySelectorAll('[data-radar-lesson]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedLesson = Number(btn.dataset.radarLesson);
        rerender();
      });
    });

    const bSel = container.querySelector('[data-radar-building]');
    if (bSel) {
      bSel.addEventListener('change', () => {
        state.selectedBuildingFilter = bSel.value;
        rerender();
      });
    }

    container.querySelectorAll('[data-campus-room]').forEach(el => {
      el.addEventListener('click', () => {
        const code = el.dataset.campusRoom;
        state.selectedRoom = state.selectedRoom === code ? '' : code;
        rerender();
      });
    });

    const closeRoom = container.querySelector('[data-close-room-detail]');
    if (closeRoom) {
      closeRoom.addEventListener('click', () => {
        state.selectedRoom = '';
        rerender();
      });
    }

    const tSearch = container.querySelector('[data-teacher-search]');
    if (tSearch) {
      tSearch.addEventListener('input', () => {
        const pos = tSearch.selectionStart;
        state.searchQuery = tSearch.value;
        renderMatrixMount(container, ctx);
        const nextInput = container.querySelector('[data-teacher-search]');
        if (nextInput) {
          nextInput.focus();
          try { nextInput.setSelectionRange(pos, pos); } catch {}
        }
      });
    }

    container.querySelectorAll('[data-select-teacher]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedTeacher = btn.dataset.selectTeacher;
        rerender();
      });
    });

    container.querySelectorAll('[data-jump-room]').forEach(chip => {
      chip.addEventListener('click', () => {
        state.selectedRoom = chip.dataset.jumpRoom;
        state.activeTab = 'campus';
        rerender();
      });
    });

    const cA = container.querySelector('[data-compare-a]');
    if (cA) {
      cA.addEventListener('change', () => {
        state.compareClassA = cA.value;
        rerender();
      });
    }

    const cB = container.querySelector('[data-compare-b]');
    if (cB) {
      cB.addEventListener('change', () => {
        state.compareClassB = cB.value;
        rerender();
      });
    }
  }

  function openRoomInRadar(roomCode) {
    state.activeTab = 'campus';
    state.selectedRoom = roomCode;
    const section = document.getElementById('kampus');
    if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function openTeacherInRadar(teacherCode) {
    state.activeTab = 'teachers';
    state.selectedTeacher = teacherCode;
    const section = document.getElementById('kampus');
    if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  window.RolbudaScanner = {
    state,
    syncTimeDefaults,
    hydrateSchoolMatrix,
    rebuildIndices,
    renderMatrixMount,
    openRoomInRadar,
    openTeacherInRadar,
    getRoomsSnapshot
  };
})();
