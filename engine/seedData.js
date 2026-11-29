(() => {
  const CLASSES_SEED = [
    {"id":"o1","name":"1LOa"},{"id":"o2","name":"1LOb"},{"id":"o3","name":"1LOc"},
    {"id":"o4","name":"1Tl"},{"id":"o5","name":"1Tm"},{"id":"o6","name":"1Thf"},
    {"id":"o7","name":"1Tte"},{"id":"o8","name":"1Tag"},{"id":"o9","name":"1Też"},
    {"id":"o10","name":"1Ba"},{"id":"o11","name":"1Bb"},{"id":"o12","name":"2LOa"},
    {"id":"o13","name":"2LOb"},{"id":"o14","name":"2LOc"},{"id":"o15","name":"2Tżr"},
    {"id":"o16","name":"2Tle"},{"id":"o17","name":"2Tth"},{"id":"o18","name":"2Tga"},
    {"id":"o19","name":"2Tmi"},{"id":"o20","name":"2Tef"},{"id":"o21","name":"2BS"},
    {"id":"o22","name":"3LO"},{"id":"o23","name":"3Tha"},{"id":"o24","name":"3Tif"},
    {"id":"o25","name":"3BSa"},{"id":"o26","name":"3BSb"},{"id":"o27","name":"4LOa"},
    {"id":"o28","name":"4LOb"},{"id":"o29","name":"4LOc"},{"id":"o30","name":"4LOd"},
    {"id":"o31","name":"4Ti"},{"id":"o32","name":"4Tf"},{"id":"o33","name":"4Tth"},
    {"id":"o34","name":"4Tga"},{"id":"o35","name":"4Tme"},{"id":"o36","name":"4Tre"},
    {"id":"o37","name":"4Tli"},{"id":"o38","name":"4Tżr"},{"id":"o39","name":"5Ti"},
    {"id":"o40","name":"5Tl"},{"id":"o41","name":"5Tf"},{"id":"o42","name":"5Tga"},
    {"id":"o43","name":"5Tre"},{"id":"o44","name":"5Tme"},{"id":"o45","name":"5Tth"},
    {"id":"o46","name":"5Tżr"}
  ];

  const NEWS_SEED = [
    {"title":"Wymiana kulturowo-językowa w Hiszpanii","desc":"W połowie listopada 10-osobowa grupa młodzieży z naszej szkoły już po raz dziesiąty wzięła udział w wymianie młodzieży z Hiszpanią. Gościła nas szkoła Institut Peralada w Katalonii, w malowniczym średniowiecznym miasteczku Peralada.","href":"https://pzs2pszczyna.pl/wymiana-kulturowo-jezykowa-w-hiszpanii"},
    {"title":"Edukacja szkolna – projekt „Uczyć po europejsku – VI”","desc":"Nasi nauczyciele zrealizowali działania w ramach Akredytacji Erasmusa w sektorze Edukacja szkolna – projekt „Uczyć po europejsku – VI” na Malcie oraz w Camino Barcelona Spanish Language School.","href":"https://pzs2pszczyna.pl/edukacja-szkolna-projekt-uczyc-po-europejsku-vi"},
    {"title":"Specjalistyczne Centrum Wspierające Edukację Włączającą","desc":"W Pszczynie działa SCWEW oferujące konsultacje eksperckie i wsparcie edukacyjne dla uczniów, rodziców oraz kadry pedagogicznej.","href":"https://pzs2pszczyna.pl/drodzy-rodzice-i-nauczyciele"},
    {"title":"Od pierwszej kreski do ożywionego kadru – warsztaty animacji","desc":"Uczniowie klasy 2Tef pod opieką p. Ireny Laski i p. Grzegorza Galka odwiedzili legendarne Studio Filmów Rysunkowych w Bielsku-Białej, poznając tajniki klasycznej i cyfrowej animacji.","href":"https://pzs2pszczyna.pl/od-pierwszej-kreski-do-ozywionego-kadru-warsztaty-animacji"},
    {"title":"Praga – praktyki zagraniczne uczniów PZS nr 2 w Pszczynie","desc":"Uczniowie klasy czwartej Technikum Żywienia i Usług Gastronomicznych rozwijali kompetencje zawodowe podczas miesięcznych praktyk międzynarodowych w Pradze.","href":"https://pzs2pszczyna.pl/praga-przystanek-na-drodze-do-zawodowej-przyszlosci-uczniow-pzs-nr-2-w-pszczynie"}
  ];

  const SUBS_SEED = {
    "source": "https://pzs2pszczyna.pl/wp-content/uploads/2026/11/27-listopada-2026.pdf",
    "dateLabel": "Piątek 27 listopada 2026r",
    "absentTeachers": ["M. Wojciech","R. Jarosz","M. Kocima","G. Wiencek","A. Gaszczyk","M. Godziek","A. Janowski","A. Kędzior","M. Waberski","M. Pudełko","A. Frej","M. Pozimska"],
    "general": [
      {"teacher":null,"classes":[],"className":null,"lessons":[],"type":"info","summary":"Piątek 27 listopada 2026r.","raw":"Piątek 27 listopada 2026r."},
      {"teacher":null,"classes":["4Tli"],"className":"4Tli","lessons":[],"type":"info","summary":"Praktyki zawodowe do 27-11: 4Tli","raw":"Praktyki zawodowe do 27-11: 4Tli"},
      {"teacher":null,"classes":[],"className":null,"lessons":[],"type":"info","summary":"Erasmus+ Barcelona – K. Barczak, A. Jochemczyk","raw":"Erasmus+ Barcelona – K. Barczak, A. Jochemczyk"},
      {"teacher":null,"classes":[],"className":null,"lessons":[],"type":"info","summary":"Szkolenie – J. Wiera, E. Serafin","raw":"Szkolenie – J. Wiera, E. Serafin"},
      {"teacher":null,"classes":[],"className":null,"lessons":[],"type":"info","summary":"Zawody – J. Wrzeszcz, P. Wrzeszcz, J. Płachno","raw":"Zawody – J. Wrzeszcz, P. Wrzeszcz, J. Płachno"}
    ],
    "teachers": [
      {"teacher":"M. Wojciech","entries":[{"teacher":"M. Wojciech","classes":["2Tth"],"className":"2Tth","lessons":[8],"type":"info","raw":"2Tth lek. 8 C. Borgula *"}]},
      {"teacher":"M. Kocima","entries":[
        {"teacher":"M. Kocima","classes":["1LOb"],"className":"1LOb","lessons":[2],"type":"info","raw":"1LOb lek. 2 A. Kurzawa z lek. 8"},
        {"teacher":"M. Kocima","classes":["1LOa"],"className":"1LOa","lessons":[4,5],"type":"info","raw":"1LOa lek. 4,5 A. Kozińska"},
        {"teacher":"M. Kocima","classes":["1Tm"],"className":"1Tm","lessons":[6],"type":"info","raw":"1Tm lek. 6 B. Czerwionka-Duffin *"},
        {"teacher":"M. Kocima","classes":["1Tm"],"className":"1Tm","lessons":[7],"type":"info","raw":"1Tm lek. 7 M. Kmieć *"}
      ]},
      {"teacher":"G. Wiencek","entries":[{"teacher":"G. Wiencek","classes":["4Tth"],"className":"4Tth","lessons":[0],"type":"cancelled","raw":"4Tth lek. 0 zwolniona"}]},
      {"teacher":"M. Godziek","entries":[
        {"teacher":"M. Godziek","classes":["1Tag"],"className":"1Tag","lessons":[2],"type":"cancelled","raw":"1Tag lek. 2 zwolniona"},
        {"teacher":"M. Godziek","classes":["1Thf"],"className":"1Thf","lessons":[3],"type":"info","raw":"1Thf lek. 3 D. Góra lek. z 3-12"},
        {"teacher":"M. Godziek","classes":["1Thf"],"className":"1Thf","lessons":[4],"type":"info","raw":"1Thf lek. 4 D. Gumulak z lek. 0"},
        {"teacher":"M. Godziek","classes":["1Tag"],"className":"1Tag","lessons":[5,6],"type":"cancelled","raw":"1Tag lek. 5,6 zwolniona"}
      ]},
      {"teacher":"A. Janowski","entries":[
        {"teacher":"A. Janowski","classes":["2Tth"],"className":"2Tth","lessons":[6],"type":"info","raw":"2Tth lek. 6 M. Skorupa *"},
        {"teacher":"A. Janowski","classes":["2LOa"],"className":"2LOa","lessons":[7],"type":"info","raw":"2LOa lek. 7 S. Czyrwik z lek. 8"},
        {"teacher":"A. Janowski","classes":["4Tga"],"className":"4Tga","lessons":[8],"type":"info","raw":"4Tga lek. 8 M. Pozimska z lek. 10"}
      ]},
      {"teacher":"A. Kędzior","entries":[
        {"teacher":"A. Kędzior","classes":["2LOc"],"className":"2LOc","lessons":[6],"type":"cancelled","raw":"2LOc lek. 6 zwolniona"},
        {"teacher":"A. Kędzior","classes":["1LOb"],"className":"1LOb","lessons":[7],"type":"cancelled","raw":"1LOb lek. 7 zwolniona"},
        {"teacher":"A. Kędzior","classes":["1Tl"],"className":"1Tl","lessons":[8],"type":"cancelled","raw":"1Tl lek. 8 zwolniona"}
      ]},
      {"teacher":"M. Waberski","entries":[
        {"teacher":"M. Waberski","classes":["3LO"],"className":"3LO","lessons":[0],"type":"cancelled","raw":"3LO lek. 0 zwolniona"},
        {"teacher":"M. Waberski","classes":["3Tha"],"className":"3Tha","lessons":[7],"type":"cancelled","raw":"3Tha lek. 7 zwolniona"},
        {"teacher":"M. Waberski","classes":["4Tme"],"className":"4Tme","lessons":[8],"type":"cancelled","raw":"4Tme lek. 8 zwolniona"}
      ]},
      {"teacher":"K. Barczak","entries":[
        {"teacher":"K. Barczak","classes":["1LOb"],"className":"1LOb","lessons":[1],"type":"info","raw":"1LOb lek. 1 M. Kmieć"},
        {"teacher":"K. Barczak","classes":["2LOa"],"className":"2LOa","lessons":[2],"type":"cancelled","raw":"2LOa lek. 2 zwolniona"},
        {"teacher":"K. Barczak","classes":["1LOa"],"className":"1LOa","lessons":[3],"type":"info","raw":"1LOa lek. 3 M. Gazda"},
        {"teacher":"K. Barczak","classes":["1Tm"],"className":"1Tm","lessons":[4],"type":"info","raw":"1Tm lek. 4 biblioteka"},
        {"teacher":"K. Barczak","classes":["4LOd"],"className":"4LOd","lessons":[5],"type":"cancelled","raw":"4LOd lek. 5 zwolniona"}
      ]},
      {"teacher":"M. Pudełko","entries":[
        {"teacher":"M. Pudełko","classes":["2LOb"],"className":"2LOb","lessons":[0],"type":"cancelled","raw":"2LOb lek. 0 zwolniona"},
        {"teacher":"M. Pudełko","classes":["2LOa"],"className":"2LOa","lessons":[3],"type":"cancelled","raw":"2LOa lek. 3 zwolniona"},
        {"teacher":"M. Pudełko","classes":["3Tha"],"className":"3Tha","lessons":[4],"type":"info","raw":"3Tha lek. 4 T. Janosz *"},
        {"teacher":"M. Pudełko","classes":["2LOa"],"className":"2LOa","lessons":[5],"type":"info","raw":"2LOa lek. 5 E. Kowalska *"},
        {"teacher":"M. Pudełko","classes":["5Tga"],"className":"5Tga","lessons":[6],"type":"info","raw":"5Tga lek. 6 M. Kubina lek. z 2-12"},
        {"teacher":"M. Pudełko","classes":["2LOb"],"className":"2LOb","lessons":[7],"type":"cancelled","raw":"2LOb lek. 7 zwolniona"},
        {"teacher":"M. Pudełko","classes":["4Ti"],"className":"4Ti","lessons":[8],"type":"cancelled","raw":"4Ti lek. 8 zwolniona"},
        {"teacher":"M. Pudełko","classes":["3BSa"],"className":"3BSa","lessons":[9],"type":"cancelled","raw":"3BSa lek. 9 zwolniona"}
      ]},
      {"teacher":"A. Frej","entries":[
        {"teacher":"A. Frej","classes":["2Tle"],"className":"2Tle","lessons":[1],"type":"info","raw":"2Tle lek. 1 J. Woźnica"},
        {"teacher":"A. Frej","classes":["2Tga"],"className":"2Tga","lessons":[2],"type":"info","raw":"2Tga lek. 2 M. Gazda z lek. 0"},
        {"teacher":"A. Frej","classes":["3Tha"],"className":"3Tha","lessons":[3],"type":"info","raw":"3Tha lek. 3 I. Irla-Kuna z lek. 0"},
        {"teacher":"A. Frej","classes":["1Tte"],"className":"1Tte","lessons":[4],"type":"info","raw":"1Tte lek. 4 S. Czyrwik z lek. 5 łączy"},
        {"teacher":"A. Frej","classes":["2LOc"],"className":"2LOc","lessons":[5],"type":"cancelled","raw":"2LOc lek. 5 zwolniona"},
        {"teacher":"A. Frej","classes":["4LOa"],"className":"4LOa","lessons":[6,7],"type":"cancelled","raw":"4LOa lek. 6,7 zwolniona"},
        {"teacher":"A. Frej","classes":["2LOc"],"className":"2LOc","lessons":[8],"type":"cancelled","raw":"2LOc lek. 8 zwolniona"}
      ]},
      {"teacher":"A. Jochemczyk","entries":[
        {"teacher":"A. Jochemczyk","classes":["1Tm"],"className":"1Tm","lessons":[0,1],"type":"cancelled","raw":"1Tm lek. 0,1 zwolniona"},
        {"teacher":"A. Jochemczyk","classes":["4LOb"],"className":"4LOb","lessons":[2],"type":"info","raw":"4Lob lek. 2 A. Świtlik"},
        {"teacher":"A. Jochemczyk","classes":["1Tag"],"className":"1Tag","lessons":[4],"type":"info","raw":"1Tag lek. 4 A. Bielecka"},
        {"teacher":"A. Jochemczyk","classes":["1Thf"],"className":"1Thf","lessons":[5],"type":"info","raw":"1Thf lek. 5 M. Kmieć"},
        {"teacher":"A. Jochemczyk","classes":["2LOa"],"className":"2LOa","lessons":[6],"type":"info","raw":"2Loa lek. 6 A. Świtlik"},
        {"teacher":"A. Jochemczyk","classes":["2Tmi"],"className":"2Tmi","lessons":[7],"type":"cancelled","raw":"2Tmi lek. 7 zwolniona"}
      ]},
      {"teacher":"E. Serafin","entries":[{"teacher":"E. Serafin","classes":["4LOc"],"className":"4LOc","lessons":[0,1,2,3],"type":"cancelled","raw":"4LOc lek. 0-3 zwolniona"}]},
      {"teacher":"J. Wrzeszcz","entries":[
        {"teacher":"J. Wrzeszcz","classes":["4LOd"],"className":"4LOd","lessons":[1],"type":"cancelled","raw":"4LOd lek. 1 zwolniona"},
        {"teacher":"J. Wrzeszcz","classes":["1LOb"],"className":"1LOb","lessons":[2],"type":"info","raw":"1Lob lek. 2 M. Kocima"},
        {"teacher":"J. Wrzeszcz","classes":["5Tth"],"className":"5Tth","lessons":[3],"type":"info","raw":"5Tth lek. 3 C. Borgula"},
        {"teacher":"J. Wrzeszcz","classes":["4LOd"],"className":"4LOd","lessons":[4],"type":"cancelled","raw":"4LOd lek. 4 zwolniona"},
        {"teacher":"J. Wrzeszcz","classes":["1Tm"],"className":"1Tm","lessons":[6],"type":"info","raw":"1Tm lek. 6 B. Czerwionka-Duffin"},
        {"teacher":"J. Wrzeszcz","classes":["1Tm"],"className":"1Tm","lessons":[7],"type":"info","raw":"1Tm lek. 7 M. Kmieć"},
        {"teacher":"J. Wrzeszcz","classes":["1Thf"],"className":"1Thf","lessons":[8,9],"type":"cancelled","raw":"1Thf lek. 8,9 zwolniona"}
      ]},
      {"teacher":"P. Wrzeszcz","entries":[
        {"teacher":"P. Wrzeszcz","classes":["5Tme"],"className":"5Tme","lessons":[1,2],"type":"cancelled","raw":"5Tme lek. 1,2 zwolniona"},
        {"teacher":"P. Wrzeszcz","classes":["3Tif"],"className":"3Tif","lessons":[3],"type":"info","raw":"3Tif lek. 3 S. Czyrwik lek. z 3-12"},
        {"teacher":"P. Wrzeszcz","classes":["4Ti"],"className":"4Ti","lessons":[4,5],"type":"info","raw":"4Ti lek. 4,5 M. Czerwiński"},
        {"teacher":"P. Wrzeszcz","classes":["3BSa"],"className":"3BSa","lessons":[7],"type":"info","raw":"3BSa lek. 7 A. Cholewa *"}
      ]},
      {"teacher":"J. Płachno","entries":[
        {"teacher":"J. Płachno","classes":["4Tżr"],"className":"4Tżr","lessons":[0,1],"type":"cancelled","raw":"4Tżr lek. 0,1 zwolniona"},
        {"teacher":"J. Płachno","classes":["5Ti"],"className":"5Ti","lessons":[2],"type":"cancelled","raw":"5Ti lek. 2 zwolniona"},
        {"teacher":"J. Płachno","classes":["1Tag"],"className":"1Tag","lessons":[3],"type":"info","raw":"1Tag lek. 3 A. Chrapkiewicz *"},
        {"teacher":"J. Płachno","classes":["2Tef"],"className":"2Tef","lessons":[4],"type":"info","raw":"2Tef lek. 4 M. Kubina"},
        {"teacher":"J. Płachno","classes":["1Tag"],"className":"1Tag","lessons":[7,8],"type":"cancelled","raw":"1Tag lek. 7,8 zwolnienie"}
      ]},
      {"teacher":"M. Pozimska","entries":[
        {"teacher":"M. Pozimska","classes":["4Tga"],"className":"4Tga","lessons":[0,1,2],"type":"cancelled","raw":"4Tga lek. 0-2 zwolniona"},
        {"teacher":"M. Pozimska","classes":["2Tga"],"className":"2Tga","lessons":[3,4],"type":"info","raw":"2Tga lek. 3,4 K. Wiśniowska-Hetnał"},
        {"teacher":"M. Pozimska","classes":["4Tga"],"className":"4Tga","lessons":[5],"type":"info","raw":"4Tga lek. 5 H. Stachurska"},
        {"teacher":"M. Pozimska","classes":["2Tga"],"className":"2Tga","lessons":[6],"type":"info","raw":"2Tga lek. 6 K. Wiśniowska-Hetnał"},
        {"teacher":"M. Pozimska","classes":["2Tga"],"className":"2Tga","lessons":[7,8],"type":"info","raw":"2Tga lek. 7,8 M. Kutarba"},
        {"teacher":"M. Pozimska","classes":["4Tga"],"className":"4Tga","lessons":[9,10],"type":"cancelled","raw":"4Tga lek. 9,10 zwolniona"}
      ]}
    ],
    "rawText": "Piątek 27 listopada 2026r.\nNauczyciele nieobecni: M. Wojciech, R. Jarosz, M. Kocima, G. Wiencek, A. Gaszczyk, M. Godziek, A. Janowski, A. Kędzior, M. Waberski, M. Pudełko, A. Frej, M. Pozimska\nPraktyki zawodowe do 27-11: 4Tli\n• Erasmus+ Barcelona – K. Barczak, A. Jochemczyk\n• Szkolenie – J. Wiera, E. Serafin\n• Zawody – J. Wrzeszcz, P. Wrzeszcz, J. Płachno\n\nM. Pudełko:\n4Ti lek. 8 zwolniona\nP. Wrzeszcz:\n4Ti lek. 4,5 M. Czerwiński\nJ. Płachno:\n5Ti lek. 2 zwolniona"
  };

  const PLANS_SEED = {
    "o31": {"classId":"o31","validFrom":"30 listopada 2026","generatedAt":"28.11.2026","rows":[[["Nr"],["Godz"],["Poniedziałek"],["Wtorek"],["Środa"],["Czwartek"],["Piątek"]],[["0"],["7:10- 7:55"],[],[],[],[],["sys baz dan-2/2 MR 31k"]],[["1"],["8:00- 8:45"],["sieci komp-2/2 GM 41k"],["j.angielski-1/2 FW 39","r_angielski-2/2 MG 54"],["Prog apl int-1/2 SL i222k"],[],["j.polski KJ 33"]],[["2"],["8:55- 9:40"],["sieci komp-1/2 GM 41k","wf-2/2 CM SG1"],["j.angielski-1/2 FW 39","z_angielski-2/2 MG 54"],["j.angielski-1/2 FW 39"],[],["j.polski KJ 33"]],[["3"],["9:50-10:35"],["zaj. z wych. GJ 55"],["matematyka SL 15"],["religia SC i108"],["r_angielski-1/2 FW 39","j.angielski-2/2 MG 54"],["j.niemiecki-1/2 BE 50","j.angielski-2/2 MG 54"]],[["4"],["10:50-11:35"],["Witr inter-1/2 KR i222k"],["biologia WN i10"],["matematyka SL i222k"],["graf mult-1/2 KR i222k","Adm baz dan-2/2 MR 31k"],["wf-1/2 Rz A2","wf-2/2 CM posir1"]],[["5"],["11:45-12:30"],["Prog apl int-1/2 SL i225k","sieci komp-2/2 GM 41k"],["Prog apl int-1/2 SL 41k","Witr inter-2/2 KR i222k"],["r_angielski-1/2 FW 39","j.niemiecki-2/2 BW i218"],["graf mult-1/2 KR i222k","j.angielski-2/2 MG 54"],["wf-1/2 Rz posir1","wf-2/2 CM posir2"]],[["6"],["12:40-13:25"],["j.polski KJ 33"],["z_angielski-1/2 FW 39","r_angielski-2/2 MG 54"],["fizyka JA 15"],["Witr inter-1/2 KR i222k","Adm baz dan-2/2 MR 31k"],["sys baz dan-1/2 MR 31k","Prog apl int-2/2 SL i222k"]],[["7"],["13:35-14:20"],["wf-1/2 Rz B1","Prog apl int-2/2 SL 31k"],[],["sieci komp-1/2 GM 41k","sys baz dan-2/2 MR 31k"],["Adm baz dan-1/2 MR 31k","Witr inter-2/2 KR i222k"],["sys baz dan-1/2 MR 31k","Prog apl int-2/2 SL i222k"]],[["8"],["14:30-15:15"],["chemia GJ 24"],[],["matematyka SL i213k"],["Adm baz dan-1/2 MR 31k","graf mult-2/2 KR i222k"],["historia MP 28"]],[["9"],["15:20-16:05"],["geografia JW 42"],[],[],["graf mult-2/2 KR i222k"],[]]]},
    "o39": {"classId":"o39","validFrom":"30 listopada 2026","generatedAt":"28.11.2026","rows":[[["Nr"],["Godz"],["Poniedziałek"],["Wtorek"],["Środa"],["Czwartek"],["Piątek"]],[["0"],["7:10- 7:55"],[],["zaj. z wych. GM 17"],[],["Prog apl int-1/2 KH 41k"],[]],[["1"],["8:00- 8:45"],["graf mult-2/2 KR i222k"],["matematyka JG 30"],["wf-1/2 PŁ SG2"],["Prog apl int-1/2 KH 41k","Adm baz dan-2/2 MR 31k"],[]],[["2"],["8:55- 9:40"],["graf mult-1/2 KR i222k","Prog apl int-2/2 EJ i15k"],["matematyka JG 30"],["wf-1/2 PŁ B3"],["Prog apl int-1/2 KH 41k","Adm baz dan-2/2 MR 31k"],["wf-1/2 PŁ B2"]],[["3"],["9:50-10:35"],["j.angielski-1/2 KB 12","Prog apl int-2/2 EJ i15k"],["graf mult-1/2 KR i222k","Prog apl int-2/2 EJ 25k"],["j.angielski-1/2 KB 12","j.niemiecki-2/2 BW i218"],["Prog apl int-1/2 KH 41k","wf-2/2 PM SG1"],["j.polski WE 21"]],[["4"],["10:50-11:35"],["z_angielski-1/2 KB 12","r_angielski-2/2 Sz 52"],["Prog apl int-2/2 EJ 25k"],["Adm baz dan-1/2 MR 31k","wf-2/2 PM B2"],["Prog apl int-1/2 KH 41k","Prog apl int-2/2 EJ i15k"],["j.polski WE 21"]],[["5"],["11:45-12:30"],["Witr inter-1/2 KR i222k","j.angielski-2/2 Sz 52"],[],["Adm baz dan-1/2 MR 31k","wf-2/2 PM B1"],["Prog apl int-1/2 KH 41k","Prog apl int-2/2 EJ i15k"],["p.dz.gosp. K- 30"]],[["6"],["12:40-13:25"],["Witr inter-1/2 KR i222k","j.angielski-2/2 Sz 52"],[],["r_angielski-1/2 KB 12"],["historia Na i213k"],[]],[["7"],["13:35-14:20"],["z_angielski-2/2 Sz 52"],[],[],["j.niemiecki-1/2 AJ 20"],[]],[["8"],["14:30-15:15"],["graf mult-2/2 KR i222k"],[],[],[],[]],[["9"],["15:20-16:05"],["Witr inter-2/2 KR i222k"],[],[],[],[]],[["10"],["16:10-16:55"],["Witr inter-2/2 KR i222k"],[],[],[],[]]]},
    "o1": {"classId":"o1","validFrom":"30 listopada 2026","generatedAt":"28.11.2026","rows":[[["Nr"],["Godz"],["Poniedziałek"],["Wtorek"],["Środa"],["Czwartek"],["Piątek"]],[["0"],["7:10- 7:55"],["r_geografia-1/2 LP 33","r_biologia-2/2 Tr 17"],["wf-1/2 Ak SG2","j.angielski-2/2 KB 12"],[],["j.niemiecki-1/2 AA i5","j.hiszpański-2/2 AŚ 22"],["informatyka-2/2 PW i213k"]],[["1"],["8:00- 8:45"],["chemia GJ 24"],["j.polski MS i108"],[],["j.polski MS i108"],["r_geografia-1/2 LP 42","r_biologia-2/2 Tr 22"]],[["2"],["8:55- 9:40"],["j.polski MS 21"],["j.polski MS i108"],[],["plastyka BY 26"],["matematyka SL 15"]],[["3"],["9:50-10:35"],["biologia-1/2 ZA i218","geografia-2/2 JW i204"],["e_dla_bezp-1/2 AC 26","j.hiszpański-2/2 AŚ 22"],[],["historia MK 26"],["informatyka-1/2 GZ i15k","j.angielski-2/2 KB 12"]],[["4"],["10:50-11:35"],["matematyka SL 25k"],["historia MK 26"],["religia SC @"],["bizn.i zarz. KA 25k"],["wf-1/2 Ak SG1","wf-2/2 KC posir2"]],[["5"],["11:45-12:30"],["zaj. z wych. AC i8"],["j.angielski-1/2 LK i15k","j.angielski-2/2 KB 12"],["r_wos BS 13"],["j.angielski-1/2 LK i218","e_dla_bezp-2/2 AC i8"],["wf-1/2 Ak SG1","wf-2/2 KC B3"]],[["6"],["12:40-13:25"],["fizyka JA 15"],["j.angielski-1/2 LK i218","pods. muszt-2/2 WZ @"],["matematyka SL i222k"],["r_wos BS 13"],["geografia-1/2 LP 42","biologia-2/2 Tr 24"]],[["7"],["13:35-14:20"],["szkol. strz.-1/2 AC strz"],["szkol. strz.-1/2 AC i8"],["pods. muszt-1/2 WZ i8","wf-2/2 KC B1"],[],["szkol. strz.-2/2 AC strz"]],[["8"],["14:30-15:15"],["szkol. strz.-1/2 AC strz"],["szkol. strz.-1/2 AC strz"],["j.niemiecki-1/2 AA i5","pods. muszt-2/2 WZ i8"],[],["szkol. strz.-2/2 AC strz"]],[["9"],["15:20-16:05"],[],[],["pods. muszt-1/2 WZ i8"],[],[]]]},
    "o12": {"classId":"o12","validFrom":"30 listopada 2026","generatedAt":"28.11.2026","rows":[[["Nr"],["Godz"],["Poniedziałek"],["Wtorek"],["Środa"],["Czwartek"],["Piątek"]],[["0"],["7:10- 7:55"],["matematyka Ry 55"],[],[],["matematyka Ry 55"],[]],[["1"],["8:00- 8:45"],["matematyka Ry 55"],["pods. ratow.-1/2 AC i8"],[],["wf SU B3"],[]],[["2"],["8:55- 9:40"],["j.angielski KB 12"],["pods. ratow.-1/2 AC i8","biologia-2/2 SR 53"],[],["pods. muszt WZ 56"],["r_angielski KB 12"]],[["3"],["9:50-10:35"],["j.polski MS i213k"],["bizn.i zarz. KA i10"],[],["j.angielski KB 12"],["e_obywatel. MP 28"]],[["4"],["10:50-11:35"],["zaj. z wych. SU 56"],["matematyka Ry 55"],["wf SU siłow"],["j.angielski KB 12"],["r_wos BS 13"]],[["5"],["11:45-12:30"],["e_obywatel. MP 28"],["wf SU B3"],["r_biologia-1/2 SR i14k","r_geografia-2/2 JW 42"],["j.polski MS i108"],["historia MP 28"]],[["6"],["12:40-13:25"],["r_wos BS 13"],["historia MP 28"],["j.polski MS i108"],["j.niemiecki-1/2 AJ 20","j.hiszpański-2/2 AŚ 22"],["j.niemiecki-1/2 AJ 20","j.hiszpański-2/2 AŚ 22"]],[["7"],["13:35-14:20"],["biologia-1/2 SR 17","geografia-2/2 JW 12"],["chemia MC 24"],["j.polski MS i108"],["geografia-1/2 LP 32","r_geografia-2/2 JW 42"],["fizyka JA 15"]],[["8"],["14:30-15:15"],["biologia-1/2 SR 17","geografia-2/2 JW 42"],["chemia MC 24"],["geografia-1/2 LP 17","biologia-2/2 SR 10"],[],["religia SC 10"]],[["9"],["15:20-16:05"],["r_biologia-1/2 SR 17","pods. ratow.-2/2 AC i8"],[],["informatyka-1/2 Sa 25k","informatyka-2/2 GZ i15k"],[],[]],[["10"],["16:10-16:55"],["pods. ratow.-2/2 AC i8"],[],[],[],[]]]},
    "o24": {"classId":"o24","validFrom":"30 listopada 2026","generatedAt":"28.11.2026","rows":[[["Nr"],["Godz"],["Poniedziałek"],["Wtorek"],["Środa"],["Czwartek"],["Piątek"]],[["0"],["7:10- 7:55"],["masz ele-3/3 BC i317"],["Cyfr tech mu-1/3 GG i225k","Witr inter-2/3 KR i222k","Mon ins ele-3/3 BŃ i119"],["Cyfr tech mu-1/3 GG i217","sys baz dan-2/3 MR 31k","masz ele-3/3 BC i119"],["j.angielski-1/2 ŁB 40"],["biologia Tr 17"]],[["1"],["8:00- 8:45"],["masz ele-3/3 BC i317"],["j.niemiecki-1/2 GG 33","informatyka-2/2 KR i222k"],["fizyka AF 51"],["r_angielski-1/2 ŁB 40"],["Proj mult-1/3 TJ i217","Adm baz dan-2/3 MR 31k","mon ma ele-3/3 BŃ i119"]],[["2"],["8:55- 9:40"],["matematyka SL i219"],["geografia AF 51"],["j.angielski-1/2 ŁB 40","wf-2/2 PM B1"],["j.polski MS i108"],["e_obywatel. MK 26"]],[["3"],["9:50-10:35"],["Proj mult-1/3 TJ i225k","sieci komp-2/3 GM 41k","Mon ins ele-3/3 BŃ i119"],["j.polski MS i108"],["matematyka SL i222k"],["Proj mult-1/3 TJ i225k","sys baz dan-2/3 MR 31k"],["e_zdrowotna Rz 32"]],[["4"],["10:50-11:35"],["Urz i sp fot-1/3 HB i225k","sieci komp-2/3 GM 41k","Mon ins ele-3/3 BŃ i119"],["matematyka SL 15"],["wf-1/2 KC @","r_angielski-2/2 PE i117"],["wf-1/2 KC B1","wf-2/2 PM B2"],["j.polski MS i108"]],[["5"],["11:45-12:30"],["chemia GJ 50"],["techn fot-1/3 HB i213k","urzą ele-3/3 DK i218"],["r_angielski-1/2 ŁB 40","r_angielski-2/2 PE i117"],["wf-1/2 KC A1","wf-2/2 PM posir1"],["zaj. z wych. SL 15"]],[["6"],["12:40-13:25"],["techn fot-1/3 HB i225k","Adm siec sys-2/3 GM 41k"],["cyf obr ob-1/3 Ib i224k","pro witr int-2/3 KR i222k","mon ma ele-3/3 BŃ i119"],["historia Na 10"],["religia SC 53"],["j.niemiecki-1/2 GG i119","j.niemiecki-2/2 AA i5"]],[["7"],["13:35-14:20"],["Proj i mon-2/3 GM 41k"],["informatyka-1/2 KR i222k","j.angielski-2/2 PE 20"],["przy mat cyf-1/3 GG i217","Prog apl int-2/3 SL i222k","urzą ele-3/3 DK i119"],[],["Teo obr fot-1/3 GG i217"]],[["8"],["14:30-15:15"],["Proj i mon-2/3 GM 41k"],["j.angielski-2/2 PE 20"],["Teo obr fot-1/3 GG i217","Adm baz dan-2/3 MR 31k","Inst ele-3/3 DK i119"],[],["przy mat cyf-1/3 GG i217"]],[["9"],["15:20-16:05"],[],["j.niemiecki-2/2 AA i5"],["Cyfr tech mu-1/3 GG i217","Adm siec sys-2/3 GM 41k","Inst ele-3/3 DK i119"],[],[]]]},
    "o34": {"classId":"o34","validFrom":"30 listopada 2026","generatedAt":"28.11.2026","rows":[[["Nr"],["Godz"],["Poniedziałek"],["Wtorek"],["Środa"],["Czwartek"],["Piątek"]],[["0"],["7:10- 7:55"],[],[],[],[],["Kataster-1/2 _P 43"]],[["1"],["8:00- 8:45"],["religia SC 21"],[],["p.a.k.-2/2 Wh 23"],["Ćwicz obl-1/2 KD 25k","proj ob ak-2/2 Wh 27"],["Kataster-1/2 _P 43"]],[["2"],["8:55- 9:40"],["j.angielski-1/2 FW 39","j.angielski-2/2 IL i6"],[],["p.a.k.-2/2 Wh 21"],["Ćwicz obl-1/2 KD i225k","r_biologia-2/2 HS i224k"],["Kataster-1/2 _P 43"]],[["3"],["9:50-10:35"],["chemia MC 24"],[],["wf-1/2 MN B2","wf-2/2 PŁ B1"],["r_matematyka-1/2 KD 24","biologia-2/2 HS i224k"],["biologia-1/2 IO 41k"]],[["4"],["10:50-11:35"],["Ćwicz obl-1/2 KD 43","urz i piel o-2/2 PS i14k"],["Ćwicz obl-1/2 KD 43","urz i piel o-2/2 PS i14k"],["wf-1/2 MN B1","wf-2/2 PŁ SG2"],["wf-1/2 MN @","proj ob ak-2/2 Wh 27"],["historia MK 26"]],[["5"],["11:45-12:30"],["matematyka KD 43"],["matematyka KD 43"],["j.polski II 32"],["j.angielski-1/2 FW 39","j.angielski-2/2 IL i6"],["geomat-1/2 _P 43","r_biologia-2/2 HS i15k"]],[["6"],["12:40-13:25"],["j.niemiecki-1/2 AJ 20","j.angielski-2/2 IL i6"],["j.polski II 32"],["j.angielski-1/2 FW 39","j.niemiecki-2/2 AJ 20"],["geomat-1/2 _P 43","urz i piel o-2/2 PS i14k"],["wf-2/2 PŁ siłow"]],[["7"],["13:35-14:20"],["matematyka KD 43"],["j.polski II 32"],["zaj. z wych. KD 43"],["Prawo w geo-1/2 KD i224k"],["geografia LP 42"]],[["8"],["14:30-15:15"],["r_matematyka-1/2 KD 43","przep. ruchu-2/2 ŁŻ 22"],["Zaj pra masz-2/2 PS i14k"],["Dok katas-1/2 _P 43","PDG-2/2 Ko i219"],[],["fizyka JA 15"]],[["9"],["15:20-16:05"],[],["Zaj pra masz-2/2 PS i14k"],[],[],["Geo inż.-1/2 _P 43"]],[["10"],["16:10-16:55"],[],["Zaj prak pra-2/2 GS 27"],[],[],["Geo inż.-1/2 _P 43"]],[["11"],["17:00-17:45"],[],["Zaj prak pra-2/2 GS 27"],[],[],[]]]}
  };

  const DEPARTURES_SEED = {
    "updatedAt": Math.floor(Date.now() / 1000),
    "stops": [
      { "id": "szymanowskiego-1", "label": "Przystanek 1 (kier. Centrum / Dworzec)", "stationName": "Pszczyna ul. Szymanowskiego", "platform": "1", "departures": [] },
      { "id": "szymanowskiego-2", "label": "Przystanek 2 (kier. Os. Kępa / Goczałkowice)", "stationName": "Pszczyna ul. Szymanowskiego", "platform": "2", "departures": [] }
    ]
  };

  window.RolbudaSeed = {
    CLASSES_SEED,
    NEWS_SEED,
    SUBS_SEED,
    PLANS_SEED,
    DEPARTURES_SEED
  };
})();
