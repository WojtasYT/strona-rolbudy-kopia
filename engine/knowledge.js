(() => {
  const BELL_SCHEDULE = [
    { nr: 0, start: '07:10', end: '07:55', startMin: 430, endMin: 475, breakAfter: 5, label: 'Lekcja zerowa' },
    { nr: 1, start: '08:00', end: '08:45', startMin: 480, endMin: 525, breakAfter: 10, label: 'Lekcja 1' },
    { nr: 2, start: '08:55', end: '09:40', startMin: 535, endMin: 580, breakAfter: 10, label: 'Lekcja 2' },
    { nr: 3, start: '09:50', end: '10:35', startMin: 590, endMin: 635, breakAfter: 15, label: 'Lekcja 3 · przed długą przerwą' },
    { nr: 4, start: '10:50', end: '11:35', startMin: 650, endMin: 695, breakAfter: 10, label: 'Lekcja 4' },
    { nr: 5, start: '11:45', end: '12:30', startMin: 705, endMin: 750, breakAfter: 10, label: 'Lekcja 5' },
    { nr: 6, start: '12:40', end: '13:25', startMin: 760, endMin: 805, breakAfter: 10, label: 'Lekcja 6' },
    { nr: 7, start: '13:35', end: '14:20', startMin: 815, endMin: 860, breakAfter: 10, label: 'Lekcja 7' },
    { nr: 8, start: '14:30', end: '15:15', startMin: 870, endMin: 915, breakAfter: 5, label: 'Lekcja 8' },
    { nr: 9, start: '15:20', end: '16:05', startMin: 920, endMin: 965, breakAfter: 5, label: 'Lekcja 9' },
    { nr: 10, start: '16:10', end: '16:55', startMin: 970, endMin: 1015, breakAfter: 5, label: 'Lekcja 10' },
    { nr: 11, start: '17:00', end: '17:45', startMin: 1020, endMin: 1065, breakAfter: 0, label: 'Lekcja 11' }
  ];

  const SUBJECT_DICTIONARY = {
    'prog apl int': { full: 'Programowanie aplikacji internetowych', cat: 'it', icon: '💻' },
    'witr inter': { full: 'Witryny i aplikacje internetowe', cat: 'it', icon: '🌐' },
    'adm baz dan': { full: 'Administracja bazami danych', cat: 'it', icon: '🗄️' },
    'sys baz dan': { full: 'Systemy baz danych', cat: 'it', icon: '📊' },
    'sieci komp': { full: 'Sieci komputerowe', cat: 'it', icon: '🔌' },
    'lok sieci': { full: 'Lokalne sieci komputerowe', cat: 'it', icon: '🖧' },
    'graf mult': { full: 'Grafika komputerowa i multimedia', cat: 'it', icon: '🎨' },
    'sys oper': { full: 'Systemy operacyjne', cat: 'it', icon: '🐧' },
    'urz tech kom': { full: 'Urządzenia techniki komputerowej', cat: 'it', icon: '🔧' },
    'napr urz kom': { full: 'Naprawa urządzeń komputerowych', cat: 'it', icon: '🛠️' },
    'informatyka': { full: 'Informatyka', cat: 'it', icon: '⌨️' },
    'j.polski': { full: 'Język polski', cat: 'hum', icon: '📖' },
    'j.angielski': { full: 'Język angielski', cat: 'lang', icon: '🇬🇧' },
    'r_angielski': { full: 'Język angielski (rozszerzony)', cat: 'lang', icon: '🇬🇧' },
    'z_angielski': { full: 'Język angielski zawodowy', cat: 'lang', icon: '💼' },
    'j.niemiecki': { full: 'Język niemiecki', cat: 'lang', icon: '🇩🇪' },
    'z_niemiecki': { full: 'Język niemiecki zawodowy', cat: 'lang', icon: '🇩🇪' },
    'j.hiszpański': { full: 'Język hiszpański', cat: 'lang', icon: '🇪🇸' },
    'j.hiszpanski': { full: 'Język hiszpański', cat: 'lang', icon: '🇪🇸' },
    'matematyka': { full: 'Matematyka', cat: 'sci', icon: '📐' },
    'r_matematyka': { full: 'Matematyka (rozszerzona)', cat: 'sci', icon: '📐' },
    'fizyka': { full: 'Fizyka', cat: 'sci', icon: '⚛️' },
    'r_fizyka': { full: 'Fizyka (rozszerzona)', cat: 'sci', icon: '⚛️' },
    'chemia': { full: 'Chemia', cat: 'sci', icon: '🧪' },
    'r_chemia': { full: 'Chemia (rozszerzona)', cat: 'sci', icon: '🧪' },
    'biologia': { full: 'Biologia', cat: 'sci', icon: '🧬' },
    'r_biologia': { full: 'Biologia (rozszerzona)', cat: 'sci', icon: '🧬' },
    'geografia': { full: 'Geografia', cat: 'sci', icon: '🌍' },
    'r_geografia': { full: 'Geografia (rozszerzona)', cat: 'sci', icon: '🌍' },
    'historia': { full: 'Historia', cat: 'hum', icon: '🏛️' },
    'r_historia': { full: 'Historia (rozszerzona)', cat: 'hum', icon: '🏛️' },
    'hit': { full: 'Historia i teraźniejszość', cat: 'hum', icon: '📰' },
    'eduk. obywat': { full: 'Edukacja obywatelska', cat: 'hum', icon: '🗳️' },
    'wos': { full: 'Wiedza o społeczeństwie', cat: 'hum', icon: '⚖️' },
    'r_wos': { full: 'Wiedza o społeczeństwie (rozszerzona)', cat: 'hum', icon: '⚖️' },
    'bizn.i zarz.': { full: 'Biznes i zarządzanie', cat: 'biz', icon: '📈' },
    'p.dz.gosp.': { full: 'Podstawy działalności gospodarczej', cat: 'biz', icon: '🏢' },
    'podst.przeds': { full: 'Podstawy przedsiębiorczości', cat: 'biz', icon: '💡' },
    'e_dla_bezp': { full: 'Edukacja dla bezpieczeństwa', cat: 'def', icon: '🛟' },
    'szkol. strz.': { full: 'Szkolenie strzeleckie', cat: 'def', icon: '🎯' },
    'pods. muszt': { full: 'Podstawy musztry', cat: 'def', icon: '🎖️' },
    'zaj. z wych.': { full: 'Zajęcia z wychowawcą', cat: 'gen', icon: '👥' },
    'religia': { full: 'Religia', cat: 'gen', icon: '🕊️' },
    'etyka': { full: 'Etyka', cat: 'gen', icon: '🧭' },
    'plastyka': { full: 'Plastyka', cat: 'hum', icon: '🖌️' },
    'muzyka': { full: 'Muzyka', cat: 'hum', icon: '🎵' },
    'filozofia': { full: 'Filozofia', cat: 'hum', icon: '🦉' },
    'wf': { full: 'Wychowanie fizyczne', cat: 'sport', icon: '🏃' },
    'bhp': { full: 'Bezpieczeństwo i higiena pracy', cat: 'voc', icon: '🦺' },
    'adm siec sys': { full: 'Administrowanie sieciowymi systemami operacyjnymi', cat: 'it', icon: '🖥️' },
    'proj i mon': { full: 'Projektowanie i montaż lokalnych sieci komputerowych', cat: 'it', icon: '🖧' },
    'pro witr int': { full: 'Projektowanie witryn internetowych', cat: 'it', icon: '🌐' },
    'cyfr tech mu': { full: 'Cyfrowe technologie multimedialne', cat: 'voc', icon: '🎬' },
    'proj mult': { full: 'Projekty multimedialne', cat: 'voc', icon: '🎞️' },
    'urz i sp fot': { full: 'Urządzenia i sprzęt fotograficzny', cat: 'voc', icon: '📷' },
    'techn fot': { full: 'Techniki fotograficzne', cat: 'voc', icon: '📸' },
    'cyf obr ob': { full: 'Cyfrowa obróbka obrazu', cat: 'voc', icon: '🖼️' },
    'przy mat cyf': { full: 'Przygotowanie materiałów cyfrowych', cat: 'voc', icon: '💿' },
    'teo obr fot': { full: 'Teoria obrazu fotograficznego', cat: 'voc', icon: '🔆' },
    'mon ins ele': { full: 'Montaż instalacji elektrycznych', cat: 'voc', icon: '⚡' },
    'mon ma ele': { full: 'Montaż maszyn i urządzeń elektrycznych', cat: 'voc', icon: '🔌' },
    'masz ele': { full: 'Maszyny elektryczne', cat: 'voc', icon: '⚙️' },
    'urzą ele': { full: 'Urządzenia elektryczne', cat: 'voc', icon: '🔋' },
    'inst ele': { full: 'Instalacje elektryczne', cat: 'voc', icon: '⚡' },
    'kataster': { full: 'Kataster i gospodarka nieruchomościami', cat: 'voc', icon: '🗺️' },
    'dok katas': { full: 'Dokumentacja katastralna', cat: 'voc', icon: '📐' },
    'geomat': { full: 'Geomatyka', cat: 'voc', icon: '🛰️' },
    'geo inż.': { full: 'Geodezja inżynieryjna', cat: 'voc', icon: '🧭' },
    'prawo w geo': { full: 'Prawo w geodezji', cat: 'voc', icon: '⚖️' },
    'ćwicz obl': { full: 'Ćwiczenia obliczeniowe (geodezja)', cat: 'voc', icon: '📏' },
    'p.a.k.': { full: 'Podstawy architektury krajobrazu', cat: 'voc', icon: '🌿' },
    'proj ob ak': { full: 'Projektowanie obiektów architektury krajobrazu', cat: 'voc', icon: '🌳' },
    'urz i piel o': { full: 'Urządzanie i pielęgnacja obiektów architektury krajobrazu', cat: 'voc', icon: '🌱' },
    'zaj pra masz': { full: 'Zajęcia praktyczne (maszynoznawstwo)', cat: 'voc', icon: '🚜' },
    'zaj prak pra': { full: 'Zajęcia praktyczne', cat: 'voc', icon: '🛠️' },
    'przep. ruchu': { full: 'Przepisy ruchu drogowego', cat: 'voc', icon: '🚦' },
    'pods. ratow.': { full: 'Podstawy ratownictwa', cat: 'def', icon: '🚑' },
    'e_obywatel.': { full: 'Edukacja obywatelska', cat: 'hum', icon: '🗳️' },
    'e_zdrowotna': { full: 'Edukacja zdrowotna', cat: 'sport', icon: '❤️‍🩹' },
    'pdg': { full: 'Podstawy działalności gospodarczej', cat: 'biz', icon: '🏢' }
  };

  const CLASS_PROFILES = [
    { pattern: /^[1-4]LO/i, school: 'IV Liceum Ogólnokształcące', sector: 'LO', badge: 'Liceum', qual: 'Matura rozszerzona · profil mundurowy / społeczny / artystyczny / sportowy', icon: '🎓' },
    { pattern: /^[1-5]Ti$/i, school: 'Technikum nr 3', sector: 'TECH', badge: 'Technik informatyk', qual: 'INF.02 · INF.03 · Sieci, bazy danych i aplikacje webowe', icon: '💻' },
    { pattern: /^[1-5]Tif$/i, school: 'Technikum nr 3', sector: 'TECH', badge: 'Technik informatyk / fotografii', qual: 'INF.02 · INF.03 / AUD.02 · AUD.05', icon: '📸' },
    { pattern: /^[1-5]T(?:f|ef)$/i, school: 'Technikum nr 3', sector: 'TECH', badge: 'Technik ekonomista / fotografii i multimediów', qual: 'EKA.04 · EKA.05 / AUD.02 · AUD.05', icon: '📷' },
    { pattern: /^[1-5]T(?:l|li|le)$/i, school: 'Technikum nr 3', sector: 'TECH', badge: 'Technik logistyk / elektryk', qual: 'SPL.01 · SPL.04 / ELE.02 · ELE.05', icon: '📦' },
    { pattern: /^[1-5]T(?:m|me|mi)$/i, school: 'Technikum nr 3', sector: 'TECH', badge: 'Technik mechatronik / mechanik', qual: 'ELM.03 · ELM.06 · Automatyka i mechatronika', icon: '⚙️' },
    { pattern: /^[1-5]Tga$/i, school: 'Technikum nr 3', sector: 'TECH', badge: 'Technik geodeta / architektury krajobrazu', qual: 'BUD.18 · BUD.19 / OGR.03 · OGR.04', icon: '🗺️' },
    { pattern: /^[1-5]T(?:th|ha|hf)$/i, school: 'Technikum nr 3', sector: 'TECH', badge: 'Technik hotelarstwa / handlowiec', qual: 'HGT.03 · HGT.06 / HAN.01 · HAN.02', icon: '🏨' },
    { pattern: /^[1-5]T(?:żr|zr|eż)$/i, school: 'Technikum nr 3', sector: 'TECH', badge: 'Technik żywienia i usług gastronomicznych', qual: 'HGT.02 · HGT.12 · Sztuka kulinarna i dietetyka', icon: '🍽️' },
    { pattern: /^[1-5]Tre$/i, school: 'Technikum nr 3', sector: 'TECH', badge: 'Technik reklamy / ekonomista', qual: 'PGF.07 · PGF.08 · Kreacja i kampanie reklamowe', icon: '📣' },
    { pattern: /^[1-5]Tag$/i, school: 'Technikum nr 3', sector: 'TECH', badge: 'Technik agrobiznesu / architektury krajobrazu', qual: 'ROL.04 · ROL.05 / OGR.03 · OGR.04', icon: '🌾' },
    { pattern: /^[1-5]Tte$/i, school: 'Technikum nr 3', sector: 'TECH', badge: 'Technik elektryk / energetyk', qual: 'ELE.02 · ELE.05 · Instalacje i elektroenergetyka', icon: '⚡' },
    { pattern: /^[1-3]B/i, school: 'Branżowa Szkoła I Stopnia nr 2', sector: 'BS', badge: 'Szkoła Branżowa', qual: 'Egzamin czeladniczy / zawodowy · Praktyka zawodowa', icon: '🛠️' }
  ];

  const SCHOOL_MILESTONES = [
    { id: 'mikolajki', title: 'Mikołajki w Rolbudzie', date: '2026-12-04T08:00:00', category: 'event', icon: '🎅', subtitle: 'Szkolny klimat i czapki zwalniające z pytania' },
    { id: 'xmas', title: 'Zimowa Przerwa Świąteczna', date: '2026-12-23T00:00:00', category: 'break', icon: '🎄', subtitle: 'Wolne od 23 grudnia do Nowego Roku' },
    { id: 'voc-winter', title: 'Egzaminy Zawodowe · Sesja Zimowa', date: '2027-01-11T09:00:00', category: 'exam', icon: '🧠', subtitle: 'INF.02, INF.03, HGT, SPL, ELM, ELE, EKA' },
    { id: 'ferie-slaskie', title: 'Ferie Zimowe · Woj. Śląskie', date: '2027-02-15T00:00:00', category: 'break', icon: '❄️', subtitle: 'Dwa tygodnie resetu dla całego powiatu' },
    { id: 'grad-maturzysci', title: 'Zakończenie klas maturalnych (4LO / 5T)', date: '2027-04-30T09:00:00', category: 'milestone', icon: '🎖️', subtitle: 'Ostatni dzwonek dla najstarszych roczników' },
    { id: 'matura-2027', title: 'Matura 2027 · Język polski', date: '2027-05-04T09:00:00', category: 'exam', icon: '✒️', subtitle: 'Start maratonu maturalnego o 9:00' },
    { id: 'voc-summer', title: 'Egzaminy Zawodowe · Sesja Letnia', date: '2027-06-02T09:00:00', category: 'exam', icon: '💻', subtitle: 'Część pisemna i praktyczna dla technikum i BS' },
    { id: 'wakacje-2027', title: 'Koniec Roku Szkolnego · Wakacje', date: '2027-06-25T09:00:00', category: 'break', icon: '☀️', subtitle: 'Oficjalny start lata na Kępie' }
  ];

  const CAMPUS_BUILDINGS = {
    main: { id: 'main', name: 'Budynek Główny', short: 'Główny', walkFromMain: 0, walkToBus: 3, color: '#38bdf8', icon: '🏫' },
    internat: { id: 'internat', name: 'Budynek Internatu', short: 'Internat', walkFromMain: 3, walkToBus: 4, color: '#818cf8', icon: '🏢' },
    pool: { id: 'pool', name: 'Basen Szkolny PZS2', short: 'Basen', walkFromMain: 2, walkToBus: 4, color: '#2dd4bf', icon: '🏊' },
    gym: { id: 'gym', name: 'Sale Gimnastyczne', short: 'Sala Gimn.', walkFromMain: 2, walkToBus: 4, color: '#34d399', icon: '🏀' },
    posir: { id: 'posir', name: 'Hala POSiR Pszczyna', short: 'POSiR', walkFromMain: 8, walkToBus: 6, color: '#f59e0b', icon: '🏟️' },
    range: { id: 'range', name: 'Strzelnica Szkolna', short: 'Strzelnica', walkFromMain: 3, walkToBus: 4, color: '#f43f5e', icon: '🎯' },
    ext: { id: 'ext', name: 'Teren / Sala łączona', short: 'Poza salą', walkFromMain: 1, walkToBus: 4, color: '#94a3b8', icon: '📍' }
  };

  let SIMULATED_CLOCK = null;
  let SOUND_ENABLED = localStorage.getItem('pzs2_sound_fx') === '1';
  let audioCtx = null;

  function ensureAudio() {
    if (!SOUND_ENABLED) return null;
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playSynth(type = 'tap') {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      if (type === 'bell') {
        [587.33, 783.99, 1174.66].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = idx === 2 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.09);
          gain.gain.setValueAtTime(0.0001, now + idx * 0.09);
          gain.gain.exponentialRampToValueAtTime(0.08 / (idx + 1), now + idx * 0.09 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 0.55);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.09);
          osc.stop(now + idx * 0.09 + 0.6);
        });
        return;
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === 'success' ? 'triangle' : 'sine';
      const baseFreq = type === 'success' ? 520 : type === 'switch' ? 420 : 340;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(type === 'success' ? 780 : baseFreq * 1.18, now + 0.07);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.085);
    } catch {}
  }

  function setSoundEnabled(flag) {
    SOUND_ENABLED = Boolean(flag);
    try {
      localStorage.setItem('pzs2_sound_fx', SOUND_ENABLED ? '1' : '0');
    } catch {}
    if (SOUND_ENABLED) playSynth('success');
  }

  function isSoundEnabled() {
    return SOUND_ENABLED;
  }

  function setSimulatedClock(config) {
    SIMULATED_CLOCK = config ? { ...config, startedRealMs: Date.now() } : null;
  }

  function getSimulatedClock() {
    return SIMULATED_CLOCK;
  }

  function getNow() {
    if (!SIMULATED_CLOCK) return new Date();
    const elapsedMs = Date.now() - SIMULATED_CLOCK.startedRealMs;
    const d = new Date(SIMULATED_CLOCK.baseMs + elapsedMs);
    return d;
  }

  function getBellState(date = getNow()) {
    const day = date.getDay();
    const isWeekend = day === 0 || day === 6;
    const totalSec = date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds();
    const weekdayNames = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
    const dayName = weekdayNames[day] || 'poniedziałek';

    if (isWeekend) {
      return {
        mode: 'weekend',
        isSchoolHours: false,
        dayName,
        targetWeekday: 'poniedziałek',
        headline: 'Weekend · tryb planowania',
        subline: 'Sprawdź plan i zastępstwa na najbliższy dzień szkolny lub włącz symulator dzwonków.',
        remainingSec: 0,
        progress: 1,
        currentLesson: null,
        nextLesson: BELL_SCHEDULE[1],
        clockText: date.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        simulated: Boolean(SIMULATED_CLOCK)
      };
    }

    const firstStartSec = BELL_SCHEDULE[0].startMin * 60;
    const lastEndSec = BELL_SCHEDULE[BELL_SCHEDULE.length - 1].endMin * 60;

    if (totalSec < firstStartSec) {
      const rem = firstStartSec - totalSec;
      const remToOne = BELL_SCHEDULE[1].startMin * 60 - totalSec;
      return {
        mode: 'before',
        isSchoolHours: false,
        dayName,
        targetWeekday: dayName,
        headline: `Przed lekcjami · lek. 0 za ${formatDuration(rem)}`,
        subline: `Lekcja 1 (08:00) rusza za ${formatDuration(remToOne)}`,
        remainingSec: rem,
        progress: Math.max(0, 1 - rem / 3600),
        currentLesson: null,
        nextLesson: BELL_SCHEDULE[0],
        clockText: date.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        simulated: Boolean(SIMULATED_CLOCK)
      };
    }

    for (let i = 0; i < BELL_SCHEDULE.length; i++) {
      const slot = BELL_SCHEDULE[i];
      const sSec = slot.startMin * 60;
      const eSec = slot.endMin * 60;

      if (totalSec >= sSec && totalSec < eSec) {
        const rem = eSec - totalSec;
        const dur = eSec - sSec;
        return {
          mode: 'lesson',
          isSchoolHours: true,
          dayName,
          targetWeekday: dayName,
          headline: `Trwa lek. ${slot.nr} (${slot.start}–${slot.end})`,
          subline: slot.nr === 3
            ? `Do długiej przerwy (15 min) zostało ${formatDuration(rem)}`
            : `Do dzwonka na przerwę: ${formatDuration(rem)}`,
          remainingSec: rem,
          progress: (totalSec - sSec) / dur,
          currentLesson: slot,
          nextLesson: BELL_SCHEDULE[i + 1] || null,
          clockText: date.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          simulated: Boolean(SIMULATED_CLOCK)
        };
      }

      const nextSlot = BELL_SCHEDULE[i + 1];
      if (nextSlot) {
        const nextStartSec = nextSlot.startMin * 60;
        if (totalSec >= eSec && totalSec < nextStartSec) {
          const rem = nextStartSec - totalSec;
          const dur = nextStartSec - eSec;
          const isLongBreak = dur >= 15 * 60;
          return {
            mode: 'break',
            isSchoolHours: true,
            dayName,
            targetWeekday: dayName,
            headline: isLongBreak
              ? `Długa przerwa 15 min! (${slot.end}–${nextSlot.start})`
              : `Przerwa przed lek. ${nextSlot.nr}`,
            subline: `Dzwonek na lek. ${nextSlot.nr} (${nextSlot.start}) za ${formatDuration(rem)}`,
            remainingSec: rem,
            progress: (totalSec - eSec) / dur,
            currentLesson: null,
            previousLesson: slot,
            nextLesson: nextSlot,
            isLongBreak,
            clockText: date.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            simulated: Boolean(SIMULATED_CLOCK)
          };
        }
      }
    }

    const nextDayIdx = day === 5 ? 1 : day + 1;
    const nextDayName = weekdayNames[nextDayIdx] || 'poniedziałek';
    return {
      mode: 'after',
      isSchoolHours: false,
      dayName,
      targetWeekday: totalSec >= 16 * 3600 ? nextDayName : dayName,
      headline: 'Po lekcjach · fajrant w Rolbudzie',
      subline: day === 5
        ? 'Piątek odhaczony. Podgląd kolejnego tygodnia gotowy.'
        : `Sprawdź plan i ewentualne zmiany na ${nextDayName}.`,
      remainingSec: 0,
      progress: 1,
      currentLesson: null,
      nextLesson: BELL_SCHEDULE[1],
      clockText: date.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      simulated: Boolean(SIMULATED_CLOCK)
    };
  }

  function formatDuration(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    const pad = n => String(n).padStart(2, '0');
    if (hrs > 0) return `${hrs}h ${pad(mins)}m`;
    return `${pad(mins)}:${pad(secs)}`;
  }

  function decodeRoom(rawRoom) {
    const code = String(rawRoom || '').trim();
    if (!code) return null;
    const lower = code.toLowerCase();

    if (lower === '@') {
      return {
        code,
        building: CAMPUS_BUILDINGS.ext,
        floor: 'Elastycznie',
        type: 'Sala łączona / projektowa',
        isComputerLab: false,
        badge: 'Poza salą'
      };
    }

    if (lower === 'biblioteka' || lower === 'bibl') {
      return {
        code: 'Biblioteka',
        building: CAMPUS_BUILDINGS.main,
        floor: 'Parter / I piętro',
        type: 'Biblioteka szkolna i czytelnia',
        isComputerLab: false,
        badge: 'Biblioteka'
      };
    }

    if (lower.startsWith('posir')) {
      const sec = code.replace(/posir/i, '').trim();
      return {
        code,
        building: CAMPUS_BUILDINGS.posir,
        floor: `Sektor ${sec || '1'}`,
        type: 'Hala Powiatowego Ośrodka Sportu i Rekreacji',
        isComputerLab: false,
        badge: `POSiR ${sec}`.trim()
      };
    }

    if (lower === 'strz') {
      return {
        code,
        building: CAMPUS_BUILDINGS.range,
        floor: 'Strefa strzelecka',
        type: 'Strzelnica szkolna',
        isComputerLab: false,
        badge: 'Strzelnica'
      };
    }

    if (/^sg\d*$/i.test(code) || /^a\d+$/i.test(code) || /^si[łl]ow/i.test(code)) {
      const isGymWeight = /^si[łl]ow/i.test(code);
      return {
        code,
        building: CAMPUS_BUILDINGS.gym,
        floor: isGymWeight ? 'Siłownia szkolna' : 'Kompleks sportowy',
        type: isGymWeight ? 'Siłownia i strefa treningu siłowego' : 'Sala gimnastyczna / sektor sportowy',
        isComputerLab: false,
        badge: isGymWeight ? 'Siłownia' : code.toUpperCase()
      };
    }

    if (/^b[1-4]$/i.test(code)) {
      return {
        code,
        building: CAMPUS_BUILDINGS.pool,
        floor: `Tor / sektor ${code.toUpperCase()}`,
        type: 'Kryta pływalnia szkolna PZS2',
        isComputerLab: false,
        badge: `Basen ${code.toUpperCase()}`
      };
    }

    if (/^i\d+[a-z]*$/i.test(code)) {
      const isLab = /k$/i.test(code);
      const digits = code.replace(/^i/i, '').replace(/\D+/g, '');
      let floor = 'Parter internatu';
      if (digits.length === 3 && digits.startsWith('1')) floor = 'I piętro internatu';
      else if (digits.length === 3 && digits.startsWith('2')) floor = 'II piętro internatu';
      else if (digits.length === 3 && digits.startsWith('3')) floor = 'III piętro internatu';
      return {
        code,
        building: CAMPUS_BUILDINGS.internat,
        floor,
        type: isLab ? 'Pracownia komputerowa w Internacie' : 'Sala dydaktyczna w Internacie',
        isComputerLab: isLab,
        badge: `Internat · ${code}`
      };
    }

    if (/^\d+[a-z]*$/i.test(code)) {
      const isLab = /k$/i.test(code);
      const num = parseInt(code, 10);
      let floor = 'Parter';
      if (num >= 20 && num < 40) floor = 'I piętro';
      else if (num >= 40) floor = 'II piętro';
      return {
        code,
        building: CAMPUS_BUILDINGS.main,
        floor,
        type: isLab ? 'Pracownia komputerowa (Główny)' : 'Sala lekcyjna (Główny)',
        isComputerLab: isLab,
        badge: `Główny · s. ${code}`
      };
    }

    return {
      code,
      building: CAMPUS_BUILDINGS.main,
      floor: 'Kampus PZS2',
      type: 'Sala / pracownia',
      isComputerLab: /k$/i.test(code),
      badge: code
    };
  }

  function estimateTransit(roomA, roomB) {
    const a = typeof roomA === 'string' ? decodeRoom(roomA) : roomA;
    const b = typeof roomB === 'string' ? decodeRoom(roomB) : roomB;
    if (!a || !b) return null;
    if (a.building.id === b.building.id) {
      if (a.code === b.code) return { minutes: 0, sprint: false, label: 'Zostajesz w tej samej sali' };
      return { minutes: 1, sprint: false, label: `Zmiana sali w obrębie: ${b.building.short} (${b.floor})` };
    }
    if (a.building.id === 'posir' || b.building.id === 'posir') {
      return { minutes: 7, sprint: true, label: `Przejście zewnętrzne: ${a.building.short} → ${b.building.short}` };
    }
    return {
      minutes: 3,
      sprint: true,
      label: `Zmiana budynku: ${a.building.short} → ${b.building.short} (${b.code})`
    };
  }

  function parsePlanLine(rawLine) {
    const text = String(rawLine || '').trim();
    if (!text) return null;

    const groupMatch = text.match(/-?(\b[1-3]\s*\/\s*[2-3]\b)/);
    const group = groupMatch ? groupMatch[1].replace(/\s+/g, '') : null;

    const tokens = text.split(/\s+/).filter(Boolean);
    let room = '';
    let teacherCode = '';
    let subjectEndIdx = tokens.length;

    if (tokens.length >= 2) {
      const last = tokens[tokens.length - 1];
      const secondLast = tokens[tokens.length - 2];

      const looksLikeRoom = /^(@|strz|si[łl]ow[a-z]*|posir\d*|SG\d*|[AB]\d+|i?\d+[a-z]*)$/iu.test(last);
      const looksLikeTeacher = /^[_A-ZĄĆĘŁŃÓŚŹŻ][A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż_-]{0,2}$/u.test(secondLast);

      if (looksLikeRoom && looksLikeTeacher) {
        room = last;
        teacherCode = secondLast;
        subjectEndIdx = tokens.length - 2;
      } else if (looksLikeRoom) {
        room = last;
        subjectEndIdx = tokens.length - 1;
      } else if (/^[_A-ZĄĆĘŁŃÓŚŹŻ][A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż_-]$/u.test(last)) {
        teacherCode = last;
        subjectEndIdx = tokens.length - 1;
      }
    }

    let rawSubject = tokens.slice(0, subjectEndIdx).join(' ');
    rawSubject = rawSubject.replace(/-[1-3]\s*\/\s*[2-3]\b/g, '').trim();

    const decodedSubject = decodeSubject(rawSubject);
    const roomInfo = decodeRoom(room);

    return {
      raw: text,
      rawSubject: rawSubject || text,
      subjectFull: decodedSubject.full,
      subjectCategory: decodedSubject.cat,
      subjectIcon: decodedSubject.icon,
      isExtended: /^r_/i.test(rawSubject),
      isVocationalLang: /^z_/i.test(rawSubject),
      group,
      teacherCode,
      room,
      roomInfo
    };
  }

  function decodeSubject(rawSub) {
    const clean = String(rawSub || '').trim();
    const key = clean.toLowerCase().replace(/\s+/g, ' ');
    if (SUBJECT_DICTIONARY[key]) return SUBJECT_DICTIONARY[key];

    for (const [dictKey, meta] of Object.entries(SUBJECT_DICTIONARY)) {
      if (key.startsWith(dictKey)) return meta;
    }

    if (/^r_/i.test(clean)) {
      const base = clean.replace(/^r_/i, '');
      const baseLookup = SUBJECT_DICTIONARY[base.toLowerCase()];
      if (baseLookup) {
        return {
          full: `${baseLookup.full} (rozszerzenie)`,
          cat: baseLookup.cat,
          icon: baseLookup.icon
        };
      }
      return { full: `${ capitalize(base) } (rozszerzenie)`, cat: 'sci', icon: '📘' };
    }

    if (/^z_/i.test(clean)) {
      const base = clean.replace(/^z_/i, '');
      return { full: `${capitalize(base)} (zawodowy)`, cat: 'voc', icon: '💼' };
    }

    return {
      full: capitalize(clean || 'Zajęcia edukacyjne'),
      cat: 'voc',
      icon: '📘'
    };
  }

  function capitalize(s) {
    const v = String(s || '').trim();
    if (!v) return '';
    return v.charAt(0).toUpperCase() + v.slice(1);
  }

  function getClassProfile(className) {
    const clean = String(className || '').trim();
    const grade = parseInt(clean.match(/^\d/)?.[0] || '0', 10) || null;
    for (const profile of CLASS_PROFILES) {
      if (profile.pattern.test(clean)) {
        return { ...profile, className: clean, grade };
      }
    }
    return {
      school: 'PZS nr 2 im. Karola Miarki w Pszczynie',
      sector: 'PZS2',
      badge: 'Społeczność Rolbudy',
      qual: 'Kształcenie ogólne i zawodowe',
      icon: '🌾',
      className: clean,
      grade
    };
  }

  function stripDiacritics(str) {
    return String(str || '')
      .replace(/ł/g, 'l')
      .replace(/Ł/g, 'L')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z]/g, '');
  }

  function getTeacherCodeCandidatesEnhanced(teacherName) {
    const clean = String(teacherName || '')
      .replace(/\*/g, '')
      .replace(/[,.]+$/g, '')
      .trim();
    if (!clean) return [];

    const tokens = clean
      .split(/[\s–-]+/)
      .map(t => t.replace(/[^A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż]/gu, '').trim())
      .filter(Boolean);

    if (!tokens.length) return [];

    const candidates = new Set();
    const first = stripDiacritics(tokens[0]);
    const second = stripDiacritics(tokens[1] || '');
    const third = stripDiacritics(tokens[2] || '');

    if (first && second) {
      candidates.add(`${first[0]}${second[0]}`);
      if (second.length >= 2) {
        candidates.add(`${second[0]}${second[1]}`);
        candidates.add(`${first[0]}${second[1]}`);
        candidates.add(`${first[0]}${second[0]}${second[1]}`);
      }
      if (second.length >= 3) {
        candidates.add(`${second[1]}${second[2]}`);
      }
      candidates.add(`${second[0]}${first[0]}`);
      candidates.add(`_${second[0]}`);
      candidates.add(`${second[0]}_`);
    }
    if (first && third) {
      candidates.add(`${first[0]}${third[0]}`);
    }
    if (!second && first.length >= 2) {
      candidates.add(first.slice(0, 2));
    }

    return [...candidates].filter(Boolean);
  }

  function extractSpecialSchoolNotices(subData) {
    const notices = [];
    const seen = new Set();

    const lines = [
      ...(Array.isArray(subData?.general) ? subData.general.map(g => g?.raw || g?.summary || '') : []),
      ...String(subData?.rawText || '').split(/\r?\n/)
    ];

    lines.forEach(line => {
      const t = String(line || '').replace(/^[•●◦▪▫‣⁃\-–—\uF0B7]+\s*/u, '').replace(/\s+/g, ' ').trim();
      if (!t || t.length < 5) return;
      if (/^piątek|^poniedziałek|^wtorek|^środa|^czwartek|^sobota|^niedziela/iu.test(t)) return;
      if (/^nauczyciele\s+nieobecni/iu.test(t)) return;

      let category = null;
      let icon = '📌';

      if (/praktyki\s+zawodowe/iu.test(t)) {
        category = 'Praktyki zawodowe';
        icon = '🏭';
      } else if (/erasmus/iu.test(t)) {
        category = 'Erasmus+';
        icon = '✈️';
      } else if (/szkolenie/iu.test(t)) {
        category = 'Szkolenie kadry';
        icon = '🎓';
      } else if (/zawody|olimpiada|konkurs|turniej/iu.test(t)) {
        category = 'Zawody / Konkurs';
        icon = '🏆';
      } else if (/wycieczka|wyjście|warsztaty|projekt|egzamin/iu.test(t)) {
        category = 'Wydarzenie szkolne';
        icon = '🧭';
      }

      if (!category) return;
      const key = t.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);

      notices.push({ category, icon, text: t });
    });

    return notices;
  }

  function analyzeDayImpact({ planRows, weekday, group, classEntries }) {
    if (!Array.isArray(planRows) || planRows.length < 2) return null;

    const header = planRows[0] || [];
    let colIdx = header.findIndex(cell => {
      const txt = (Array.isArray(cell) ? cell.join(' ') : String(cell || '')).toLowerCase();
      return txt.includes(String(weekday || '').toLowerCase());
    });
    if (colIdx < 0) {
      const map = { 'poniedziałek': 2, 'wtorek': 3, 'środa': 4, 'czwartek': 5, 'piątek': 6 };
      colIdx = map[String(weekday || '').toLowerCase()] ?? -1;
    }
    if (colIdx < 0) return null;

    const cancelledLessons = new Set();
    const subByLesson = new Map();

    (classEntries || []).forEach(entry => {
      const lessons = Array.isArray(entry.lessons) ? entry.lessons.map(Number).filter(Number.isFinite) : [];
      lessons.forEach(nr => {
        if (!subByLesson.has(nr)) subByLesson.set(nr, []);
        subByLesson.get(nr).push(entry);
        if (entry.type === 'cancelled') cancelledLessons.add(nr);
      });
    });

    const scheduledSlots = [];
    const activeSlots = [];
    const parsedTimeline = [];

    planRows.slice(1).forEach(row => {
      const nrMatch = String(Array.isArray(row[0]) ? row[0].join(' ') : row[0] || '').match(/\b(\d{1,2})\b/);
      if (!nrMatch) return;
      const nr = Number(nrMatch[1]);
      const rawCell = row[colIdx];
      const cellLines = (Array.isArray(rawCell) ? rawCell : String(rawCell || '').split(/\n+/))
        .map(s => String(s).trim())
        .filter(Boolean)
        .filter(line => {
          if (!group || group === 'all') return true;
          const m = line.match(/\b([1-3])\s*\/\s*([2-3])\b/);
          return !m || m[1] === String(group);
        });

      if (!cellLines.length) return;

      const bell = BELL_SCHEDULE.find(b => b.nr === nr) || {
        nr,
        start: String(Array.isArray(row[1]) ? row[1][0] : row[1] || '').split('-')[0]?.trim() || '',
        end: String(Array.isArray(row[1]) ? row[1][0] : row[1] || '').split('-')[1]?.trim() || '',
        startMin: 480 + nr * 55,
        endMin: 525 + nr * 55
      };

      const parsedLines = cellLines.map(parsePlanLine).filter(Boolean);
      const isCancelled = cancelledLessons.has(nr);
      const entriesForSlot = subByLesson.get(nr) || [];

      scheduledSlots.push(bell);
      if (!isCancelled) activeSlots.push(bell);

      parsedTimeline.push({
        nr,
        bell,
        lines: parsedLines,
        isCancelled,
        entries: entriesForSlot
      });
    });

    if (!scheduledSlots.length) {
      return {
        hasLessons: false,
        scheduledCount: 0,
        activeCount: 0,
        savedMinutes: 0,
        timeline: []
      };
    }

    const schedStart = scheduledSlots[0];
    const schedEnd = scheduledSlots[scheduledSlots.length - 1];
    const realStart = activeSlots[0] || null;
    const realEnd = activeSlots[activeSlots.length - 1] || null;

    const morningGainMin = realStart ? Math.max(0, realStart.startMin - schedStart.startMin) : (schedEnd.endMin - schedStart.startMin);
    const afternoonGainMin = realEnd ? Math.max(0, schedEnd.endMin - realEnd.endMin) : 0;
    const totalSavedMin = !realStart
      ? (schedEnd.endMin - schedStart.startMin)
      : morningGainMin + afternoonGainMin;

    const gaps = [];
    if (activeSlots.length >= 2) {
      for (let i = 0; i < activeSlots.length - 1; i++) {
        const cur = activeSlots[i];
        const nxt = activeSlots[i + 1];
        if (nxt.nr - cur.nr > 1) {
          const gapLessons = [];
          for (let k = cur.nr + 1; k < nxt.nr; k++) gapLessons.push(k);
          gaps.push({
            lessons: gapLessons,
            from: cur.end,
            to: nxt.start,
            minutes: nxt.startMin - cur.endMin
          });
        }
      }
    }

    const transits = [];
    for (let i = 0; i < parsedTimeline.length - 1; i++) {
      const cur = parsedTimeline[i];
      const nxt = parsedTimeline[i + 1];
      if (cur.isCancelled || nxt.isCancelled) continue;
      if (nxt.nr !== cur.nr + 1) continue;
      const rA = cur.lines[0]?.roomInfo;
      const rB = nxt.lines[0]?.roomInfo;
      const tr = estimateTransit(rA, rB);
      if (tr && tr.sprint) {
        transits.push({
          afterLesson: cur.nr,
          beforeLesson: nxt.nr,
          fromRoom: cur.lines[0]?.room,
          toRoom: nxt.lines[0]?.room,
          ...tr
        });
      }
    }

    return {
      hasLessons: true,
      allCancelled: activeSlots.length === 0,
      scheduledCount: scheduledSlots.length,
      activeCount: activeSlots.length,
      schedStart,
      schedEnd,
      realStart,
      realEnd,
      morningGainMin,
      afternoonGainMin,
      savedMinutes: totalSavedMin,
      gaps,
      transits,
      timeline: parsedTimeline
    };
  }

  function getUpcomingMilestones(now = getNow()) {
    const ms = now.getTime();
    return SCHOOL_MILESTONES
      .map(item => {
        const target = new Date(item.date).getTime();
        const diffMs = target - ms;
        const days = Math.ceil(diffMs / (24 * 3600 * 1000));
        return {
          ...item,
          targetMs: target,
          diffMs,
          days,
          passed: diffMs < -12 * 3600 * 1000
        };
      })
      .filter(item => !item.passed)
      .sort((a, b) => a.targetMs - b.targetMs);
  }

  window.RolbudaCore = {
    BELL_SCHEDULE,
    SUBJECT_DICTIONARY,
    CAMPUS_BUILDINGS,
    SCHOOL_MILESTONES,
    getNow,
    setSimulatedClock,
    getSimulatedClock,
    getBellState,
    formatDuration,
    decodeRoom,
    estimateTransit,
    parsePlanLine,
    decodeSubject,
    getClassProfile,
    stripDiacritics,
    getTeacherCodeCandidatesEnhanced,
    extractSpecialSchoolNotices,
    analyzeDayImpact,
    getUpcomingMilestones,
    playSynth,
    setSoundEnabled,
    isSoundEnabled
  };
})();
