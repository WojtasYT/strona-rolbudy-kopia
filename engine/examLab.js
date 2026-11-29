(() => {
  const EXAM_STATS_KEY = 'pzs2_exam_stats_v1';

  const QUESTION_BANK = [
    {
      cat: 'INF.03',
      q: 'Które polecenie języka SQL zwróci listę klas oraz liczbę uczniów w każdej klasie, ale tylko dla klas liczących powyżej 20 osób?',
      opts: [
        'SELECT klasa, COUNT(*) FROM uczniowie WHERE COUNT(*) > 20 GROUP BY klasa;',
        'SELECT klasa, COUNT(*) FROM uczniowie GROUP BY klasa HAVING COUNT(*) > 20;',
        'SELECT klasa, SUM(*) FROM uczniowie ORDER BY klasa HAVING COUNT(*) > 20;',
        'SELECT DISTINCT klasa FROM uczniowie GROUP BY COUNT(*) > 20;'
      ],
      ans: 1,
      exp: 'Klauzula WHERE filtruje wiersze przed grupowaniem i nie obsługuje funkcji agregujących. Do filtrowania wyników po GROUP BY służy wyłącznie HAVING.'
    },
    {
      cat: 'INF.03',
      q: 'W języku JavaScript metoda document.querySelectorAll(".card") zwraca obiekt typu:',
      opts: [
        'HTMLCollection aktualizowaną na żywo',
        'Statyczną listę NodeList, po której można iterować metodą forEach()',
        'Zwykłą tablicę Array z metodami map() i filter()',
        'Pojedynczy element DOM lub wartość undefined'
      ],
      ans: 1,
      exp: 'querySelectorAll zwraca statyczną kolekcję NodeList (posiada wbudowane forEach, ale do użycia map/filter wymaga np. spread operatora [...list]).'
    },
    {
      cat: 'INF.03',
      q: 'W języku PHP do bezpiecznego połączenia z bazą MySQL i wykonania zapytania z parametrami chroniącymi przed SQL Injection w podejściu obiektowym służy:',
      opts: [
        'mysql_query() z konkatenacją zmiennych $_POST',
        'mysqli::prepare() oraz bind_param() / PDO::prepare()',
        'mysqli_connect_safe() z funkcją addslashes()',
        'htmlspecialchars() wywołane bezpośrednio na obiekcie bazy'
      ],
      ans: 1,
      exp: 'Prepared statements (zapytania prekompilowane w mysqli lub PDO) oddzielają strukturę SQL od danych wejściowych użytkownika.'
    },
    {
      cat: 'INF.03',
      q: 'Która właściwość CSS w kontenerze Grid utworzy dokładnie 3 równe kolumny elastycznie dzielące dostępną przestrzeń?',
      opts: [
        'grid-columns: 33% 33% 33%;',
        'grid-template-columns: repeat(3, minmax(0, 1fr));',
        'flex-Columns: repeat(3, 1fr);',
        'display: grid-3-cols;'
      ],
      ans: 1,
      exp: 'Zapis repeat(3, minmax(0, 1fr)) tworzy 3 równe kolumny i zapobiega rozpychaniu siatki przez długą zawartość wewnątrz komórek.'
    },
    {
      cat: 'INF.03',
      q: 'Aby nadać użytkownikowi "uczen" na hoście lokalnym wyłącznie prawo odczytu wszystkich tabel w bazie "rolbuda", należy wykonać w SQL:',
      opts: [
        'ALLOW READ ON rolbuda.* TO "uczen"@"localhost";',
        'GRANT SELECT ON rolbuda.* TO "uczen"@"localhost";',
        'PERMIT SELECT FROM rolbuda.* FOR uczen@localhost;',
        'ALTER USER "uczen"@"localhost" ADD SELECT rolbuda;'
      ],
      ans: 1,
      exp: 'W języku DCL (Data Control Language) uprawnienia nadaje się instrukcją GRANT <uprawnienie> ON <baza>.<tabela> TO <użytkownik>@<host>.'
    },
    {
      cat: 'INF.02',
      q: 'Ile użytecznych adresów hostów można zaadresować w podsieci IPv4 o masce /26 (255.255.255.192)?',
      opts: ['64', '62', '30', '126'],
      ans: 1,
      exp: 'Maska /26 zostawia 6 bitów na część hosta (32 - 26 = 6). 2^6 - 2 (adres sieci i broadcast) = 64 - 2 = 62 użyteczne hosty.'
    },
    {
      cat: 'INF.02',
      q: 'Który protokół warstwy aplikacji odpowiada za automatyczne przydzielanie adresów IP, maski oraz bramy domyślnej komputerom w pracowni 41k?',
      opts: ['DNS (port 53)', 'DHCP (porty UDP 67/68)', 'ARP', 'SNMP (port 161)'],
      ans: 1,
      exp: 'DHCP (Dynamic Host Configuration Protocol) działa w procesie DORA (Discover, Offer, Request, Acknowledge) na portach UDP 67 (serwer) i 68 (klient).'
    },
    {
      cat: 'INF.02',
      q: 'W systemie Linux polecenie chmod 750 skrypt.sh nadaje następujące uprawnienia:',
      opts: [
        'Właściciel: rwx, Grupa: r-x, Pozostali: ---',
        'Właściciel: rwx, Grupa: rw-, Pozostali: r--',
        'Właściciel: r-x, Grupa: rwx, Pozostali: ---',
        'Wszyscy użytkownicy otrzymują pełne prawa zapisu i wykonania'
      ],
      ans: 0,
      exp: '7 = 4+2+1 (rwx dla właściciela), 5 = 4+0+1 (r-x dla grupy), 0 = brak uprawnień dla pozostałych (others).'
    },
    {
      cat: 'INF.02',
      q: 'Standard okablowania T568B w skrętce komputerowej RJ-45 rozpoczyna się na pinach 1 i 2 od pary przewodów:',
      opts: [
        'Biało-zielony, zielony',
        'Biało-pomarańczowy, pomarańczowy',
        'Biało-niebieski, niebieski',
        'Biało-brązowy, brązowy'
      ],
      ans: 1,
      exp: 'W najpopularniejszym standardzie T568B piny 1-2 to biało-pomarańczowy i pomarańczowy, natomiast piny 3 i 6 to para zielona.'
    },
    {
      cat: 'MATURA',
      q: 'Liczba log₂(32) - log₂(4) jest równa:',
      opts: ['3', '4', '28', '8'],
      ans: 0,
      exp: 'Z własności różnicy logarytmów o tej samej podstawie: log₂(32 / 4) = log₂(8) = 3 (ponieważ 2³ = 8).'
    },
    {
      cat: 'MATURA',
      q: 'Wierzchołek paraboli będącej wykresem funkcji kwadratowej f(x) = -2(x - 3)² + 5 ma współrzędne:',
      opts: ['(-3, 5)', '(3, 5)', '(3, -5)', '(-2, 5)'],
      ans: 1,
      exp: 'Postać kanoniczna funkcji kwadratowej to f(x) = a(x - p)² + q, gdzie W = (p, q). Stąd p = 3 oraz q = 5.'
    },
    {
      cat: 'ZAWODOWE',
      q: 'Zgodnie z przepisami BHP w pracowni komputerowej odległość oczu pracownika od ekranu monitora powinna wynosić:',
      opts: ['15 – 25 cm', '40 – 75 cm', 'minimum 120 cm', 'dokładnie 30 cm'],
      ans: 1,
      exp: 'Rozporządzenie ws. bezpieczeństwa i higieny pracy na stanowiskach wyposażonych w monitory ekranowe określa przedział 400–750 mm (40–75 cm).'
    }
  ];

  const SQL_SNIPPETS = [
    {
      id: 'inner',
      title: 'INNER JOIN (część wspólna tabel)',
      diagram: 'A ∩ B',
      sql: 'SELECT u.imie, u.nazwisko, k.nazwa AS klasa\nFROM uczniowie u\nINNER JOIN klasy k ON u.klasa_id = k.id\nWHERE k.nazwa = "4Ti";'
    },
    {
      id: 'left',
      title: 'LEFT JOIN (wszystkie z lewej + dopasowane z prawej)',
      diagram: 'A ∪ (A ∩ B)',
      sql: 'SELECT n.nazwisko, z.lekcja, z.opis\nFROM nauczyciele n\nLEFT JOIN zastepstwa z ON n.id = z.nauczyciel_id\nORDER BY n.nazwisko ASC;'
    },
    {
      id: 'agg',
      title: 'GROUP BY + HAVING (statystyki i agregacje)',
      diagram: '∑(x)',
      sql: 'SELECT przedmiot_id, ROUND(AVG(ocena), 2) AS srednia, COUNT(*) AS ile_ocen\nFROM oceny\nGROUP BY przedmiot_id\nHAVING AVG(ocena) >= 4.75;'
    },
    {
      id: 'dcl',
      title: 'CREATE USER + GRANT (administracja bazą w 31k)',
      diagram: '🔐 DCL',
      sql: 'CREATE USER "ziutek_4ti"@"localhost" IDENTIFIED BY "Rolbuda2026!";\nGRANT SELECT, INSERT, UPDATE ON szkola.* TO "ziutek_4ti"@"localhost";\nFLUSH PRIVILEGES;'
    }
  ];

  let activeMode = 'quiz';
  let quizCat = 'ALL';
  let currentQIndex = 0;
  let selectedOption = null;
  let cidrInput = '192.168.31.45/26';
  let baseNumDecimal = 2026;
  let activeSqlId = 'inner';

  function esc(v) {
    return String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function loadStats() {
    try {
      return JSON.parse(localStorage.getItem(EXAM_STATS_KEY) || 'null') || { answered: 0, correct: 0, streak: 0, bestStreak: 0 };
    } catch {
      return { answered: 0, correct: 0, streak: 0, bestStreak: 0 };
    }
  }

  function saveStats(st) {
    try { localStorage.setItem(EXAM_STATS_KEY, JSON.stringify(st)); } catch {}
  }

  function computeSubnet(cidrStr) {
    const m = String(cidrStr || '').trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\s*\/\s*(\d{1,2}))?$/);
    if (!m) return null;
    const octs = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
    if (octs.some(o => o < 0 || o > 255)) return null;
    const prefix = m[5] != null ? Number(m[5]) : 24;
    if (prefix < 0 || prefix > 32) return null;

    const ipInt = (((octs[0] << 24) >>> 0) + ((octs[1] << 16) >>> 0) + ((octs[2] << 8) >>> 0) + octs[3]) >>> 0;
    const maskInt = prefix === 0 ? 0 : ((0xffffffff << (32 - prefix)) >>> 0);
    const wildInt = (~maskInt) >>> 0;
    const netInt = (ipInt & maskInt) >>> 0;
    const bcastInt = (netInt | wildInt) >>> 0;

    const toIp = n => `${(n >>> 24) & 255}.${(n >>> 16) & 255}.${(n >>> 8) & 255}.${n & 255}`;
    const toBin = n => [24, 16, 8, 0].map(sh => ((n >>> sh) & 255).toString(2).padStart(8, '0')).join('.');

    let firstHost = toIp(netInt);
    let lastHost = toIp(bcastInt);
    let usableHosts = 0;

    if (prefix <= 30) {
      firstHost = toIp((netInt + 1) >>> 0);
      lastHost = toIp((bcastInt - 1) >>> 0);
      usableHosts = Math.pow(2, 32 - prefix) - 2;
    } else if (prefix === 31) {
      usableHosts = 2;
    } else {
      usableHosts = 1;
    }

    const isPrivate =
      octs[0] === 10 ||
      (octs[0] === 172 && octs[1] >= 16 && octs[1] <= 31) ||
      (octs[0] === 192 && octs[1] === 168);

    return {
      ip: toIp(ipInt),
      prefix,
      mask: toIp(maskInt),
      wildcard: toIp(wildInt),
      network: toIp(netInt),
      broadcast: toIp(bcastInt),
      firstHost,
      lastHost,
      usableHosts,
      scope: isPrivate ? 'Prywatny (RFC 1918 · LAN)' : 'Publiczny / Specjalny',
      binaryIp: toBin(ipInt),
      binaryMask: toBin(maskInt)
    };
  }

  function getFilteredQuestions() {
    if (quizCat === 'ALL') return QUESTION_BANK;
    return QUESTION_BANK.filter(q => q.cat === quizCat);
  }

  function renderExamBench(container) {
    if (!container) return;
    const stats = loadStats();
    const acc = stats.answered ? Math.round((stats.correct / stats.answered) * 100) : 100;

    const filteredQs = getFilteredQuestions();
    if (currentQIndex >= filteredQs.length) currentQIndex = 0;
    const qObj = filteredQs[currentQIndex] || QUESTION_BANK[0];
    const subInfo = computeSubnet(cidrInput);
    const activeSql = SQL_SNIPPETS.find(s => s.id === activeSqlId) || SQL_SNIPPETS[0];

    container.innerHTML = `
      <div class="exam-bench-wrap">
        <div class="exam-top-switch">
          <div class="pill-group">
            <button type="button" class="pill-btn ${activeMode === 'quiz' ? 'active' : ''}" data-eb-mode="quiz">🧠 Trener CKE (INF.02 / INF.03 / Matura)</button>
            <button type="button" class="pill-btn ${activeMode === 'subnet' ? 'active' : ''}" data-eb-mode="subnet">🖧 Kalkulator IPv4 / CIDR (s. 41k)</button>
            <button type="button" class="pill-btn ${activeMode === 'sql' ? 'active' : ''}" data-eb-mode="sql">🗄️ Ściąga SQL i Systemy Liczbowe (s. 31k)</button>
          </div>
          <div class="exam-stats-chips">
            <span class="sub-stat-chip">Skuteczność: <strong>${acc}%</strong> (${stats.correct}/${stats.answered})</span>
            <span class="sub-stat-chip">Seria: 🔥 <strong>${stats.streak}</strong> (rekord: ${stats.bestStreak})</span>
          </div>
        </div>

        ${activeMode === 'quiz' ? `
          <div class="quiz-card">
            <div class="quiz-cat-bar">
              <div class="pill-group">
                ${['ALL', 'INF.03', 'INF.02', 'MATURA', 'ZAWODOWE'].map(c => `
                  <button type="button" class="sim-chip ${quizCat === c ? 'active' : ''}" data-quiz-cat="${c}">
                    ${c === 'ALL' ? 'Wszystkie działy' : c}
                  </button>
                `).join('')}
              </div>
              <span class="tactical-clock">Pytanie ${currentQIndex + 1} / ${filteredQs.length}</span>
            </div>

            <div class="quiz-question-box">
              <span class="radar-kicker">Kwalifikacja / Dział: ${esc(qObj.cat)}</span>
              <h4>${esc(qObj.q)}</h4>
            </div>

            <div class="quiz-options">
              ${qObj.opts.map((opt, idx) => {
                let cls = 'quiz-opt-btn';
                if (selectedOption !== null) {
                  if (idx === qObj.ans) cls += ' is-correct';
                  else if (idx === selectedOption) cls += ' is-wrong';
                }
                return `
                  <button type="button" class="${cls}" data-quiz-opt="${idx}" ${selectedOption !== null ? 'disabled' : ''}>
                    <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                    <span>${esc(opt)}</span>
                  </button>
                `;
              }).join('')}
            </div>

            ${selectedOption !== null ? `
              <div class="quiz-explanation ${selectedOption === qObj.ans ? 'ok' : 'err'}">
                <strong>${selectedOption === qObj.ans ? '✅ Dobrze!' : '❌ Poprawna odpowiedź to ' + String.fromCharCode(65 + qObj.ans) + '.'}</strong>
                <p>${esc(qObj.exp)}</p>
                <button type="button" class="btn btn-primary btn-sm" id="quizNextBtn">Następne pytanie →</button>
              </div>
            ` : ''}
          </div>
        ` : activeMode === 'subnet' ? `
          <div class="subnet-workbench">
            <div class="subnet-input-row">
              <label>Adres IPv4 z maską CIDR (np. 192.168.31.45/26 lub 10.0.8.12/21):</label>
              <input type="text" class="radar-search-input" id="cidrLiveInput" value="${esc(cidrInput)}" placeholder="192.168.1.10/24" />
              <div class="pill-group">
                ${['/24', '/26', '/27', '/28', '/30', '/21'].map(mask => `
                  <button type="button" class="sim-chip" data-quick-mask="${mask}">${mask}</button>
                `).join('')}
              </div>
            </div>

            ${subInfo ? `
              <div class="subnet-grid">
                <div class="subnet-cell"><span>Adres sieci</span><strong>${subInfo.network}/${subInfo.prefix}</strong></div>
                <div class="subnet-cell"><span>Adres rozgłoszeniowy (Broadcast)</span><strong>${subInfo.broadcast}</strong></div>
                <div class="subnet-cell"><span>Maska podsieci</span><strong>${subInfo.mask}</strong></div>
                <div class="subnet-cell"><span>Maska blankietowa (Wildcard)</span><strong>${subInfo.wildcard}</strong></div>
                <div class="subnet-cell"><span>Pierwszy użyteczny host</span><strong>${subInfo.firstHost}</strong></div>
                <div class="subnet-cell"><span>Ostatni użyteczny host</span><strong>${subInfo.lastHost}</strong></div>
                <div class="subnet-cell"><span>Liczba hostów użytecznych</span><strong>${subInfo.usableHosts.toLocaleString('pl-PL')}</strong></div>
                <div class="subnet-cell"><span>Zakres adresacji</span><strong>${subInfo.scope}</strong></div>
              </div>
              <div class="binary-box">
                <div><span>IP BIN:</span> <code>${subInfo.binaryIp}</code></div>
                <div><span>MASKA:</span> <code>${subInfo.binaryMask}</code></div>
              </div>
            ` : `<div class="sub-empty">Wpisz poprawny adres IPv4 z prefiksem /0–/32 (np. 192.168.31.45/26).</div>`}
          </div>
        ` : `
          <div class="sql-hex-grid">
            <div class="sql-card">
              <div class="pill-group">
                ${SQL_SNIPPETS.map(s => `
                  <button type="button" class="sim-chip ${s.id === activeSql.id ? 'active' : ''}" data-sql-pick="${s.id}">
                    ${esc(s.diagram)} · ${esc(s.id.toUpperCase())}
                  </button>
                `).join('')}
              </div>
              <h4>${esc(activeSql.title)}</h4>
              <pre class="sql-code-block">${esc(activeSql.sql)}</pre>
              <button type="button" class="btn btn-secondary btn-sm" data-copy-sql>📋 Kopiuj zapytanie SQL</button>
            </div>

            <div class="sql-card">
              <h4>Konwerter DEC ↔ BIN ↔ HEX ↔ OCT</h4>
              <label class="muted-note">Wpisz liczbę dziesiętną (DEC):</label>
              <input type="number" class="radar-search-input" id="baseDecInput" value="${baseNumDecimal}" min="0" max="4294967295" />
              <div class="subnet-grid">
                <div class="subnet-cell"><span>BIN (dwójkowy)</span><strong>${(baseNumDecimal >>> 0).toString(2)}</strong></div>
                <div class="subnet-cell"><span>HEX (szesnastkowy)</span><strong>0x${(baseNumDecimal >>> 0).toString(16).toUpperCase()}</strong></div>
                <div class="subnet-cell"><span>OCT (ósemkowy)</span><strong>0o${(baseNumDecimal >>> 0).toString(8)}</strong></div>
                <div class="subnet-cell"><span>Bajt (8-bit pad)</span><strong>${(baseNumDecimal & 255).toString(2).padStart(8, '0')}</strong></div>
              </div>
            </div>
          </div>
        `}
      </div>
    `;

    container.querySelectorAll('[data-eb-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeMode = btn.dataset.ebMode;
        window.RolbudaCore?.playSynth('tap');
        renderExamBench(container);
      });
    });

    container.querySelectorAll('[data-quiz-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        quizCat = btn.dataset.quizCat;
        currentQIndex = 0;
        selectedOption = null;
        renderExamBench(container);
      });
    });

    container.querySelectorAll('[data-quiz-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const picked = Number(btn.dataset.quizOpt);
        selectedOption = picked;
        const st = loadStats();
        st.answered += 1;
        if (picked === qObj.ans) {
          st.correct += 1;
          st.streak += 1;
          st.bestStreak = Math.max(st.bestStreak, st.streak);
          window.RolbudaCore?.playSynth('success');
        } else {
          st.streak = 0;
          window.RolbudaCore?.playSynth('tap');
        }
        saveStats(st);
        renderExamBench(container);
      });
    });

    container.querySelector('#quizNextBtn')?.addEventListener('click', () => {
      selectedOption = null;
      currentQIndex = (currentQIndex + 1) % filteredQs.length;
      renderExamBench(container);
    });

    const cidrEl = container.querySelector('#cidrLiveInput');
    if (cidrEl) {
      cidrEl.addEventListener('input', () => {
        const pos = cidrEl.selectionStart;
        cidrInput = cidrEl.value;
        renderExamBench(container);
        const nxt = container.querySelector('#cidrLiveInput');
        if (nxt) {
          nxt.focus();
          try { nxt.setSelectionRange(pos, pos); } catch {}
        }
      });
    }

    container.querySelectorAll('[data-quick-mask]').forEach(btn => {
      btn.addEventListener('click', () => {
        const baseIp = String(cidrInput).split('/')[0]?.trim() || '192.168.31.45';
        cidrInput = `${baseIp}${btn.dataset.quickMask}`;
        renderExamBench(container);
      });
    });

    container.querySelectorAll('[data-sql-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeSqlId = btn.dataset.sqlPick;
        renderExamBench(container);
      });
    });

    container.querySelector('[data-copy-sql]')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(activeSql.sql).catch(() => {});
    });

    const decEl = container.querySelector('#baseDecInput');
    if (decEl) {
      decEl.addEventListener('input', () => {
        baseNumDecimal = Math.max(0, Number(decEl.value) || 0);
        renderExamBench(container);
        const nxt = container.querySelector('#baseDecInput');
        if (nxt) nxt.focus();
      });
    }
  }

  window.RolbudaExamLab = { renderExamBench };
})();
