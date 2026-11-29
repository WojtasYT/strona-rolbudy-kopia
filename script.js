const SUB_BACKEND_URL = 'https://rolbuda.vercel.app/api/substitutions';
const NEWS_BACKEND_URL = 'https://rolbuda.vercel.app/api/news';
const PLAN_BACKEND_URL = 'https://rolbuda.vercel.app/api/plan';
const CLASSES_BACKEND_URL = 'https://rolbuda.vercel.app/api/classes';
const DEPARTURES_BACKEND_URL = 'https://rolbuda.vercel.app/api/departures';
const PUSH_PUBLIC_KEY_URL = 'https://rolbuda.vercel.app/api/push-public-key';
const PUSH_SUBSCRIBE_URL = 'https://rolbuda.vercel.app/api/push-subscribe';
const PUSH_TEST_URL = 'https://rolbuda.vercel.app/api/push-test';

const USER_CLASS_KEY = 'pzs2_user_class';
const EXTRA_SUB_CLASSES_KEY = 'pzs2_extra_sub_classes';
const THEME_KEY = 'pzs2_theme';
const NOTIFICATION_PROMPT_KEY = 'rolbuda_notifications_prompt';
const NOTIFICATION_DISMISS_DAYS = 7;
const DEPARTURES_CACHE_KEY = 'pzs2_departures_cache';
const SUBS_CACHE_KEY = 'pzs2_subs_cache_v2';
const NEWS_CACHE_KEY = 'pzs2_news_cache_v2';
const CLASSES_CACHE_KEY = 'pzs2_classes_cache_v2';
const PLAN_CACHE_PREFIX = 'pzs2_plan_cache_';
const FAVORITE_BUSES_KEY = 'pzs2_favorite_buses';
const BUS_NOTIFY_HISTORY_KEY = 'pzs2_bus_notify_history';
const PUSH_CLIENT_ID_KEY = 'pzs2_push_client_id';
const DECODE_SUBJECTS_KEY = 'pzs2_decode_subjects';
const BUS_REMINDER_MINUTES = 10;

const THEMES_CYCLE = [
  { id: 'light', icon: '☀️', label: 'Jasny Kępa' },
  { id: 'dark', icon: '🌙', label: 'Nocny Rolniczok' },
  { id: 'matrix', icon: '💻', label: 'Terminal 4Ti' },
  { id: 'amber', icon: '🌾', label: 'Złoty Kłos' }
];

const MOBILE_PLAN_DAY_LABELS = {
  'poniedziałek': 'Pon',
  'wtorek': 'Wt',
  'środa': 'Śr',
  'czwartek': 'Czw',
  'piątek': 'Pt'
};

const PLAN_WEEKDAYS = [
  'poniedziałek',
  'wtorek',
  'środa',
  'czwartek',
  'piątek'
];

const getCurrentSchoolYear = () => {
  const now = new Date();
  const startYear = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
  return `${startYear}-${startYear + 1}`;
};
const CURRENT_SCHOOL_YEAR = getCurrentSchoolYear();

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

const heroImage = document.getElementById('heroImage');
const substitutionsList = document.getElementById('substitutionsList');
const subStatus = document.getElementById('subStatus');
const subMyClass = document.getElementById('subMyClass');
const subCount = document.getElementById('subCount');
const subToggle = document.getElementById('subToggle');
const subDate = document.getElementById('subDate');
const subPdfLink = document.getElementById('subPdfLink');
const shareSubsBtn = document.getElementById('shareSubsBtn');
const aiSummary = document.getElementById('aiSummary');

const quickPanelMode = document.getElementById('quickPanelMode');
const quickContent = document.getElementById('quickContent');

const notificationPrompt = document.getElementById('notificationPrompt');
const notificationAllow = document.getElementById('notificationAllow');
const notificationLater = document.getElementById('notificationLater');
const notificationHint = document.getElementById('notificationHint');

const newsContainer = document.getElementById('announcementList') || document.querySelector('.announcement-list');
const newsToggle = document.getElementById('newsToggle');
const newsSearchInput = document.getElementById('newsSearchInput');

const planStatus = document.getElementById('planStatus');
const classList = document.getElementById('classList');
const classProfileBanner = document.getElementById('classProfileBanner');
const planPreview = document.getElementById('planPreview');
const toggleDecodeSubjectsBtn = document.getElementById('toggleDecodeSubjects');
const exportPlanIcsBtn = document.getElementById('exportPlanIcsBtn');
const printPlanBtn = document.getElementById('printPlanBtn');

const themeToggle = document.getElementById('themeToggle');
const soundToggle = document.getElementById('soundToggle');
const soundToggleIcon = document.getElementById('soundToggleIcon');
const liveBellPill = document.getElementById('liveBellPill');
const liveBellText = document.getElementById('liveBellText');
const bellPulseDot = document.getElementById('bellPulseDot');
const activeClassPill = document.getElementById('activeClassPill');
const headerClassLabel = document.getElementById('headerClassLabel');
const tacticalDeck = document.getElementById('tacticalDeck');
const matrixMount = document.getElementById('matrixMount');
const toolkitMount = document.getElementById('toolkitMount');

let SUB_DATA = { general: [], teachers: [], rawText: '', absentTeachers: [], source: '' };
let SUB_FILTER_OPEN = false;
let SUB_SHOW_ALL_ENTRIES = false;
let SUB_VIEW_MODE = 'personal';
let SUB_HEATMAP_SECTOR = 'ALL';
let SUB_HEATMAP_QUERY = '';
let EXTRA_SUB_CLASSES = new Set(loadExtraSubClasses());

let NEWS_ITEMS = [];
let NEWS_QUERY = '';

let CURRENT_GROUP = 'all';
let CURRENT_PLAN_DAY = '';
let CURRENT_PLAN_DATA = null;
let CURRENT_CLASS_ID = '';
let CURRENT_CLASS_NAME = '';
let ACTIVE_CLASS_SECTOR = 'ALL';
let DECODE_SUBJECTS = localStorage.getItem(DECODE_SUBJECTS_KEY) !== '0';

let USER_OWN_PLAN_DATA = null;
let PLAN_SUB_BY_CLASS_LESSON = new Map();

let CLASSES = [];
let lastScroll = 0;

let DEPARTURES_DATA = null;
let DEPARTURES_OFFLINE = false;
let BUS_SHOW_ALL = false;
let ACTIVE_QUICK_MODE = 'buses';
let ACTIVE_BUS_STOP = 0;
let FAVORITE_BUSES = loadFavoriteBuses();
let BUS_REMINDER_TIMERS = new Map();
let PUSH_PUBLIC_KEY = null;

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function showToast(message, tone = 'info') {
  const stack = document.getElementById('toastStack');
  if (!stack) return;
  const item = document.createElement('div');
  item.className = `toast-item toast-${tone}`;
  item.textContent = message;
  stack.appendChild(item);
  requestAnimationFrame(() => item.classList.add('visible'));
  setTimeout(() => {
    item.classList.remove('visible');
    setTimeout(() => item.remove(), 260);
  }, 3200);
}

function saveLocalCache(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), data }));
  } catch {}
}

function loadLocalCache(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || 'null');
    return parsed?.data ?? null;
  } catch {
    return null;
  }
}

function getSavedClass() {
  try {
    return JSON.parse(localStorage.getItem(USER_CLASS_KEY) || 'null');
  } catch {
    return null;
  }
}

function saveClass(cls) {
  localStorage.setItem(USER_CLASS_KEY, JSON.stringify({
    ...cls,
    selectionVersion: CURRENT_SCHOOL_YEAR
  }));
  updateHeaderClassUI();
}

function updateHeaderClassUI() {
  const saved = getSavedClass();
  if (headerClassLabel) {
    headerClassLabel.textContent = saved?.name ? saved.name : 'Wybierz klasę';
  }
  const sy = document.getElementById('schoolYearBadge');
  if (sy) sy.textContent = `Rok ${CURRENT_SCHOOL_YEAR.replace('-', '/')}`;
  const msy = document.getElementById('modalSchoolYearText');
  if (msy) msy.textContent = CURRENT_SCHOOL_YEAR.replace('-', '/');
}

function normalizeCell(cell) {
  if (cell == null) return [];
  if (Array.isArray(cell)) {
    return cell.map(v => String(v).trim()).filter(Boolean);
  }
  const text = String(cell).trim();
  if (!text) return [];
  return text.split(/\n+/).map(v => v.trim()).filter(Boolean);
}

function getGroupMarker(line) {
  const match = String(line || '').match(/\b([1-3])\s*\/\s*([2-3])\b/);
  if (!match) return null;
  return { group: Number(match[1]), total: Number(match[2]) };
}

function lineBelongsToCurrentGroup(line) {
  const marker = getGroupMarker(line);
  if (!marker || CURRENT_GROUP === 'all') return true;
  return String(marker.group) === String(CURRENT_GROUP);
}

function getPlanCellLinesForCurrentGroup(cell) {
  return normalizeCell(cell).filter(lineBelongsToCurrentGroup);
}

function renderRichPlanCell(cell, { lessonNumber, dayName, className }) {
  const filtered = getPlanCellLinesForCurrentGroup(cell);
  const core = window.RolbudaCore;
  const pins = window.RolbudaToolkit?.getPinsForSlot(className, dayName, lessonNumber) || [];

  if (!filtered.length && !pins.length) {
    return '<div class="empty-cell"></div>';
  }

  const linesHtml = filtered.map(line => {
    const parsed = core ? core.parsePlanLine(line) : null;
    if (!parsed) return `<div class="lesson-line">${escapeHtml(line)}</div>`;

    const subjTitle = DECODE_SUBJECTS ? parsed.subjectFull : parsed.rawSubject;
    const roomBadge = parsed.room
      ? `<span class="cell-room-pill bld-${escapeHtml(parsed.roomInfo?.building?.id || 'main')}">${escapeHtml(parsed.room)}</span>`
      : '';
    const teacherBadge = parsed.teacherCode
      ? `<span class="cell-teacher-pill">${escapeHtml(parsed.teacherCode)}</span>`
      : '';
    const groupBadge = (CURRENT_GROUP === 'all' && parsed.group)
      ? `<span class="group-badge">${escapeHtml(parsed.group)}</span>`
      : '';

    return `
      <div class="lesson-line lesson-line-rich">
        <span class="lesson-subj-text">${escapeHtml(subjTitle)}</span>
        <span class="lesson-inline-meta">${groupBadge}${teacherBadge}${roomBadge}</span>
      </div>
    `;
  }).join('');

  const pinsHtml = pins.map(p => `
    <div class="cell-pin-badge">📌 ${escapeHtml(p.type)}: ${escapeHtml(p.note)}</div>
  `).join('');

  return `${linesHtml}${pinsHtml}`;
}

function getDepartureLimit() {
  return window.matchMedia('(max-width: 720px)').matches ? 4 : 6;
}

function saveDeparturesCache(data) {
  saveLocalCache(DEPARTURES_CACHE_KEY, data);
}

function loadDeparturesCache() {
  try {
    const cached = JSON.parse(localStorage.getItem(DEPARTURES_CACHE_KEY) || 'null');
    return cached?.data ? cached : null;
  } catch {
    return null;
  }
}

function formatDataTime(timestamp) {
  if (!timestamp) return '';
  const date = new Date(Number(timestamp) * 1000);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
}

function getDepartureMeta(dep) {
  const meta = [];
  if (dep.platform) meta.push(`stanowisko ${dep.platform}`);
  if (dep.estimated) meta.push('GPS na żywo');
  else meta.push('rozkład');
  if (dep.delayMinutes > 0) meta.push(`+${dep.delayMinutes} min`);
  if (dep.delayMinutes < 0) meta.push(`${dep.delayMinutes} min`);
  return meta.join(' · ');
}

function loadFavoriteBuses() {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVORITE_BUSES_KEY) || '[]');
    return new Set(Array.isArray(saved) ? saved : []);
  } catch {
    return new Set();
  }
}

function saveFavoriteBuses() {
  try {
    localStorage.setItem(FAVORITE_BUSES_KEY, JSON.stringify([...FAVORITE_BUSES]));
  } catch {}
}

function getPushClientId() {
  let id = localStorage.getItem(PUSH_CLIENT_ID_KEY);
  if (!id) {
    id = `rolbuda-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(PUSH_CLIENT_ID_KEY, id);
  }
  return id;
}

function getDepartureFavoriteKey(stop, dep) {
  const stopId = stop?.id || 'stop';
  const directionPart = dep.directionId || dep.direction || 'direction';
  return `${stopId}|${dep.line}|${directionPart}`.toLowerCase();
}

function getFavoriteMeta(stop, dep) {
  return {
    key: getDepartureFavoriteKey(stop, dep),
    stopId: stop?.id || '',
    stopLabel: stop?.label || '',
    stationName: stop?.stationName || '',
    line: dep.line || '',
    directionId: dep.directionId || '',
    direction: dep.direction || '',
    platform: dep.platform || ''
  };
}

function isFavoriteDeparture(stop, dep) {
  return FAVORITE_BUSES.has(getDepartureFavoriteKey(stop, dep));
}

function parseDepartureTimeToDate(dep) {
  if (!dep || dep.canceled) return null;
  if (dep.departureTimestamp) {
    const fromBackend = new Date(Number(dep.departureTimestamp) * 1000);
    if (!Number.isNaN(fromBackend.getTime())) return fromBackend;
  }
  const rawTime = String(dep.time || '').trim().toLowerCase();
  const relative = rawTime.match(/^(\d+)\s*min/);
  if (relative) {
    const minutes = Number(relative[1]);
    if (Number.isFinite(minutes)) return new Date(Date.now() + minutes * 60 * 1000);
  }
  const clock = rawTime.match(/^(\d{1,2}):(\d{2})$/);
  if (clock) {
    const date = new Date();
    date.setHours(Number(clock[1]), Number(clock[2]), 0, 0);
    if (date.getTime() < Date.now() - 60 * 60 * 1000) {
      date.setDate(date.getDate() + 1);
    }
    return date;
  }
  return null;
}

function getBusNotifyHistory() {
  try {
    const history = JSON.parse(localStorage.getItem(BUS_NOTIFY_HISTORY_KEY) || '{}');
    const now = Date.now();
    const maxAge = 36 * 60 * 60 * 1000;
    Object.keys(history).forEach(key => {
      if (now - Number(history[key] || 0) > maxAge) delete history[key];
    });
    return history;
  } catch {
    return {};
  }
}

function saveBusNotifyHistory(history) {
  try {
    localStorage.setItem(BUS_NOTIFY_HISTORY_KEY, JSON.stringify(history));
  } catch {}
}

function markBusReminderSent(reminderKey) {
  const history = getBusNotifyHistory();
  history[reminderKey] = Date.now();
  saveBusNotifyHistory(history);
}

function wasBusReminderSent(reminderKey) {
  return Boolean(getBusNotifyHistory()[reminderKey]);
}

async function showBusReminderNotification(stop, dep, departureDate, reminderKey) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  if (!('serviceWorker' in navigator)) return;
  if (!isFavoriteDeparture(stop, dep)) return;
  if (wasBusReminderSent(reminderKey)) return;

  const registration = await navigator.serviceWorker.ready;
  const minutes = Math.max(0, Math.round((departureDate.getTime() - Date.now()) / 60000));
  const direction = dep.direction || 'wybrany kierunek';

  await registration.showNotification(`Rolbuda · bus ${dep.line}`, {
    body: `Twój ulubiony bus odjeżdża za około ${minutes} min: ${direction}`,
    icon: './assets/icon-192.png',
    badge: './assets/favicon.png',
    tag: `rolbuda-bus-${reminderKey}`,
    renotify: false,
    requireInteraction: false,
    data: { url: './#aktualnosci' }
  });

  markBusReminderSent(reminderKey);
}

function clearBusReminderTimers() {
  BUS_REMINDER_TIMERS.forEach(timer => clearTimeout(timer));
  BUS_REMINDER_TIMERS.clear();
}

function scheduleFavoriteBusNotifications() {
  clearBusReminderTimers();
  if (!DEPARTURES_DATA?.stops?.length || !FAVORITE_BUSES.size) return;
  if (!('Notification' in window) || Notification.permission !== 'granted') return;

  const now = Date.now();
  const maxDelay = 24 * 60 * 60 * 1000;

  DEPARTURES_DATA.stops.forEach(stop => {
    (stop.departures || []).forEach(dep => {
      if (!isFavoriteDeparture(stop, dep)) return;
      const departureDate = parseDepartureTimeToDate(dep);
      if (!departureDate) return;
      const departureMs = departureDate.getTime();
      const notifyAt = departureMs - BUS_REMINDER_MINUTES * 60 * 1000;
      const reminderKey = `${getDepartureFavoriteKey(stop, dep)}|${departureMs}`;

      if (wasBusReminderSent(reminderKey)) return;
      if (departureMs <= now + 60 * 1000) return;

      const delay = Math.max(0, notifyAt - now);
      if (delay > maxDelay) return;

      const timer = setTimeout(() => {
        showBusReminderNotification(stop, dep, departureDate, reminderKey).catch(() => {});
      }, delay);

      BUS_REMINDER_TIMERS.set(reminderKey, timer);
    });
  });
}

function toggleFavoriteBus(stop, dep) {
  const key = getDepartureFavoriteKey(stop, dep);
  if (FAVORITE_BUSES.has(key)) {
    FAVORITE_BUSES.delete(key);
    showToast(`Usunięto linię ${dep.line} z ulubionych`, 'info');
  } else {
    FAVORITE_BUSES.add(key);
    showToast(`Dodano linię ${dep.line} do ulubionych przypomnień`, 'success');
  }
  saveFavoriteBuses();
  renderQuickPanel();
  scheduleFavoriteBusNotifications();
  syncPushSubscription().catch(() => {});
}

function bindRenderedBusRows(activeStop) {
  document.querySelectorAll('[data-favorite-bus]').forEach(button => {
    button.addEventListener('click', () => {
      const index = Number(button.dataset.favoriteBus || -1);
      const dep = activeStop?.departures?.[index];
      if (!dep) return;
      toggleFavoriteBus(activeStop, dep);
    });
  });
}

function renderDepartureRow(dep, stop, originalIndex) {
  const cancelled = dep.canceled ? ' cancelled' : '';
  const favorite = isFavoriteDeparture(stop, dep) ? ' favorite' : '';
  const direction = dep.direction || 'Kierunek niepodany';
  const meta = getDepartureMeta(dep);
  const timeNote = dep.canceled
    ? 'odwołany'
    : (dep.scheduledTime && dep.scheduledTime !== dep.time ? `planowo ${dep.scheduledTime}` : '');
  const pressed = isFavoriteDeparture(stop, dep) ? 'true' : 'false';

  return `
    <button class="bus-row${cancelled}${favorite}" type="button" data-favorite-bus="${originalIndex}" aria-pressed="${pressed}" title="Kliknij, aby ${pressed === 'true' ? 'usunąć z' : 'dodać do'} ulubionych busów">
      <div class="bus-line">${escapeHtml(dep.line)}</div>
      <div class="bus-main">
        <div class="bus-direction">${escapeHtml(direction)}</div>
        <div class="bus-meta">${escapeHtml(meta)}</div>
      </div>
      <div class="bus-time">
        ${escapeHtml(dep.time)}
        ${timeNote ? `<small>${escapeHtml(timeNote)}</small>` : ''}
      </div>
    </button>
  `;
}

function renderBusStop(stop, limit) {
  const departures = Array.isArray(stop?.departures) ? stop.departures : [];
  const visible = BUS_SHOW_ALL ? departures : departures.slice(0, limit);
  const platform = stop?.platform ? ` · stanowisko ${stop.platform}` : '';

  return `
    <section class="bus-stop">
      <div class="bus-stop-head">
        <div class="bus-stop-title">
          <strong>${escapeHtml(stop?.label || 'Przystanek')}</strong>
          <span>${escapeHtml(stop?.stationName || 'Pszczyna ul. Szymanowskiego')}${escapeHtml(platform)}</span>
        </div>
        <span class="bus-updated">${departures.length} kursów</span>
      </div>

      <div class="bus-list">
        ${visible.length
          ? visible.map(dep => renderDepartureRow(dep, stop, departures.indexOf(dep))).join('')
          : `
            <div class="bus-empty-smart">
              <strong>Brak kursów w najbliższym oknie czasowym</strong>
              <p>Tablica na żywo z ul. Szymanowskiego nie zwraca aktualnie nadjeżdżających autobusów (pora wieczorna / nocna lub weekend). W dni nauki szkolnej kursy pojawiają się tu automatycznie z GPS i rozkładu.</p>
              <div class="bus-walk-tips">
                <span>🚶 Z Głównego: ~3 min</span>
                <span>🏢 Z Internatu: ~4 min</span>
                <span>⭐ Ulubione linie: ${FAVORITE_BUSES.size}</span>
              </div>
            </div>
          `
        }
      </div>
    </section>
  `;
}

function renderBuses() {
  if (!quickContent) return;
  if (!DEPARTURES_DATA?.stops?.length) {
    quickContent.innerHTML = `
      <div class="quick-empty">
        Nie udało się wczytać tablicy z ul. Szymanowskiego. Po pierwszym połączeniu odjazdy zostaną zapisane w pamięci offline PWA.
      </div>
    `;
    return;
  }

  const limit = getDepartureLimit();
  const stops = DEPARTURES_DATA.stops;
  const stopIndex = clamp(ACTIVE_BUS_STOP, 0, stops.length - 1);
  const activeStop = stops[stopIndex];
  const departures = activeStop?.departures || [];
  const hasMore = departures.length > limit;
  const updatedAt = formatDataTime(DEPARTURES_DATA.updatedAt);

  renderBusStopTabs(stops, stopIndex);

  quickContent.innerHTML = `
    <div class="bus-widget">
      ${DEPARTURES_OFFLINE ? `
        <div class="bus-offline-note">
          Tryb offline — wyświetlam ostatnio zapisaną tablicę z pamięci urządzenia.
        </div>
      ` : ''}

      ${renderBusStop(activeStop, limit)}

      ${updatedAt ? `<div class="quick-note">Ostatnia synchronizacja tablicy: ${escapeHtml(updatedAt)} · kliknij kurs, aby włączyć powiadomienie 10 min przed odjazdem</div>` : ''}

      ${hasMore ? `
        <div class="bus-more-wrap">
          <button id="busMoreToggle" class="bus-more-button" type="button">
            ${BUS_SHOW_ALL ? 'Pokaż mniej kursów' : `Pokaż wszystkie kursy (${departures.length})`}
          </button>
        </div>
      ` : ''}
    </div>
  `;

  const toggle = document.getElementById('busMoreToggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      BUS_SHOW_ALL = !BUS_SHOW_ALL;
      renderBuses();
    });
  }

  bindRenderedBusRows(activeStop);
}

function renderBellsQuickPanel() {
  if (!quickContent) return;
  const core = window.RolbudaCore;
  const bellState = core ? core.getBellState() : null;
  const schedule = core ? core.BELL_SCHEDULE.slice(0, 11) : [];

  quickContent.innerHTML = `
    <div class="bells-quick-wrap">
      <div class="bells-live-banner">
        <strong>${escapeHtml(bellState?.headline || 'Harmonogram dzwonków PZS2')}</strong>
        <span>${escapeHtml(bellState?.subline || '')}</span>
      </div>
      <div class="bells-table-list">
        ${schedule.map(slot => {
          const isCurrent = bellState?.currentLesson?.nr === slot.nr;
          const isNext = !bellState?.currentLesson && bellState?.nextLesson?.nr === slot.nr;
          return `
            <div class="bell-row-item ${isCurrent ? 'is-current' : ''} ${isNext ? 'is-next' : ''}">
              <span class="bell-nr-pill">${slot.nr}</span>
              <div class="bell-times">
                <strong>${slot.start} – ${slot.end}</strong>
                <small>${slot.breakAfter === 15 ? '🔥 Po lekcji: Długa przerwa 15 min' : slot.breakAfter > 0 ? `Przerwa po lekcji: ${slot.breakAfter} min` : 'Koniec bloku'}</small>
              </div>
              <span class="bell-tag">${isCurrent ? 'TERAZ' : isNext ? 'NASTĘPNA' : '45 min'}</span>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderTeachersQuickInfo() {
  if (!quickContent) return;
  const absent = getAbsentTeachers(SUB_DATA);
  const notices = window.RolbudaCore?.extractSpecialSchoolNotices(SUB_DATA) || [];

  quickContent.innerHTML = `
    <div class="teacher-hub-widget">
      <div class="teacher-hub-links">
        <a href="https://uonetplus.vulcan.net.pl/powiatpszczynski" target="_blank" rel="noopener noreferrer" class="hub-action-tile">
          <strong>📓 Dziennik VULCAN</strong>
          <small>Logowanie UONET+ Powiat Pszczyński</small>
        </a>
        <a href="${escapeHtml(SUB_DATA.source || 'https://pzs2pszczyna.pl')}" target="_blank" rel="noopener noreferrer" class="hub-action-tile">
          <strong>📄 Arkusz PDF Zastępstw</strong>
          <small>Oficjalny wydruk ze strony szkoły</small>
        </a>
      </div>

      <div class="teacher-hub-box">
        <strong>Dzisiejsze delegacje, projekty i wyjścia (${notices.length})</strong>
        ${notices.length
          ? `<ul class="hub-mini-ul">${notices.map(n => `<li>${n.icon} <strong>${escapeHtml(n.category)}:</strong> ${escapeHtml(n.text)}</li>`).join('')}</ul>`
          : `<p class="quick-note">Brak dodatkowych adnotacji o wyjazdach lub szkoleniach w komunikacie.</p>`
        }
      </div>

      <div class="teacher-hub-box">
        <strong>Nieobecni w arkuszu (${absent.length}):</strong>
        <p class="quick-note">${absent.length ? escapeHtml(absent.join(', ')) : 'Brak zgłoszonych nieobecności.'}</p>
      </div>

      <div class="hub-buttons-stack">
        <button type="button" class="bus-more-button" id="jumpTeacherRadarBtn">
          🎓 Otwórz pełny Radar Nauczycieli i Wolnych Sal
        </button>
        <button id="notificationTestButton" class="notification-test-button" type="button">
          🔔 Wyślij test powiadomienia Push / PWA
        </button>
      </div>
    </div>
  `;

  const testButton = document.getElementById('notificationTestButton');
  if (testButton) testButton.addEventListener('click', sendTestNotification);

  const jumpRadar = document.getElementById('jumpTeacherRadarBtn');
  if (jumpRadar) {
    jumpRadar.addEventListener('click', () => {
      if (window.RolbudaScanner) {
        window.RolbudaScanner.state.activeTab = 'teachers';
        refreshScanner();
        document.getElementById('kampus')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }
}

function renderBusStopTabs(stops = [], activeIndex = ACTIVE_BUS_STOP) {
  document.querySelectorAll('[data-bus-stop]').forEach((btn, index) => {
    const stopIndex = Number(btn.dataset.busStop || index);
    const stop = stops[stopIndex];
    const isActive = stopIndex === activeIndex;
    btn.hidden = !stop;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });
}

function renderQuickPanel() {
  if (quickPanelMode) quickPanelMode.value = ACTIVE_QUICK_MODE;
  const stopTabs = document.querySelector('.quick-tabs');
  if (stopTabs) stopTabs.hidden = ACTIVE_QUICK_MODE !== 'buses';

  if (ACTIVE_QUICK_MODE === 'teachers') {
    renderTeachersQuickInfo();
    return;
  }
  if (ACTIVE_QUICK_MODE === 'bells') {
    renderBellsQuickPanel();
    return;
  }
  renderBuses();
}

function bindQuickControls() {
  if (quickPanelMode) {
    quickPanelMode.addEventListener('change', () => {
      ACTIVE_QUICK_MODE = quickPanelMode.value || 'buses';
      BUS_SHOW_ALL = false;
      window.RolbudaCore?.playSynth('switch');
      renderQuickPanel();
    });
  }

  document.querySelectorAll('[data-bus-stop]').forEach(btn => {
    btn.addEventListener('click', () => {
      ACTIVE_BUS_STOP = Number(btn.dataset.busStop || 0);
      BUS_SHOW_ALL = false;
      window.RolbudaCore?.playSynth('tap');
      renderQuickPanel();
    });
  });
}

async function loadDepartures({ silent = false } = {}) {
  if (!quickContent) return;
  if (!silent && ACTIVE_QUICK_MODE === 'buses') {
    quickContent.innerHTML = '<div class="quick-loading">Ładowanie aktualnych odjazdów z ul. Szymanowskiego...</div>';
  }

  try {
    const res = await fetch(DEPARTURES_BACKEND_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    DEPARTURES_DATA = data;
    DEPARTURES_OFFLINE = Boolean(data.offline);
    if (!data.offline) saveDeparturesCache(data);
    renderQuickPanel();
    renderTacticalDeck();
    scheduleFavoriteBusNotifications();
  } catch (err) {
    const cached = loadDeparturesCache();
    if (cached?.data) {
      DEPARTURES_DATA = cached.data;
      DEPARTURES_OFFLINE = true;
      renderQuickPanel();
      renderTacticalDeck();
      scheduleFavoriteBusNotifications();
      return;
    }
    if (window.RolbudaSeed?.DEPARTURES_SEED) {
      DEPARTURES_DATA = window.RolbudaSeed.DEPARTURES_SEED;
      DEPARTURES_OFFLINE = true;
      renderQuickPanel();
      renderTacticalDeck();
      return;
    }
    if (ACTIVE_QUICK_MODE === 'buses') renderBuses();
  }
}

function loadExtraSubClasses() {
  try {
    const saved = JSON.parse(localStorage.getItem(EXTRA_SUB_CLASSES_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveExtraSubClasses() {
  localStorage.setItem(EXTRA_SUB_CLASSES_KEY, JSON.stringify([...EXTRA_SUB_CLASSES]));
}

function normalizeClassName(name) {
  return String(name || '').trim().toLowerCase().replace(/\s+/g, '');
}

function extractClassesFromText(text) {
  const value = String(text || '');
  const matches = [...value.matchAll(/\b([1-5])\s*(LO[a-d]?|T[a-ząćęłńóśźż]{1,3}|BS[a-d]?|B[a-b])\b/giu)];
  return matches.map(match => `${match[1]}${match[2]}`.replace(/\s+/g, ''));
}

function getEntryClasses(entry) {
  const classes = Array.isArray(entry?.classes) ? entry.classes : [];
  return [
    ...classes,
    entry?.className,
    ...extractClassesFromText(entry?.raw),
    ...extractClassesFromText(entry?.summary)
  ].filter(Boolean);
}

function isTeacherLine(text) {
  const value = String(text || '').trim();
  if (!value) return false;
  if (/lek\.?/i.test(value)) return false;
  if (/nauczyciele|praktyki|egzamin|elektronicznym|zmiany|korekty|erasmus|szkolenie|zawody/i.test(value)) return false;
  if (value.length > 60) return false;
  return /^[A-ZŁŚŻŹĆŃÓĘ]\.?\s*[A-ZŁŚŻŹĆŃÓĘ][a-ząćęłńóśźż-]+(?:\s*[–-]\s*[A-ZŁŚŻŹĆŃÓĘ][a-ząćęłńóśźż-]+)?,?$/u.test(value);
}

function normalizeSubType(entry) {
  const raw = String(entry?.raw || entry?.summary || '').toLowerCase();
  if (raw.includes('zwolnienie') || raw.includes('zwolniona') || raw.includes('zwolniony')) {
    return 'cancelled';
  }
  if (raw.includes('przeniesienie') || raw.includes('przeniesiona') || raw.includes('przen.') || raw.includes(' z lek')) {
    return 'moved';
  }
  return entry?.type === 'info' ? 'substitution' : (entry?.type || 'substitution');
}

function normalizeSubEntry(entry, teacher = null) {
  const classes = getEntryClasses(entry);
  const raw = entry?.raw || entry?.summary || '';
  return {
    ...entry,
    teacher: entry?.teacher || teacher,
    classes,
    className: classes[0] || entry?.className || null,
    type: normalizeSubType(entry),
    summary: raw
  };
}

function buildTeacherGroupsFromGeneral(general) {
  const groups = [];
  let currentGroup = null;

  general.forEach(entry => {
    const raw = String(entry?.raw || entry?.summary || '').trim();
    if (!raw) return;
    if (isTeacherLine(raw)) {
      currentGroup = { teacher: raw.replace(/,+$/, ''), entries: [] };
      groups.push(currentGroup);
      return;
    }
    if (!currentGroup) return;
    const looksLikeLesson =
      (/lek\.?/i.test(raw) && extractClassesFromText(raw).length) ||
      /lek\.?\s*\d/i.test(raw) ||
      /^lek\s*\d/i.test(raw) ||
      /\bzwolnienie\b/i.test(raw) ||
      /\bbiblioteka\b/i.test(raw) ||
      /\bprzenies/i.test(raw);
    if (!looksLikeLesson) return;
    currentGroup.entries.push(normalizeSubEntry(entry, currentGroup.teacher));
  });

  return groups.filter(group => group.entries.length);
}

function getTeacherGroups(data) {
  const general = Array.isArray(data?.general) ? data.general : [];
  const teachers = Array.isArray(data?.teachers) && data.teachers.length
    ? data.teachers
    : buildTeacherGroupsFromGeneral(general);

  return teachers.map(group => ({
    teacher: cleanTeacherName(group.teacher) || '—',
    entries: (group.entries || []).map(entry => normalizeSubEntry(entry, group.teacher))
  }));
}

function cleanTeacherName(value) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .replace(/\s+,/g, ',')
    .replace(/[*]+\s*$/g, '')
    .replace(/,+$/g, '')
    .trim();
}

function splitTeacherList(text) {
  return String(text || '')
    .split(',')
    .map(part => cleanTeacherName(part).replace(/[,.]+$/g, '').trim())
    .filter(Boolean)
    .filter(part => /^[A-ZĄĆĘŁŃÓŚŹŻ]\.\s*[A-ZĄĆĘŁŃÓŚŹŻ][\p{L}.'-]+(?:\s+[A-ZĄĆĘŁŃÓŚŹŻ][\p{L}.'-]+)?$/u.test(part));
}

function extractDeclaredAbsentTeachersFromLines(lines) {
  const chunks = [];
  let collecting = false;

  lines.forEach(line => {
    if (collecting === 'done') return;
    const text = String(line || '').replace(/\s+/g, ' ').trim();
    if (!text) return;
    if (/^nauczyciele\s+nieobecni\s*:/i.test(text)) {
      collecting = true;
      chunks.push(text.replace(/^nauczyciele\s+nieobecni\s*:/i, ''));
      return;
    }
    if (!collecting) return;
    if (/^(?:[•●◦▪▫‣⁃\-–—\uF0B7]\s*|praktyki|nauczyciele\s+zaangażowani|wyłączone|szkolenie|zajęcia|egzaminy|projekt|wycieczka|warsztaty|olimpiada|erasmus|zawody)\b/i.test(text)) {
      collecting = 'done';
      return;
    }
    if (isTeacherLine(text) || (/\b(?:lek|le|l)\.?\s*\d/i.test(text) && extractClassesFromText(text).length)) {
      collecting = 'done';
      return;
    }
    chunks.push(text);
  });

  return [...new Set(splitTeacherList(chunks.join(' ')))];
}

function getAbsentTeachers(data) {
  const rawLines = String(data?.rawText || '').replace(/\r/g, '\n').split('\n');
  const fromRawText = extractDeclaredAbsentTeachersFromLines(rawLines);
  if (fromRawText.length) return fromRawText;

  const generalLines = Array.isArray(data?.general)
    ? data.general.map(entry => entry?.raw || entry?.summary || '')
    : [];
  const fromGeneral = extractDeclaredAbsentTeachersFromLines(generalLines);
  if (fromGeneral.length) return fromGeneral;

  const fromApi = Array.isArray(data?.absentTeachers)
    ? data.absentTeachers.map(cleanTeacherName).filter(Boolean)
    : [];
  if (fromApi.length) return [...new Set(fromApi)];

  return [...new Set(getTeacherGroups(data).map(group => cleanTeacherName(group.teacher)).filter(Boolean))];
}

function getAllNormalizedEntries(data) {
  return getTeacherGroups(data).flatMap(group => group.entries);
}

function normalizeDedupText(text) {
  return String(text || '').toLowerCase().replace(/\s+/g, ' ').replace(/[–—]/g, '-').trim();
}

function getMainClassKey(entry) {
  const classes = getEntryClasses(entry);
  if (!classes.length) return '';
  return normalizeClassName(classes[0]);
}

function getEntryDedupKey(entry) {
  const type = normalizeSubType(entry);
  const cls = getMainClassKey(entry);
  const lessons = Array.isArray(entry.lessons)
    ? [...new Set(entry.lessons)].map(Number).filter(n => !Number.isNaN(n)).sort((a, b) => a - b).join(',')
    : '';
  if (type === 'cancelled') return `${type}|${cls}|${lessons}`;
  const text = normalizeDedupText(entry.raw || entry.summary || '');
  return `${type}|${cls}|${lessons}|${text}`;
}

function uniqueEntries(entries) {
  const seen = new Set();
  return entries.filter(entry => {
    const key = getEntryDedupKey(entry);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function sortClassNames(a, b) {
  const aa = String(a || '');
  const bb = String(b || '');
  const gradeA = parseInt(aa.match(/\d+/)?.[0] || '99', 10);
  const gradeB = parseInt(bb.match(/\d+/)?.[0] || '99', 10);
  if (gradeA !== gradeB) return gradeA - gradeB;
  return aa.localeCompare(bb, 'pl');
}

function getClassesWithSubstitutions(data) {
  const map = new Map();
  uniqueEntries(getAllNormalizedEntries(data)).forEach(entry => {
    const type = normalizeSubType(entry);
    if (!['cancelled', 'moved', 'substitution'].includes(type)) return;
    getEntryClasses(entry).forEach(cls => {
      const key = normalizeClassName(cls);
      if (!key) return;
      if (!map.has(key)) {
        map.set(key, { key, name: String(cls).replace(/\s+/g, ''), entries: [] });
      }
      map.get(key).entries.push(entry);
    });
  });
  return [...map.values()].sort((a, b) => sortClassNames(a.name, b.name));
}

function getSelectedSubClasses(saved, availableClasses) {
  const availableKeys = new Set(availableClasses.map(c => c.key));
  const selected = [];

  if (saved?.name) {
    const savedKey = normalizeClassName(saved.name);
    selected.push({ key: savedKey, name: saved.name, isMain: true });
  }

  EXTRA_SUB_CLASSES = new Set(
    [...EXTRA_SUB_CLASSES].filter(key => {
      if (!availableKeys.has(key)) return false;
      if (saved?.name && key === normalizeClassName(saved.name)) return false;
      return true;
    })
  );
  saveExtraSubClasses();

  EXTRA_SUB_CLASSES.forEach(key => {
    const found = availableClasses.find(c => c.key === key);
    if (found) selected.push({ ...found, isMain: false });
  });

  return selected;
}

function collectEntriesForSelectedClasses(data, selectedClasses) {
  const selectedKeys = new Set(selectedClasses.map(c => c.key));
  if (!selectedKeys.size) return [];
  const entries = uniqueEntries(getAllNormalizedEntries(data));
  return entries.filter(entry =>
    getEntryClasses(entry).some(cls => selectedKeys.has(normalizeClassName(cls)))
  );
}

function collectEntriesForSingleClass(data, className) {
  const target = normalizeClassName(className);
  if (!target) return [];
  return uniqueEntries(getAllNormalizedEntries(data)).filter(entry =>
    getEntryClasses(entry).some(cls => normalizeClassName(cls) === target)
  );
}

function formatLessonRange(lessons) {
  if (!Array.isArray(lessons) || !lessons.length) return 'bez lekcji';
  const sorted = [...new Set(lessons)].map(Number).filter(n => !Number.isNaN(n)).sort((a, b) => a - b);
  if (!sorted.length) return 'bez lekcji';
  const ranges = [];
  let start = sorted[0];
  let prev = sorted[0];
  for (let i = 1; i < sorted.length; i++) {
    const n = sorted[i];
    if (n === prev + 1) {
      prev = n;
      continue;
    }
    ranges.push(start === prev ? `${start}` : `${start}-${prev}`);
    start = prev = n;
  }
  ranges.push(start === prev ? `${start}` : `${start}-${prev}`);
  return `lek. ${ranges.join(', ')}`;
}

function typeLabel(type) {
  if (type === 'cancelled') return 'Odwołane';
  if (type === 'moved') return 'Przeniesione';
  return 'Zastępstwo';
}

function typeClass(type) {
  if (type === 'cancelled') return 'cancelled';
  if (type === 'moved') return 'moved';
  if (type === 'substitution') return 'substitution';
  return '';
}

function changeWord(n) {
  if (n === 1) return 'zmianę';
  if (n >= 2 && n <= 4) return 'zmiany';
  return 'zmian';
}

function teacherWord(n) {
  if (n === 1) return 'nauczyciel';
  return 'nauczycieli';
}

function stripEntryPrefix(raw) {
  return String(raw || '')
    .replace(/^\s*[1-5]\s*(?:LO[a-d]?|T[a-ząćęłńóśźż]{1,3}|BS[a-d]?|B[a-b])\s*/iu, '')
    .replace(/^\s*(?:lek|le|l)\.?\s*\d+(?:\s*[-,i]\s*\d+)*\s*/iu, '')
    .trim();
}

function getSourceLessonNote(entry) {
  const raw = String(entry?.raw || entry?.summary || '');
  const lesson = raw.match(/\bz\s*lek\.?\s*([\d,\-\si]+)/iu);
  if (lesson) return `z lek. ${lesson[1].replace(/\s+/g, ' ').trim()}`;
  const dateLesson = raw.match(/\blek\.?\s*z\s*(\d{1,2}-\d{2})(?:\s*l\.?\s*(\d+))?/iu);
  if (dateLesson) {
    return dateLesson[2] ? `lekcja z ${dateLesson[1]}, lek. ${dateLesson[2]}` : `lekcja z ${dateLesson[1]}`;
  }
  return '';
}

function getReplacementTeacher(entry) {
  const raw = String(entry?.raw || entry?.summary || '');
  const withoutPrefix = stripEntryPrefix(raw);
  if (!withoutPrefix || /zwolnion[ay]|^zwolnienie$/iu.test(withoutPrefix)) return '';
  if (/^biblioteka$/iu.test(withoutPrefix)) return 'biblioteka';

  const teacherMatch = withoutPrefix.match(/^([A-ZĄĆĘŁŃÓŚŹŻ]\.\s*[A-ZĄĆĘŁŃÓŚŹŻ][\p{L}.'-]+(?:\s*[–-]\s*[A-ZĄĆĘŁŃÓŚŹŻ][\p{L}.'-]+)?)/u);
  if (teacherMatch) return cleanTeacherName(teacherMatch[1]);

  return cleanTeacherName(
    withoutPrefix
      .replace(/\bz\s*lek\.?\s*[\d,\-\si]+/giu, '')
      .replace(/\blek\.?\s*z\s*\d{1,2}-\d{2}(?:\s*l\.?\s*\d+)?/giu, '')
      .trim()
  );
}

function getEntryClassName(entry) {
  return String(entry?.className || entry?.classes?.[0] || '—').replace(/\s+/g, '');
}

function getSubWeekdayName() {
  const source = String(SUB_DATA?.dateLabel || SUB_DATA?.general?.[0]?.raw || SUB_DATA?.general?.[0]?.summary || '');
  const match = source.match(/poniedziałek|wtorek|środa|czwartek|piątek|sobota|niedziela/i);
  if (match) return match[0].toLowerCase();
  const today = new Date().getDay();
  return ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'][today] || '';
}

function rebuildPlanSubstitutionIndex() {
  PLAN_SUB_BY_CLASS_LESSON = new Map();
  const entries = uniqueEntries(getAllNormalizedEntries(SUB_DATA));
  const dayName = getSubWeekdayName();

  entries.forEach(entry => {
    const type = normalizeSubType(entry);
    if (!['cancelled', 'moved', 'substitution'].includes(type)) return;

    const classes = getEntryClasses(entry);
    const lessons = Array.isArray(entry?.lessons)
      ? [...new Set(entry.lessons.map(Number).filter(n => !Number.isNaN(n)))]
      : [];

    if (!classes.length || !lessons.length) return;

    classes.forEach(cls => {
      const classKey = normalizeClassName(cls);
      if (!classKey) return;
      lessons.forEach(lesson => {
        const key = `${dayName}|${classKey}|${lesson}`;
        const bucket = PLAN_SUB_BY_CLASS_LESSON.get(key) || [];
        bucket.push(entry);
        PLAN_SUB_BY_CLASS_LESSON.set(key, bucket);
      });
    });
  });
}

function extractPlanTeacherCodesFromCell(cell) {
  const codes = [];
  const core = window.RolbudaCore;
  getPlanCellLinesForCurrentGroup(cell).forEach(line => {
    const parsed = core ? core.parsePlanLine(line) : null;
    if (parsed?.teacherCode && !codes.includes(parsed.teacherCode)) {
      codes.push(parsed.teacherCode);
    }
  });
  return codes;
}

function getSubEntriesForPlanCell({ lessonNumber, dayName, cell, className = CURRENT_CLASS_NAME }) {
  if (!className || lessonNumber == null || !dayName) return [];
  if (dayName !== getSubWeekdayName()) return [];

  const visibleLines = getPlanCellLinesForCurrentGroup(cell);
  if (!visibleLines.length) return [];

  const classKey = normalizeClassName(className);
  const key = `${dayName}|${classKey}|${lessonNumber}`;
  const candidatesForSlot = PLAN_SUB_BY_CLASS_LESSON.get(key) || [];
  if (!candidatesForSlot.length) return [];

  const allCellLines = normalizeCell(cell);
  if (allCellLines.length <= 1) {
    return candidatesForSlot;
  }

  const core = window.RolbudaCore;
  const normCode = c => String(c || '').replace(/[-_]/g, '_').split('').map(ch => ch === '_' ? '_' : (core ? core.stripDiacritics(ch) : ch.toLowerCase())).join('');
  const visibleCodesNorm = extractPlanTeacherCodesFromCell(cell).map(normCode);
  const allCodesNorm = allCellLines
    .map(l => core ? core.parsePlanLine(l)?.teacherCode : '')
    .filter(Boolean)
    .map(normCode);

  return candidatesForSlot.filter(entry => {
    const tCands = core ? core.getTeacherCodeCandidatesEnhanced(entry.teacher) : [];
    const matchesAnyInWholeCell = tCands.some(tc => allCodesNorm.includes(tc));
    if (matchesAnyInWholeCell) {
      return tCands.some(tc => visibleCodesNorm.includes(tc));
    }
    return true;
  });
}

function getPlanCellChanges({ lessonNumber, dayName, cell, className = CURRENT_CLASS_NAME }) {
  const entries = getSubEntriesForPlanCell({ lessonNumber, dayName, cell, className });
  if (!entries.length) return { type: '', entries: [], label: '' };

  const cancelled = entries.filter(e => normalizeSubType(e) === 'cancelled');
  const moved = entries.filter(e => normalizeSubType(e) === 'moved');
  const substitutions = entries.filter(e => normalizeSubType(e) === 'substitution');

  if (cancelled.length) {
    return { type: 'cancelled', entries, label: 'Lekcja odwołana' };
  }
  if (substitutions.length) {
    const repl = getReplacementTeacher(substitutions[0]);
    return {
      type: 'substitution',
      entries,
      label: repl ? `Zastępstwo: ${repl}` : 'Zastępstwo'
    };
  }
  if (moved.length) {
    const repl = getReplacementTeacher(moved[0]);
    const note = getSourceLessonNote(moved[0]);
    return {
      type: 'moved',
      entries,
      label: repl ? `Zmiana: ${repl} ${note}`.trim() : `Przeniesiona ${note}`.trim()
    };
  }
  return { type: '', entries: [], label: '' };
}

function formatSubEntryTitle(entry) {
  const className = getEntryClassName(entry);
  const lesson = formatLessonRange(entry?.lessons);
  const teacher = cleanTeacherName(entry?.teacher);
  return [className, lesson, teacher].filter(Boolean).join(' · ');
}

function formatSubEntryDescription(entry) {
  const className = getEntryClassName(entry);
  const lesson = formatLessonRange(entry?.lessons);
  const raw = String(entry?.raw || entry?.summary || '').trim();
  const replacementTeacher = getReplacementTeacher(entry);
  const sourceLesson = getSourceLessonNote(entry);

  if (entry?.type === 'cancelled') {
    return `${className} · ${lesson} zwolniona`;
  }
  if (replacementTeacher && replacementTeacher.toLowerCase() === 'biblioteka') {
    return `${className} · ${lesson} → zajęcia w bibliotece`;
  }
  if (entry?.type === 'substitution' && replacementTeacher) {
    return `${className} · ${lesson} → zastępstwo z ${replacementTeacher}${sourceLesson ? ` (${sourceLesson})` : ''}`;
  }
  if (entry?.type === 'moved') {
    return `${className} · ${lesson} → ${replacementTeacher ? `${replacementTeacher} ` : ''}przeniesiona${sourceLesson ? ` (${sourceLesson})` : ''}`;
  }
  return raw || `${className} ${lesson}`;
}

function buildSummary(data, saved) {
  if (!saved?.name) {
    const totalClasses = getClassesWithSubstitutions(data).length;
    const absent = getAbsentTeachers(data).length;
    return `Wybierz swoją klasę — dziś w Rolbudzie zmiany obejmują ${totalClasses} klas (${absent} nieobecnych nauczycieli).`;
  }

  const myEntries = collectEntriesForSingleClass(data, saved.name);
  const core = window.RolbudaCore;
  const planForAnalysis = (CURRENT_CLASS_NAME && normalizeClassName(CURRENT_CLASS_NAME) === normalizeClassName(saved.name))
    ? CURRENT_PLAN_DATA
    : USER_OWN_PLAN_DATA;

  const impact = (core && planForAnalysis?.rows)
    ? core.analyzeDayImpact({
        planRows: planForAnalysis.rows.filter(r => Array.isArray(r) && r.length && !isNoiseRow(r)),
        weekday: getSubWeekdayName(),
        group: CURRENT_GROUP,
        classEntries: myEntries
      })
    : null;

  if (!myEntries.length) {
    return `Dla ${saved.name} brak dzisiaj zmian w arkuszu zastępstw — plan idzie zgodnie z rozkładem.`;
  }

  const cancelled = myEntries.filter(e => e.type === 'cancelled').length;
  const parts = [`${saved.name}: ${myEntries.length} ${changeWord(myEntries.length)}`];

  if (impact && impact.hasLessons) {
    if (impact.allCancelled) {
      return `🎉 Wszystkie lekcje ${saved.name} zostały dziś odwołane!`;
    }
    if (impact.morningGainMin > 0 && impact.realStart) {
      parts.push(`rano zaczynasz dopiero o ${impact.realStart.start} (+${impact.morningGainMin} min snu)`);
    }
    if (impact.afternoonGainMin > 0 && impact.realEnd) {
      parts.push(`wychodzisz wcześniej o ${impact.realEnd.end} (-${impact.afternoonGainMin} min)`);
    }
    if (!impact.morningGainMin && !impact.afternoonGainMin && cancelled > 0) {
      parts.push(`odwołane w środku dnia (okienko)`);
    }
  } else if (cancelled >= 2) {
    parts.push(`${cancelled} odwołania — sprawdź bilans godzin w planie`);
  }

  return parts.join(' · ');
}

function generateShareableClassReport() {
  const saved = getSavedClass();
  const targetClass = saved?.name || CURRENT_CLASS_NAME || 'PZS2';
  const dateStr = SUB_DATA?.dateLabel || getSubWeekdayName() || 'Dzisiaj';
  const entries = collectEntriesForSingleClass(SUB_DATA, targetClass);

  const lines = [`📢 Rolbuda · Raport zmian dla ${targetClass} (${dateStr}):`];
  if (!entries.length) {
    lines.push('✅ Brak zastępstw i odwołań — idziemy normalnie według planu.');
  } else {
    entries.forEach(e => {
      const icon = e.type === 'cancelled' ? '❌' : e.type === 'moved' ? '🔀' : '🔄';
      lines.push(`${icon} ${formatSubEntryDescription(e)}`);
    });
  }

  const core = window.RolbudaCore;
  const planRef = (CURRENT_CLASS_NAME && normalizeClassName(CURRENT_CLASS_NAME) === normalizeClassName(targetClass))
    ? CURRENT_PLAN_DATA
    : USER_OWN_PLAN_DATA;
  if (core && planRef?.rows) {
    const impact = core.analyzeDayImpact({
      planRows: planRef.rows.filter(r => Array.isArray(r) && r.length && !isNoiseRow(r)),
      weekday: getSubWeekdayName(),
      group: CURRENT_GROUP,
      classEntries: entries
    });
    if (impact?.hasLessons && impact.realStart && impact.realEnd) {
      lines.push(`⏱️ Realne godziny w szkole: ${impact.realStart.start} – ${impact.realEnd.end}${impact.savedMinutes > 0 ? ` (zyskujemy ${impact.savedMinutes} min!)` : ''}`);
    }
  }
  lines.push('🔗 Sprawdź na żywo: https://rolbuda.pl');
  return lines.join('\n');
}

function summarizePersonal(entries) {
  const cancelled = entries.filter(e => e.type === 'cancelled');
  const moved = entries.filter(e => e.type === 'moved');
  const substitution = entries.filter(e => e.type === 'substitution');

  return {
    total: entries.length,
    cancelledCount: cancelled.length,
    movedCount: moved.length,
    substitutionCount: substitution.length,
    cancelledLessons: formatLessonRange(cancelled.flatMap(e => e.lessons || [])),
    movedLessons: formatLessonRange(moved.flatMap(e => e.lessons || [])),
    substitutionLessons: formatLessonRange(substitution.flatMap(e => e.lessons || []))
  };
}

function renderSubClassFilter(availableClasses, selectedClasses, saved) {
  const selectedKeys = new Set(selectedClasses.map(c => c.key));
  const savedKey = saved?.name ? normalizeClassName(saved.name) : '';

  return `
    <div class="sub-class-filter">
      <div class="sub-class-dropdown open">
        <div class="sub-class-dropdown-head">
          Wybierz dodatkowe klasy do stałego obserwowania (${availableClasses.length} klas ma dziś zmiany)
        </div>
        <div class="sub-class-options">
          ${availableClasses.length
            ? availableClasses.map(cls => {
                const isMain = cls.key === savedKey;
                const checked = selectedKeys.has(cls.key);
                return `
                  <label class="sub-class-option ${isMain ? 'main' : ''}">
                    <input type="checkbox" value="${escapeHtml(cls.key)}" ${checked ? 'checked' : ''} ${isMain ? 'disabled' : ''} />
                    <span><strong>${escapeHtml(cls.name)}</strong> (${cls.entries.length})${isMain ? ' · Twoja klasa' : ''}</span>
                  </label>
                `;
              }).join('')
            : `<div class="sub-empty">Brak klas z zastępstwami.</div>`
          }
        </div>
      </div>
    </div>
  `;
}

function renderPersonalCard(entries, saved, selectedClasses = []) {
  const stats = summarizePersonal(entries);
  const visibleLimit = 6;
  const shouldCollapse = entries.length > visibleLimit;
  const visibleItems = SUB_SHOW_ALL_ENTRIES ? entries : entries.slice(0, visibleLimit);
  const selectedNames = selectedClasses.map(c => c.name);
  const isOnlyMine = selectedClasses.length <= 1;

  const title = !saved?.name && !selectedNames.length
    ? 'Nie wybrano jeszcze klasy'
    : isOnlyMine
      ? `Twoja klasa · ${saved?.name || '—'}`
      : `Obserwowane · ${selectedNames.join(', ')}`;

  return `
    <article class="sub-summary-card ${entries.some(e => e.type === 'cancelled') ? 'sub-card--mine' : ''}">
      <div class="sub-top">
        <div class="sub-teacher">${escapeHtml(title)}</div>
        <div class="sub-type ${stats.cancelledCount ? 'cancelled' : ''}">
          ${stats.total ? `${stats.total} ${changeWord(stats.total)}` : 'czysto'}
        </div>
      </div>

      <div class="sub-line">
        ${!saved?.name && !selectedNames.length
          ? 'Kliknij „Wybierz klasę” w górnym pasku lub przełącz na zakładkę „Mapa wszystkich klas”, aby zobaczyć pełny przegląd szkoły.'
          : stats.total
            ? `${isOnlyMine ? 'Masz dzisiaj' : 'W obserwowanych klasach jest'} ${stats.total} ${changeWord(stats.total)}.`
            : 'Brak odwołań i zastępstw dla wskazanych oddziałów.'
        }
      </div>

      ${stats.total ? `
        <div class="sub-meta">
          ${stats.cancelledCount ? `<span class="sub-chip mine">❌ Odwołane: ${escapeHtml(stats.cancelledLessons)}</span>` : ''}
          ${stats.substitutionCount ? `<span class="sub-chip">🔄 Zastępstwo: ${escapeHtml(stats.substitutionLessons)}</span>` : ''}
          ${stats.movedCount ? `<span class="sub-chip">🔀 Przeniesione: ${escapeHtml(stats.movedLessons)}</span>` : ''}
        </div>
      ` : ''}

      <div class="sub-mini-list">
        ${visibleItems.length
          ? visibleItems.map(item => `
              <div class="sub-mini-item sub-card--${escapeHtml(item.type)}">
                <div class="sub-mini-head">
                  <div class="sub-mini-title">${escapeHtml(formatSubEntryTitle(item))}</div>
                  <div class="sub-type ${typeClass(item.type)}">${typeLabel(item.type)}</div>
                </div>
                <div class="sub-line">${escapeHtml(formatSubEntryDescription(item))}</div>
              </div>
            `).join('')
          : ''
        }
      </div>

      ${shouldCollapse ? `
        <button id="subEntriesToggle" class="sub-more-button" type="button">
          ${SUB_SHOW_ALL_ENTRIES ? 'Zwiń listę' : `Pokaż wszystkie wpisy (+${entries.length - visibleLimit})`}
        </button>
      ` : ''}
    </article>
  `;
}

function renderSubstitutions(data) {
  if (!substitutionsList) return;

  const saved = getSavedClass();
  const availableClasses = getClassesWithSubstitutions(data);
  const selectedClasses = getSelectedSubClasses(saved, availableClasses);
  const selectedEntries = collectEntriesForSelectedClasses(data, selectedClasses);
  const absentTeachers = getAbsentTeachers(data);
  const specialNotices = window.RolbudaCore?.extractSpecialSchoolNotices(data) || [];

  if (subDate) {
    subDate.textContent = data.dateLabel || data.general?.[0]?.raw || 'Zastępstwa';
  }

  if (subPdfLink) {
    if (data.source && /^https?:\/\//i.test(data.source)) {
      subPdfLink.href = data.source;
      subPdfLink.classList.remove('hidden');
    } else {
      subPdfLink.classList.add('hidden');
    }
  }

  if (subMyClass) subMyClass.textContent = saved?.name || 'Brak';
  if (subCount) {
    subCount.textContent = `${availableClasses.length} klas ze zmianami · ${absentTeachers.length} ${teacherWord(absentTeachers.length)}`;
  }

  const bentoSub = document.getElementById('bentoSubStat');
  if (bentoSub) {
    bentoSub.textContent = saved?.name
      ? `${saved.name}: ${collectEntriesForSingleClass(data, saved.name).length} zmian`
      : `${availableClasses.length} klas dziś`;
  }

  document.querySelectorAll('[data-sub-view]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.subView === SUB_VIEW_MODE);
  });

  if (SUB_VIEW_MODE === 'heatmap') {
    const core = window.RolbudaCore;
    const filteredClasses = availableClasses.filter(c => {
      const prof = core ? core.getClassProfile(c.name) : { sector: 'PZS2' };
      if (SUB_HEATMAP_SECTOR !== 'ALL' && prof.sector !== SUB_HEATMAP_SECTOR) return false;
      if (SUB_HEATMAP_QUERY && !c.name.toLowerCase().includes(SUB_HEATMAP_QUERY.toLowerCase())) return false;
      return true;
    });

    substitutionsList.innerHTML = `
      <div class="sub-heatmap-toolbar">
        <div class="pill-group">
          ${['ALL', 'LO', 'TECH', 'BS'].map(sec => `
            <button type="button" class="pill-btn ${SUB_HEATMAP_SECTOR === sec ? 'active' : ''}" data-sub-sec="${sec}">
              ${sec === 'ALL' ? 'Cała szkoła' : sec === 'LO' ? 'IV LO' : sec === 'TECH' ? 'Technikum' : 'Branżowa'}
            </button>
          `).join('')}
        </div>
        <input type="search" class="radar-search-input sub-hm-search" id="subHmSearch" placeholder="Filtruj klasę (np. 4Ti, 2LOa)..." value="${escapeHtml(SUB_HEATMAP_QUERY)}" />
      </div>

      <div class="sub-heatmap-grid">
        ${filteredClasses.length ? filteredClasses.map(cls => {
          const canc = cls.entries.filter(e => e.type === 'cancelled').length;
          const subs = cls.entries.length - canc;
          const isMine = saved?.name && normalizeClassName(saved.name) === cls.key;
          return `
            <article class="hm-class-card ${isMine ? 'is-mine' : ''}">
              <div class="hm-card-head">
                <strong>${escapeHtml(cls.name)}</strong>
                <div class="hm-badges">
                  ${canc ? `<span class="sub-type cancelled">-${canc} odwoł.</span>` : ''}
                  ${subs ? `<span class="sub-type substitution">${subs} zast.</span>` : ''}
                </div>
              </div>
              <div class="hm-entries">
                ${cls.entries.map(e => `<div class="hm-entry-line">• ${escapeHtml(formatSubEntryDescription(e))}</div>`).join('')}
              </div>
              <button type="button" class="hm-jump-plan" data-jump-class-plan="${escapeHtml(cls.name)}">
                Otwórz w Planie 2.0 →
              </button>
            </article>
          `;
        }).join('') : `<div class="sub-empty">Brak klas spełniających kryteria filtra.</div>`}
      </div>
    `;
  } else if (SUB_VIEW_MODE === 'teachers') {
    const groups = getTeacherGroups(data);
    substitutionsList.innerHTML = `
      <div class="sub-heatmap-grid">
        ${groups.length ? groups.map(g => `
          <article class="hm-class-card">
            <div class="hm-card-head">
              <strong>👩‍🏫 ${escapeHtml(g.teacher)}</strong>
              <span class="sub-type info">${g.entries.length} poz.</span>
            </div>
            <div class="hm-entries">
              ${g.entries.map(e => `<div class="hm-entry-line">• ${escapeHtml(formatSubEntryDescription(e))}</div>`).join('')}
            </div>
          </article>
        `).join('') : `<div class="sub-empty">Brak pogrupowanych wpisów nauczycieli.</div>`}
      </div>
    `;
  } else if (SUB_VIEW_MODE === 'raw') {
    substitutionsList.innerHTML = `
      <div class="raw-bulletin-box">
        <pre>${escapeHtml(data.rawText || (data.general || []).map(g => g.raw).join('\n') || 'Brak surowego tekstu komunikatu.')}</pre>
      </div>
    `;
  } else {
    substitutionsList.innerHTML = `
      ${SUB_FILTER_OPEN ? renderSubClassFilter(availableClasses, selectedClasses, saved) : ''}
      <div class="sub-summary-grid">
        ${renderPersonalCard(selectedEntries, saved, selectedClasses)}

        <div class="sub-side-stack">
          <article class="sub-summary-card">
            <div class="sub-top">
              <div class="sub-teacher">Nieobecni nauczyciele</div>
              <div class="sub-type info">${absentTeachers.length} ${teacherWord(absentTeachers.length)}</div>
            </div>
            <div class="absent-pills-wrap">
              ${absentTeachers.length
                ? absentTeachers.map(t => `<span class="absent-teacher-pill">${escapeHtml(t)}</span>`).join('')
                : '<span class="muted-note">Brak danych o nieobecnych nauczycielach.</span>'
              }
            </div>
          </article>

          ${specialNotices.length ? `
            <article class="sub-summary-card">
              <div class="sub-top">
                <div class="sub-teacher">Praktyki, Erasmus+ i wydarzenia</div>
                <div class="sub-type substitution">${specialNotices.length} info</div>
              </div>
              <div class="special-notices-list">
                ${specialNotices.map(n => `
                  <div class="special-notice-item">
                    <span>${n.icon}</span>
                    <div>
                      <strong>${escapeHtml(n.category)}</strong>
                      <p>${escapeHtml(n.text)}</p>
                    </div>
                  </div>
                `).join('')}
              </div>
            </article>
          ` : ''}
        </div>
      </div>
    `;
  }

  bindSubClassFilterEvents();
  bindSubEntriesToggle();
  bindSubExtraViewEvents();

  if (subToggle) {
    const extraCount = selectedClasses.filter(c => !c.isMain).length;
    subToggle.textContent = extraCount ? `+ Obserwowane (${extraCount})` : '+ Obserwuj klasy';
    subToggle.style.display = availableClasses.length ? 'inline-flex' : 'none';
  }
}

function bindSubExtraViewEvents() {
  document.querySelectorAll('[data-sub-sec]').forEach(btn => {
    btn.addEventListener('click', () => {
      SUB_HEATMAP_SECTOR = btn.dataset.subSec;
      renderSubstitutions(SUB_DATA);
    });
  });

  const hmInput = document.getElementById('subHmSearch');
  if (hmInput) {
    hmInput.addEventListener('input', () => {
      const pos = hmInput.selectionStart;
      SUB_HEATMAP_QUERY = hmInput.value;
      renderSubstitutions(SUB_DATA);
      const next = document.getElementById('subHmSearch');
      if (next) {
        next.focus();
        try { next.setSelectionRange(pos, pos); } catch {}
      }
    });
  }

  document.querySelectorAll('[data-jump-class-plan]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetName = btn.dataset.jumpClassPlan;
      const found = CLASSES.find(c => normalizeClassName(c.name) === normalizeClassName(targetName));
      if (found) {
        CURRENT_PLAN_DAY = getSubWeekdayName() || CURRENT_PLAN_DAY;
        loadPlan(found.id, found.name);
        document.getElementById('plan')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

function bindSubClassFilterEvents() {
  document.querySelectorAll('.sub-class-option input[type="checkbox"]').forEach(input => {
    input.addEventListener('change', () => {
      const key = input.value;
      if (input.checked) EXTRA_SUB_CLASSES.add(key);
      else EXTRA_SUB_CLASSES.delete(key);
      SUB_SHOW_ALL_ENTRIES = false;
      saveExtraSubClasses();
      renderSubstitutions(SUB_DATA);
      if (aiSummary) aiSummary.textContent = buildSummary(SUB_DATA, getSavedClass());
    });
  });
}

function bindSubEntriesToggle() {
  const btn = document.getElementById('subEntriesToggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    SUB_SHOW_ALL_ENTRIES = !SUB_SHOW_ALL_ENTRIES;
    renderSubstitutions(SUB_DATA);
  });
}

async function loadSubstitutions() {
  try {
    if (subStatus) subStatus.textContent = 'Ładowanie...';
    const res = await fetch(SUB_BACKEND_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.offline) throw new Error('Offline SW fallback');

    SUB_DATA = {
      ...data,
      general: Array.isArray(data.general) ? data.general : [],
      teachers: Array.isArray(data.teachers) ? data.teachers : [],
      rawText: data.rawText || '',
      absentTeachers: Array.isArray(data.absentTeachers) ? data.absentTeachers : []
    };
    saveLocalCache(SUBS_CACHE_KEY, SUB_DATA);
    setNetworkOnlineState(true);
  } catch (e) {
    const cached = loadLocalCache(SUBS_CACHE_KEY);
    setNetworkOnlineState(false);
    if (cached) {
      SUB_DATA = cached;
    } else if (window.RolbudaSeed?.SUBS_SEED) {
      SUB_DATA = window.RolbudaSeed.SUBS_SEED;
    } else {
      if (subStatus) subStatus.textContent = 'Błąd';
      if (aiSummary) aiSummary.textContent = 'Brak połączenia — nie udało się pobrać arkusza zastępstw.';
      if (substitutionsList) {
        substitutionsList.innerHTML = `<div class="sub-empty">Brak połączenia i brak zapisanej kopii zastępstw w pamięci urządzenia.</div>`;
      }
      return;
    }
  }

  SUB_FILTER_OPEN = false;
  SUB_SHOW_ALL_ENTRIES = false;
  rebuildPlanSubstitutionIndex();
  renderSubstitutions(SUB_DATA);
  if (CURRENT_PLAN_DATA) renderPlan();
  if (aiSummary) aiSummary.textContent = buildSummary(SUB_DATA, getSavedClass());
  if (ACTIVE_QUICK_MODE === 'teachers') renderQuickPanel();
  if (window.RolbudaScanner) {
    window.RolbudaScanner.rebuildIndices(SUB_DATA);
    refreshScanner();
  }
  renderTacticalDeck();
  if (subStatus) subStatus.textContent = 'Gotowe';
}

function renderNewsItems() {
  if (!newsContainer) return;
  const q = NEWS_QUERY.trim().toLowerCase();
  const filtered = NEWS_ITEMS.filter(item => {
    if (!q) return true;
    return (
      String(item.title || '').toLowerCase().includes(q) ||
      String(item.desc || '').toLowerCase().includes(q)
    );
  });

  if (!filtered.length) {
    newsContainer.innerHTML = `
      <article class="announcement">
        <div class="date-pill">PZS2<br/>INFO</div>
        <div>
          <strong>Brak pasujących aktualności</strong>
          <p>Spróbuj zmienić frazę wyszukiwania powyżej.</p>
        </div>
        <div class="chip">filtr</div>
      </article>
    `;
    return;
  }

  newsContainer.innerHTML = filtered.map(item => {
    const href = item.href && /^https?:\/\//i.test(item.href) ? item.href : 'https://pzs2pszczyna.pl';
    return `
      <article class="announcement announcement-clickable">
        <div class="date-pill">PZS2<br/>2026</div>
        <div>
          <strong><a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title || 'Komunikat szkolny')}</a></strong>
          <p>${escapeHtml(item.desc || '')}</p>
          <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="news-read-more">Czytaj pełny artykuł na pzs2pszczyna.pl ↗</a>
        </div>
        <div class="chip">artykuł</div>
      </article>
    `;
  }).join('');
}

async function loadNews() {
  if (!newsContainer) return;
  try {
    const res = await fetch(NEWS_BACKEND_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (Array.isArray(data) && data.length) {
      NEWS_ITEMS = data;
      saveLocalCache(NEWS_CACHE_KEY, data);
      renderNewsItems();
      return;
    }
  } catch {
    const cached = loadLocalCache(NEWS_CACHE_KEY);
    if (Array.isArray(cached) && cached.length) {
      NEWS_ITEMS = cached;
      renderNewsItems();
      return;
    }
    if (Array.isArray(window.RolbudaSeed?.NEWS_SEED)) {
      NEWS_ITEMS = window.RolbudaSeed.NEWS_SEED;
      renderNewsItems();
    }
  }
}

function detectPlanGroupCount(data) {
  const text = Array.isArray(data?.rows)
    ? data.rows.flatMap(row => Array.isArray(row) ? row : []).flatMap(cell => normalizeCell(cell)).join(' ')
    : '';
  let maxGroups = 1;
  for (const match of text.matchAll(/\b([1-3])\s*\/\s*([2-3])\b/g)) {
    maxGroups = Math.max(maxGroups, Number(match[2]));
  }
  return Math.min(3, Math.max(1, maxGroups));
}

function getPlanGroupOptions(data) {
  const count = detectPlanGroupCount(data);
  return [
    { value: 'all', label: 'Cała klasa (wszystkie grupy)' },
    ...Array.from({ length: count > 1 ? count : 0 }, (_, idx) => ({
      value: String(idx + 1),
      label: `Grupa ${idx + 1}/${count}`
    }))
  ];
}

function getPlanGroupStorageKey(className) {
  return `pzs2_plan_group_${normalizeClassName(className)}`;
}

function loadPlanGroup(className, data) {
  const options = getPlanGroupOptions(data);
  const allowed = new Set(options.map(o => o.value));
  const key = getPlanGroupStorageKey(className);
  let saved = null;
  try { saved = localStorage.getItem(key); } catch {}
  if (!saved) {
    try { saved = localStorage.getItem('group'); } catch {}
  }
  if (saved && allowed.has(saved)) return saved;
  return 'all';
}

function savePlanGroup(className, group) {
  try {
    localStorage.setItem(getPlanGroupStorageKey(className), group);
    localStorage.setItem('group', group);
  } catch {}
}

function getDefaultPlanWeekday(date = window.RolbudaCore ? window.RolbudaCore.getNow() : new Date()) {
  const day = date.getDay();
  const afterSchool = date.getHours() >= 20;
  const weekdayIndex = {
    1: 'poniedziałek',
    2: 'wtorek',
    3: 'środa',
    4: 'czwartek',
    5: 'piątek'
  };
  if (day >= 1 && day <= 5 && !afterSchool) return weekdayIndex[day];
  let next = day >= 1 && day <= 5 && afterSchool ? day + 1 : 1;
  if (next === 6 || next === 0) next = 1;
  return weekdayIndex[next] || 'poniedziałek';
}

function getPlanDayColumnIndex(rows, weekday) {
  const header = rows[0] || [];
  const wanted = String(weekday || '').toLowerCase();
  if (!wanted) return -1;
  const direct = header.findIndex(cell => normalizeCell(cell).join(' ').toLowerCase().includes(wanted));
  if (direct >= 0) return direct;
  const fallback = { 'poniedziałek': 2, 'wtorek': 3, 'środa': 4, 'czwartek': 5, 'piątek': 6 };
  return fallback[wanted] ?? -1;
}

function getAvailablePlanDays(rows) {
  return PLAN_WEEKDAYS.filter(day => getPlanDayColumnIndex(rows, day) >= 0);
}

function getLessonNumberFromPlanRow(row) {
  const firstCell = normalizeCell(row?.[0]).join(' ');
  const direct = firstCell.match(/\b(\d{1,2})\b/);
  if (direct) return Number(direct[1]);
  const wholeRow = Array.isArray(row) ? row.flatMap(cell => normalizeCell(cell)).join(' ') : '';
  const fallback = wholeRow.match(/\b(\d{1,2})\b/);
  return fallback ? Number(fallback[1]) : null;
}

function isNoiseRow(row) {
  const text = row.flatMap(cell => normalizeCell(cell)).join(' ').toLowerCase();
  return text.includes('drukuj') || text.includes('wygenerowano') || text.includes('plan lekcji') || text.includes('obowiązuje od');
}

async function loadClasses() {
  try {
    const res = await fetch(CLASSES_BACKEND_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (Array.isArray(data) && data.length) {
      CLASSES = data;
      saveLocalCache(CLASSES_CACHE_KEY, data);
    }
  } catch {
    const cached = loadLocalCache(CLASSES_CACHE_KEY);
    if (Array.isArray(cached) && cached.length) {
      CLASSES = cached;
    } else if (Array.isArray(window.RolbudaSeed?.CLASSES_SEED)) {
      CLASSES = window.RolbudaSeed.CLASSES_SEED;
    }
  }

  if (!CLASSES.length) {
    if (planStatus) planStatus.textContent = 'Brak klas';
    return;
  }

  renderClassButtons(CLASSES);
  updateHeaderClassUI();

  if (window.RolbudaScanner) {
    window.RolbudaScanner.syncTimeDefaults();
    window.RolbudaScanner.hydrateSchoolMatrix(CLASSES, SUB_DATA, () => {
      refreshScanner();
      const freeNow = window.RolbudaScanner.getRoomsSnapshot(
        window.RolbudaScanner.state.selectedDay,
        window.RolbudaScanner.state.selectedLesson
      ).filter(r => r.isFree).length;
      const bentoCampus = document.getElementById('bentoCampusStat');
      if (bentoCampus && freeNow > 0) bentoCampus.textContent = `${freeNow} wolnych sal`;
    });
  }

  const saved = getSavedClass();
  const savedClassIsCurrent = saved?.selectionVersion === CURRENT_SCHOOL_YEAR;

  if (saved && savedClassIsCurrent) {
    await loadPlan(saved.id, saved.name, { isUserClass: true });
    if (planStatus) planStatus.textContent = `Twoja klasa: ${saved.name}`;
  } else {
    if (saved) localStorage.removeItem(USER_CLASS_KEY);
    const default4Ti = CLASSES.find(c => c.name.toLowerCase() === '4ti') || CLASSES[0];
    if (default4Ti) {
      await loadPlan(default4Ti.id, default4Ti.name, { isUserClass: false });
    }
    showClassModal(CLASSES);
  }
}

function renderClassButtons(list) {
  if (!classList) return;
  const core = window.RolbudaCore;
  const filtered = list.filter(c => {
    if (ACTIVE_CLASS_SECTOR === 'ALL') return true;
    const prof = core ? core.getClassProfile(c.name) : { sector: 'PZS2' };
    return prof.sector === ACTIVE_CLASS_SECTOR;
  });

  const saved = getSavedClass();

  classList.innerHTML = `
    <div class="class-picker-grid">
      <select id="classSelect" class="class-select" aria-label="Wybierz klasę">
        <option value="">Wybierz klasę z listy (${filtered.length})...</option>
        ${filtered.map(c => `
          <option value="${escapeHtml(c.id)}" ${c.name === CURRENT_CLASS_NAME ? 'selected' : ''}>
            ${escapeHtml(c.name)}${saved?.name === c.name ? ' ★ Twoja klasa' : ''}
          </option>
        `).join('')}
      </select>
      <div class="class-chips-strip">
        ${filtered.slice(0, 18).map(c => `
          <button type="button" class="class-chip ${c.name === CURRENT_CLASS_NAME ? 'active' : ''}" data-pick-class="${escapeHtml(c.id)}">
            ${escapeHtml(c.name)}
          </button>
        `).join('')}
      </div>
    </div>
  `;

  const select = document.getElementById('classSelect');
  if (select) {
    select.addEventListener('change', () => {
      const selected = list.find(c => c.id === select.value);
      if (selected) selectAndActivateClass(selected);
    });
  }

  classList.querySelectorAll('[data-pick-class]').forEach(btn => {
    btn.addEventListener('click', () => {
      const selected = list.find(c => c.id === btn.dataset.pickClass);
      if (selected) selectAndActivateClass(selected);
    });
  });
}

function selectAndActivateClass(selected) {
  window.RolbudaCore?.playSynth('switch');
  saveClass(selected);
  loadPlan(selected.id, selected.name, { isUserClass: true });
  EXTRA_SUB_CLASSES = new Set();
  SUB_FILTER_OPEN = false;
  SUB_SHOW_ALL_ENTRIES = false;
  saveExtraSubClasses();
  if (aiSummary) aiSummary.textContent = buildSummary(SUB_DATA, selected);
  renderSubstitutions(SUB_DATA);
  renderClassButtons(CLASSES);
}

function renderClassProfileInfo(className) {
  if (!classProfileBanner) return;
  const core = window.RolbudaCore;
  if (!core || !className) {
    classProfileBanner.innerHTML = '';
    return;
  }
  const prof = core.getClassProfile(className);
  const bentoPlan = document.getElementById('bentoPlanStat');
  if (bentoPlan) bentoPlan.textContent = `${className} · ${CURRENT_GROUP === 'all' ? 'cała' : `gr. ${CURRENT_GROUP}`}`;

  classProfileBanner.innerHTML = `
    <div class="profile-banner-inner">
      <span class="profile-icon">${prof.icon}</span>
      <div>
        <strong>${escapeHtml(className)} · ${escapeHtml(prof.badge)} (${escapeHtml(prof.school)})</strong>
        <span>${escapeHtml(prof.qual)}</span>
      </div>
    </div>
  `;
}

function renderPlan() {
  const data = CURRENT_PLAN_DATA;
  const className = CURRENT_CLASS_NAME;

  if (!planPreview) return;
  renderClassProfileInfo(className);

  if (!data || !Array.isArray(data.rows) || !data.rows.length) {
    planPreview.innerHTML = `<div class="sub-empty">Brak danych planu dla wybranego oddziału.</div>`;
    return;
  }

  const rows = data.rows.filter(row => Array.isArray(row) && row.length && !isNoiseRow(row));
  if (!rows.length) {
    planPreview.innerHTML = `<div class="sub-empty">Brak wierszy planu lekcji.</div>`;
    return;
  }

  const header = rows[0];
  const bodyRows = rows.slice(1);
  const groupOptions = getPlanGroupOptions(data);

  if (!groupOptions.some(option => option.value === CURRENT_GROUP)) {
    CURRENT_GROUP = 'all';
  }

  const availableDays = getAvailablePlanDays(rows);
  CURRENT_PLAN_DAY = availableDays.includes(CURRENT_PLAN_DAY)
    ? CURRENT_PLAN_DAY
    : getDefaultPlanWeekday();

  const currentDayColumn = getPlanDayColumnIndex(rows, CURRENT_PLAN_DAY);
  const subDay = getSubWeekdayName();
  const classSubEntries = collectEntriesForSingleClass(SUB_DATA, className);
  const bellState = window.RolbudaCore?.getBellState();
  const liveDay = bellState?.dayName || '';
  const liveLessonNr = bellState?.currentLesson?.nr ?? -1;

  const subDayNotice = (classSubEntries.length && subDay && availableDays.includes(subDay) && CURRENT_PLAN_DAY !== subDay)
    ? `
      <div class="plan-sub-day-banner">
        <span>⚡ Arkusz zastępstw dotyczy dnia: <strong>${escapeHtml(subDay)}</strong> (${classSubEntries.length} ${changeWord(classSubEntries.length)} dla ${escapeHtml(className)})</span>
        <button type="button" class="chip-btn" id="jumpSubDayBtn">Pokaż ${escapeHtml(subDay)} →</button>
      </div>
    `
    : '';

  planPreview.innerHTML = `
    <div class="plan-toolbar-row">
      <div class="plan-meta">
        <strong>Oddział ${escapeHtml(className)}</strong>
        ${data.validFrom ? ` · obowiązuje od: ${escapeHtml(data.validFrom)}` : ''}
        ${data.generatedAt ? ` · aktualizacja planu: ${escapeHtml(data.generatedAt)}` : ''}
      </div>

      <div class="plan-controls">
        <label class="plan-select-wrap">
          <span class="sr-only">Wybierz grupę</span>
          <select id="groupSelect" class="plan-select" aria-label="Wybierz grupę">
            ${groupOptions.map(option => `
              <option value="${option.value}">${escapeHtml(option.label)}</option>
            `).join('')}
          </select>
        </label>
      </div>
    </div>

    ${subDayNotice}

    <div class="timetable timetable-desktop">
      <div class="timetable-row timetable-head">
        ${header.map((cell, idx) => {
          const wd = PLAN_WEEKDAYS.find(d => getPlanDayColumnIndex(rows, d) === idx) || '';
          const isSubDay = wd && wd === subDay;
          const isToday = wd && wd === liveDay;
          return `<div class="${isToday ? 'th-today' : ''}">
            ${escapeHtml(normalizeCell(cell).join(' '))}
            ${isSubDay && classSubEntries.length ? `<span class="th-sub-dot" title="Dzień z aktywnymi zastępstwami">⚡</span>` : ''}
          </div>`;
        }).join('')}
      </div>

      ${bodyRows.map(row => {
        const lessonNumber = getLessonNumberFromPlanRow(row);
        const isLiveRow = lessonNumber != null && lessonNumber === liveLessonNr;
        return `
          <div class="timetable-row ${isLiveRow ? 'row-live-now' : ''}">
            ${row.map((cell, index) => {
              const dayName = PLAN_WEEKDAYS.find(day => getPlanDayColumnIndex(rows, day) === index) || '';
              if (!dayName || lessonNumber == null) {
                return `<div class="tt-meta-cell">${escapeHtml(normalizeCell(cell).join(' '))}</div>`;
              }

              const change = getPlanCellChanges({ lessonNumber, dayName, cell, className });
              const isLiveCell = isLiveRow && dayName === liveDay;
              const classes = [
                'tt-lesson-cell',
                change.type ? `plan-cell--${change.type}` : '',
                isLiveCell ? 'plan-cell--live' : ''
              ].filter(Boolean).join(' ');

              const badge = change.label
                ? `<div class="plan-change-badge">${escapeHtml(change.label)}</div>`
                : '';

              return `
                <div class="${classes}" data-inspect-day="${escapeHtml(dayName)}" data-inspect-lesson="${lessonNumber}" tabindex="0" role="button">
                  ${badge}
                  ${renderRichPlanCell(cell, { lessonNumber, dayName, className })}
                </div>
              `;
            }).join('')}
          </div>
        `;
      }).join('')}
    </div>

    <div class="timetable-mobile">
      <div class="plan-day-tabs" role="tablist" aria-label="Dzień planu lekcji">
        ${availableDays.map(day => `
          <button
            class="plan-day-tab ${day === CURRENT_PLAN_DAY ? 'active' : ''}"
            type="button"
            role="tab"
            aria-selected="${day === CURRENT_PLAN_DAY ? 'true' : 'false'}"
            data-plan-day="${escapeHtml(day)}"
          >${escapeHtml(MOBILE_PLAN_DAY_LABELS[day] || day)}${day === subDay && classSubEntries.length ? ' ⚡' : ''}</button>
        `).join('')}
      </div>

      <div class="mobile-plan-list">
        ${currentDayColumn >= 0
          ? bodyRows.map(row => {
              const lessonNumber = getLessonNumberFromPlanRow(row);
              const time = normalizeCell(row?.[1]).join(' · ');
              const cell = row?.[currentDayColumn];
              const change = getPlanCellChanges({
                lessonNumber,
                dayName: CURRENT_PLAN_DAY,
                cell,
                className
              });
              const isLiveCell = lessonNumber === liveLessonNr && CURRENT_PLAN_DAY === liveDay;
              const changeClass = [
                change.type ? `plan-cell--${change.type}` : '',
                isLiveCell ? 'plan-cell--live' : ''
              ].filter(Boolean).join(' ');
              const changeLabel = change.label
                ? `<span class="plan-change-badge">${escapeHtml(change.label)}</span>`
                : '';

              return `
                <article class="mobile-plan-row ${changeClass}" data-inspect-day="${escapeHtml(CURRENT_PLAN_DAY)}" data-inspect-lesson="${lessonNumber}">
                  <div class="mobile-plan-meta">
                    <span class="mobile-plan-number">${lessonNumber == null ? '—' : escapeHtml(lessonNumber)}</span>
                    ${time ? `<span class="mobile-plan-time">${escapeHtml(time)}</span>` : ''}
                  </div>
                  <div class="mobile-plan-content ${changeClass}">
                    ${changeLabel}
                    ${renderRichPlanCell(cell, { lessonNumber, dayName: CURRENT_PLAN_DAY, className })}
                  </div>
                </article>
              `;
            }).join('')
          : `<div class="plan-empty-day">Brak danych dla wybranego dnia.</div>`
        }
      </div>
    </div>
  `;

  const groupSelect = document.getElementById('groupSelect');
  if (groupSelect) {
    groupSelect.value = CURRENT_GROUP;
    groupSelect.addEventListener('change', () => {
      CURRENT_GROUP = groupSelect.value;
      savePlanGroup(className, CURRENT_GROUP);
      renderPlan();
      renderTacticalDeck();
      refreshToolkit();
      if (aiSummary) aiSummary.textContent = buildSummary(SUB_DATA, getSavedClass());
    });
  }

  const jumpSubBtn = document.getElementById('jumpSubDayBtn');
  if (jumpSubBtn && subDay) {
    jumpSubBtn.addEventListener('click', () => {
      CURRENT_PLAN_DAY = subDay;
      renderPlan();
    });
  }

  document.querySelectorAll('.plan-day-tab').forEach(button => {
    button.addEventListener('click', () => {
      const nextDay = button.dataset.planDay;
      if (!availableDays.includes(nextDay)) return;
      CURRENT_PLAN_DAY = nextDay;
      window.RolbudaCore?.playSynth('tap');
      renderPlan();
    });
  });

  planPreview.querySelectorAll('[data-inspect-day]').forEach(cellEl => {
    cellEl.addEventListener('click', () => {
      const day = cellEl.dataset.inspectDay;
      const nr = Number(cellEl.dataset.inspectLesson);
      openLessonInspector(day, nr, rows);
    });
  });
}

function openLessonInspector(dayName, lessonNr, rows) {
  const modal = document.getElementById('lessonModal');
  const titleEl = document.getElementById('lessonModalTitle');
  const bodyEl = document.getElementById('lessonModalBody');
  if (!modal || !bodyEl || !rows) return;

  const col = getPlanDayColumnIndex(rows, dayName);
  const row = rows.slice(1).find(r => getLessonNumberFromPlanRow(r) === lessonNr);
  const cell = row ? row[col] : [];
  const lines = normalizeCell(cell);
  const core = window.RolbudaCore;
  const bell = core?.BELL_SCHEDULE?.find(b => b.nr === lessonNr);
  const change = getPlanCellChanges({ lessonNumber: lessonNr, dayName, cell, className: CURRENT_CLASS_NAME });
  const pins = window.RolbudaToolkit?.getPinsForSlot(CURRENT_CLASS_NAME, dayName, lessonNr) || [];

  if (titleEl) {
    titleEl.textContent = `${CURRENT_CLASS_NAME} · ${dayName.charAt(0).toUpperCase() + dayName.slice(1)} · Lekcja ${lessonNr} (${bell ? `${bell.start}–${bell.end}` : ''})`;
  }

  const parsedLines = lines.map(l => core ? core.parsePlanLine(l) : null).filter(Boolean);

  bodyEl.innerHTML = `
    ${change.entries.length ? `
      <div class="inspector-sub-alert sub-card--${escapeHtml(change.type)}">
        <strong>⚡ Aktywna zmiana w arkuszu zastępstw:</strong>
        ${change.entries.map(e => `<div>${escapeHtml(formatSubEntryDescription(e))}</div>`).join('')}
      </div>
    ` : ''}

    ${parsedLines.length ? parsedLines.map(p => `
      <div class="inspector-lesson-card">
        <div class="inspector-subj-head">
          <span class="inspector-icon">${p.subjectIcon}</span>
          <div>
            <strong>${escapeHtml(p.subjectFull)}</strong>
            <small>Zapis w planie: ${escapeHtml(p.raw)} ${p.group ? `· Grupa ${escapeHtml(p.group)}` : '· Cała klasa'}</small>
          </div>
        </div>
        <div class="inspector-meta-grid">
          <div class="inspector-meta-box">
            <span>Sala i budynek</span>
            <strong>${escapeHtml(p.roomInfo?.badge || 'Brak stałej sali')}</strong>
            <small>${escapeHtml(p.roomInfo?.building?.name || '')} · ${escapeHtml(p.roomInfo?.floor || '')}</small>
            ${p.room && p.room !== '@' ? `<button type="button" class="chip-btn" data-modal-room="${escapeHtml(p.room)}">Pokaż salę na mapie →</button>` : ''}
          </div>
          <div class="inspector-meta-box">
            <span>Nauczyciel</span>
            <strong>Kod: ${escapeHtml(p.teacherCode || '—')}</strong>
            <small>${escapeHtml(window.RolbudaScanner?.state?.teacherFullNames?.get(p.teacherCode) || 'Kliknij, aby otworzyć pełny rozkład')}</small>
            ${p.teacherCode ? `<button type="button" class="chip-btn" data-modal-teacher="${escapeHtml(p.teacherCode)}">Rozkład nauczyciela →</button>` : ''}
          </div>
        </div>
      </div>
    `).join('') : `<div class="sub-empty">Okienko / brak zaplanowanych zajęć na tej godzinie lekcyjnej.</div>`}

    <div class="inspector-pins-section">
      <h4>📌 Przypinki dla tej lekcji (${pins.length})</h4>
      ${pins.map(pin => `
        <div class="pin-row">
          <div class="pin-body"><strong>${escapeHtml(pin.type)}:</strong> <span>${escapeHtml(pin.note)}</span></div>
          <button type="button" class="chip-btn" data-modal-del-pin="${escapeHtml(pin.id)}">Usuń</button>
        </div>
      `).join('')}

      <form class="inspector-pin-form" id="modalQuickPinForm">
        <select class="radar-select" name="type">
          <option value="Sprawdzian">🔥 Sprawdzian</option>
          <option value="Kartkówka">📝 Kartkówka</option>
          <option value="Zadanie">📘 Zadanie</option>
          <option value="Projekt">💻 Projekt</option>
        </select>
        <input type="text" class="radar-search-input" name="note" placeholder="Dodaj notatkę / sprawdzian do tej lekcji..." required maxlength="80" />
        <button type="submit" class="btn btn-primary btn-sm">Przypnij</button>
      </form>
    </div>
  `;

  modal.classList.remove('hidden');

  bodyEl.querySelectorAll('[data-modal-room]').forEach(btn => {
    btn.addEventListener('click', () => {
      modal.classList.add('hidden');
      window.RolbudaScanner?.openRoomInRadar(btn.dataset.modalRoom);
      refreshScanner();
    });
  });

  bodyEl.querySelectorAll('[data-modal-teacher]').forEach(btn => {
    btn.addEventListener('click', () => {
      modal.classList.add('hidden');
      window.RolbudaScanner?.openTeacherInRadar(btn.dataset.modalTeacher);
      refreshScanner();
    });
  });

  bodyEl.querySelectorAll('[data-modal-del-pin]').forEach(btn => {
    btn.addEventListener('click', () => {
      window.RolbudaToolkit?.deletePin(btn.dataset.modalDelPin);
      openLessonInspector(dayName, lessonNr, rows);
      renderPlan();
      refreshToolkit();
    });
  });

  const qForm = document.getElementById('modalQuickPinForm');
  if (qForm) {
    qForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(qForm);
      const note = String(fd.get('note') || '').trim();
      if (!note) return;
      window.RolbudaToolkit?.addPin({
        className: CURRENT_CLASS_NAME,
        dayName,
        lessonNr,
        type: String(fd.get('type') || 'Sprawdzian'),
        note
      });
      showToast('Przypięto notatkę bezpośrednio do planu lekcji!', 'success');
      openLessonInspector(dayName, lessonNr, rows);
      renderPlan();
      refreshToolkit();
    });
  }
}

async function loadPlan(classId, className, { isUserClass = false } = {}) {
  const cacheKey = `${PLAN_CACHE_PREFIX}${classId}`;
  try {
    if (planStatus) planStatus.textContent = `Ładowanie: ${className}...`;
    const res = await fetch(`${PLAN_BACKEND_URL}?class=${encodeURIComponent(classId)}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data.offline) throw new Error('Offline SW');
    saveLocalCache(cacheKey, data);
    applyLoadedPlan(classId, className, data, isUserClass);
  } catch {
    const cached = loadLocalCache(cacheKey);
    if (cached) {
      applyLoadedPlan(classId, className, cached, isUserClass);
      if (planStatus) planStatus.textContent = `${className} (offline)`;
      return;
    }
    const seedPlan = window.RolbudaSeed?.PLANS_SEED?.[classId];
    if (seedPlan) {
      applyLoadedPlan(classId, className, seedPlan, isUserClass);
      if (planStatus) planStatus.textContent = `${className} (migawka offline)`;
      return;
    }
    if (planStatus) planStatus.textContent = 'Błąd planu';
  }
}

function applyLoadedPlan(classId, className, data, isUserClass) {
  CURRENT_CLASS_ID = classId;
  CURRENT_PLAN_DATA = data;
  CURRENT_CLASS_NAME = className;
  const saved = getSavedClass();
  if (isUserClass || (saved?.name && normalizeClassName(saved.name) === normalizeClassName(className))) {
    USER_OWN_PLAN_DATA = data;
  }
  CURRENT_GROUP = loadPlanGroup(className, data);
  if (!CURRENT_PLAN_DAY) CURRENT_PLAN_DAY = getDefaultPlanWeekday();
  rebuildPlanSubstitutionIndex();
  renderPlan();
  renderClassButtons(CLASSES);
  renderTacticalDeck();
  refreshToolkit();

  if (SUB_DATA && (SUB_DATA.general?.length || SUB_DATA.teachers?.length)) {
    renderSubstitutions(SUB_DATA);
    if (aiSummary) aiSummary.textContent = buildSummary(SUB_DATA, getSavedClass());
  }

  if (planStatus) planStatus.textContent = `Aktywny plan: ${className}`;
}

function renderTacticalDeck() {
  if (!tacticalDeck) return;
  const core = window.RolbudaCore;
  if (!core) return;

  const saved = getSavedClass();
  const targetClass = saved?.name || CURRENT_CLASS_NAME || '4Ti';
  const planSource = (saved?.name && USER_OWN_PLAN_DATA) ? USER_OWN_PLAN_DATA : CURRENT_PLAN_DATA;
  const bell = core.getBellState();

  const hudTitle = document.getElementById('heroHudTitle');
  const hudBadge = document.getElementById('heroHudBadge');
  const hudDesc = document.getElementById('heroHudDesc');
  const hudBar = document.getElementById('heroBellProgress');

  if (hudBar) hudBar.style.width = `${Math.round((bell.progress || 0) * 100)}%`;
  if (hudTitle) {
    const prof = core.getClassProfile(targetClass);
    hudTitle.textContent = `${prof.icon} ${targetClass} · ${prof.badge}`;
  }
  if (hudBadge) {
    hudBadge.textContent = bell.simulated ? 'TRYB SYMULACJI' : bell.clockText;
  }

  if (!planSource?.rows) {
    tacticalDeck.innerHTML = `
      <div class="tactical-card">
        <div class="tactical-row-top">
          <span class="tactical-kicker">🔔 ${escapeHtml(bell.headline)}</span>
          <span class="tactical-clock">${escapeHtml(bell.clockText)}</span>
        </div>
        <p class="tactical-sub">${escapeHtml(bell.subline)}</p>
      </div>
    `;
    return;
  }

  const cleanRows = planSource.rows.filter(r => Array.isArray(r) && r.length && !isNoiseRow(r));
  const activeDay = PLAN_WEEKDAYS.includes(bell.dayName) ? bell.dayName : (getSubWeekdayName() && PLAN_WEEKDAYS.includes(getSubWeekdayName()) ? getSubWeekdayName() : 'piątek');
  const entriesForDay = activeDay === getSubWeekdayName() ? collectEntriesForSingleClass(SUB_DATA, targetClass) : [];
  const impact = core.analyzeDayImpact({
    planRows: cleanRows,
    weekday: activeDay,
    group: CURRENT_GROUP,
    classEntries: entriesForDay
  });

  let nowSlotInfo = null;
  let nextSlotInfo = null;
  if (impact?.timeline?.length) {
    if (bell.currentLesson) {
      nowSlotInfo = impact.timeline.find(t => t.nr === bell.currentLesson.nr) || null;
      nextSlotInfo = impact.timeline.find(t => t.nr > bell.currentLesson.nr && !t.isCancelled) || null;
    } else if (bell.nextLesson) {
      nextSlotInfo = impact.timeline.find(t => t.nr >= bell.nextLesson.nr && !t.isCancelled) || impact.timeline[0];
    } else {
      nextSlotInfo = impact.timeline.find(t => !t.isCancelled) || impact.timeline[0];
    }
  }

  if (hudDesc && impact?.hasLessons) {
    hudDesc.textContent = impact.realStart && impact.realEnd
      ? `Rozkład na ${activeDay}: ${impact.realStart.start}–${impact.realEnd.end} (${impact.activeCount} lek.)${impact.savedMinutes > 0 ? ` · Zyskujesz +${impact.savedMinutes} min!` : ''}`
      : `Wszystkie zajęcia w dniu (${activeDay}) odwołane!`;
  }

  const nextTransit = (nowSlotInfo && nextSlotInfo && !nowSlotInfo.isCancelled)
    ? core.estimateTransit(nowSlotInfo.lines[0]?.roomInfo, nextSlotInfo.lines[0]?.roomInfo)
    : null;

  tacticalDeck.innerHTML = `
    <div class="tactical-grid">
      <div class="tactical-card tactical-primary">
        <div class="tactical-row-top">
          <span class="tactical-kicker">${bell.simulated ? '🧪 SYMULACJA · ' : ''}${escapeHtml(bell.headline)}</span>
          <span class="tactical-clock">${escapeHtml(bell.clockText)}</span>
        </div>
        <div class="tactical-main-status">
          ${nowSlotInfo
            ? nowSlotInfo.isCancelled
              ? `<strong>🎉 Lekcja ${nowSlotInfo.nr} jest dziś ODWOŁANA!</strong><span>${escapeHtml(nowSlotInfo.lines.map(l => l.subjectFull).join(' / '))}</span>`
              : `<strong>${escapeHtml(nowSlotInfo.lines.map(l => `${l.subjectIcon} ${l.subjectFull}`).join(' / '))}</strong>
                 <span>Sala: <b>${escapeHtml(nowSlotInfo.lines.map(l => l.roomInfo?.badge || l.room).join(', '))}</b> · ${escapeHtml(bell.subline)}</span>`
            : nextSlotInfo
              ? `<strong>Następna (${escapeHtml(activeDay)} · lek. ${nextSlotInfo.nr} o ${nextSlotInfo.bell.start}): ${escapeHtml(nextSlotInfo.lines.map(l => l.subjectFull).join(' / '))}</strong>
                 <span>Miejsce: <b>${escapeHtml(nextSlotInfo.lines.map(l => l.roomInfo?.badge || l.room).join(', '))}</b> · ${escapeHtml(bell.subline)}</span>`
              : `<strong>Brak lekcji w rozkładzie</strong><span>${escapeHtml(bell.subline)}</span>`
          }
        </div>
        ${nextTransit && nextTransit.sprint ? `
          <div class="tactical-transit-pill">🏃 ${escapeHtml(nextTransit.label)} (~${nextTransit.minutes} min)</div>
        ` : ''}
      </div>

      <div class="tactical-card tactical-balance">
        <div class="tactical-row-top">
          <span class="tactical-kicker">BILANS DNIA · ${escapeHtml(targetClass.toUpperCase())} (${escapeHtml(activeDay.toUpperCase())})</span>
          ${impact?.savedMinutes > 0 ? `<span class="gain-pill">+${impact.savedMinutes} min wolnego</span>` : `<span class="gain-pill neutral">Zgodnie z planem</span>`}
        </div>
        ${impact?.hasLessons && impact.realStart && impact.realEnd ? `
          <div class="balance-stats-row">
            <div>
              <small>Start dnia</small>
              <strong>${impact.realStart.start}</strong>
            </div>
            <div>
              <small>Fajrant</small>
              <strong>${impact.realEnd.end}</strong>
            </div>
            <div>
              <small>Lekcji</small>
              <strong>${impact.activeCount}/${impact.scheduledCount}</strong>
            </div>
            <div>
              <small>Okienka</small>
              <strong>${impact.gaps.length ? impact.gaps.map(g => `lek. ${g.lessons.join(',')}`).join('; ') : 'Brak'}</strong>
            </div>
          </div>
          ${impact.transits.length ? `<div class="balance-foot">⚡ Zmiany budynków dziś: ${impact.transits.length}× (Główny ↔ Internat / POSiR)</div>` : `<div class="balance-foot">🚶 Dojście na przystanek Szymanowskiego po lek. ${impact.realEnd.nr}: ok. ${impact.realEnd.end} + 3 min</div>`}
        ` : `<p class="tactical-sub">Brak aktywnych lekcji w analizowanym dniu.</p>`}
      </div>
    </div>
  `;
}

function updateLiveBellUI() {
  const core = window.RolbudaCore;
  if (!core) return;
  const bell = core.getBellState();

  if (liveBellText) {
    if (bell.mode === 'lesson') {
      liveBellText.textContent = `Lek. ${bell.currentLesson.nr} · ${core.formatDuration(bell.remainingSec)}`;
    } else if (bell.mode === 'break') {
      liveBellText.textContent = `${bell.isLongBreak ? 'Długa przerwa' : 'Przerwa'} · ${core.formatDuration(bell.remainingSec)}`;
    } else {
      liveBellText.textContent = `${bell.clockText.slice(0, 5)} · ${bell.mode === 'weekend' ? 'Weekend' : 'Po lekcjach'}`;
    }
  }

  if (bellPulseDot) {
    bellPulseDot.className = `pulse-dot mode-${bell.mode}`;
  }

  const hudBadge = document.getElementById('heroHudBadge');
  if (hudBadge) hudBadge.textContent = bell.simulated ? `SYM · ${bell.clockText}` : bell.clockText;
  const hudBar = document.getElementById('heroBellProgress');
  if (hudBar) hudBar.style.width = `${Math.round((bell.progress || 0) * 100)}%`;

  if (ACTIVE_QUICK_MODE === 'bells') renderBellsQuickPanel();
}

function setNetworkOnlineState(isOnline) {
  const led = document.getElementById('networkLed');
  const txt = document.getElementById('networkText');
  if (led) {
    led.classList.toggle('online', isOnline);
    led.classList.toggle('offline', !isOnline);
  }
  if (txt) {
    txt.textContent = isOnline ? 'Online · API PZS2 aktywne' : 'Tryb Offline · pamięć lokalna PWA';
  }
}

function showClassModal(classes) {
  const modal = document.getElementById('classModal');
  const select = document.getElementById('modalClassSelect');
  const confirm = document.getElementById('modalConfirm');
  const skip = document.getElementById('modalSkip');
  const quickPicks = document.getElementById('modalQuickPicks');

  if (!modal || !select || !confirm) return;

  select.innerHTML = `
    <option value="">Wybierz swoją klasę...</option>
    ${classes.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join('')}
  `;

  const saved = getSavedClass();
  if (saved?.id) select.value = saved.id;

  if (quickPicks) {
    const popular = ['4Ti', '5Ti', '3Tif', '1LOa', '2LOa', '4LOa', '4Tga', '1Tm']
      .map(name => classes.find(c => c.name.toLowerCase() === name.toLowerCase()))
      .filter(Boolean);
    quickPicks.innerHTML = popular.map(c => `
      <button type="button" class="chip-btn" data-modal-pick="${escapeHtml(c.id)}">${escapeHtml(c.name)}</button>
    `).join('');

    quickPicks.querySelectorAll('[data-modal-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        const picked = classes.find(c => c.id === btn.dataset.modalPick);
        if (!picked) return;
        modal.classList.add('hidden');
        selectAndActivateClass(picked);
        showToast(`Witaj! Aktywowano profil klasy ${picked.name}`, 'success');
      });
    });
  }

  modal.classList.remove('hidden');

  confirm.onclick = () => {
    const selected = classes.find(c => c.id === select.value);
    if (!selected) {
      showToast('Wybierz oddział z listy lub kliknij szybki skrót poniżej', 'warn');
      return;
    }
    modal.classList.add('hidden');
    selectAndActivateClass(selected);
    showToast(`Zapisano Twoją klasę: ${selected.name}`, 'success');
  };

  if (skip) {
    skip.onclick = () => {
      modal.classList.add('hidden');
    };
  }
}

function applyTheme(themeId) {
  const valid = THEMES_CYCLE.find(t => t.id === themeId) || THEMES_CYCLE[0];
  document.body.classList.remove('dark-theme', 'theme-matrix', 'theme-amber');

  if (valid.id === 'dark') {
    document.body.classList.add('dark-theme');
  } else if (valid.id === 'matrix') {
    document.body.classList.add('dark-theme', 'theme-matrix');
  } else if (valid.id === 'amber') {
    document.body.classList.add('dark-theme', 'theme-amber');
  }

  if (themeToggle) {
    const icon = themeToggle.querySelector('.theme-toggle-icon');
    if (icon) icon.textContent = valid.icon;
    themeToggle.setAttribute('aria-label', `Motyw: ${valid.label} — kliknij, aby zmienić`);
    themeToggle.setAttribute('title', `Aktywny motyw: ${valid.label}`);
  }
}

function loadTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
  applyTheme(savedTheme);
}

function toggleTheme() {
  const current = localStorage.getItem(THEME_KEY) || 'dark';
  const idx = THEMES_CYCLE.findIndex(t => t.id === current);
  const next = THEMES_CYCLE[(idx + 1) % THEMES_CYCLE.length];
  localStorage.setItem(THEME_KEY, next.id);
  applyTheme(next.id);
  window.RolbudaCore?.playSynth('switch');
  showToast(`Motyw wizualny: ${next.icon} ${next.label}`, 'info');
}

function openCommandPalette() {
  const modal = document.getElementById('cmdModal');
  const input = document.getElementById('cmdInput');
  if (!modal || !input) return;
  modal.classList.remove('hidden');
  input.value = '';
  renderCommandResults('');
  setTimeout(() => input.focus(), 30);
}

function closeCommandPalette() {
  document.getElementById('cmdModal')?.classList.add('hidden');
}

function renderCommandResults(query) {
  const box = document.getElementById('cmdResults');
  if (!box) return;
  const q = String(query || '').trim().toLowerCase();
  const actions = [];

  THEMES_CYCLE.forEach(t => {
    if (!q || t.label.toLowerCase().includes(q) || 'motyw'.includes(q)) {
      actions.push({
        icon: t.icon,
        title: `Zmień motyw na: ${t.label}`,
        meta: 'Personalizacja wyglądu',
        run: () => {
          localStorage.setItem(THEME_KEY, t.id);
          applyTheme(t.id);
        }
      });
    }
  });

  [
    { icon: '🍕', title: 'Uruchom grę Rolniczok: Pizza Rush', meta: 'Strefa 4Ti · Lab Ucznia', keys: 'gra pizza 4ti przerwa', run: () => { window.RolbudaToolkit?.openToolkitTab('arcade'); refreshToolkit(); } },
    { icon: '🛡️', title: 'Kalkulator progu 50% frekwencji', meta: 'Lab Ucznia', keys: 'frekwencja nieobecnosci 50 nkl', run: () => { window.RolbudaToolkit?.openToolkitTab('attendance'); refreshToolkit(); } },
    { icon: '📊', title: 'Symulator średniej ważonej VULCAN', meta: 'Lab Ucznia', keys: 'oceny srednia wazona vulcan pasek', run: () => { window.RolbudaToolkit?.openToolkitTab('grades'); refreshToolkit(); } },
    { icon: '📋', title: 'Skopiuj raport zastępstw dla klasy na Messengera', meta: 'Zastępstwa PRO', keys: 'kopiuj raport messenger discord zastepstwa', run: () => copyClassReportAction() },
    { icon: '⚡', title: 'Porównaj plan dwóch klas', meta: 'Radar Kampusu', keys: 'porownaj klasy kumpel okienko', run: () => { if (window.RolbudaScanner) { window.RolbudaScanner.state.activeTab = 'compare'; refreshScanner(); document.getElementById('kampus')?.scrollIntoView({ behavior: 'smooth' }); } } }
  ].forEach(item => {
    if (!q || item.title.toLowerCase().includes(q) || item.keys.includes(q)) {
      actions.push(item);
    }
  });

  CLASSES.forEach(c => {
    if (!q ? ['4Ti', '5Ti', '1LOa', '2LOa'].includes(c.name) : c.name.toLowerCase().includes(q)) {
      actions.push({
        icon: '🎓',
        title: `Przełącz na klasę ${c.name}`,
        meta: window.RolbudaCore?.getClassProfile(c.name)?.badge || 'Plan i zastępstwa',
        run: () => {
          selectAndActivateClass(c);
          document.getElementById('plan')?.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }
  });

  if (q && window.RolbudaScanner) {
    for (const [roomCode, rObj] of window.RolbudaScanner.state.roomsIndex.entries()) {
      if (roomCode.toLowerCase().includes(q)) {
        actions.push({
          icon: '🏫',
          title: `Sprawdź salę ${roomCode} (${rObj.info?.building?.short || 'Kampus'})`,
          meta: rObj.info?.type || 'Mapa Kampusu',
          run: () => {
            window.RolbudaScanner.openRoomInRadar(roomCode);
            refreshScanner();
          }
        });
      }
    }

    for (const [tCode] of window.RolbudaScanner.state.teachersIndex.entries()) {
      const fName = window.RolbudaScanner.state.teacherFullNames.get(tCode) || '';
      if (tCode.toLowerCase().includes(q) || fName.toLowerCase().includes(q)) {
        actions.push({
          icon: '👩‍🏫',
          title: `Nauczyciel: ${fName ? `${fName} (${tCode})` : `kod ${tCode}`}`,
          meta: 'Radar Nauczycieli · pełny rozkład w 46 klasach',
          run: () => {
            window.RolbudaScanner.openTeacherInRadar(tCode);
            refreshScanner();
          }
        });
      }
    }
  }

  const visible = actions.slice(0, 14);
  box.innerHTML = visible.length
    ? visible.map((act, idx) => `
        <button type="button" class="cmd-item" data-cmd-idx="${idx}">
          <span class="cmd-icon">${act.icon}</span>
          <div class="cmd-text">
            <strong>${escapeHtml(act.title)}</strong>
            <small>${escapeHtml(act.meta)}</small>
          </div>
          <span class="cmd-enter">↵</span>
        </button>
      `).join('')
    : `<div class="sub-empty">Brak wyników dla „${escapeHtml(query)}”. Wpisz nazwę klasy, kod nauczyciela lub numer sali.</div>`;

  box.querySelectorAll('[data-cmd-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const act = visible[Number(btn.dataset.cmdIdx)];
      closeCommandPalette();
      if (act?.run) act.run();
    });
  });
}

function copyClassReportAction() {
  const report = generateShareableClassReport();
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(report).then(() => {
      showToast('Skopiowano gotowy raport zastępstw do schowka!', 'success');
    }).catch(() => {
      prompt('Skopiuj raport dla klasy:', report);
    });
  } else {
    prompt('Skopiuj raport dla klasy:', report);
  }
}

function refreshScanner() {
  if (!window.RolbudaScanner || !matrixMount) return;
  const saved = getSavedClass();
  window.RolbudaScanner.renderMatrixMount(matrixMount, {
    savedClassName: saved?.name || CURRENT_CLASS_NAME,
    absentTeachers: getAbsentTeachers(SUB_DATA)
  });
}

function refreshToolkit() {
  if (!window.RolbudaToolkit || !toolkitMount) return;
  window.RolbudaToolkit.renderToolkitMount(toolkitMount, {
    planData: CURRENT_PLAN_DATA,
    className: CURRENT_CLASS_NAME || getSavedClass()?.name || '4Ti',
    group: CURRENT_GROUP
  });
}

function isNotificationPromptAllowed() {
  if (!notificationPrompt) return false;
  if (!('Notification' in window)) return false;
  if (!('serviceWorker' in navigator)) return false;
  if (!window.isSecureContext) return false;
  if (Notification.permission !== 'default') return false;

  const isMobileView = window.matchMedia('(max-width: 820px)').matches;
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (!isMobileView && !isStandalone) return false;

  try {
    const saved = JSON.parse(localStorage.getItem(NOTIFICATION_PROMPT_KEY) || 'null');
    if (!saved?.dismissedAt) return true;
    const cooldown = NOTIFICATION_DISMISS_DAYS * 24 * 60 * 60 * 1000;
    return Date.now() - Number(saved.dismissedAt) > cooldown;
  } catch {
    return true;
  }
}

function showNotificationPrompt() {
  if (!isNotificationPromptAllowed()) return;
  notificationPrompt.classList.remove('hidden');
  document.body.classList.add('notification-prompt-open');
}

function hideNotificationPrompt({ remember = false } = {}) {
  if (!notificationPrompt) return;
  notificationPrompt.classList.add('hidden');
  document.body.classList.remove('notification-prompt-open');
  if (remember) {
    localStorage.setItem(NOTIFICATION_PROMPT_KEY, JSON.stringify({ dismissedAt: Date.now() }));
  }
}

function setNotificationHint(message) {
  if (notificationHint) notificationHint.textContent = message || '';
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function getPushPublicKey() {
  if (PUSH_PUBLIC_KEY) return PUSH_PUBLIC_KEY;
  const response = await fetch(PUSH_PUBLIC_KEY_URL, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Public key HTTP ${response.status}`);
  const data = await response.json();
  if (!data.publicKey) throw new Error('Brak VAPID_PUBLIC_KEY');
  PUSH_PUBLIC_KEY = data.publicKey;
  return PUSH_PUBLIC_KEY;
}

function getFavoriteBusPayload() {
  const favorites = [];
  if (DEPARTURES_DATA?.stops?.length) {
    DEPARTURES_DATA.stops.forEach(stop => {
      (stop.departures || []).forEach(dep => {
        const key = getDepartureFavoriteKey(stop, dep);
        if (!FAVORITE_BUSES.has(key)) return;
        if (favorites.some(item => item.key === key)) return;
        favorites.push(getFavoriteMeta(stop, dep));
      });
    });
  }
  FAVORITE_BUSES.forEach(key => {
    if (!favorites.some(item => item.key === key)) favorites.push({ key });
  });
  return favorites;
}

async function getPushSubscription({ create = false } = {}) {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return null;
  if (Notification.permission !== 'granted') return null;
  const registration = await navigator.serviceWorker.ready;
  const existing = await registration.pushManager.getSubscription();
  if (existing || !create) return existing;
  const publicKey = await getPushPublicKey();
  return registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(publicKey)
  });
}

async function syncPushSubscription({ create = false } = {}) {
  const subscription = await getPushSubscription({ create });
  if (!subscription) return { ok: false, mode: 'local' };
  const response = await fetch(PUSH_SUBSCRIBE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      clientId: getPushClientId(),
      subscription,
      favoriteBuses: getFavoriteBusPayload(),
      notifyBeforeMinutes: BUS_REMINDER_MINUTES
    })
  });
  if (!response.ok) throw new Error(`Subscribe HTTP ${response.status}`);
  return response.json();
}

async function sendTestNotification() {
  if (!('Notification' in window)) return;
  if (Notification.permission !== 'granted') {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') {
      showToast('Powiadomienia nie zostały przyznane w przeglądarce', 'warn');
      return;
    }
  }
  const registration = await navigator.serviceWorker.ready;
  const subscription = await getPushSubscription({ create: true }).catch(() => null);

  if (subscription) {
    try {
      const response = await fetch(PUSH_TEST_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: getPushClientId(),
          subscription,
          title: 'Rolbuda · test',
          body: 'Powiadomienia działają poprawnie.',
          url: '/#zastepstwa'
        })
      });
      if (response.ok) {
        showToast('Wysłano testowe powiadomienie Push!', 'success');
        return;
      }
    } catch {}
  }

  await registration.showNotification('Rolbuda · test', {
    body: 'Powiadomienia lokalne PWA działają poprawnie.',
    icon: './assets/icon-192.png',
    badge: './assets/favicon.png',
    tag: 'rolbuda-local-test',
    data: { url: './#zastepstwa' }
  });
  showToast('Wyświetlono lokalne powiadomienie testowe!', 'success');
}

async function enableNotifications() {
  if (!('Notification' in window) || !('serviceWorker' in navigator) || !window.isSecureContext) {
    setNotificationHint('Powiadomienia wymagają bezpiecznego kontekstu HTTPS oraz Service Workera.');
    return;
  }
  try {
    if (notificationAllow) notificationAllow.disabled = true;
    setNotificationHint('Otwieram systemowe potwierdzenie...');
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      setNotificationHint('Powiadomienia nie zostały włączone.');
      setTimeout(() => hideNotificationPrompt({ remember: true }), 1300);
      return;
    }
    const registration = await navigator.serviceWorker.ready;
    await syncPushSubscription({ create: true }).catch(() => {});
    if (registration?.showNotification) {
      await registration.showNotification('Rolbuda', {
        body: 'Powiadomienia są aktywne. Damy znać o zmianach i ulubionych busach.',
        icon: './assets/icon-192.png',
        badge: './assets/favicon.png',
        tag: 'rolbuda-notifications-enabled',
        data: { url: './#zastepstwa' }
      });
    }
    scheduleFavoriteBusNotifications();
    hideNotificationPrompt({ remember: false });
  } catch {
    setNotificationHint('Nie udało się włączyć powiadomień.');
  } finally {
    if (notificationAllow) notificationAllow.disabled = false;
  }
}

function bindNotifications() {
  if (notificationAllow) notificationAllow.addEventListener('click', enableNotifications);
  if (notificationLater) notificationLater.addEventListener('click', () => hideNotificationPrompt({ remember: true }));
  if (notificationPrompt) {
    notificationPrompt.addEventListener('click', event => {
      if (event.target === notificationPrompt) hideNotificationPrompt({ remember: true });
    });
  }
  if ('Notification' in window && Notification.permission === 'granted') {
    syncPushSubscription().catch(() => {});
  }
  setTimeout(showNotificationPrompt, 1400);
}

function onScroll() {
  const y = window.scrollY || 0;
  const fade = clamp(1 - y / 620, 0.28, 1);
  const scale = clamp(1 - y / 7000, 0.95, 1);
  if (heroImage) {
    heroImage.style.opacity = fade.toFixed(3);
    heroImage.style.transform = `scale(${scale}) translateY(${Math.min(y * 0.06, 24)}px)`;
  }

  if (window.innerWidth <= 767) {
    const header = document.querySelector('.topbar');
    if (header) {
      if (y > lastScroll && y > 120) header.classList.add('topbar--hidden');
      else header.classList.remove('topbar--hidden');
    }
  }
  lastScroll = y;
}

function bindGlobalInteractions() {
  if (themeToggle) themeToggle.addEventListener('click', toggleTheme);

  if (soundToggle) {
    const syncSoundIcon = () => {
      const on = window.RolbudaCore?.isSoundEnabled();
      if (soundToggleIcon) soundToggleIcon.textContent = on ? '🔊' : '🔇';
    };
    syncSoundIcon();
    soundToggle.addEventListener('click', () => {
      const next = !window.RolbudaCore?.isSoundEnabled();
      window.RolbudaCore?.setSoundEnabled(next);
      syncSoundIcon();
      showToast(next ? 'Włączono syntezę mikrodźwięków interfejsu' : 'Wyciszono dźwięki interfejsu', 'info');
    });
  }

  if (activeClassPill) {
    activeClassPill.addEventListener('click', () => {
      if (CLASSES.length) showClassModal(CLASSES);
      else document.getElementById('plan')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  if (liveBellPill) {
    liveBellPill.addEventListener('click', () => {
      ACTIVE_QUICK_MODE = 'bells';
      renderQuickPanel();
      document.getElementById('quickPanel')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  if (subToggle) {
    subToggle.addEventListener('click', () => {
      SUB_VIEW_MODE = 'personal';
      SUB_FILTER_OPEN = !SUB_FILTER_OPEN;
      renderSubstitutions(SUB_DATA);
    });
  }

  if (shareSubsBtn) {
    shareSubsBtn.addEventListener('click', copyClassReportAction);
  }

  document.querySelectorAll('[data-sub-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      SUB_VIEW_MODE = btn.dataset.subView;
      window.RolbudaCore?.playSynth('tap');
      renderSubstitutions(SUB_DATA);
    });
  });

  document.querySelectorAll('#classSectorFilter [data-sector]').forEach(btn => {
    btn.addEventListener('click', () => {
      ACTIVE_CLASS_SECTOR = btn.dataset.sector;
      document.querySelectorAll('#classSectorFilter [data-sector]').forEach(b => b.classList.toggle('active', b === btn));
      renderClassButtons(CLASSES);
    });
  });

  if (toggleDecodeSubjectsBtn) {
    const syncDecodeUI = () => {
      toggleDecodeSubjectsBtn.setAttribute('aria-pressed', DECODE_SUBJECTS ? 'true' : 'false');
      toggleDecodeSubjectsBtn.textContent = DECODE_SUBJECTS ? '🔤 Pełne nazwy przedmiotów' : '🔤 Oryginalne skróty z planu';
    };
    syncDecodeUI();
    toggleDecodeSubjectsBtn.addEventListener('click', () => {
      DECODE_SUBJECTS = !DECODE_SUBJECTS;
      try { localStorage.setItem(DECODE_SUBJECTS_KEY, DECODE_SUBJECTS ? '1' : '0'); } catch {}
      syncDecodeUI();
      renderPlan();
    });
  }

  if (exportPlanIcsBtn) {
    exportPlanIcsBtn.addEventListener('click', () => {
      const ok = window.RolbudaToolkit?.exportPlanToIcs(CURRENT_PLAN_DATA, CURRENT_CLASS_NAME, CURRENT_GROUP);
      if (ok) showToast(`Pobrano plik kalendarza .ics dla klasy ${CURRENT_CLASS_NAME}`, 'success');
    });
  }

  if (printPlanBtn) {
    printPlanBtn.addEventListener('click', () => window.print());
  }

  if (newsToggle && newsContainer) {
    newsToggle.addEventListener('click', () => {
      newsContainer.classList.toggle('expanded');
      const expanded = newsContainer.classList.contains('expanded');
      newsToggle.textContent = expanded ? 'Pokaż mniej' : 'Pokaż więcej';
    });
  }

  if (newsSearchInput) {
    newsSearchInput.addEventListener('input', () => {
      NEWS_QUERY = newsSearchInput.value;
      renderNewsItems();
    });
  }

  document.querySelectorAll('[data-sim-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.simPreset;
      document.querySelectorAll('[data-sim-preset]').forEach(b => b.classList.toggle('active', b === btn));
      const core = window.RolbudaCore;
      if (!core) return;

      if (preset === 'real') {
        core.setSimulatedClock(null);
        showToast('Powrócono do czasu rzeczywistego', 'info');
      } else {
        const d = new Date();
        const curDay = d.getDay();
        const targetDow = preset.startsWith('mon') ? 1 : 5;
        d.setDate(d.getDate() + (targetDow - curDay));
        if (preset === 'fri-break') d.setHours(10, 40, 15, 0);
        else if (preset === 'fri-l4') d.setHours(11, 5, 0, 0);
        else if (preset === 'mon-l1') d.setHours(8, 15, 0, 0);
        core.setSimulatedClock({ baseMs: d.getTime() });
        showToast('Włączono symulację dnia szkolnego na żywo!', 'success');
      }
      updateLiveBellUI();
      renderTacticalDeck();
      if (CURRENT_PLAN_DATA) renderPlan();
      if (window.RolbudaScanner) {
        window.RolbudaScanner.syncTimeDefaults();
        refreshScanner();
      }
    });
  });

  const bellTestBtn = document.querySelector('[data-sim-bell]');
  if (bellTestBtn) {
    bellTestBtn.addEventListener('click', () => {
      const wasEnabled = window.RolbudaCore?.isSoundEnabled();
      if (!wasEnabled) window.RolbudaCore?.setSoundEnabled(true);
      window.RolbudaCore?.playSynth('bell');
      if (soundToggleIcon) soundToggleIcon.textContent = '🔊';
      showToast('🔔 Dzwonek szkolny Rolbudy!', 'info');
    });
  }

  document.getElementById('cmdTrigger')?.addEventListener('click', openCommandPalette);
  document.getElementById('heroCmdBtn')?.addEventListener('click', openCommandPalette);
  document.getElementById('cmdCloseBtn')?.addEventListener('click', closeCommandPalette);
  document.getElementById('cmdModal')?.addEventListener('click', e => {
    if (e.target.id === 'cmdModal') closeCommandPalette();
  });
  document.getElementById('cmdInput')?.addEventListener('input', e => {
    renderCommandResults(e.target.value);
  });

  document.getElementById('lessonModalClose')?.addEventListener('click', () => {
    document.getElementById('lessonModal')?.classList.add('hidden');
  });
  document.getElementById('lessonModal')?.addEventListener('click', e => {
    if (e.target.id === 'lessonModal') e.target.classList.add('hidden');
  });

  window.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCommandPalette();
    } else if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName || '')) {
      e.preventDefault();
      openCommandPalette();
    } else if (e.key === 'Escape') {
      closeCommandPalette();
      document.getElementById('lessonModal')?.classList.add('hidden');
      document.getElementById('classModal')?.classList.add('hidden');
    }
  });

  window.addEventListener('rolbuda:pins-updated', () => {
    if (CURRENT_PLAN_DATA) renderPlan();
  });

  window.addEventListener('online', () => {
    setNetworkOnlineState(true);
    loadSubstitutions();
    loadDepartures({ silent: true });
  });
  window.addEventListener('offline', () => setNetworkOnlineState(false));

  document.querySelectorAll('[data-dock-link]').forEach(link => {
    link.addEventListener('click', () => {
      document.querySelectorAll('[data-dock-link]').forEach(l => l.classList.toggle('active', l === link));
    });
  });
}

window.RolbudaApp = {
  refreshScanner,
  refreshToolkit,
  openCommandPalette
};

document.addEventListener('DOMContentLoaded', () => {
  loadTheme();
  updateHeaderClassUI();
  bindQuickControls();
  bindGlobalInteractions();
  bindNotifications();

  updateLiveBellUI();
  setInterval(updateLiveBellUI, 1000);
  setInterval(renderTacticalDeck, 15000);

  loadSubstitutions();
  loadNews();
  loadClasses();
  loadDepartures();
  refreshToolkit();

  setInterval(() => loadDepartures({ silent: true }), 45000);
  onScroll();
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js');
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        if (!newWorker) return;
        newWorker.addEventListener('statechange', () => {
          if (
            newWorker.state === 'installed' &&
            navigator.serviceWorker.controller &&
            !sessionStorage.getItem('sw-reloaded')
          ) {
            sessionStorage.setItem('sw-reloaded', 'true');
            window.location.reload();
          }
        });
      });
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        sessionStorage.removeItem('sw-reloaded');
      });
    } catch {}
  });
}

window.addEventListener('scroll', onScroll, { passive: true });
