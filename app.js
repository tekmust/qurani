// =========================================================================
    // 1. State & Constants
    // =========================================================================
    const QURAN_API = 'https://api.quran.com/api/v4';
    const MP3QURAN_RECITERS_API = 'https://www.mp3quran.net/api/v3/reciters?language=eng';
    const MP3QURAN_TIMING_API = 'https://www.mp3quran.net/api/v3/ayat_timing';
    const MP3QURAN_TIMING_READS_API = 'https://www.mp3quran.net/api/v3/ayat_timing/reads';

    const TRANSLATIONS = {
      131: 'Dr. Mustafa Khattab (The Clear Quran)',
      84: 'Mufti Taqi Usmani',
      20: 'Sahih International',
      85: 'M.A.S. Abdel Haleem'
    };

    // Exact 6 requested reciters from mp3quran.net with strict full-name & server-slug matching
    const TARGET_RECITERS = [
      {
        key: 'abdulrahman_al_majed',
        display: 'Abdulrahman Al-Majed',
        serverSlug: 'a_majed',
        matchFn: (name, srv) => srv.includes('/a_majed') || ((name.includes('abdulrahman') || name.includes('abdurrahman') || name.includes('abd al-rahman')) && name.includes('majed'))
      },
      {
        key: 'anas_alemadi',
        display: 'Anas Alemadi',
        serverSlug: 'emadi',
        matchFn: (name, srv) => srv.includes('emadi') || (name.includes('anas') && (name.includes('emadi') || name.includes('imadi')))
      },
      {
        key: 'khalid_abdulkafi',
        display: 'Khalid Abdulkafi',
        serverSlug: 'kafi',
        matchFn: (name, srv) => name.includes('abdulkafi') || name.includes('abdul kafi') || ((name.includes('khalid') || name.includes('khaled')) && name.includes('kafi'))
      },
      {
        key: 'haitham_aldukhain',
        display: 'Haitham Aldukhain',
        serverSlug: 'dukhain',
        matchFn: (name, srv) => name.includes('dukhain') || name.includes('dokhain') || (name.includes('haitham') && name.includes('dukh'))
      },
      {
        key: 'idrees_abkar',
        display: 'Idrees Abkar',
        serverSlug: 'abkr',
        matchFn: (name, srv) => srv.includes('/abkr') || srv.includes('abkar') || name.includes('abkar') || name.includes('abkr') || ((name.includes('idrees') || name.includes('idris')) && (name.includes('abk') || srv.includes('abk')))
      },
      {
        key: 'wadee_al_yamani',
        display: 'Wadee al-Yamani',
        serverSlug: 'yamani',
        matchFn: (name, srv) => (name.includes('wadee') || name.includes('wadi')) && name.includes('yamani')
      }
    ];

    // Standard 30 Juz starting points (surah:ayah, page)
    
    const FALLBACK_CHAPTERS = [
      { id: 1, name_simple: "Al-Fatihah", name_arabic: "الفاتحة", verses_count: 7, pages: [1, 1], translated_name: { name: "The Opener" } },
      { id: 2, name_simple: "Al-Baqarah", name_arabic: "البقرة", verses_count: 286, pages: [2, 49], translated_name: { name: "The Cow" } },
      { id: 3, name_simple: "Ali 'Imran", name_arabic: "آل عمران", verses_count: 200, pages: [50, 76], translated_name: { name: "Family of Imran" } },
      { id: 18, name_simple: "Al-Kahf", name_arabic: "الكهف", verses_count: 110, pages: [293, 304], translated_name: { name: "The Cave" } },
      { id: 36, name_simple: "Ya-Sin", name_arabic: "يس", verses_count: 83, pages: [440, 445], translated_name: { name: "Ya Sin" } },
      { id: 55, name_simple: "Ar-Rahman", name_arabic: "الرحمن", verses_count: 78, pages: [531, 534], translated_name: { name: "The Beneficent" } },
      { id: 67, name_simple: "Al-Mulk", name_arabic: "الملك", verses_count: 30, pages: [562, 564], translated_name: { name: "The Sovereignty" } },
      { id: 112, name_simple: "Al-Ikhlas", name_arabic: "الإخلاص", verses_count: 4, pages: [604, 604], translated_name: { name: "The Sincerity" } },
      { id: 113, name_simple: "Al-Falaq", name_arabic: "الفلق", verses_count: 5, pages: [604, 604], translated_name: { name: "The Daybreak" } },
      { id: 114, name_simple: "An-Nas", name_arabic: "الناس", verses_count: 6, pages: [604, 604], translated_name: { name: "Mankind" } }
    ];

    const FALLBACK_FATIHAH_VERSES = [
      { verse_key: "1:1", page_number: 1, juz_number: 1, text_uthmani: "بِسْمِ اللَّهِ الرَّحْمَانِ الرَّحِيمِ", t: { 131: "In the Name of Allah—the Most Compassionate, Most Merciful.", 84: "With the name of Allah, the All-Merciful, the Very-Merciful.", 20: "In the name of Allah, the Entirely Merciful, the Especially Merciful.", 85: "In the name of God, the Lord of Mercy, the Giver of Mercy!" } },
      { verse_key: "1:2", page_number: 1, juz_number: 1, text_uthmani: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", t: { 131: "All praise is for Allah—Lord of all worlds,", 84: "Praise belongs to Allah, the Lord of all the worlds,", 20: "[All] praise is [due] to Allah, Lord of the worlds -", 85: "Praise belongs to God, Lord of the Worlds," } },
      { verse_key: "1:3", page_number: 1, juz_number: 1, text_uthmani: "الرَّحْمَانِ الرَّحِيمِ", t: { 131: "the Most Compassionate, Most Merciful,", 84: "the All-Merciful, the Very-Merciful,", 20: "The Entirely Merciful, the Especially Merciful,", 85: "the Lord of Mercy, the Giver of Mercy," } },
      { verse_key: "1:4", page_number: 1, juz_number: 1, text_uthmani: "مَالِكِ يَوْمِ الدِّينِ", t: { 131: "Master of the Day of Judgment.", 84: "Master of the Day of Requital.", 20: "Sovereign of the Day of Recompense.", 85: "Master of the Day of Judgement." } },
      { verse_key: "1:5", page_number: 1, juz_number: 1, text_uthmani: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ", t: { 131: "You ˹alone˺ we worship and You ˹alone˺ we ask for help.", 84: "You alone do we worship, and from You alone do we seek help.", 20: "It is You we worship and You we ask for help.", 85: "It is You we worship; it is You we ask for help." } },
      { verse_key: "1:6", page_number: 1, juz_number: 1, text_uthmani: "اهْدِنَا الصِّرَٰطَ الْمُسْتَقِيمَ", t: { 131: "Guide us along the Straight Path,", 84: "Take us on the straight path,", 20: "Guide us to the straight path -", 85: "Guide us to the straight path:" } },
      { verse_key: "1:7", page_number: 1, juz_number: 1, text_uthmani: "صِرَٰطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّآلِّينَ", t: { 131: "the Path of those You have blessed—not those You are displeased with, or those who are astray.", 84: "the path of those on whom You have bestowed Your Grace, not of those who have incurred Your wrath, nor of those who have gone astray.", 20: "The path of those upon whom You have bestowed favor, not of those who have evoked [Your] anger or of those who are astray.", 85: "the path of those You have blessed, those who incur no anger and who have not gone astray." } }
    ];

    const JUZ_START_PAGES = [
      1, 22, 42, 62, 82, 102, 121, 142, 162, 182,
      201, 222, 242, 262, 282, 302, 322, 342, 362, 382,
      402, 422, 442, 462, 482, 502, 522, 542, 562, 582
    ];

    const state = {
      goal: 'read', // 'read' | 'memorize' | 'revise'
      viewMode: 'page', // 'page' | 'verse'
      wordByWord: false,
      mushafScrollMode: 'single',
      mushafZoom: 100,
      continuousRecitation: true,
      qcfLoadedPages: new Set(),
      sidebarVisibleDesktop: true,
      navTab: 'surah', // 'surah' | 'juz' | 'page'
      currentPage: 1,
      currentSurah: 1,
      currentJuz: 1,
      translationId: 131,
      theme: 'dark',
      fontLevel: 7,
      transFontLevel: 5,
      maskMode: 'none', // 'none' | 'blur' | 'first'
      hideTranslation: false,
      revealedVerses: new Set(),

      chapters: [],
      juzs: [],
      reciters: [],
      selectedReciterKey: 'abdulrahman_al_majed',
      versesCache: new Map(), // key -> array of verses
      timingsCache: new Map(),
      morphologyMap: null,
      morphologyLoadingPromise: null, // `${readId}_${surah}` -> array of {ayah, start_time, end_time}

      // Audio & Repeat State
      isPlaying: false,
      playbackSpeed: 1,
      activeSurah: 1,
      activeAyah: 1,
      repeatEnabled: false,
      repeatScope: 'surah', // 'juz' | 'surah' | 'pages' | 'ayahs'
      repeatLoopsMax: 1, // Set loops: 1 = once, 0 = infinite
      eachAyahLoopsMax: 1, // Per-ayah loops: 1 = once, 0 = infinite
      repeatLoopCurrent: 1,
      eachAyahLoopCurrent: 1,
      repeatConfig: {
        juz: 1,
        surah: 1,
        pageStart: 1,
        pageEnd: 1,
        ayahSurah: 1,
        ayahStart: 1,
        ayahEnd: 7
      },
      // Active playlist queue of segments: { surah, startAyah, endAyah, page }
      audioQueue: [],
      audioQueueIdx: 0,
      currentSurahTimings: [], // [{ ayah, startSec, endSec }]
      progressData: {} // pageNumber -> 'review' | 'learning' | 'mastered'
    };

    const audioEl = document.getElementById('quranAudio');
    const wordAudioEl = new Audio();
    let lastInspectedWord = null;

    function showToast(msg) {
      const t = document.getElementById('toastNotice');
      t.textContent = msg;
      t.classList.remove('hidden');
      clearTimeout(t._timer);
      t._timer = setTimeout(() => t.classList.add('hidden'), 2400);
    }

    // Real Quranic Arabic Corpus (mustafa0x/quran-morphology) loader + QuranWBW-style formatter
    const QURAN_MORPHOLOGY_URL = 'https://cdn.jsdelivr.net/gh/mustafa0x/quran-morphology@master/quran-morphology.txt';
    const POS_NAMES = {
      N: 'Noun (اسم)', PN: 'Proper Noun (اسم علم)', ADJ: 'Adjective (صفة)',
      V: 'Verb (فعل)', P: 'Preposition (حرف جر)', CONJ: 'Conjunction (حرف عطف)',
      DET: 'Determiner (الـ)', PRON: 'Pronoun (ضمير)', DEM: 'Demonstrative (اسم إشارة)',
      REL: 'Relative Pronoun (اسم موصول)', NEG: 'Negative Particle (حرف نفي)',
      INTG: 'Interrogative (استفهام)', COND: 'Conditional (شرط)', EMPH: 'Emphatic Particle (توكيد)',
      T: 'Time Adverb (ظرف زمان)', LOC: 'Location Adverb (ظرف مكان)',
      ACC: 'Accusative Particle', VOC: 'Vocative (نداء)', RES: 'Restriction Particle',
      SUB: 'Subordinating Conjunction', PRO: 'Prohibition Particle', PREV: 'Preventive Particle',
      NV: 'Verbal Noun (اسم فعل)', INL: 'Quranic Initials (حروف مقطعة)',
      EXH: 'Exhortation', SUP: 'Supplemental', SUR: 'Surprise Particle',
      INC: 'Inceptive', RET: 'Retraction', AVR: 'Aversion', ANS: 'Answer Particle',
      CERT: 'Certainty Particle', FUT: 'Future Particle', EXP: 'Exceptive',
      CIRC: 'Circumstantial', CAUS: 'Cause Particle', COM: 'Comitative', EQ: 'Equalization',
      EXL: 'Explanation', IMPV: 'Imperative Particle', RSLT: 'Result Particle', AMD: 'Amendment'
    };
    const FEAT_NAMES = {
      M: 'Masculine', F: 'Feminine', S: 'Singular', D: 'Dual', P: 'Plural',
      NOM: 'Nominative (مرفوع)', ACC: 'Accusative (منصوب)', GEN: 'Genitive (مجرور)',
      PERF: 'Perfect Verb (فعل ماض)', IMPF: 'Imperfect Verb (فعل مضارع)', IMPV: 'Imperative Verb (فعل أمر)',
      PASS: 'Passive', IND: 'Indicative', SUBJ: 'Subjunctive', JUS: 'Jussive',
      ACT_PCPL: 'Active Participle (اسم فاعل)', PASS_PCPL: 'Passive Participle (اسم مفعول)',
      VN: 'Verbal Noun (مصدر)', DEF: 'Definite', INDEF: 'Indefinite',
      '1S': '1st Person Singular', '1P': '1st Person Plural',
      '2MS': '2nd Person Masc. Sing.', '2FS': '2nd Person Fem. Sing.', '2MP': '2nd Person Masc. Plur.', '2FP': '2nd Person Fem. Plur.', '2D': '2nd Person Dual',
      '3MS': '3rd Person Masc. Sing.', '3FS': '3rd Person Fem. Sing.', '3MP': '3rd Person Masc. Plur.', '3FP': '3rd Person Fem. Plur.', '3MD': '3rd Person Masc. Dual', '3FD': '3rd Person Fem. Dual'
    };

    function formatCorpusEntry(loc, segs) {
      let rootRaw = '';
      let lemma = '';
      const posList = [];
      const gramList = [];
      const segDescs = [];
      segs.forEach((s, idx) => {
        const feats = s.feats.split('|');
        const rFeat = feats.find(f => f.startsWith('ROOT:'));
        if (rFeat && !rootRaw) rootRaw = rFeat.slice(5);
        const lFeat = feats.find(f => f.startsWith('LEM:'));
        if (lFeat && !lemma) lemma = lFeat.slice(4);
        const posLabel = POS_NAMES[s.tag] || s.tag;
        posList.push(posLabel);
        const role = feats.includes('PREF') ? 'Prefix' : (feats.includes('SUFF') ? 'Suffix' : 'Stem');
        const readableFeats = feats
          .filter(f => !f.startsWith('ROOT:') && !f.startsWith('LEM:') && !f.startsWith('POS:') && f !== 'PREF' && f !== 'SUFF' && f !== 'STEM')
          .map(f => f.startsWith('VF:') ? `Form ${f.slice(3)}` : (FEAT_NAMES[f] || f));
        readableFeats.forEach(rf => { if (!gramList.includes(rf)) gramList.push(rf); });
        segDescs.push({
          idx: idx + 1,
          form: s.form,
          role,
          pos: posLabel,
          feats: readableFeats
        });
      });
      const rootSpaced = rootRaw ? rootRaw.split('').join(' ') : '—';
      const segCount = segs.length;
      const posSummary = posList.map(p => p.split(' (')[0].toLowerCase()).join(' and ');
      const [sNum, aNum, wNum] = loc.split(':');
      let summary = `Word ${loc} (Surah ${sNum}, Ayah ${aNum}, Word ${wNum}) is divided into ${segCount} morphological segment${segCount > 1 ? 's' : ''}: ${posSummary}.`;
      if (gramList.length) summary += ` Grammatical features: ${gramList.join(', ')}.`;
      if (rootRaw) summary += ` The root is ${rootSpaced}.`;
      return {
        root: rootSpaced,
        lemma: lemma || '—',
        pos: posList.join(' + '),
        segments: segDescs.map(d => `${d.role}: ${d.form} (${d.pos.split(' (')[0]})`).join(' · '),
        segList: segDescs,
        grammar: gramList.join(', ') || '—',
        summary
      };
    }

    async function ensureQuranMorphology() {
      if (state.morphologyMap) return state.morphologyMap;
      if (state.morphologyLoadingPromise) return state.morphologyLoadingPromise;
      state.morphologyLoadingPromise = (async () => {
        try {
          const res = await fetch(QURAN_MORPHOLOGY_URL);
          if (!res.ok) throw new Error('Morphology fetch failed');
          const txt = await res.text();
          const grouped = new Map();
          const lines = txt.split(/\r?\n/);
          for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            if (!line) continue;
            const cols = line.split('\t');
            if (cols.length < 4) continue;
            const locParts = cols[0].split(':');
            if (locParts.length < 3) continue;
            const wordLoc = `${locParts[0]}:${locParts[1]}:${locParts[2]}`;
            if (!grouped.has(wordLoc)) grouped.set(wordLoc, []);
            grouped.get(wordLoc).push({ form: cols[1], tag: cols[2], feats: cols[3] });
          }
          const finalMap = new Map();
          grouped.forEach((segs, loc) => {
            finalMap.set(loc, formatCorpusEntry(loc, segs));
          });
          state.morphologyMap = finalMap;
          document.querySelectorAll('[data-wbw-loc]').forEach(el => {
            const m = finalMap.get(el.dataset.wbwLoc);
            if (m) {
              const rEl = el.querySelector('.wbw-hover-root');
              if (rEl) rEl.textContent = m.root;
            }
          });
          return finalMap;
        } catch (err) {
          console.warn('Morphology corpus fallback:', err);
          return null;
        }
      })();
      return state.morphologyLoadingPromise;
    }

    // Fallback morphology analyzer if corpus is still loading or offline
    function analyzeWordMorphology(arabicWord, meaning) {
      const clean = (arabicWord || '').replace(/[\u064B-\u065F\u0670\u0640]/g, '');
      const segments = [];
      let stem = clean;
      if (stem.startsWith('و') && stem.length > 2) { segments.push('Prefix: وَ (Conjunction)'); stem = stem.slice(1); }
      if (stem.startsWith('ف') && stem.length > 2) { segments.push('Prefix: فَ (Conjunction)'); stem = stem.slice(1); }
      if (stem.startsWith('ب') && stem.length > 2) { segments.push('Prefix: بِ (Preposition)'); stem = stem.slice(1); }
      if (stem.startsWith('ل') && stem.length > 2) { segments.push('Prefix: لِ (Preposition)'); stem = stem.slice(1); }
      if (stem.startsWith('ال') && stem.length > 3) { segments.push('Prefix: الـ (Definite Article)'); stem = stem.slice(2); }
      if (stem.endsWith('ين') && stem.length > 4) { segments.push('Suffix: ـين (Plural)'); stem = stem.slice(0, -2); }
      else if (stem.endsWith('ون') && stem.length > 4) { segments.push('Suffix: ـون (Plural)'); stem = stem.slice(0, -2); }
      else if (stem.endsWith('هم') && stem.length > 3) { segments.push('Suffix: ـهم (3mp Pronoun)'); stem = stem.slice(0, -2); }
      else if (stem.endsWith('نا') && stem.length > 3) { segments.push('Suffix: ـنا (1p Pronoun)'); stem = stem.slice(0, -2); }

      const letters = stem.replace(/[اويىة]/g, '').split('').slice(0, 3);
      const root = letters.length >= 2 ? letters.join(' ') : stem.split('').slice(0, 3).join(' ');

      const m = (meaning || '').toLowerCase();
      let pos = 'Noun (اسم)';
      let grammar = 'Singular / Stem';
      if (m.includes('in ') || m.includes('for ') || m.includes('to ') || m.includes('of ') || m.includes('not') || m.includes('and')) {
        pos = 'Particle / Preposition (حرف)';
        grammar = 'Invariable Particle';
      } else if (m.includes('worship') || m.includes('ask') || m.includes('guide') || m.includes('bestowed') || m.includes('said')) {
        pos = 'Verb (فعل)';
        grammar = 'Verbal Form';
      }
      if (!segments.length) segments.push(`Stem: ${stem || clean}`);
      else segments.splice(1, 0, `Stem: ${stem || clean}`);

      return { root: root || '—', pos, segments: segments.join(' · '), grammar };
    }

    const FALLBACK_FATIHAH_WORDS = {
      '1:1': [
        { text_uthmani: 'بِسْمِ', transliteration: { text: "bis'mi" }, translation: { text: 'In (the) name' }, audio_url: 'wbw/001_001_001.mp3', morph: 'Prep (بِ) + Noun (اسْم)' },
        { text_uthmani: 'اللَّهِ', transliteration: { text: 'l-lahi' }, translation: { text: '(of) Allah' }, audio_url: 'wbw/001_001_002.mp3', morph: 'Proper Noun · Genitive' },
        { text_uthmani: 'الرَّحْمَٰنِ', transliteration: { text: 'l-raḥmāni' }, translation: { text: 'the Most Gracious' }, audio_url: 'wbw/001_001_003.mp3', morph: 'Adjective · Root: ر ح م' },
        { text_uthmani: 'الرَّحِيمِ', transliteration: { text: 'l-raḥīmi' }, translation: { text: 'the Most Merciful' }, audio_url: 'wbw/001_001_004.mp3', morph: 'Adjective · Root: ر ح م' }
      ],
      '1:2': [
        { text_uthmani: 'الْحَمْدُ', transliteration: { text: 'al-ḥamdu' }, translation: { text: 'All praise' }, audio_url: 'wbw/001_002_001.mp3', morph: 'Noun · Definite · Root: ح م د' },
        { text_uthmani: 'لِلَّهِ', transliteration: { text: 'lillāhi' }, translation: { text: '(be) to Allah' }, audio_url: 'wbw/001_002_002.mp3', morph: 'Prep (لِ) + Proper Noun' },
        { text_uthmani: 'رَبِّ', transliteration: { text: 'rabbi' }, translation: { text: '(the) Lord' }, audio_url: 'wbw/001_002_003.mp3', morph: 'Noun · Root: ر ب ب' },
        { text_uthmani: 'الْعَالَمِينَ', transliteration: { text: 'l-ʿālamīna' }, translation: { text: '(of) the worlds' }, audio_url: 'wbw/001_002_004.mp3', morph: 'Plural Noun · Root: ع ل م' }
      ],
      '1:3': [
        { text_uthmani: 'الرَّحْمَٰنِ', transliteration: { text: 'l-raḥmāni' }, translation: { text: 'The Most Gracious' }, audio_url: 'wbw/001_003_001.mp3', morph: 'Adjective · Root: ر ح م' },
        { text_uthmani: 'الرَّحِيمِ', transliteration: { text: 'l-raḥīmi' }, translation: { text: 'the Most Merciful' }, audio_url: 'wbw/001_003_002.mp3', morph: 'Adjective · Root: ر ح م' }
      ],
      '1:4': [
        { text_uthmani: 'مَالِكِ', transliteration: { text: 'māliki' }, translation: { text: 'Master' }, audio_url: 'wbw/001_004_001.mp3', morph: 'Active Participle · Root: م ل ك' },
        { text_uthmani: 'يَوْمِ', transliteration: { text: 'yawmi' }, translation: { text: '(of the) Day' }, audio_url: 'wbw/001_004_002.mp3', morph: 'Noun · Root: ي و م' },
        { text_uthmani: 'الدِّينِ', transliteration: { text: 'l-dīni' }, translation: { text: '(of) Judgment' }, audio_url: 'wbw/001_004_003.mp3', morph: 'Noun · Definite · Root: د ي ن' }
      ],
      '1:5': [
        { text_uthmani: 'إِيَّاكَ', transliteration: { text: 'iyyāka' }, translation: { text: 'You Alone' }, audio_url: 'wbw/001_005_001.mp3', morph: 'Detached Pronoun · 2ms' },
        { text_uthmani: 'نَعْبُدُ', transliteration: { text: 'naʿbudu' }, translation: { text: 'we worship' }, audio_url: 'wbw/001_005_002.mp3', morph: 'Imperfect Verb · Root: ع ب د' },
        { text_uthmani: 'وَإِيَّاكَ', transliteration: { text: 'wa-iyyāka' }, translation: { text: 'and You Alone' }, audio_url: 'wbw/001_005_003.mp3', morph: 'Conj (وَ) + Pronoun' },
        { text_uthmani: 'نَسْتَعِينُ', transliteration: { text: 'nastaʿīnu' }, translation: { text: 'we ask for help' }, audio_url: 'wbw/001_005_004.mp3', morph: 'Form X Verb · Root: ع و ن' }
      ],
      '1:6': [
        { text_uthmani: 'اهْدِنَا', transliteration: { text: 'ihdinā' }, translation: { text: 'Guide us' }, audio_url: 'wbw/001_006_001.mp3', morph: 'Imperative Verb + Pronoun · Root: ه د ي' },
        { text_uthmani: 'الصِّرَاطَ', transliteration: { text: 'l-ṣirāṭa' }, translation: { text: '(to) the path' }, audio_url: 'wbw/001_006_002.mp3', morph: 'Noun · Accusative · Root: ص ر ط' },
        { text_uthmani: 'الْمُسْتَقِيمَ', transliteration: { text: 'l-mustaqīma' }, translation: { text: 'the straight' }, audio_url: 'wbw/001_006_003.mp3', morph: 'Form X Participle · Root: ق و م' }
      ],
      '1:7': [
        { text_uthmani: 'صِرَاطَ', transliteration: { text: 'ṣirāṭa' }, translation: { text: '(The) path' }, audio_url: 'wbw/001_007_001.mp3', morph: 'Noun · Root: ص ر ط' },
        { text_uthmani: 'الَّذِينَ', transliteration: { text: 'alladhīna' }, translation: { text: '(of) those who' }, audio_url: 'wbw/001_007_002.mp3', morph: 'Relative Pronoun · Plural' },
        { text_uthmani: 'أَنْعَمْتَ', transliteration: { text: 'anʿamta' }, translation: { text: 'You bestowed favor' }, audio_url: 'wbw/001_007_003.mp3', morph: 'Form IV Perfect Verb · Root: ن ع م' },
        { text_uthmani: 'عَلَيْهِمْ', transliteration: { text: 'ʿalayhim' }, translation: { text: 'upon them' }, audio_url: 'wbw/001_007_004.mp3', morph: 'Prep (عَلَى) + Pronoun (هُمْ)' },
        { text_uthmani: 'غَيْرِ', transliteration: { text: 'ghayri' }, translation: { text: 'not (of)' }, audio_url: 'wbw/001_007_005.mp3', morph: 'Noun · Negation · Root: غ ي ر' },
        { text_uthmani: 'الْمَغْضُوبِ', transliteration: { text: 'l-maghḍūbi' }, translation: { text: 'those who earned wrath' }, audio_url: 'wbw/001_007_006.mp3', morph: 'Passive Participle · Root: غ ض ب' },
        { text_uthmani: 'عَلَيْهِمْ', transliteration: { text: 'ʿalayhim' }, translation: { text: 'upon themselves' }, audio_url: 'wbw/001_007_007.mp3', morph: 'Prep + Pronoun' },
        { text_uthmani: 'وَلَا', transliteration: { text: 'walā' }, translation: { text: 'and not' }, audio_url: 'wbw/001_007_008.mp3', morph: 'Conj (وَ) + Negation (لَا)' },
        { text_uthmani: 'الضَّالِّينَ', transliteration: { text: 'l-ḍālīna' }, translation: { text: '(of) those who go astray' }, audio_url: 'wbw/001_007_009.mp3', morph: 'Active Participle · Root: ض ل ل' }
      ]
    };

    // =========================================================================
    // 2. Persistence (sandbox-safe try/catch)
    // =========================================================================
    function loadPrefs() {
      try {
        const saved = JSON.parse(localStorage.getItem('quran_companion_prefs') || '{}');
        state._hadSavedSession = !!(saved && (saved.currentPage || saved.currentSurah || saved.lastAyah));
        if (saved.theme) state.theme = saved.theme;
        if (saved.fontLevel) state.fontLevel = Math.max(1, Math.min(10, Number(saved.fontLevel) || 5));
        if (saved.transFontLevel) state.transFontLevel = Math.max(1, Math.min(10, Number(saved.transFontLevel) || 5));
        if (saved.translationId) state.translationId = Number(saved.translationId);
        if (saved.selectedReciterKey) state.selectedReciterKey = saved.selectedReciterKey;
        if (saved.goal) state.goal = saved.goal;
        if (saved.viewMode) state.viewMode = saved.viewMode;
        if (saved.currentSurah) state.currentSurah = Number(saved.currentSurah);
        if (saved.currentPage) state.currentPage = Math.max(1, Math.min(604, Number(saved.currentPage) || 1));
        if (saved.currentJuz) state.currentJuz = Math.max(1, Math.min(30, Number(saved.currentJuz) || 1));
        if (saved.lastAyah) { state.lastAyah = Math.max(1, Number(saved.lastAyah) || 1); state.activeAyah = state.lastAyah; }
        if (typeof saved.wordByWord === 'boolean') state.wordByWord = saved.wordByWord;
        if (saved.mushafScrollMode) state.mushafScrollMode = saved.mushafScrollMode;
        if (saved.mushafZoom) state.mushafZoom = Math.max(75, Math.min(160, Number(saved.mushafZoom) || 100));
        if (saved.maskMode) state.maskMode = saved.maskMode;
        if (typeof saved.hideTranslation === 'boolean') state.hideTranslation = saved.hideTranslation;
        if (saved.playbackSpeed) state.playbackSpeed = Math.max(0.25, Math.min(2, Number(saved.playbackSpeed) || 1));
      } catch (e) { /* ignore */ }
      try {
        const prog = JSON.parse(localStorage.getItem('quran_companion_progress') || '{}');
        if (prog && typeof prog === 'object') state.progressData = prog;
      } catch (e) { /* ignore */ }
    }

    function getPageStatus(page) {
      const v = state.progressData[page];
      if (!v) return null;
      return typeof v === 'string' ? v : (v.status || null);
    }
    function getPageLastReviewed(page) {
      const v = state.progressData[page];
      if (!v || typeof v === 'string') return null;
      return v.lastReviewed || null;
    }
    function setPageStatus(page, status) {
      if (!status) { delete state.progressData[page]; return; }
      state.progressData[page] = { status, lastReviewed: new Date().toISOString() };
    }
    function progressCounts() {
      const vals = Object.values(state.progressData).map(v => typeof v === 'string' ? v : v?.status).filter(Boolean);
      return {
        mastered: vals.filter(v => v === 'mastered').length,
        learning: vals.filter(v => v === 'learning').length,
        review: vals.filter(v => v === 'review').length
      };
    }

    function savePrefs() {
      try {
        localStorage.setItem('quran_companion_prefs', JSON.stringify({
          theme: state.theme,
          fontLevel: state.fontLevel,
          transFontLevel: state.transFontLevel,
          translationId: state.translationId,
          selectedReciterKey: state.selectedReciterKey,
          currentPage: state.currentPage,
          currentSurah: state.currentSurah,
          currentJuz: state.currentJuz,
          lastAyah: state.activeAyah || state.lastAyah || 1,
          viewMode: state.viewMode,
          mushafScrollMode: state.mushafScrollMode,
          goal: state.goal,
          maskMode: state.maskMode,
          hideTranslation: state.hideTranslation,
          wordByWord: state.wordByWord,
          playbackSpeed: state.playbackSpeed,
          mushafZoom: state.mushafZoom
        }));
      } catch (e) { /* ignore */ }
    }

    function saveProgress() {
      try {
        localStorage.setItem('quran_companion_progress', JSON.stringify(state.progressData));
      } catch (e) { /* ignore */ }
    }

    // =========================================================================
    // 3. Helpers
    // =========================================================================
    async function ensureQcfV2Font(page) {
      if (state.qcfLoadedPages.has(page)) return true;
      try {
        const fontName = `QCF_P${page}`;
        const url = `https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p${page}.woff2`;
        const face = new FontFace(fontName, `url(${url}) format('woff2')`);
        await face.load();
        document.fonts.add(face);
        state.qcfLoadedPages.add(page);
        return true;
      } catch (e) {
        return false;
      }
    }

    function getArabicFontPx(isMushaf = false) {
      // Tuned to Quran.com-like sizing: level 7 = comfortable default, level 10 = large/full-width feel
      const level = Math.max(1, Math.min(10, Number(state.fontLevel) || 7));
      if (isMushaf) {
        // Responsive base: scales with viewport but capped to keep it readable
        const vwBase = window.innerWidth < 640
          ? Math.max(20, Math.min(34, window.innerWidth * 0.062))
          : Math.max(24, Math.min(44, window.innerWidth * 0.028));
        // Level 10 should be big, but still fit on screen (no horizontal overflow)
        const scaleMap = {1:0.62,2:0.70,3:0.78,4:0.86,5:0.93,6:1.0,7:1.08,8:1.18,9:1.30,10:1.42};
        const scale = scaleMap[level] || 1.0;
        const zoomScale = (state.mushafZoom || 100) / 100;
        const px = Math.max(14, Math.min(60, Math.round(vwBase * scale * zoomScale)));
        return `${px}px`;
      }
      const base = 16 + (level * 2.2); // Ayah-by-ayah
      return `${Math.round(base)}px`;
    }

    function getTranslationFontPx() {
      const base = Math.round(10 + (state.transFontLevel * 1.2)); // Level 1=11px .. Level 5=16px .. Level 10=22px
      return `${base}px`;
    }

    function getWbwMeaningFontPx() {
      const base = Math.round(10 + (state.transFontLevel * 1.2));
      return `${Math.max(10, Math.round(base * 0.75))}px`;
    }

    function getWbwTranslitFontPx() {
      const base = Math.round(10 + (state.transFontLevel * 1.2));
      return `${Math.max(9, Math.round(base * 0.68))}px`;
    }

    function fitMushafLines() {
      if (state.viewMode !== 'page') return;
      const isZoomedIn = (state.mushafZoom || 100) > 100;
      const isMaxMushaf = (state.fontLevel >= 10);
      document.querySelectorAll('.mushaf-line').forEach(line => {
        line.style.fontSize = '';
        // At very large sizes, still prevent horizontal overflow (esp. on smaller screens)
        if (isZoomedIn) return;
        const maxW = line.clientWidth;
        if (maxW > 0 && line.scrollWidth > maxW + 1) {
          const curSize = parseFloat(getComputedStyle(line).fontSize) || 20;
          const minFloor = window.innerWidth < 640 ? 14 : 16;
          // For level 10 allow only mild shrink-to-fit; for others keep existing behavior
          const shrinkRatio = isMaxMushaf ? 0.99 : 0.97;
          const fitted = Math.max(minFloor, Math.floor((curSize * (maxW / line.scrollWidth) * shrinkRatio) * 10) / 10);
          line.style.fontSize = `${fitted}px`;
        }
      });
    }
    window.addEventListener('resize', () => {
      if (state.viewMode === 'page') fitMushafLines();
    });

    function toArabicDigits(num) {
      return String(num).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
    }

    function stripHtml(html) {
      if (!html) return '';
      const div = document.createElement('div');
      div.innerHTML = html.replace(/<sup[^>]*>.*?<\/sup>/gi, '');
      return div.textContent || div.innerText || '';
    }

    function formatTime(sec) {
      if (!isFinite(sec) || sec < 0) return '0:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${s < 10 ? '0' : ''}${s}`;
    }

    function showNotice(msg, showRetry = false) {
      const box = document.getElementById('statusNotice');
      document.getElementById('statusNoticeText').textContent = msg;
      document.getElementById('retryLoadBtn').classList.toggle('hidden', !showRetry);
      box.classList.remove('hidden');
    }

    function hideNotice() {
      document.getElementById('statusNotice').classList.add('hidden');
    }

    function getChapter(id) {
      return state.chapters.find(c => c.id === Number(id)) || { id: Number(id), name_simple: `Surah ${id}`, name_arabic: '', verses_count: 7, pages: [1, 1] };
    }

    function getSelectedReciter() {
      return state.reciters.find(r => r.key === state.selectedReciterKey) || state.reciters[0];
    }

    // =========================================================================
    // 4. API Fetchers (Quran.com v4 + AlQuran Cloud Fallback + mp3quran.net)
    // =========================================================================
    async function fetchMetadata() {
      try {
        const [chapRes, juzRes] = await Promise.all([
          fetch(`${QURAN_API}/chapters?language=en`),
          fetch(`${QURAN_API}/juzs`)
        ]);
        const chapJson = await chapRes.json();
        const juzJson = await juzRes.json();
        state.chapters = chapJson.chapters || [];
        // Deduplicate juzs by juz_number
        const seen = new Set();
        state.juzs = (juzJson.juzs || []).filter(j => {
          if (seen.has(j.juz_number)) return false;
          seen.add(j.juz_number);
          return true;
        });
      } catch (err) {
        state.chapters = FALLBACK_CHAPTERS;
      }
    }

    async function fetchReciters() {
      try {
        const [recRes, readsRes] = await Promise.all([
          fetch(MP3QURAN_RECITERS_API),
          fetch(MP3QURAN_TIMING_READS_API).catch(() => null)
        ]);
        const data = await recRes.json();
        const list = data.reciters || [];
        let syncedReadIds = new Set();
        if (readsRes && readsRes.ok) {
          try {
            const readsArr = await readsRes.json();
            if (Array.isArray(readsArr)) {
              readsArr.forEach(item => { if (item && item.id) syncedReadIds.add(Number(item.id)); });
            }
          } catch (e) {}
        }

        const usedReadIds = new Set();
        const topMatched = TARGET_RECITERS.map(target => {
          const found = list.find(r => {
            const nameLower = (r.name || '').toLowerCase();
            const servers = (r.moshaf || []).map(m => (m.server || '').toLowerCase()).join(' ');
            return target.matchFn(nameLower, servers);
          });
          if (found && found.moshaf && found.moshaf.length > 0) {
            const moshaf =
              found.moshaf.find(m => (m.server || '').toLowerCase().includes('/' + target.serverSlug)) ||
              found.moshaf.find(m => Number(m.surah_total) === 114 && (m.name || '').toLowerCase().includes('hafs')) ||
              found.moshaf.find(m => (m.name || '').toLowerCase().includes('hafs')) ||
              found.moshaf[0];
            let server = moshaf.server || '';
            if (server && !server.endsWith('/')) server += '/';
            server = server.replace(/^http:\/\//i, 'https://');
            usedReadIds.add(Number(moshaf.id));
            return {
              key: target.key,
              display: target.display,
              readId: moshaf.id,
              server,
              isTop: true,
              synced: syncedReadIds.has(Number(moshaf.id))
            };
          }
          return { key: target.key, display: target.display, readId: null, server: null, isTop: true, synced: false };
        });

        // Additional reciters with synced audio timing AND full Quran (114 surahs) in Hafs 'an Asim
        const extraSynced = [];
        list.forEach(r => {
          (r.moshaf || []).forEach(m => {
            const mId = Number(m.id);
            const mName = (m.name || '').toLowerCase();
            const isFull = Number(m.surah_total) === 114;
            const isHafs = mName.includes('hafs') || Number(m.moshaf_type) === 11;
            const isSynced = syncedReadIds.size === 0 ? false : syncedReadIds.has(mId);
            if (!usedReadIds.has(mId) && isFull && isHafs && isSynced && m.server) {
              usedReadIds.add(mId);
              let server = m.server;
              if (!server.endsWith('/')) server += '/';
              server = server.replace(/^http:\/\//i, 'https://');
              extraSynced.push({
                key: `rec_${mId}`,
                display: r.name,
                readId: mId,
                server,
                isTop: false,
                synced: true
              });
            }
          });
        });
        extraSynced.sort((a, b) => a.display.localeCompare(b.display));

        state.reciters = [...topMatched, ...extraSynced];
      } catch (err) {
        console.error('Reciters fetch failed:', err);
        state.reciters = TARGET_RECITERS.map(t => ({ key: t.key, display: t.display, readId: null, server: null, isTop: true }));
      }
      renderReciterSelect();
    }

    async function hydrateMissingTranslations(verses, translationId) {
      if (!verses || !verses.length) return;
      const missingBySurah = new Map();
      verses.forEach(v => {
        const hasText = v.translations && v.translations[0] && v.translations[0].text;
        if (!hasText && v.verse_key) {
          const sId = Number(v.verse_key.split(':')[0]);
          if (!missingBySurah.has(sId)) missingBySurah.set(sId, []);
          missingBySurah.get(sId).push(v);
        }
      });
      if (!missingBySurah.size) return;

      const cdnEditionsMap = {
        131: ['eng-mustafakhattaba', 'eng-mustafakhattab'],
        20: ['eng-ummmuhammad'],
        84: ['eng-muftitaqiusmani'],
        85: ['eng-abdelhaleem']
      };
      const alquranEditionMap = {
        131: 'en.clearquran',
        20: 'en.sahih',
        84: 'en.yusufali',
        85: 'en.pickthall'
      };

      for (const [sId, sVerses] of missingBySurah.entries()) {
        // 1. Quran.com translations endpoint
        try {
          const tRes = await fetch(`${QURAN_API}/quran/translations/${translationId}?chapter_number=${sId}`);
          if (tRes.ok) {
            const tJson = await tRes.json();
            const tArr = tJson.translations || [];
            if (tArr.length > 0) {
              sVerses.forEach(v => {
                const aNum = Number(v.verse_key.split(':')[1]);
                const item = tArr[aNum - 1];
                if (item && item.text) v.translations = [{ text: item.text }];
              });
            }
          }
        } catch (e) { /* try next */ }

        if (sVerses.every(v => v.translations?.[0]?.text)) continue;

        // 2. jsDelivr CDN fawazahmed0/quran-api (reliable for Mustafa Khattab 131)
        const editions = cdnEditionsMap[Number(translationId)] || [];
        for (const ed of editions) {
          let filled = false;
          for (const ext of ['min.json', 'json']) {
            try {
              const cRes = await fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/${ed}/${sId}.${ext}`);
              if (cRes.ok) {
                const cJson = await cRes.json();
                const cArr = Array.isArray(cJson) ? cJson : (cJson.chapter || cJson.verses || []);
                if (cArr.length > 0) {
                  const byVerse = new Map();
                  cArr.forEach(it => { if (it && it.verse && it.text) byVerse.set(Number(it.verse), it.text); });
                  sVerses.forEach(v => {
                    const aNum = Number(v.verse_key.split(':')[1]);
                    const txt = byVerse.get(aNum) || (cArr[aNum - 1] && cArr[aNum - 1].text) || '';
                    if (txt) v.translations = [{ text: txt }];
                  });
                  filled = sVerses.some(v => v.translations?.[0]?.text);
                  if (filled) break;
                }
              }
            } catch (e) { /* try next */ }
          }
          if (filled) break;
        }

        if (sVerses.every(v => v.translations?.[0]?.text)) continue;

        // 3. AlQuran Cloud fallback
        const aqEd = alquranEditionMap[Number(translationId)];
        if (aqEd) {
          try {
            const aRes = await fetch(`https://api.alquran.cloud/v1/surah/${sId}/${aqEd}`);
            if (aRes.ok) {
              const aJson = await aRes.json();
              const aArr = aJson.data?.ayahs || [];
              sVerses.forEach(v => {
                const aNum = Number(v.verse_key.split(':')[1]);
                const found = aArr.find(it => Number(it.numberInSurah) === aNum);
                if (found && found.text) v.translations = [{ text: found.text }];
              });
            }
          } catch (e) { /* ignore */ }
        }
      }
    }

    async function fetchPageVerses(page, translationId) {
      const cacheKey = `page_${page}_t${translationId}`;
      if (state.versesCache.has(cacheKey)) return state.versesCache.get(cacheKey);

      try {
        const url = `${QURAN_API}/verses/by_page/${page}?language=en&words=true&word_fields=text_uthmani,code_v2,v2_page,line_number,position,audio_url,location,char_type_name&translations=${translationId}&fields=text_uthmani,verse_key,page_number,juz_number,hizb_number&per_page=50`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Quran.com API error');
        const json = await res.json();
        const verses = json.verses || [];
        await hydrateMissingTranslations(verses, translationId);
        state.versesCache.set(cacheKey, verses);
        return verses;
      } catch (err) {
        if (Number(page) === 1) {
          return FALLBACK_FATIHAH_VERSES.map(v => ({
            ...v,
            words: FALLBACK_FATIHAH_WORDS[v.verse_key] || [],
            translations: [{ text: v.t[translationId] || v.t[131] }]
          }));
        }
        // Fallback to AlQuran Cloud for Arabic text
        const res = await fetch(`https://api.alquran.cloud/v1/page/${page}/quran-uthmani`);
        const json = await res.json();
        const verses = (json.data?.ayahs || []).map(a => ({
          verse_key: `${a.surah.number}:${a.numberInSurah}`,
          verse_number: a.numberInSurah,
          text_uthmani: a.text,
          page_number: page,
          juz_number: a.juz,
          translations: []
        }));
        await hydrateMissingTranslations(verses, translationId);
        state.versesCache.set(cacheKey, verses);
        return verses;
      }
    }

    async function fetchChapterVerses(surahId, translationId) {
      const cacheKey = `surah_${surahId}_t${translationId}`;
      if (state.versesCache.has(cacheKey)) return state.versesCache.get(cacheKey);
      try {

      let allVerses = [];
      let page = 1;
      let totalPages = 1;
      while (page <= totalPages) {
        const url = `${QURAN_API}/verses/by_chapter/${surahId}?language=en&words=true&word_fields=text_uthmani,code_v2,v2_page,line_number,position,audio_url,location,char_type_name&translations=${translationId}&fields=text_uthmani,verse_key,page_number,juz_number,hizb_number&per_page=50&page=${page}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Failed to load surah');
        const json = await res.json();
        allVerses = allVerses.concat(json.verses || []);
        totalPages = json.pagination?.total_pages || 1;
        page++;
      }
      await hydrateMissingTranslations(allVerses, translationId);
      state.versesCache.set(cacheKey, allVerses);
      return allVerses;
      } catch (err) {
        if (Number(surahId) === 1) {
          return FALLBACK_FATIHAH_VERSES.map(v => ({
            ...v,
            words: FALLBACK_FATIHAH_WORDS[v.verse_key] || [],
            translations: [{ text: v.t[translationId] || v.t[131] }]
          }));
        }
        throw err;
      }
    }

    async function fetchVerseTimings(surahId, readId, totalDurationSec) {
      const cacheKey = `${readId || 'est'}_${surahId}`;
      if (state.timingsCache.has(cacheKey)) {
        const cached = state.timingsCache.get(cacheKey);
        if (cached.exact) return cached;
      }

      if (readId) {
        try {
          const res = await fetch(`${MP3QURAN_TIMING_API}?surah=${surahId}&read=${readId}`);
          if (res.ok) {
            const arr = await res.json();
            if (Array.isArray(arr) && arr.length > 0) {
              const timings = arr
                .filter(item => Number(item.ayah) > 0)
                .map(item => ({
                  ayah: Number(item.ayah),
                  startSec: Number(item.start_time) / 1000,
                  endSec: Number(item.end_time) / 1000
                }))
                .sort((a, b) => a.ayah - b.ayah);
              if (timings.length > 0) {
                const result = { exact: true, timings };
                state.timingsCache.set(cacheKey, result);
                return result;
              }
            }
          }
        } catch (e) { /* fallback to proportional */ }
      }

      // Proportional fallback using Arabic verse lengths so ayah-range, page-repeat, and +/-1 ayah still work!
      const verses = await fetchChapterVerses(surahId, state.translationId);
      const dur = totalDurationSec && isFinite(totalDurationSec) && totalDurationSec > 0 ? totalDurationSec : verses.length * 6;
      const weights = verses.map(v => Math.max(12, (v.text_uthmani || '').length));
      const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
      let cursor = 0;
      const timings = verses.map((v, idx) => {
        const slice = (weights[idx] / totalWeight) * dur;
        const startSec = cursor;
        cursor += slice;
        return {
          ayah: Number(v.verse_key.split(':')[1]),
          startSec,
          endSec: cursor
        };
      });
      return { exact: false, timings };
    }

    // =========================================================================
    // 5. Rendering UI
    // =========================================================================
    function applyThemeAndTypography() {
      document.documentElement.setAttribute('data-theme', state.theme);
      document.getElementById('fontSizeVal').textContent = String(state.fontLevel);
      document.getElementById('fontSizeRange').value = state.fontLevel;
      document.getElementById('transFontSizeVal').textContent = String(state.transFontLevel);
      document.getElementById('transFontSizeRange').value = state.transFontLevel;
      document.getElementById('translationSelect').value = String(state.translationId);

      document.querySelectorAll('.theme-opt-btn').forEach(btn => {
        const active = btn.dataset.themeOpt === state.theme;
        btn.style.outline = active ? '2px solid var(--accent)' : 'none';
      });
    }

    function updateHeaderControls() {
      document.querySelectorAll('.goal-btn').forEach(btn => {
        const active = btn.dataset.goal === state.goal;
        btn.className = `goal-btn px-3 py-1 rounded-lg text-xs font-semibold transition ${active ? 'accent-bg shadow-sm' : 'text-sec hover:opacity-80'}`;
      });

      const wbwBtn = document.getElementById('wbwToggleBtn');
      if (wbwBtn) {
        if (state.viewMode === 'verse') {
          wbwBtn.className = `px-2.5 py-1.5 rounded-lg text-xs font-semibold transition inline-flex items-center gap-1 ${state.wordByWord ? 'accent-bg shadow-sm' : 'muted-bg hover:opacity-80 text-sec'}`;
        } else {
          wbwBtn.className = 'hidden';
        }
      }
      const scrollWrap = document.getElementById('mushafScrollToggleWrap');
      if (scrollWrap) {
        scrollWrap.classList.remove('hidden');
        document.getElementById('mushafSingleBtn').className = `px-3 py-1.5 rounded-lg font-semibold transition ${state.mushafScrollMode === 'single' ? 'accent-bg shadow-sm text-white' : 'text-sec hover:opacity-80'}`;
        document.getElementById('mushafContBtn').className = `px-3 py-1.5 rounded-lg font-semibold transition ${state.mushafScrollMode === 'continuous' ? 'accent-bg shadow-sm text-white' : 'text-sec hover:opacity-80'}`;
      }
      const zoomWrap = document.getElementById('mushafZoomWrap');
      if (zoomWrap) {
        zoomWrap.classList.toggle('hidden', state.viewMode !== 'page');
        const zBtn = document.getElementById('mushafZoomResetBtn');
        zBtn.textContent = `${state.mushafZoom}%`;
        zBtn.className = `px-2.5 h-8 rounded-lg font-semibold min-w-[52px] ${state.mushafZoom === 100 ? 'accent-bg shadow-sm text-white' : 'text-sec hover:opacity-80'}`;
      }

      const mushafIcon = document.getElementById('viewIconMushaf');
      const ayahIcon = document.getElementById('viewIconAyah');
      if (mushafIcon && ayahIcon) {
        mushafIcon.className = `px-2 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${state.viewMode === 'page' ? 'accent-bg shadow-sm' : 'text-sec'}`;
        ayahIcon.className = `px-2 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${state.viewMode === 'verse' ? 'accent-bg shadow-sm' : 'text-sec'}`;
      }

      const studyToolbar = document.getElementById('studyToolbar');
      if (state.goal === 'read') {
        studyToolbar.classList.add('hidden');
        state.maskMode = 'none';
      } else {
        studyToolbar.classList.remove('hidden');
        document.getElementById('studyModeTitle').textContent = state.goal === 'memorize' ? 'Memorize Mode (Hifz)' : 'Revision Mode (Muraja\'ah)';
      }

      document.querySelectorAll('.mask-btn').forEach(btn => {
        const active = btn.dataset.mask === state.maskMode;
        btn.className = `mask-btn px-2.5 py-1 rounded-md font-medium ${active ? 'accent-bg' : 'text-sec'}`;
        btn.setAttribute('aria-pressed', String(active));
      });

      const pageStatus = getPageStatus(state.currentPage);
      document.querySelectorAll('.status-btn').forEach(btn => {
        const active = btn.dataset.status === pageStatus;
        btn.className = `status-btn px-2 py-1 rounded-md text-xs font-medium border ${active ? 'accent-bg' : 'text-sec'}`;
        btn.setAttribute('aria-pressed', String(active));
      });

      const counts = progressCounts();
      document.getElementById('masteredCountBadge').textContent = `${counts.mastered} / 604`;
      const hideTransBtn = document.getElementById('toggleTransHideBtn');
      if (hideTransBtn) {
        hideTransBtn.textContent = state.hideTranslation ? 'Show Translation' : 'Hide Translation';
        hideTransBtn.className = `px-2.5 py-1 rounded-lg border text-xs font-semibold ${state.hideTranslation ? 'accent-soft-bg' : 'text-sec'}`;
        hideTransBtn.setAttribute('aria-pressed', String(state.hideTranslation));
      }
      const revealAllBtn = document.getElementById('revealAllBtn');
      const hideAllBtn = document.getElementById('hideAllBtn');
      const showRecallBtns = state.goal !== 'read' && state.maskMode !== 'none';
      if (revealAllBtn) revealAllBtn.classList.toggle('hidden', !showRecallBtns);
      if (hideAllBtn) hideAllBtn.classList.toggle('hidden', !showRecallBtns);
      const lr = getPageLastReviewed(state.currentPage);
      const lrEl = document.getElementById('pageLastReviewed');
      if (lrEl) {
        if (lr) {
          const d = new Date(lr);
          lrEl.textContent = `Last marked: ${d.toLocaleDateString()}`;
        } else {
          lrEl.textContent = '';
        }
      }
    }

    function renderReciterSelect(filterText = '') {
      const rec = getSelectedReciter();
      const input = document.getElementById('reciterSearchInput');
      if (input && !filterText && document.activeElement !== input) {
        input.value = rec ? rec.display : '';
      }
      document.getElementById('playerReciterName').textContent = rec ? rec.display : 'Select Reciter';
      const miniRec = document.getElementById('miniPlayerReciter');
      if (miniRec) miniRec.textContent = rec ? rec.display : 'Select Reciter';

      const listEl = document.getElementById('reciterSuggestList');
      if (!listEl) return;
      const q = filterText.trim().toLowerCase();
      const filtered = state.reciters.filter(r => !q || r.display.toLowerCase().includes(q));
      listEl.innerHTML = filtered.map(r => {
        const active = r.key === state.selectedReciterKey;
        return `
          <button type="button" data-reciter-key="${r.key}"
            class="reciter-suggest-item w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between gap-2 ${active ? 'accent-soft-bg font-bold' : 'hover:opacity-80'}">
            <span class="truncate">${r.display}</span>
          </button>
        `;
      }).join('') || '<div class="px-3 py-2 text-xs text-mut">No matching reciter found</div>';
    }

    function renderSidebar() {
      document.querySelectorAll('.nav-tab').forEach(btn => {
        const active = btn.dataset.navtab === state.navTab;
        btn.className = `nav-tab flex-1 py-1.5 text-xs font-semibold rounded-full transition ${active ? 'accent-bg shadow-sm' : 'text-sec hover:opacity-80'}`;
      });

      const listEl = document.getElementById('sidebarList');
      const surahVerseGroup = document.getElementById('surahVerseSearchGroup');
      const juzPageInput = document.getElementById('juzPageSearch');

      if (state.navTab === 'surah') {
        surahVerseGroup.classList.remove('hidden');
        juzPageInput.classList.add('hidden');

        const sQuery = (document.getElementById('sidebarSearch').value || '').trim().toLowerCase();
        const vQuery = (document.getElementById('verseSearch').value || '').trim();

        const filteredSurahs = state.chapters.filter(c =>
          !sQuery ||
          c.name_simple.toLowerCase().includes(sQuery) ||
          (c.translated_name?.name || '').toLowerCase().includes(sQuery) ||
          String(c.id).startsWith(sQuery)
        );

        const activeChap = getChapter(state.currentSurah);
        const totalVerses = activeChap.verses_count || 7;
        const versesArr = [];
        for (let v = 1; v <= totalVerses; v++) {
          if (!vQuery || String(v).startsWith(vQuery)) {
            versesArr.push(v);
          }
        }

        const surahRows = filteredSurahs.map(c => {
          const active = c.id === state.currentSurah;
          return `
            <button type="button" data-surah-id="${c.id}"
              class="sidebar-surah-item w-full text-left px-2.5 py-2 rounded-full flex items-center gap-2.5 transition text-xs ${active ? 'muted-bg font-bold' : 'text-sec hover:opacity-80'}">
              <span class="w-5 text-right tabular-nums text-mut font-medium shrink-0">${c.id}</span>
              <span class="truncate flex-1">${c.name_simple}</span>
            </button>
          `;
        }).join('') || '<div class="p-3 text-xs text-mut">No surah match</div>';

        const verseRows = versesArr.map(v => {
          const active = state.activeSurah === state.currentSurah && state.activeAyah === v;
          return `
            <button type="button" data-jump-surah="${state.currentSurah}" data-jump-ayah="${v}"
              class="sidebar-verse-item w-full text-left px-3 py-2 rounded-full text-xs tabular-nums transition ${active ? 'muted-bg font-bold accent-text' : 'text-sec hover:opacity-80'}">
              ${v}
            </button>
          `;
        }).join('') || '<div class="p-3 text-xs text-mut">No match</div>';

        listEl.innerHTML = `
          <div class="flex-1 grid grid-cols-12 overflow-hidden">
            <div class="col-span-8 overflow-y-auto p-2 space-y-0.5 border-r" style="border-color: var(--border-color);">
              ${surahRows}
            </div>
            <div class="col-span-4 overflow-y-auto p-2 space-y-0.5">
              ${verseRows}
            </div>
          </div>
        `;
      } else if (state.navTab === 'juz') {
        surahVerseGroup.classList.add('hidden');
        juzPageInput.classList.remove('hidden');
        juzPageInput.placeholder = 'Search Juz (1–30)...';

        const q = (juzPageInput.value || '').trim().toLowerCase();
        const items = Array.from({ length: 30 }, (_, i) => i + 1).filter(jNum =>
          !q || `juz ${jNum}`.includes(q) || String(jNum) === q
        );

        listEl.innerHTML = `
          <div class="flex-1 overflow-y-auto p-2 space-y-1">
            ${items.map(jNum => {
              const active = jNum === state.currentJuz;
              const startPg = JUZ_START_PAGES[jNum - 1];
              return `
                <button type="button" data-juz-num="${jNum}"
                  class="sidebar-juz-item w-full text-left px-3 py-2 rounded-full flex items-center justify-between transition ${active ? 'muted-bg font-bold' : 'text-sec hover:opacity-80'}">
                  <span class="text-xs">Juz ${jNum}</span>
                  <span class="text-[11px] text-mut">Page ${startPg}</span>
                </button>
              `;
            }).join('') || '<div class="p-3 text-xs text-mut">No Juz match (enter 1–30)</div>'}
          </div>
        `;
      } else {
        surahVerseGroup.classList.add('hidden');
        juzPageInput.classList.remove('hidden');
        juzPageInput.placeholder = 'Search Page (1–604)...';

        const q = (juzPageInput.value || '').trim().toLowerCase();
        const rows = [];
        for (let p = 1; p <= 604; p++) {
          if (q && !String(p).includes(q) && !`page ${p}`.includes(q)) continue;
          const active = p === state.currentPage;
          const st = getPageStatus(p);
          const dot = st === 'mastered' ? 'bg-emerald-500' : st === 'learning' ? 'bg-amber-500' : st === 'review' ? 'bg-rose-500' : '';
          rows.push(`
            <button type="button" data-page-num="${p}"
              class="sidebar-page-item w-full text-left px-3 py-2 rounded-full flex items-center justify-between text-xs transition relative ${active ? 'muted-bg font-bold' : 'text-sec hover:opacity-80'}">
              <span>Page ${p}</span>
              ${dot ? `<span class="w-2 h-2 rounded-full ${dot}"></span>` : ''}
            </button>
          `);
        }
        listEl.innerHTML = `
          <div class="flex-1 overflow-y-auto p-2 space-y-0.5">
            ${rows.join('') || '<div class="p-3 text-xs text-mut">No Page match (enter 1–604)</div>'}
          </div>
        `;
      }
    }

    function formatMaskedArabic(verse) {
      const key = verse.verse_key;
      const isRevealed = state.revealedVerses.has(key);
      if (state.maskMode === 'first' && !isRevealed) {
        const words = (verse.text_uthmani || '').trim().split(/\s+/);
        const first = words[0] || '';
        return `${first} <span class="text-mut opacity-60">... ... ...</span>`;
      }
      return verse.text_uthmani || '';
    }

    // ── Routing (quran.com-style URLs; static-file friendly fallback) ──
    const SURAH_SLUG_BY_ID = {
      1:'al-fatihah',2:'al-baqarah',3:'ali-imran',4:'an-nisa',5:'al-maidah',6:'al-anam',7:'al-araf',8:'al-anfal',9:'at-tawbah',10:'yunus',
      11:'hud',12:'yusuf',13:'ar-rad',14:'ibrahim',15:'al-hijr',16:'an-nahl',17:'al-isra',18:'al-kahf',19:'maryam',20:'taha',
      21:'al-anbya',22:'al-hajj',23:'al-muminun',24:'an-nur',25:'al-furqan',26:'ash-shuara',27:'an-naml',28:'al-qasas',29:'al-ankabut',30:'ar-rum',
      31:'luqman',32:'as-sajdah',33:'al-ahzab',34:'saba',35:'fatir',36:'ya-sin',37:'as-saffat',38:'sad',39:'az-zumar',40:'ghafir',
      41:'fussilat',42:'ash-shura',43:'az-zukhruf',44:'ad-dukhan',45:'al-jathiyah',46:'al-ahqaf',47:'muhammad',48:'al-fath',49:'al-hujurat',50:'qaf',
      51:'adh-dhariyat',52:'at-tur',53:'an-najm',54:'al-qamar',55:'ar-rahman',56:'al-waqiah',57:'al-hadid',58:'al-mujadila',59:'al-hashr',60:'al-mumtahanah',
      61:'as-saf',62:'al-jumuah',63:'al-munafiqun',64:'at-taghabun',65:'at-talaq',66:'at-tahrim',67:'al-mulk',68:'al-qalam',69:'al-haqqah',70:'al-maarij',
      71:'nuh',72:'al-jinn',73:'al-muzzammil',74:'al-muddaththir',75:'al-qiyamah',76:'al-insan',77:'al-mursalat',78:'an-naba',79:'an-naziat',80:'abasa',
      81:'at-takwir',82:'al-infitar',83:'al-mutaffifin',84:'al-inshiqaq',85:'al-buruj',86:'at-tariq',87:'al-ala',88:'al-ghashiyah',89:'al-fajr',90:'al-balad',
      91:'ash-shams',92:'al-layl',93:'ad-duhaa',94:'ash-sharh',95:'at-tin',96:'al-alaq',97:'al-qadr',98:'al-bayyinah',99:'az-zalzalah',100:'al-adiyat',
      101:'al-qariah',102:'at-takathur',103:'al-asr',104:'al-humazah',105:'al-fil',106:'quraysh',107:'al-maun',108:'al-kawthar',109:'al-kafirun',110:'an-nasr',
      111:'al-masad',112:'al-ikhlas',113:'al-falaq',114:'an-nas'
    };
    const SURAH_ID_BY_SLUG = Object.fromEntries(Object.entries(SURAH_SLUG_BY_ID).map(([id, slug]) => [slug, Number(id)]));
    // Common aliases / alternate spellings
    Object.assign(SURAH_ID_BY_SLUG, {
      'al-fatiha':'1','al-baqarah':'2','ali-imran':'3','aal-imran':'3','an-nisa':'4','al-maidah':5,'al-maidah':5,'al-anam':6,'al-araf':7,'al-anfal':8,'at-tawbah':9,'at-taubah':9,'taubah':9,'tawbah':9,
      'yunus':10,'hud':11,'yusuf':12,'ar-rad':13,'ibrahim':14,'al-hijr':15,'an-nahl':16,'al-isra':17,'bani-israil':17,'al-kahf':18,'maryam':19,'ta-ha':20,'taha':20,
      'al-anbiya':21,'al-hajj':22,'al-muminun':23,'al-muminoon':23,'an-nur':24,'al-furqan':25,'ash-shuara':26,'ash-shuaraa':26,'an-naml':27,'al-qasas':28,'al-ankabut':29,'ar-rum':30,
      'luqman':31,'as-sajdah':32,'as-sajda':32,'al-ahzab':33,'saba':34,"sheba":34,'fatir':35,'ya-sin':36,'yasin':36,'ya-seen':36,'as-saffat':37,'sad':38,'az-zumar':39,'ghafir':40,
      'fussilat':41,'ash-shura':42,'az-zukhruf':43,'ad-dukhan':44,'al-jathiyah':45,'al-jathiya':45,'al-ahqaf':46,'muhammad':47,'al-fath':48,'al-hujurat':49,'qaf':50,
      'adh-dhariyat':51,'at-tur':52,'an-najm':53,'al-qamar':54,'ar-rahman':55,'al-waqiah':56,'al-waqia':56,'al-hadid':57,'al-mujadila':58,'al-mujadilah':58,'al-hashr':59,'al-mumtahanah':60,
      'as-saff':61,'as-saf':61,'al-jumuah':62,'al-jumuah':62,"al-jumu'ah":62,'al-munafiqun':63,'at-taghabun':64,'at-talaq':65,'at-tahrim':66,'al-mulk':67,'al-qalam':68,'al-haqqah':69,'al-maarij':70,
      'nuh':71,'al-jinn':72,'al-muzzammil':73,'al-muddaththir':74,'al-muddathir':74,'al-qiyamah':75,'al-qiyama':75,'al-insan':76,'al-mursalat':77,'an-naba':78,"an-naba'":78,'an-naziat':79,'abasa':80,
      'at-takwir':81,'al-infitar':82,'al-mutaffifin':83,'al-inshiqaq':84,'al-buruj':85,'at-tariq':86,'al-ala':87,"al-a'la":87,'al-ghashiyah':88,'al-ghashiya':88,'al-fajr':89,'al-balad':90,
      'ash-shams':91,'al-layl':92,'ad-duha':93,'ad-duhaa':93,'ash-sharh':94,'al-inshirah':94,'at-tin':95,'al-alaq':96,'al-qadr':97,'al-bayyinah':98,'al-bayyina':98,'az-zalzalah':99,'al-adiyat':100,
      'al-qariah':101,"al-qari'ah":101,'at-takathur':102,'al-asr':103,'al-humazah':104,'al-fil':105,'quraysh':106,'al-maun':107,"al-ma'un":107,'al-kawthar':108,'al-kafirun':109,'an-nasr':110,
      'al-masad':111,'al-lahab':111,'al-ikhlas':112,'al-falaq':113,'an-nas':114
    });
    // normalize numeric-string values from aliases
    Object.keys(SURAH_ID_BY_SLUG).forEach(k => { SURAH_ID_BY_SLUG[k] = Number(SURAH_ID_BY_SLUG[k]); });

    function slugifySurahName(name) {
      return String(name || '')
        .trim().toLowerCase()
        .replace(/['’`]/g, '')
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }
    function getSurahSlug(surahId) {
      const id = Number(surahId);
      if (SURAH_SLUG_BY_ID[id]) return SURAH_SLUG_BY_ID[id];
      const chap = (state.chapters || []).find(c => c.id === id);
      if (chap?.name_simple) return slugifySurahName(chap.name_simple);
      return String(id);
    }
    function resolveSurahToken(token) {
      const raw = String(token || '').trim().toLowerCase();
      if (!raw) return null;
      if (/^\d+$/.test(raw)) {
        const n = Number(raw);
        return (n >= 1 && n <= 114) ? n : null;
      }
      const normalized = raw.replace(/['’`]/g, '').replace(/_/g, '-');
      if (SURAH_ID_BY_SLUG[normalized]) return Number(SURAH_ID_BY_SLUG[normalized]);
      // try matching chapter names if loaded
      const chap = (state.chapters || []).find(c => slugifySurahName(c.name_simple) === normalized || slugifySurahName(c.name_complex) === normalized);
      return chap ? chap.id : null;
    }

    function parseRouteFromString(raw) {
      const s = (raw || '').trim().replace(/^#/, '').replace(/^\/+|\/+$/g, '');
      if (!s) return null;
      // /page/3
      let m = s.match(/^(?:page)\/(\d+)$/i);
      if (m) return { type: 'page', page: Math.max(1, Math.min(604, Number(m[1]))) };

      // /2/255 or /al-baqarah/255 (surah/ayah)
      m = s.match(/^([^\/]+)\/(\d+)$/);
      if (m) {
        const surah = resolveSurahToken(m[1]);
        const ayah = Number(m[2]);
        if (surah && ayah >= 1) return { type: 'ayah', surah, ayah };
      }

      // /2:255
      m = s.match(/^(\d+):(\d+)$/);
      if (m) {
        const surah = Number(m[1]);
        const ayah = Number(m[2]);
        if (surah >= 1 && surah <= 114 && ayah >= 1) return { type: 'ayah', surah, ayah };
      }

      // /2 or /al-baqarah (surah only) -> open surah in ayah mode
      m = s.match(/^([^\/]+)$/);
      if (m) {
        const surah = resolveSurahToken(m[1]);
        if (surah) return { type: 'surah', surah, ayah: 1 };
      }
      return null;
    }

    function restoreGhPagesRoute() {
      // Support 404.html redirect: /?p=/al-baqarah/255&q=...
      const params = new URLSearchParams(location.search);
      const p = params.get('p');
      if (!p) return;
      const q = params.get('q');
      const base = (location.pathname || '/').replace(/index\.html$/i, '').replace(/\/$/, '');
      const routePath = p.startsWith('/') ? p : ('/' + p);
      const restored = base + routePath + (q ? ('?' + q) : '') + (location.hash || '');
      try { history.replaceState(null, '', restored); } catch (_) { /* ignore */ }
    }

    function getRouteFromLocation() {
      // Path-based route (clean URLs): /page/3 or /al-baqarah/255 (also supports project base paths)
      const rawPath = (location.pathname || '/').replace(/index\.html$/i, '');
      const pathCandidates = [];
      pathCandidates.push(rawPath.replace(/^\/+|\/+$/g, '')); // full path
      const parts = rawPath.split('/').filter(Boolean);
      if (parts.length >= 2) pathCandidates.push(parts.slice(-2).join('/')); // e.g. repo/page/3 or repo/al-baqarah/255
      if (parts.length >= 1) pathCandidates.push(parts.slice(-1).join('/'));
      for (const cand of pathCandidates) {
        const pathRoute = parseRouteFromString(cand);
        if (pathRoute) return { ...pathRoute, mode: 'path' };
      }

      // Hash fallback: #/page/3 or #/2/255
      const hash = (location.hash || '').replace(/^#/, '');
      const hashRoute = parseRouteFromString(hash);
      if (hashRoute) return { ...hashRoute, mode: 'hash' };

      // Query fallback: ?page=3 or ?surah=2&ayah=255
      const params = new URLSearchParams(location.search);
      const qp = params.get('page');
      if (qp && /^\\d+$/.test(qp)) return { type: 'page', page: Math.max(1, Math.min(604, Number(qp))), mode: 'query' };
      const qs = params.get('surah');
      const qa = params.get('ayah');
      if (qs && /^\d+$/.test(qs)) {
        const surah = Number(qs);
        const ayah = qa && /^\d+$/.test(qa) ? Number(qa) : 1;
        if (surah >= 1 && surah <= 114 && ayah >= 1) return { type: qa ? 'ayah' : 'surah', surah, ayah, mode: 'query' };
      }
      return null;
    }

    function canUsePathRouting() {
      // Use clean /page/N and /surah/ayah URLs when served from a route/root context, not a direct .html file path.
      const p = location.pathname || '/';
      return !/\.html?$/i.test(p);
    }

    function routeBasePath(routeHint = null) {
      const p = (location.pathname || '/').replace(/index\.html$/i, '');
      const route = routeHint || getRouteFromLocation();
      if (route && route.mode === 'path') {
        if (route.type === 'page') return p.replace(/\/page\/\d+\/?$/i, '').replace(/\/$/, '');
        if (route.type === 'ayah') {
          const slug = getSurahSlug(route.surah);
          const esc = (x) => String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const re = new RegExp(`\\/(?:${esc(slug)}|${route.surah})\\/${route.ayah}\\/?$`, 'i');
          const out = p.replace(re, '');
          if (out !== p) return out.replace(/\/$/, '');
        }
        if (route.type === 'surah') {
          const slug = getSurahSlug(route.surah);
          const esc = (x) => String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const re = new RegExp(`\\/(?:${esc(slug)}|${route.surah})\\/?$`, 'i');
          const out = p.replace(re, '');
          if (out !== p) return out.replace(/\/$/, '');
        }
      }
      // No route matched: use current path as base (e.g. /qurani/ or /)
      return p.replace(/\/$/, '');
    }

    function buildPageUrl(pageNum) {
      const pNum = Math.max(1, Math.min(604, Number(pageNum) || 1));
      if (canUsePathRouting()) {
        const base = routeBasePath(getRouteFromLocation());
        return `${base || ''}/page/${pNum}`;
      }
      const base = `${location.pathname || ''}`;
      return `${base}#/page/${pNum}`;
    }

    function buildAyahUrl(surah, ayah) {
      const sNum = Math.max(1, Math.min(114, Number(surah) || 1));
      const aNum = Math.max(1, Number(ayah) || 1);
      const slug = getSurahSlug(sNum);
      if (canUsePathRouting()) {
        const base = routeBasePath(getRouteFromLocation());
        return `${base || ''}/${slug}/${aNum}`;
      }
      const base = `${location.pathname || ''}`;
      // hash fallback keeps URL shareable on static hosting; use slug form
      return `${base}#/${slug}/${aNum}`;
    }

    function syncUrlForState(push = false) {
      let url = null;
      let title = 'Qurani';
      if (state.viewMode === 'page') {
        url = buildPageUrl(state.currentPage);
        title = `Qurani - Page ${state.currentPage}`;
      } else {
        const s = state.activeSurah || state.currentSurah || 1;
        const a = state.activeAyah || state.lastAyah?.ayah || 1;
        url = buildAyahUrl(s, a); // uses surah slug (e.g. /al-baqarah/284)
        const chap = (state.chapters || []).find(c => c.id === Number(s));
        title = chap ? `Qurani - ${chap.name_simple} ${s}:${a}` : `Qurani - ${s}:${a}`;
      }

      const current = canUsePathRouting()
        ? `${location.pathname}${location.search}`
        : `${location.pathname}${location.search}${location.hash}`;
      if (current === url) {
        document.title = title;
        return;
      }
      const method = push ? 'pushState' : 'replaceState';
      try { history[method]({ page: state.currentPage, surah: state.currentSurah, ayah: state.activeAyah, viewMode: state.viewMode }, '', url); } catch (_) { /* ignore */ }
      document.title = title;
    }

    function applyRouteFromLocation() {
      const route = getRouteFromLocation();
      if (!route) return false;
      if (route.type === 'page') {
        state.currentPage = route.page;
        state.viewMode = 'page';          // /page/# shows that page in mushaf mode
        state.mushafScrollMode = 'single';
        return true;
      }
      if (route.type === 'ayah' || route.type === 'surah') {
        const surah = Math.max(1, Math.min(114, Number(route.surah) || 1));
        const ayah = Math.max(1, Number(route.ayah) || 1);
        state.currentSurah = surah;
        state.activeSurah = surah;
        state.activeAyah = ayah;
        state.lastAyah = { surah, ayah };
        state.viewMode = 'verse'; // ayah-by-ayah view like quran.com/{surah}/{ayah}
        state.mushafScrollMode = 'continuous'; // show surah context so ayah is visible
        // currentPage will be resolved after verses load/render
        return true;
      }
      return false;
    }

    window.addEventListener('popstate', () => {
      const route = getRouteFromLocation();
      if (!route) return;
      if (route.type === 'page') {
        const changed = (state.currentPage !== route.page || state.viewMode !== 'page' || state.mushafScrollMode !== 'single');
        state.currentPage = route.page;
        state.viewMode = 'page';
        state.mushafScrollMode = 'single';
        state.revealedVerses.clear();
        if (changed) renderReadingView();
        return;
      }
      if (route.type === 'ayah' || route.type === 'surah') {
        const surah = Math.max(1, Math.min(114, Number(route.surah) || 1));
        let ayah = Math.max(1, Number(route.ayah) || 1);
        const chap = getChapter(surah);
        if (chap?.verses_count) ayah = Math.min(ayah, chap.verses_count);
        state.currentSurah = surah;
        state.activeSurah = surah;
        state.activeAyah = ayah;
        state.lastAyah = { surah, ayah };
        state.viewMode = 'verse';
        state.mushafScrollMode = 'continuous';
        state.revealedVerses.clear();
        renderReadingView().then(() => {
          const el = document.querySelector(`[data-verse-key="${surah}:${ayah}"]`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      }
    });

    async function renderReadingView() {
      const container = document.getElementById('readingContainer');
      showNotice('Loading Quran text...');
      updateHeaderControls();
      syncUrlForState(false);
      const bottomPaginationBar = document.getElementById('bottomPaginationBar');
      const bottomPageLabel = document.getElementById('bottomPageLabel');
      const isMushafRendered = (state.viewMode === 'page');
      if (bottomPaginationBar) bottomPaginationBar.classList.toggle('hidden', isMushafRendered);
      if (bottomPageLabel) bottomPageLabel.classList.toggle('hidden', isMushafRendered);

      try {
        async function buildMushafPageHtml(pageNum) {
          const [verses, qcfReady] = await Promise.all([
            fetchPageVerses(pageNum, state.translationId),
            ensureQcfV2Font(pageNum)
          ]);
          if (!verses.length) return '';

          const isCenteredMushafPage = (pageNum === 1 || pageNum === 2);
          const juzNum = verses[0].juz_number || 1;
          const canUseQcf = qcfReady && verses[0].words && verses[0].words.some(w => w.code_v2 && w.line_number);
          const qcfStyle = canUseQcf ? `font-family: 'QCF_P${pageNum}', 'Scheherazade New', 'Amiri', serif;` : '';

          const zoomedCls = state.mushafZoom > 100 ? 'mushaf-zoomed' : '';
          let html = `<section data-mushaf-page="${pageNum}" class="mushaf-page-frame px-3 sm:px-8 py-2 mb-4 ${zoomedCls} ${state.maskMode === 'blur' ? 'mask-blur' : ''}">`;
          if (isCenteredMushafPage) html += `<div class="mushaf-centered-frame">`;

          if (canUseQcf && state.maskMode === 'none') {
            // Authentic 15-line King Fahad Complex v2 layout grouped by line_number
            const linesMap = new Map();
            const surahStartBeforeLine = new Map();

            verses.forEach(v => {
              const [sIdStr, aNumStr] = v.verse_key.split(':');
              const sId = Number(sIdStr);
              const aNum = Number(aNumStr);
              let wCounter = 0;
              (v.words || []).forEach(w => {
                if (w.v2_page && w.v2_page !== pageNum) return;
                const ln = w.line_number || 1;
                if (aNum === 1 && !surahStartBeforeLine.has(sId)) {
                  surahStartBeforeLine.set(sId, ln);
                }
                if (!linesMap.has(ln)) linesMap.set(ln, []);
                const isWordChar = !w.char_type_name || w.char_type_name === 'word';
                const idxToUse = isWordChar ? wCounter++ : -1;
                const wordSeq = isWordChar ? (idxToUse + 1) : 0;
                const rawAudio = (w.audio_url || '').replace(/^\/+/, '');
                const wAudio = isWordChar
                  ? (rawAudio ? (rawAudio.startsWith('http') ? rawAudio : 'https://audio.qurancdn.com/' + rawAudio) : ('https://audio.qurancdn.com/wbw/' + String(sId).padStart(3,'0') + '_' + String(aNum).padStart(3,'0') + '_' + String(wordSeq).padStart(3,'0') + '.mp3'))
                  : '';
                linesMap.get(ln).push({
                  verseKey: v.verse_key,
                  sId,
                  aNum,
                  pageNum,
                  isEnd: !isWordChar,
                  wordIdx: idxToUse,
                  wordLen: Math.max(2, (w.text_uthmani || '').length),
                  glyph: w.code_v2 || w.text_uthmani || '',
                  audioPath: wAudio,
                  meaning: w.translation?.text || ''
                });
              });
            });

            const sortedLines = Array.from(linesMap.keys()).sort((a, b) => a - b);
            const startLineToSurah = new Map();
            surahStartBeforeLine.forEach((ln, sId) => startLineToSurah.set(ln, sId));

            const mushafMaxW = (state.fontLevel >= 10)
              ? 'min(100%, 1180px)'
              : (state.fontLevel >= 9 ? 'min(100%, 1020px)' : (state.fontLevel >= 8 ? 'min(100%, 920px)' : (state.fontLevel >= 7 ? 'min(100%, 760px)' : 'min(100%, 700px)')));
            html += `<div class="mushaf-lines-wrap space-y-0.5 mx-auto px-1 sm:px-2" style="max-width:${mushafMaxW}; font-size: ${getArabicFontPx(true)}; ${qcfStyle}">`;
            sortedLines.forEach(ln => {
              if (startLineToSurah.has(ln)) {
                const sId = startLineToSurah.get(ln);
                const sInfo = getChapter(sId);
                html += `
                  <div class="surah-ornament my-3 py-2 px-4 text-center rounded-lg" style="font-family: 'Inter', sans-serif;">
                    <div class="arabic-text text-xl sm:text-2xl font-bold" style="line-height: 1.5;">سُورَةُ ${sInfo.name_arabic || sInfo.name_simple}</div>
                    <div class="text-[11px] text-mut flex items-center justify-center gap-1.5">
                      <span>${sInfo.id}. ${sInfo.name_simple} · ${sInfo.revelation_place ? (sInfo.revelation_place.charAt(0).toUpperCase() + sInfo.revelation_place.slice(1)) + ' · ' : ''}${sInfo.verses_count} Verses</span>
                      <button type="button" data-surah-info="${sId}" title="Surah Info"
                        class="surah-info-btn inline-flex items-center justify-center w-4 h-4 rounded-full muted-bg border text-[10px] font-bold accent-text hover:opacity-80"
                        style="border-color: var(--border-color);">i</button>
                    </div>
                  </div>
                `;
                if (sId !== 1 && sId !== 9) {
                  html += `<div class="arabic-text text-center text-xl sm:text-2xl mb-2 opacity-90" style="line-height: 1.8;">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</div>`;
                }
              }

              const lineWords = linesMap.get(ln);
              // Center short/special lines (basmallah/surah name/short endings). Justify normal lines.
              const isShortLine = isCenteredMushafPage || lineWords.length <= 6;
              html += `<div class="mushaf-line ${isShortLine ? 'mushaf-line-centered' : ''}">`;
              lineWords.forEach((item, idx) => {
                const isActive = state.isPlaying && state.activeSurah === item.sId && state.activeAyah === item.aNum;
                const escAttr = (s) => String(s || '').replace(/"/g, '&quot;');
                const endAttr = item.isEnd
                  ? `data-open-ayah="${item.verseKey}" data-open-page="${item.pageNum}" title="Open ${item.verseKey} in Ayah by Ayah view"`
                  : `data-word-audio="${escAttr(item.audioPath)}" data-word-meaning="${escAttr(item.meaning)}"`;
                const endCls = item.isEnd ? 'mushaf-ayah-end' : '';
                html += `<span data-verse-key="${item.verseKey}" data-word-index="${item.wordIdx}" data-word-len="${item.wordLen}" ${endAttr} class="ayah-inline ${endCls} ${isActive ? 'active-ayah' : ''}">${item.glyph}</span>`;
              });
              html += `</div>`;
            });
            html += `</div>`;
          } else {
            // Fallback / Masked mode
            const alignCls = isCenteredMushafPage ? 'text-center' : 'text-justify';
            let lastSurah = null;
            let blockOpen = false;
            verses.forEach(v => {
              const [sIdStr, aNumStr] = v.verse_key.split(':');
              const sId = Number(sIdStr);
              const aNum = Number(aNumStr);
              if (sId !== lastSurah) {
                if (blockOpen) html += `</div>`;
                const sInfo = getChapter(sId);
                if (aNum === 1) {
                  html += `
                    <div class="surah-ornament my-4 py-2.5 px-4 text-center rounded-lg">
                      <div class="arabic-text text-xl sm:text-2xl font-bold" style="line-height: 1.5;">سُورَةُ ${sInfo.name_arabic || sInfo.name_simple}</div>
                      <div class="text-[11px] text-mut flex items-center justify-center gap-1.5">
                        <span>${sInfo.id}. ${sInfo.name_simple} · ${sInfo.revelation_place ? (sInfo.revelation_place.charAt(0).toUpperCase() + sInfo.revelation_place.slice(1)) + ' · ' : ''}${sInfo.verses_count} Verses</span>
                        <button type="button" data-surah-info="${sId}" title="Surah Info"
                          class="surah-info-btn inline-flex items-center justify-center w-4 h-4 rounded-full muted-bg border text-[10px] font-bold accent-text hover:opacity-80"
                          style="border-color: var(--border-color);">i</button>
                      </div>
                    </div>
                  `;
                  if (sId !== 1 && sId !== 9) {
                    html += `<div class="arabic-text text-center text-xl sm:text-2xl mb-4 opacity-90" style="line-height: 1.8;">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</div>`;
                  }
                }
                html += `<div class="arabic-text ${alignCls} max-w-2xl mx-auto" style="font-size: ${getArabicFontPx(true)};">`;
                blockOpen = true;
                lastSurah = sId;
              }
              const isActive = state.isPlaying && state.activeSurah === sId && state.activeAyah === aNum;
              const isRevealed = state.revealedVerses.has(v.verse_key);
              const rawWords = (v.text_uthmani || '').trim().split(/\s+/);
              const wordSpans = state.maskMode === 'none'
                ? rawWords.map((rw, wi) => `<span data-verse-key="${v.verse_key}" data-word-index="${wi}" data-word-len="${Math.max(2, rw.length)}" class="ayah-inline ${isActive ? 'active-ayah' : ''}">${rw}</span>`).join(' ')
                : `<span class="arabic-maskable">${formatMaskedArabic(v)}</span>`;
              html += `<span data-verse-key="${v.verse_key}" class="ayah-inline ${isActive ? 'active-ayah' : ''} ${isRevealed ? 'revealed' : ''}">${wordSpans}<span data-open-ayah="${v.verse_key}" data-open-page="${pageNum}" title="Open ${v.verse_key} in Ayah by Ayah view" class="ayah-number-badge mushaf-ayah-end">﴿${toArabicDigits(aNum)}﴾</span></span> `;
            });
            if (blockOpen) html += `</div>`;
          }

          if (isCenteredMushafPage) html += `</div>`;
          const showPageNav = (state.mushafScrollMode !== 'continuous');
          html += `
            <div class="mt-5 text-center">
              ${showPageNav ? `
              <div class="text-xs sm:text-sm text-mut font-medium">Page ${pageNum}</div>
              <div class="mt-3 border-t" style="border-color: var(--border-color);"></div>
              <div class="mt-3 flex items-center justify-center gap-2 sm:gap-3">
                <button type="button" data-page-nav="next" class="js-page-nav-btn inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl surface-card border text-xs sm:text-sm font-semibold hover:opacity-80 min-w-[96px]" style="border-color: var(--border-color);">
                  <span aria-hidden="true">←</span><span>Next</span>
                </button>
                <button type="button" data-page-nav="prev" class="js-page-nav-btn inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl surface-card border text-xs sm:text-sm font-semibold hover:opacity-80 min-w-[96px]" style="border-color: var(--border-color);">
                  <span>Previous</span><span aria-hidden="true">→</span>
                </button>
              </div>
              ` : `
              <div class="flex items-center gap-3 py-1">
                <div class="flex-1 border-t" style="border-color: var(--border-color);"></div>
                <span class="text-xs sm:text-sm text-mut font-medium px-2">${pageNum}</span>
                <div class="flex-1 border-t" style="border-color: var(--border-color);"></div>
              </div>
              `}
            </div>`;
          html += `</section>`;
          return html;
        }

        if (state.viewMode === 'page') {
          const verses = await fetchPageVerses(state.currentPage, state.translationId);
          hideNotice();
          if (!verses.length) {
            container.innerHTML = '<div class="p-8 text-center text-mut text-sm">No verses found for this page.</div>';
            return;
          }

          const firstVerse = verses[0];
          const firstSurahId = Number(firstVerse.verse_key.split(':')[0]);
          state.currentSurah = firstSurahId;
          state.currentJuz = firstVerse.juz_number || 1;
          const chap = getChapter(firstSurahId);

          document.getElementById('locSurahBadge').textContent = `${chap.id}. ${chap.name_simple}`;
          document.getElementById('locPageBadge').textContent = `Page ${state.currentPage}`;
          document.getElementById('locJuzBadge').textContent = `Juz ${state.currentJuz}`;
          document.getElementById('playContextLabel').textContent = `Play From Page ${state.currentPage}`;

          if (state.mushafScrollMode === 'single') {
            container.innerHTML = await buildMushafPageHtml(state.currentPage);
          } else {
            const endP = Math.min(604, state.currentPage + 2);
            const parts = [];
            for (let p = state.currentPage; p <= endP; p++) {
              parts.push(await buildMushafPageHtml(p));
            }
            if (endP < 604) {
              parts.push(`<div id="mushafLoadMoreWrap" data-next-page="${endP + 1}" class="text-center py-4"><button id="loadMoreMushafBtn" type="button" class="px-5 py-2 rounded-xl surface-card border text-xs font-semibold hover:opacity-80">Load Next Pages (${endP + 1}–${Math.min(604, endP + 3)})</button></div>`);
            }
            container.innerHTML = parts.join('');
            const moreBtn = document.getElementById('loadMoreMushafBtn');
            if (moreBtn) {
              moreBtn.addEventListener('click', async () => {
                const wrap = document.getElementById('mushafLoadMoreWrap');
                const startNext = Number(wrap.dataset.nextPage);
                const endNext = Math.min(604, startNext + 2);
                const moreHtml = [];
                for (let p = startNext; p <= endNext; p++) {
                  moreHtml.push(await buildMushafPageHtml(p));
                }
                wrap.insertAdjacentHTML('beforebegin', moreHtml.join(''));
                if (endNext < 604) {
                  wrap.dataset.nextPage = String(endNext + 1);
                  moreBtn.textContent = `Load Next Pages (${endNext + 1}–${Math.min(604, endNext + 3)})`;
                } else {
                  wrap.remove();
                }
              });
            }
          }

        } else {
          // Ayah by Ayah Mode: Page by Page (single) or Surah Continuous (continuous)
          const isSinglePageVerse = (state.mushafScrollMode === 'single');
          const verses = isSinglePageVerse
            ? await fetchPageVerses(state.currentPage, state.translationId)
            : await fetchChapterVerses(state.currentSurah, state.translationId);
          hideNotice();

          if (isSinglePageVerse && verses.length > 0) {
            state.currentSurah = Number(verses[0].verse_key.split(':')[0]);
            state.currentJuz = verses[0].juz_number || 1;
          } else if (verses.length > 0) {
            state.currentPage = verses[0].page_number || 1;
            state.currentJuz = verses[0].juz_number || 1;
          }
          const chap = getChapter(state.currentSurah);
          const surahPages = [...new Set(verses.map(v => v.page_number).filter(Boolean))];
          await Promise.all(surahPages.slice(0, 12).map(p => ensureQcfV2Font(p)));
          if (surahPages.length > 12) {
            Promise.all(surahPages.slice(12).map(p => ensureQcfV2Font(p))).catch(() => {});
          }

          document.getElementById('locSurahBadge').textContent = `${chap.id}. ${chap.name_simple}`;
          document.getElementById('locPageBadge').textContent = `Page ${state.currentPage}`;
          document.getElementById('locJuzBadge').textContent = `Juz ${state.currentJuz}`;
          document.getElementById('playContextLabel').textContent = isSinglePageVerse
            ? `Play From Page ${state.currentPage}`
            : `Play Surah ${chap.id}`;

          let html = '';
          if (!isSinglePageVerse) {
            html += `
              <div class="surah-ornament mb-5 py-4 px-5 text-center rounded-2xl">
                <div class="arabic-text text-2xl sm:text-3xl font-bold" style="line-height: 1.5;">سُورَةُ ${chap.name_arabic || chap.name_simple}</div>
                <div class="text-xs text-mut mt-1">${chap.name_simple} — ${chap.translated_name?.name || ''} · ${chap.revelation_place ? (chap.revelation_place.charAt(0).toUpperCase()+chap.revelation_place.slice(1)) + ' · ' : ''}${chap.verses_count} Verses</div>
                ${chap.id !== 1 && chap.id !== 9 ? '<div class="arabic-text text-xl sm:text-2xl mt-3 opacity-90" style="line-height: 1.8;">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</div>' : ''}
              </div>
            `;
          }
          html += `<div class="space-y-3 ${state.maskMode === 'blur' ? 'mask-blur' : ''}">`;

          const bottomPaginationBar = document.getElementById('bottomPaginationBar');
          const bottomPageLabel = document.getElementById('bottomPageLabel');
          if (bottomPaginationBar) bottomPaginationBar.classList.remove('hidden');
          if (bottomPageLabel) {
            const firstPg = (verses[0] && verses[0].page_number) ? verses[0].page_number : state.currentPage;
            const lastPg = (verses[verses.length - 1] && verses[verses.length - 1].page_number) ? verses[verses.length - 1].page_number : firstPg;
            bottomPageLabel.textContent = firstPg === lastPg ? `Page ${firstPg}` : `Pages ${firstPg}–${lastPg}`;
            bottomPageLabel.classList.remove('hidden');
          }

          let lastContPage = null;
          let lastPageSurah = null;
          verses.forEach(v => {
            const [sIdTmp, aNumTmp] = v.verse_key.split(':').map(Number);
            if (!isSinglePageVerse && v.page_number && v.page_number !== lastContPage) {
              if (lastContPage !== null) {
                html += `
                  <div class="flex items-center gap-3 py-2 my-1">
                    <div class="flex-1 border-t" style="border-color: var(--border-color);"></div>
                    <span class="px-3 py-0.5 rounded-full muted-bg border text-[11px] font-semibold text-mut" style="border-color: var(--border-color);">Page ${v.page_number} · Juz ${v.juz_number || state.currentJuz}</span>
                    <div class="flex-1 border-t" style="border-color: var(--border-color);"></div>
                  </div>
                `;
              }
              lastContPage = v.page_number;
            }
            if (isSinglePageVerse && sIdTmp !== lastPageSurah) {
              lastPageSurah = sIdTmp;
              if (aNumTmp === 1) {
                const sChap = getChapter(sIdTmp);
                html += `
                  <div class="surah-ornament mb-3 py-3 px-4 text-center rounded-2xl">
                    <div class="arabic-text text-xl sm:text-2xl font-bold" style="line-height: 1.5;">سُورَةُ ${sChap.name_arabic || sChap.name_simple}</div>
                    <div class="text-xs text-mut mt-0.5">${sChap.name_simple} — ${sChap.translated_name?.name || ''} · ${sChap.revelation_place ? (sChap.revelation_place.charAt(0).toUpperCase()+sChap.revelation_place.slice(1)) + ' · ' : ''}${sChap.verses_count} Verses</div>
                    ${sChap.id !== 1 && sChap.id !== 9 ? '<div class="arabic-text text-lg sm:text-xl mt-2 opacity-90" style="line-height: 1.8;">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</div>' : ''}
                  </div>
                `;
              }
            }
            const [sIdStr, aNumStr] = v.verse_key.split(':');
            const sId = Number(sIdStr);
            const aNum = Number(aNumStr);
            const isActive = state.isPlaying && state.activeSurah === sId && state.activeAyah === aNum;
            const isRevealed = state.revealedVerses.has(v.verse_key);
            const transObj = (v.translations && v.translations[0]) || null;
            const transText = transObj ? stripHtml(transObj.text) : '';

            const transName = TRANSLATIONS[state.translationId] || 'English Translation';
            const allWords = v.words || [];
            const wordsList = allWords.filter(w => !w.char_type_name || w.char_type_name === 'word');
            const endWordObj = allWords.find(w => w.char_type_name === 'end');
            const vPage = v.page_number || 1;
            const useQcfForVerse = state.qcfLoadedPages.has(vPage) && wordsList.length > 0 && wordsList[0].code_v2;
            const verseArabicFont = useQcfForVerse
              ? `font-family: 'QCF_P${vPage}', 'UthmanicHafs', 'Scheherazade New', 'Amiri', serif;`
              : `font-family: 'UthmanicHafs', 'Scheherazade New', 'Amiri', serif;`;
            let wbwHtml = '';
            if (state.wordByWord && wordsList.length > 0) {
              ensureQuranMorphology();
              wbwHtml = `
                <div class="flex flex-wrap justify-start gap-2.5 mb-4 pt-3 pb-2 arabic-maskable" dir="rtl">
                  ${wordsList.map((w, wIdx) => {
                    const wText = w.text_uthmani || '';
                    const wTranslit = w.transliteration?.text || '';
                    const wMean = w.translation?.text || '';
                    const wordPos = wIdx + 1;
                    const wordLoc = `${sId}:${aNum}:${wordPos}`;
                    const corpusMorph = state.morphologyMap ? state.morphologyMap.get(wordLoc) : null;
                    const analyzed = corpusMorph || analyzeWordMorphology(wText, wMean);
                    const wRoot = corpusMorph ? corpusMorph.root : ((w.morph && w.morph.includes('Root:')) ? w.morph.split('Root:')[1].trim() : analyzed.root);
                    const wPos = analyzed.pos;
                    const wSegments = corpusMorph ? corpusMorph.segments : (w.morph || analyzed.segments);
                    const wGrammar = analyzed.grammar;
                    const rawAudio = (w.audio_url || '').replace(/^\/+/, '');
                    const audioPath = rawAudio ? (rawAudio.startsWith('http') ? rawAudio : 'https://audio.qurancdn.com/' + rawAudio) : ('https://audio.qurancdn.com/wbw/' + String(sId).padStart(3,'0') + '_' + String(aNum).padStart(3,'0') + '_' + String(wordPos).padStart(3,'0') + '.mp3');
                    const esc = (str) => String(str || '').replace(/"/g, '&quot;');
                    return `
                      <div class="wbw-word-wrap" data-wbw-loc="${wordLoc}">
                        <!-- Hover Top: Root Letters & Translation -->
                        <div class="wbw-hover-top" dir="ltr">
                          <div class="px-2.5 py-1 rounded-lg surface-card border shadow-lg text-[11px] flex items-center gap-1.5">
                            <span class="wbw-hover-root arabic-text font-bold accent-text text-xs" style="line-height: 1.2;">${wRoot}</span>
                            <span class="text-mut">·</span>
                            <span class="font-medium">${wMean}</span>
                          </div>
                        </div>

                        <!-- Clickable Word Card (Plays Individual Word) -->
                        <button type="button"
                          data-verse-key="${v.verse_key}"
                          data-word-index="${wIdx}"
                          data-word-len="${Math.max(2, wText.length)}"
                          data-word-audio="${audioPath}"
                          class="wbw-word-btn px-3 py-2 rounded-xl muted-bg border text-center hover:opacity-90 transition flex flex-col items-center min-w-[78px]"
                          style="border-color: var(--border-color);">
                          <span class="arabic-text leading-snug" style="font-size: ${getArabicFontPx()}; line-height: 1.5;">${wText}</span>
                          ${wTranslit ? `<span class="accent-text font-medium mt-0.5" dir="ltr" style="font-size: ${getWbwTranslitFontPx()};">${wTranslit}</span>` : ''}
                          <span class="text-sec leading-tight mt-0.5" dir="ltr" style="font-size: ${getWbwMeaningFontPx()};">${wMean}</span>
                        </button>

                        <!-- Hover Bottom: Info (Morphology) & Book (Tafseer) -->
                        <div class="wbw-hover-bottom" dir="ltr">
                          <div class="px-1.5 py-1 rounded-lg surface-card border shadow-lg flex items-center gap-1">
                            <button type="button" title="Detailed Morphology"
                              data-morph-loc="${v.verse_key}:${wordPos}"
                              data-morph-arabic="${esc(wText)}"
                              data-morph-translit="${esc(wTranslit)}"
                              data-morph-meaning="${esc(wMean)}"
                              data-morph-root="${esc(wRoot)}"
                              data-morph-pos="${esc(wPos)}"
                              data-morph-segments="${esc(wSegments)}"
                              data-morph-grammar="${esc(wGrammar)}"
                              data-morph-audio="${audioPath}"
                              class="wbw-info-btn w-6 h-6 rounded-md muted-bg hover:opacity-80 flex items-center justify-center text-xs font-bold accent-text">
                              i
                            </button>
                            <button type="button" title="Tafseer (Ibn Kathir, Jalalain, Ma'arif al-Qur'an)"
                              data-tafseer-verse="${v.verse_key}"
                              class="wbw-tafseer-btn w-6 h-6 rounded-md muted-bg hover:opacity-80 flex items-center justify-center accent-text">
                              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              `;
            }

            const arTextForCopy = (v.text_uthmani || '').trim();
            const trTextForCopy = transText || '';
            const escAttrCopy = (str) => String(str || '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
            html += `
              <article data-verse-key="${v.verse_key}" data-arabic="${escAttrCopy(arTextForCopy)}" data-translation="${escAttrCopy(trTextForCopy)}" class="ayah-card rounded-2xl p-4 sm:p-5 ${isActive ? 'active-ayah' : ''} ${isRevealed ? 'revealed' : ''}">
                <div class="flex items-center justify-between gap-2 mb-3">
                  <span class="px-2.5 py-0.5 rounded-lg muted-bg text-xs font-bold accent-text">${v.verse_key}</span>
                  <div class="flex items-center gap-1.5">
                    ${state.maskMode !== 'none' ? `<button type="button" data-reveal-key="${v.verse_key}" class="reveal-btn px-2 py-1 rounded-lg muted-bg text-[11px] font-medium" aria-pressed="${isRevealed ? 'true' : 'false'}" aria-label="${isRevealed ? 'Hide' : 'Reveal'} ayah ${v.verse_key}">${isRevealed ? 'Hide' : 'Reveal'}</button>` : ''}
                    <button type="button" data-copy-verse="${v.verse_key}" class="copy-verse-btn p-1.5 rounded-lg muted-bg hover:opacity-80" title="Copy ${v.verse_key}">
                      <svg class="w-4 h-4 text-sec" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
                    </button>
                    <button type="button" data-share-verse="${v.verse_key}" class="share-verse-btn p-1.5 rounded-lg muted-bg hover:opacity-80" title="Share ${v.verse_key}">
                      <svg class="w-4 h-4 text-sec" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
                    </button>
                    <button type="button" data-play-verse="${v.verse_key}" class="play-verse-btn p-1.5 rounded-lg muted-bg hover:opacity-80" title="Play from ${v.verse_key}">
                      <svg class="w-4 h-4 accent-text" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    </button>
                  </div>
                </div>
                ${state.wordByWord && wordsList.length > 0 ? wbwHtml : `
                  <div class="arabic-text text-right mb-3 arabic-maskable" dir="rtl" style="font-size: ${getArabicFontPx()}; ${verseArabicFont}">
                    ${state.maskMode === 'none'
                      ? (wordsList.length > 0
                          ? wordsList.map((w, wi) => {
                              const wText = w.text_uthmani || '';
                              const wGlyph = (useQcfForVerse && w.code_v2) ? w.code_v2 : wText;
                              const wMean = (w.translation?.text || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
                              const wordPos = wi + 1;
                              const rawAudio = (w.audio_url || '').replace(/^\/+/, '');
                              const audioPath = rawAudio ? (rawAudio.startsWith('http') ? rawAudio : 'https://audio.qurancdn.com/' + rawAudio) : ('https://audio.qurancdn.com/wbw/' + String(sId).padStart(3,'0') + '_' + String(aNum).padStart(3,'0') + '_' + String(wordPos).padStart(3,'0') + '.mp3');
                              return `<span class="ayah-word-wrap">${wMean ? `<span class="ayah-word-tip px-2 py-0.5 rounded-md surface-card border shadow-md text-[11px] font-medium text-primary" dir="ltr">${wMean}</span>` : ''}<button type="button" data-verse-key="${v.verse_key}" data-word-index="${wi}" data-word-len="${Math.max(2, wText.length)}" data-word-audio="${audioPath}" class="ayah-word-btn">${wGlyph}</button></span>`;
                            }).join(' ')
                          : (v.text_uthmani || '').trim().split(/\s+/).filter(Boolean).map((rw, wi) => {
                              const audioPath = 'https://audio.qurancdn.com/wbw/' + String(sId).padStart(3,'0') + '_' + String(aNum).padStart(3,'0') + '_' + String(wi + 1).padStart(3,'0') + '.mp3';
                              return `<button type="button" data-verse-key="${v.verse_key}" data-word-index="${wi}" data-word-len="${Math.max(2, rw.length)}" data-word-audio="${audioPath}" class="ayah-word-btn">${rw}</button>`;
                            }).join(' '))
                      : formatMaskedArabic(v)} ${useQcfForVerse && endWordObj && endWordObj.code_v2 ? `<span class="inline-block">${endWordObj.code_v2}</span>` : `<span class="ayah-number-badge">﴿${toArabicDigits(aNum)}﴾</span>`}
                  </div>
                `}
                <div class="translation-block leading-relaxed text-sec border-t pt-3 ${state.hideTranslation && state.goal !== 'read' ? 'hidden' : ''}" style="border-color: var(--border-color); font-size: ${getTranslationFontPx()};">
                  <div>${transText || '<span class="text-mut italic">Translation could not be loaded.</span>'}</div>
                  <div class="text-[11px] text-mut mt-1.5 font-medium">— ${transName}</div>
                </div>
              </article>
            `;
          });

          html += `</div>`;
          container.innerHTML = html;
        }

        if (state.viewMode === 'page') {
          requestAnimationFrame(() => {
            fitMushafLines();
            if (document.fonts && document.fonts.ready) {
              document.fonts.ready.then(fitMushafLines).catch(() => {});
            }
          });
        }
        renderSidebar();
        savePrefs();
      } catch (err) {
        console.error(err);
        showNotice('Could not load verses. Please check your internet connection and retry.', true);
      }
    }

    let isFollowingPage = false;
    async function highlightActiveVerseInDOM() {
      const targetKey = `${state.activeSurah}:${state.activeAyah}`;
      document.querySelectorAll('.active-ayah').forEach(el => el.classList.remove('active-ayah'));
      let matches = document.querySelectorAll(`[data-verse-key="${targetKey}"]`);
      let el = matches[0] || null;

      if (!el && state.isPlaying && !isFollowingPage) {
        isFollowingPage = true;
        try {
          if (state.viewMode === 'page') {
            const verses = await fetchChapterVerses(state.activeSurah, state.translationId);
            const v = verses.find(item => item.verse_key === targetKey);
            if (v && v.page_number && v.page_number !== state.currentPage) {
              state.currentPage = v.page_number;
              state.currentSurah = state.activeSurah;
              await renderReadingView();
            }
          } else if (state.viewMode === 'verse' && state.currentSurah !== state.activeSurah) {
            state.currentSurah = state.activeSurah;
            await renderReadingView();
          }
          matches = document.querySelectorAll(`[data-verse-key="${targetKey}"]`);
          el = matches[0] || null;
        } catch (e) { /* ignore */ }
        isFollowingPage = false;
      }

      document.querySelectorAll(`[data-verse-key="${targetKey}"]`).forEach(node => node.classList.add('active-ayah'));
      if (el && state.isPlaying) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      const chap = getChapter(state.activeSurah);
      const titleStr = `${chap.name_simple} · Ayah ${state.activeAyah}`;
      document.getElementById('playerTrackTitle').textContent = titleStr;
      const miniTitle = document.getElementById('miniPlayerTitle');
      if (miniTitle) miniTitle.textContent = titleStr;
      const miniRec = document.getElementById('miniPlayerReciter');
      if (miniRec) miniRec.textContent = (getSelectedReciter()?.display || '');
    }

    function highlightActiveWordInDOM(curSec, startSec, endSec) {
      if (state.viewMode === 'page') {
        document.querySelectorAll('.active-word').forEach(el => el.classList.remove('active-word'));
        return;
      }
      const targetKey = `${state.activeSurah}:${state.activeAyah}`;
      const wordNodes = Array.from(document.querySelectorAll(`[data-verse-key="${targetKey}"][data-word-index]`))
        .filter(n => Number(n.dataset.wordIndex) >= 0);
      if (!wordNodes.length || endSec <= startSec) return;

      const uniqueIndices = [...new Set(wordNodes.map(n => Number(n.dataset.wordIndex)))].sort((a, b) => a - b);
      const weights = uniqueIndices.map(idx => {
        const node = wordNodes.find(n => Number(n.dataset.wordIndex) === idx);
        return Math.max(2, Number(node?.dataset.wordLen) || 3);
      });
      const totalW = weights.reduce((a, b) => a + b, 0) || 1;
      const progress = Math.max(0, Math.min(0.999, (curSec - startSec) / (endSec - startSec)));
      let acc = 0;
      let activeWordIdx = uniqueIndices[0];
      for (let i = 0; i < uniqueIndices.length; i++) {
        acc += weights[i] / totalW;
        if (progress < acc) {
          activeWordIdx = uniqueIndices[i];
          break;
        }
      }

      document.querySelectorAll('.active-word').forEach(el => el.classList.remove('active-word'));
      document.querySelectorAll(`[data-verse-key="${targetKey}"][data-word-index="${activeWordIdx}"]`)
        .forEach(el => el.classList.add('active-word'));
    }

    // =========================================================================
    // 6. Audio Engine (Surah, Juz, Page(s), Ayah Range + Speed + Seek)
    // =========================================================================
    function updatePlayPauseUI() {
      document.getElementById('playIcon').classList.toggle('hidden', state.isPlaying);
      document.getElementById('pauseIcon').classList.toggle('hidden', !state.isPlaying);
      const mp = document.getElementById('miniPlayIcon');
      const mpa = document.getElementById('miniPauseIcon');
      if (mp && mpa) {
        mp.classList.toggle('hidden', state.isPlaying);
        mpa.classList.toggle('hidden', !state.isPlaying);
      }
    }
    function setPlayerVisible(visible) {
      const ftr = document.getElementById('audioPlayerFooter');
      ftr.classList.toggle('hidden', !visible);
      document.body.classList.toggle('has-active-player', visible);
      if (!visible) {
        document.body.classList.remove('player-minimized');
        ftr.classList.remove('player-minimized');
      }
    }

    function updateRepeatBanner() {
      const banner = document.getElementById('repeatBanner');
      const shortBtn = document.getElementById('repeatToggleBtn');
      const shortLabel = document.getElementById('repeatModeShort');

      if (!state.repeatEnabled) {
        banner.classList.add('hidden');
        shortBtn.classList.remove('accent-soft-bg');
        shortLabel.textContent = '';
        shortLabel.classList.add('hidden');
        return;
      }

      shortBtn.classList.add('accent-soft-bg');
      shortLabel.classList.remove('hidden');
      const setMaxStr = state.repeatLoopsMax === 0 ? '∞' : `${state.repeatLoopsMax}x`;
      const ayahMaxStr = state.eachAyahLoopsMax === 0 ? '∞' : `${state.eachAyahLoopsMax}x`;
      let scopeDesc = '';
      if (state.repeatScope === 'juz') scopeDesc = `Juz ${state.repeatConfig.juz}`;
      else if (state.repeatScope === 'surah') scopeDesc = `Surah ${getChapter(state.repeatConfig.surah).name_simple}`;
      else if (state.repeatScope === 'pages') scopeDesc = `Page ${state.repeatConfig.pageStart}–${state.repeatConfig.pageEnd}`;
      else if (state.repeatScope === 'ayahs') scopeDesc = `Surah ${state.repeatConfig.ayahSurah} (${state.repeatConfig.ayahStart}–${state.repeatConfig.ayahEnd})`;

      shortLabel.textContent = state.eachAyahLoopsMax !== 1 ? `${ayahMaxStr}·${setMaxStr}` : setMaxStr;
      const ayahPart = (state.eachAyahLoopsMax === 0 || state.eachAyahLoopsMax > 1) ? ` · Ayah ${state.eachAyahLoopCurrent}/${ayahMaxStr}` : '';
      document.getElementById('repeatBannerText').textContent = `Repeating ${scopeDesc} · Set ${state.repeatLoopCurrent}/${setMaxStr}${ayahPart}`;
      banner.classList.remove('hidden');
    }

    async function buildAudioQueueFromRepeatScope() {
      const scope = state.repeatScope;
      const cfg = state.repeatConfig;

      if (scope === 'surah') {
        const chap = getChapter(cfg.surah);
        return [{ surah: chap.id, startAyah: 1, endAyah: chap.verses_count }];
      }

      if (scope === 'ayahs') {
        return [{ surah: Number(cfg.ayahSurah), startAyah: Number(cfg.ayahStart), endAyah: Number(cfg.ayahEnd) }];
      }

      if (scope === 'pages') {
        const pStart = Math.max(1, Math.min(604, Number(cfg.pageStart)));
        const pEnd = Math.max(pStart, Math.min(604, Number(cfg.pageEnd)));
        const map = new Map();
        for (let p = pStart; p <= pEnd; p++) {
          const verses = await fetchPageVerses(p, state.translationId);
          verses.forEach(v => {
            const [s, a] = v.verse_key.split(':').map(Number);
            if (!map.has(s)) map.set(s, { surah: s, startAyah: a, endAyah: a });
            else {
              const entry = map.get(s);
              entry.startAyah = Math.min(entry.startAyah, a);
              entry.endAyah = Math.max(entry.endAyah, a);
            }
          });
        }
        return Array.from(map.values());
      }

      if (scope === 'juz') {
        const juzObj = state.juzs.find(j => j.juz_number === Number(cfg.juz));
        if (juzObj && juzObj.verse_mapping) {
          return Object.entries(juzObj.verse_mapping).map(([sId, rangeStr]) => {
            const [sA, eA] = rangeStr.split('-').map(Number);
            return { surah: Number(sId), startAyah: sA, endAyah: eA || sA };
          }).sort((a, b) => a.surah - b.surah);
        }
        return [{ surah: 1, startAyah: 1, endAyah: 7 }];
      }

      return [{ surah: state.currentSurah, startAyah: 1, endAyah: getChapter(state.currentSurah).verses_count }];
    }

    async function loadAndPlaySegment(seg, targetAyah = null) {
      const rec = getSelectedReciter();
      if (!rec || !rec.server) {
        showNotice('Reciter audio stream is still loading or unavailable.', false);
        return;
      }

      const padded = String(seg.surah).padStart(3, '0');
      const mp3Url = `${rec.server}${padded}.mp3`;
      state.activeSurah = seg.surah;
      state.activeAyah = targetAyah || seg.startAyah;

      const sameSrc = audioEl.src === mp3Url;
      if (!sameSrc) {
        audioEl.src = mp3Url;
      }
      audioEl.playbackRate = state.playbackSpeed;

      // Wait for metadata if duration unknown
      if (!sameSrc) {
        await new Promise(resolve => {
          const onMeta = () => { audioEl.removeEventListener('loadedmetadata', onMeta); resolve(); };
          audioEl.addEventListener('loadedmetadata', onMeta);
          setTimeout(resolve, 2500);
        });
      }

      const timingRes = await fetchVerseTimings(seg.surah, rec.readId, audioEl.duration);
      state.currentSurahTimings = timingRes.timings;

      const startTiming = state.currentSurahTimings.find(t => t.ayah === state.activeAyah);
      safeSeek(startTiming ? startTiming.startSec : 0);

      setPlayerVisible(true);
      try {
        await audioEl.play();
        state.isPlaying = true;
      } catch (e) {
        state.isPlaying = false;
      }

      updatePlayPauseUI();
      highlightActiveVerseInDOM();
      updateRepeatBanner();
    }

    async function startContextPlayback(startSurah, startAyah) {
      if (state.repeatEnabled) {
        state.repeatLoopCurrent = 1;
        state.eachAyahLoopCurrent = 1;
        state.audioQueue = await buildAudioQueueFromRepeatScope();
        state.audioQueueIdx = 0;
        await loadAndPlaySegment(state.audioQueue[0]);
      } else {
        const chap = getChapter(startSurah);
        state.audioQueue = [{ surah: chap.id, startAyah: 1, endAyah: chap.verses_count }];
        state.audioQueueIdx = 0;
        await loadAndPlaySegment(state.audioQueue[0], startAyah || 1);
      }
    }

    async function advanceSegmentOrLoop() {
      if (state.audioQueueIdx + 1 < state.audioQueue.length) {
        state.audioQueueIdx++;
        await loadAndPlaySegment(state.audioQueue[state.audioQueueIdx]);
        return;
      }

      // End of queue reached
      if (state.repeatEnabled) {
        if (state.repeatLoopsMax === 0 || state.repeatLoopCurrent < state.repeatLoopsMax) {
          state.repeatLoopCurrent++;
          state.audioQueueIdx = 0;
          await loadAndPlaySegment(state.audioQueue[0]);
          return;
        }
      }

      if (!state.repeatEnabled) {
        const lastSeg = state.audioQueue[state.audioQueue.length - 1];
        const nextSurah = (lastSeg ? lastSeg.surah : state.activeSurah) + 1;
        if (nextSurah <= 114) {
          const chap = getChapter(nextSurah);
          state.currentSurah = nextSurah;
          if (chap.pages && chap.pages[0]) state.currentPage = chap.pages[0];
          await renderReadingView();
          state.audioQueue = [{ surah: nextSurah, startAyah: 1, endAyah: chap.verses_count }];
          state.audioQueueIdx = 0;
          await loadAndPlaySegment(state.audioQueue[0], 1);
          return;
        }
      }

      stopPlayback();
    }

    function stopPlayback() {
      audioEl.pause();
      audioEl.currentTime = 0;
      state.isPlaying = false;
      document.querySelectorAll('.active-word').forEach(el => el.classList.remove('active-word'));
      setPlayerVisible(false);
      updatePlayPauseUI();
      document.getElementById('audioSeekBar').value = 0;
      document.getElementById('audioCurrentTime').textContent = '0:00';
    }

    function jumpAyah(delta) {
      const timings = state.currentSurahTimings;
      if (!timings.length) return;
      const idx = timings.findIndex(t => t.ayah === state.activeAyah);
      const nextIdx = Math.max(0, Math.min(timings.length - 1, (idx === -1 ? 0 : idx) + delta));
      const target = timings[nextIdx];
      if (target) {
        state.activeAyah = target.ayah;
        audioEl.currentTime = target.startSec + 0.02;
        highlightActiveVerseInDOM();
      }
    }

    let isSeekingGuard = false;
    let seekGuardTimer = null;
    function safeSeek(sec) {
      isSeekingGuard = true;
      clearTimeout(seekGuardTimer);
      audioEl.currentTime = sec;
      seekGuardTimer = setTimeout(() => { isSeekingGuard = false; }, 300);
    }
    audioEl.addEventListener('seeked', () => {
      isSeekingGuard = false;
      clearTimeout(seekGuardTimer);
    });

    audioEl.addEventListener('timeupdate', () => {
      if (isSeekingGuard) return;
      const cur = audioEl.currentTime;
      const dur = audioEl.duration || 0;
      document.getElementById('audioCurrentTime').textContent = formatTime(cur);
      document.getElementById('audioDuration').textContent = formatTime(dur);
      if (dur > 0) {
        document.getElementById('audioSeekBar').value = (cur / dur) * 100;
      }

      // Update active ayah & check per-ayah repeat BEFORE advancing activeAyah
      const timings = state.currentSurahTimings;
      if (timings.length > 0) {
        const seg = state.audioQueue[state.audioQueueIdx];

        // 1) Per-ayah repeat ("Play each ayah") checked against current activeAyah BEFORE match updates it
        if (seg && state.isPlaying && state.repeatEnabled && (state.eachAyahLoopsMax === 0 || state.eachAyahLoopsMax > 1)) {
          const curTiming = timings.find(t => t.ayah === state.activeAyah);
          if (curTiming && cur >= curTiming.endSec - 0.15) {
            if (state.eachAyahLoopsMax === 0 || state.eachAyahLoopCurrent < state.eachAyahLoopsMax) {
              state.eachAyahLoopCurrent++;
              safeSeek(curTiming.startSec + 0.02);
              updateRepeatBanner();
              return;
            } else {
              state.eachAyahLoopCurrent = 1;
              if (state.activeAyah < seg.endAyah) {
                const nextTiming = timings.find(t => t.ayah === state.activeAyah + 1);
                if (nextTiming) {
                  state.activeAyah++;
                  if (cur < nextTiming.startSec || cur >= nextTiming.endSec) {
                    safeSeek(nextTiming.startSec + 0.02);
                  }
                  highlightActiveVerseInDOM();
                  updateRepeatBanner();
                  return;
                }
              } else {
                isSeekingGuard = true;
                audioEl.pause();
                advanceSegmentOrLoop();
                return;
              }
            }
          }
        }

        const match = timings.find(t => cur >= t.startSec && cur < t.endSec);
        if (match && match.ayah !== state.activeAyah) {
        state.activeAyah = match.ayah;
        state.lastAyah = match.ayah;
        savePrefs();
        highlightActiveVerseInDOM();
      }

        if (seg && state.isPlaying) {
          // 2) Set / range end ("Play set of ayaat")
          const endTiming = timings.find(t => t.ayah === seg.endAyah);
          if (endTiming && cur >= endTiming.endSec - 0.15) {
            state.eachAyahLoopCurrent = 1;
            isSeekingGuard = true;
            audioEl.pause();
            advanceSegmentOrLoop();
            return;
          }
          const curAyahT = timings.find(t => t.ayah === state.activeAyah);
          if (curAyahT) {
            highlightActiveWordInDOM(cur, curAyahT.startSec, curAyahT.endSec);
          }
        }
      }
    });

    audioEl.addEventListener('error', () => {
      if (!audioEl.src) return;
      state.isPlaying = false;
      updatePlayPauseUI();
      showToast('Audio could not be loaded for this reciter/ayah. Please try another reciter or check your connection.');
    });

    audioEl.addEventListener('ended', () => {
      if (!state.isPlaying) return;
      if (state.repeatEnabled && (state.eachAyahLoopsMax === 0 || state.eachAyahLoopCurrent < state.eachAyahLoopsMax)) {
        const curTiming = state.currentSurahTimings.find(t => t.ayah === state.activeAyah);
        if (curTiming) {
          state.eachAyahLoopCurrent++;
          safeSeek(curTiming.startSec + 0.02);
          audioEl.play().catch(() => {});
          updateRepeatBanner();
          return;
        }
      }
      state.eachAyahLoopCurrent = 1;
      advanceSegmentOrLoop();
    });

    // =========================================================================
    // 7. Repeat Modal Dynamic Inputs
    // =========================================================================
    // Reusable Auto-Suggest Dropdown Helper (same UX as Reciter auto-suggest)
    function attachAutoSuggest(inputEl, listEl, getItemsFn, onSelectFn) {
      function renderList(query) {
        const items = getItemsFn(query || '');
        listEl.innerHTML = items.slice(0, 60).map(it => `
          <button type="button" data-as-val="${String(it.value).replace(/"/g, '&quot;')}"
            class="as-item w-full text-left px-3 py-1.5 rounded-lg text-xs hover:opacity-80 flex items-center justify-between gap-2 ${it.active ? 'accent-soft-bg font-bold' : ''}">
            <span class="truncate">${it.label}</span>
            ${it.sub ? `<span class="text-[10px] text-mut shrink-0">${it.sub}</span>` : ''}
          </button>
        `).join('') || '<div class="px-3 py-1.5 text-xs text-mut">No matches</div>';
      }
      inputEl.addEventListener('focus', () => {
        inputEl.select();
        renderList('');
        listEl.classList.remove('hidden');
      });
      inputEl.addEventListener('input', (e) => {
        renderList(e.target.value);
        listEl.classList.remove('hidden');
      });
      listEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.as-item');
        if (!btn) return;
        listEl.classList.add('hidden');
        onSelectFn(btn.dataset.asVal);
      });
      document.addEventListener('click', (e) => {
        if (!e.target.closest(`#${inputEl.id}`) && !e.target.closest(`#${listEl.id}`)) {
          listEl.classList.add('hidden');
        }
      });
    }

    function renderScopeInputs() {
      const wrap = document.getElementById('scopeInputsWrap');
      const scope = state.repeatScope;
      const cfg = state.repeatConfig;

      const modalRepeatBtn = document.getElementById('modalRepeatOnOffBtn');
      if (modalRepeatBtn) {
        modalRepeatBtn.textContent = state.repeatEnabled ? 'Repeat: On' : 'Repeat: Off';
        modalRepeatBtn.className = `flex-1 py-2.5 rounded-xl border text-xs font-semibold ${state.repeatEnabled ? 'accent-bg' : 'muted-bg text-sec'}`;
      }

      document.querySelectorAll('.scope-btn').forEach(btn => {
        const active = btn.dataset.scope === scope;
        btn.className = `scope-btn py-2 px-3 rounded-xl border text-xs font-semibold ${active ? 'accent-bg' : 'text-sec'}`;
      });

      document.querySelectorAll('.set-loop-btn').forEach(btn => {
        const active = Number(btn.dataset.setloops) === state.repeatLoopsMax;
        btn.className = `set-loop-btn flex-1 py-1 rounded-lg border text-xs font-semibold ${active ? 'accent-bg' : 'text-sec'}`;
      });

      document.querySelectorAll('.ayah-loop-btn').forEach(btn => {
        const active = Number(btn.dataset.ayahloops) === state.eachAyahLoopsMax;
        btn.className = `ayah-loop-btn flex-1 py-1 rounded-lg border text-xs font-semibold ${active ? 'accent-bg' : 'text-sec'}`;
      });

      if (scope === 'juz') {
        wrap.innerHTML = `
          <div class="relative">
            <label for="cfgJuzInput" class="block font-semibold mb-1">Select Juz (1–30)</label>
            <input id="cfgJuzInput" type="text" autocomplete="off" value="Juz ${cfg.juz}" placeholder="Type Juz 1–30..."
              class="w-full px-3 py-2 rounded-lg surface-card border text-xs focus:outline-none" />
            <input id="cfgJuz" type="hidden" value="${cfg.juz}" />
            <div id="cfgJuzSuggest" class="hidden absolute left-0 right-0 top-full mt-1 max-h-44 overflow-y-auto surface-card border rounded-xl shadow-xl z-50 p-1 space-y-0.5"></div>
          </div>
        `;
        const jIn = document.getElementById('cfgJuzInput');
        const jHid = document.getElementById('cfgJuz');
        const jList = document.getElementById('cfgJuzSuggest');
        attachAutoSuggest(jIn, jList, (q) => {
          const ql = q.trim().toLowerCase();
          return Array.from({ length: 30 }, (_, i) => i + 1)
            .filter(n => !ql || `juz ${n}`.includes(ql) || String(n) === ql)
            .map(n => ({ value: n, label: `Juz ${n}`, sub: `Page ${JUZ_START_PAGES[n - 1]}`, active: n === Number(cfg.juz) }));
        }, (val) => {
          cfg.juz = Number(val);
          jHid.value = String(cfg.juz);
          jIn.value = `Juz ${cfg.juz}`;
        });
      } else if (scope === 'surah') {
        const curChap = getChapter(cfg.surah);
        wrap.innerHTML = `
          <div class="relative">
            <label for="cfgSurahInput" class="block font-semibold mb-1">Select Surah</label>
            <input id="cfgSurahInput" type="text" autocomplete="off" value="${curChap.id}. ${curChap.name_simple}" placeholder="Type Surah name or number..."
              class="w-full px-3 py-2 rounded-lg surface-card border text-xs focus:outline-none" />
            <input id="cfgSurah" type="hidden" value="${cfg.surah}" />
            <div id="cfgSurahSuggest" class="hidden absolute left-0 right-0 top-full mt-1 max-h-48 overflow-y-auto surface-card border rounded-xl shadow-xl z-50 p-1 space-y-0.5"></div>
          </div>
        `;
        const sIn = document.getElementById('cfgSurahInput');
        const sHid = document.getElementById('cfgSurah');
        const sList = document.getElementById('cfgSurahSuggest');
        attachAutoSuggest(sIn, sList, (q) => {
          const ql = q.trim().toLowerCase();
          return state.chapters
            .filter(c => !ql || c.name_simple.toLowerCase().includes(ql) || String(c.id).startsWith(ql))
            .map(c => ({ value: c.id, label: `${c.id}. ${c.name_simple}`, sub: `${c.verses_count} ayahs`, active: c.id === Number(cfg.surah) }));
        }, (val) => {
          cfg.surah = Number(val);
          const ch = getChapter(cfg.surah);
          sHid.value = String(cfg.surah);
          sIn.value = `${ch.id}. ${ch.name_simple}`;
        });
      } else if (scope === 'pages') {
        wrap.innerHTML = `
          <div class="grid grid-cols-2 gap-3">
            <div class="relative">
              <label for="cfgPageStart" class="block font-semibold mb-1">From Page (1–604)</label>
              <input id="cfgPageStart" type="number" min="1" max="604" value="${cfg.pageStart}" autocomplete="off" placeholder="1–604"
                class="w-full px-3 py-1.5 rounded-lg surface-card border text-xs focus:outline-none" />
              <div id="cfgPageStartSuggest" class="hidden absolute left-0 right-0 top-full mt-1 max-h-40 overflow-y-auto surface-card border rounded-xl shadow-xl z-50 p-1 space-y-0.5"></div>
            </div>
            <div class="relative">
              <label for="cfgPageEnd" class="block font-semibold mb-1">To Page (1–604)</label>
              <input id="cfgPageEnd" type="number" min="1" max="604" value="${cfg.pageEnd}" autocomplete="off" placeholder="1–604"
                class="w-full px-3 py-1.5 rounded-lg surface-card border text-xs focus:outline-none" />
              <div id="cfgPageEndSuggest" class="hidden absolute left-0 right-0 top-full mt-1 max-h-40 overflow-y-auto surface-card border rounded-xl shadow-xl z-50 p-1 space-y-0.5"></div>
            </div>
          </div>
        `;
        const pInS = document.getElementById('cfgPageStart');
        const pInE = document.getElementById('cfgPageEnd');
        const syncPages = () => {
          let sVal = Math.max(1, Math.min(604, parseInt(pInS.value, 10) || 1));
          let eVal = Math.max(sVal, Math.min(604, parseInt(pInE.value, 10) || sVal));
          cfg.pageStart = sVal; cfg.pageEnd = eVal;
          pInS.value = sVal; pInE.value = eVal;
        };
        pInS.addEventListener('change', syncPages);
        pInE.addEventListener('change', syncPages);
        attachAutoSuggest(pInS, document.getElementById('cfgPageStartSuggest'), (q) => {
          const ql = q.trim();
          const res = [];
          for (let p = 1; p <= 604; p++) {
            if (!ql || String(p).startsWith(ql)) res.push({ value: p, label: `Page ${p}`, active: p === Number(cfg.pageStart) });
          }
          return res;
        }, (val) => { pInS.value = val; syncPages(); });
        attachAutoSuggest(pInE, document.getElementById('cfgPageEndSuggest'), (q) => {
          const ql = q.trim();
          const minP = Number(cfg.pageStart) || 1;
          const res = [];
          for (let p = minP; p <= 604; p++) {
            if (!ql || String(p).startsWith(ql)) res.push({ value: p, label: `Page ${p}`, active: p === Number(cfg.pageEnd) });
          }
          return res;
        }, (val) => { pInE.value = val; syncPages(); });
      } else if (scope === 'ayahs') {
        const chap = getChapter(cfg.ayahSurah);
        const maxA = chap.verses_count || 7;
        cfg.ayahStart = Math.max(1, Math.min(maxA, Number(cfg.ayahStart) || 1));
        cfg.ayahEnd = Math.max(cfg.ayahStart, Math.min(maxA, Number(cfg.ayahEnd) || maxA));
        wrap.innerHTML = `
          <div class="space-y-2.5">
            <div class="relative">
              <label for="cfgAyahSurahInput" class="block font-semibold mb-1">Surah</label>
              <input id="cfgAyahSurahInput" type="text" autocomplete="off" value="${chap.id}. ${chap.name_simple}" placeholder="Type Surah name or number..."
                class="w-full px-3 py-1.5 rounded-lg surface-card border text-xs focus:outline-none" />
              <input id="cfgAyahSurah" type="hidden" value="${cfg.ayahSurah}" />
              <div id="cfgAyahSurahSuggest" class="hidden absolute left-0 right-0 top-full mt-1 max-h-44 overflow-y-auto surface-card border rounded-xl shadow-xl z-50 p-1 space-y-0.5"></div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div class="relative">
                <label for="cfgAyahStart" class="block font-semibold mb-1">From Ayah (1–${maxA})</label>
                <input id="cfgAyahStart" type="number" min="1" max="${maxA}" value="${cfg.ayahStart}" autocomplete="off"
                  class="w-full px-3 py-1.5 rounded-lg surface-card border text-xs focus:outline-none" />
                <div id="cfgAyahStartSuggest" class="hidden absolute left-0 right-0 top-full mt-1 max-h-40 overflow-y-auto surface-card border rounded-xl shadow-xl z-50 p-1 space-y-0.5"></div>
              </div>
              <div class="relative">
                <label for="cfgAyahEnd" class="block font-semibold mb-1">To Ayah (1–${maxA})</label>
                <input id="cfgAyahEnd" type="number" min="1" max="${maxA}" value="${cfg.ayahEnd}" autocomplete="off"
                  class="w-full px-3 py-1.5 rounded-lg surface-card border text-xs focus:outline-none" />
                <div id="cfgAyahEndSuggest" class="hidden absolute left-0 right-0 top-full mt-1 max-h-40 overflow-y-auto surface-card border rounded-xl shadow-xl z-50 p-1 space-y-0.5"></div>
              </div>
            </div>
          </div>
        `;
        const sIn = document.getElementById('cfgAyahSurahInput');
        const sHid = document.getElementById('cfgAyahSurah');
        const aInS = document.getElementById('cfgAyahStart');
        const aInE = document.getElementById('cfgAyahEnd');
        const syncAyahs = () => {
          let sVal = Math.max(1, Math.min(maxA, parseInt(aInS.value, 10) || 1));
          let eVal = Math.max(sVal, Math.min(maxA, parseInt(aInE.value, 10) || sVal));
          cfg.ayahStart = sVal; cfg.ayahEnd = eVal;
          aInS.value = sVal; aInE.value = eVal;
        };
        aInS.addEventListener('change', syncAyahs);
        aInE.addEventListener('change', syncAyahs);
        attachAutoSuggest(sIn, document.getElementById('cfgAyahSurahSuggest'), (q) => {
          const ql = q.trim().toLowerCase();
          return state.chapters
            .filter(c => !ql || c.name_simple.toLowerCase().includes(ql) || String(c.id).startsWith(ql))
            .map(c => ({ value: c.id, label: `${c.id}. ${c.name_simple}`, sub: `${c.verses_count} ayahs`, active: c.id === Number(cfg.ayahSurah) }));
        }, (val) => {
          cfg.ayahSurah = Number(val);
          cfg.ayahStart = 1;
          cfg.ayahEnd = getChapter(cfg.ayahSurah).verses_count || 7;
          sHid.value = String(cfg.ayahSurah);
          renderScopeInputs();
        });
        attachAutoSuggest(aInS, document.getElementById('cfgAyahStartSuggest'), (q) => {
          const ql = q.trim();
          const res = [];
          for (let a = 1; a <= maxA; a++) {
            if (!ql || String(a).startsWith(ql)) res.push({ value: a, label: `Ayah ${a}`, active: a === Number(cfg.ayahStart) });
          }
          return res;
        }, (val) => { aInS.value = val; syncAyahs(); });
        attachAutoSuggest(aInE, document.getElementById('cfgAyahEndSuggest'), (q) => {
          const ql = q.trim();
          const minA = Number(cfg.ayahStart) || 1;
          const res = [];
          for (let a = minA; a <= maxA; a++) {
            if (!ql || String(a).startsWith(ql)) res.push({ value: a, label: `Ayah ${a}`, active: a === Number(cfg.ayahEnd) });
          }
          return res;
        }, (val) => { aInE.value = val; syncAyahs(); });
      }
    }

    // =========================================================================
    // 8. Event Listeners
    // =========================================================================
    function bindEvents() {
      // Sidebar toggle (works on both desktop and mobile)
      const sidebar = document.getElementById('sidebarDrawer');
      const backdrop = document.getElementById('sidebarBackdrop');
      const toggleSidebar = (open) => {
        if (window.innerWidth >= 768) {
          if (open === undefined) state.sidebarVisibleDesktop = !state.sidebarVisibleDesktop;
          else state.sidebarVisibleDesktop = open;
          sidebar.classList.toggle('md:hidden', !state.sidebarVisibleDesktop);
        } else {
          if (open === undefined) open = sidebar.classList.contains('-translate-x-full');
          sidebar.classList.toggle('-translate-x-full', !open);
          backdrop.classList.toggle('hidden', !open);
        }
      };
      document.getElementById('toggleSidebarBtn').addEventListener('click', () => toggleSidebar());
      document.getElementById('closeSidebarBtn').addEventListener('click', () => toggleSidebar(false));
      backdrop.addEventListener('click', () => toggleSidebar(false));

      // Sidebar tabs & manual search inputs
      document.querySelectorAll('.nav-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          state.navTab = btn.dataset.navtab;
          document.getElementById('juzPageSearch').value = '';
          renderSidebar();
        });
      });
      document.getElementById('sidebarSearch').addEventListener('input', renderSidebar);
      document.getElementById('verseSearch').addEventListener('input', renderSidebar);
      document.getElementById('juzPageSearch').addEventListener('input', renderSidebar);

      // Enter key quick-jump in manual search inputs
      document.getElementById('verseSearch').addEventListener('keydown', async (e) => {
        if (e.key === 'Enter') {
          const v = parseInt(e.target.value, 10);
          const chap = getChapter(state.currentSurah);
          if (v >= 1 && v <= (chap.verses_count || 286)) {
            await jumpToSurahAyah(state.currentSurah, v);
          }
        }
      });
      document.getElementById('juzPageSearch').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const val = parseInt(e.target.value.replace(/\D/g, ''), 10);
          if (state.navTab === 'juz' && val >= 1 && val <= 30) {
            state.currentJuz = val;
            state.currentPage = JUZ_START_PAGES[val - 1] || 1;
            state.viewMode = 'page';
            state.revealedVerses.clear();
            renderReadingView();
          } else if (state.navTab === 'page' && val >= 1 && val <= 604) {
            state.currentPage = val;
            state.viewMode = 'page';
            state.revealedVerses.clear();
            renderReadingView();
          }
        }
      });

      // Mushaf Zoom Controls (-, 100%, +)
      function applyMushafZoom(newZoom) {
        state.mushafZoom = Math.max(75, Math.min(160, newZoom));
        updateHeaderControls();
        renderReadingView();
      }
      document.getElementById('mushafZoomOutBtn').addEventListener('click', () => applyMushafZoom(state.mushafZoom - 15));
      document.getElementById('mushafZoomResetBtn').addEventListener('click', () => applyMushafZoom(100));
      document.getElementById('mushafZoomInBtn').addEventListener('click', () => applyMushafZoom(state.mushafZoom + 15));

      // Copy Options Modal Listeners
      function closeCopyModal() {
        document.getElementById('copyOptionsModal').classList.add('hidden');
      }
      document.getElementById('closeCopyModalBtn').addEventListener('click', closeCopyModal);
      document.getElementById('cancelCopyModalBtn').addEventListener('click', closeCopyModal);
      document.getElementById('copyOptionsModal').addEventListener('click', (e) => {
        if (e.target.id === 'copyOptionsModal') closeCopyModal();
      });
      document.getElementById('confirmCopyModalBtn').addEventListener('click', () => {
        const data = window._pendingCopyVerse;
        if (!data) { closeCopyModal(); return; }
        const incAr = document.getElementById('copyOptArabic').checked;
        const incTr = document.getElementById('copyOptTranslation').checked;
        const incTranslator = document.getElementById('copyOptTranslator').checked;
        const incRef = document.getElementById('copyOptReference').checked;
        const parts = [];
        if (incAr && data.ar) parts.push(data.ar);
        if (incTr && data.tr) parts.push(data.tr);
        const [sNum, aNum] = (data.key || '1:1').split(':').map(Number);
        const chapName = getChapter(sNum).name_simple || `Surah ${sNum}`;
        const ref = `${chapName} ${sNum}:${aNum}`;
        if (incRef && incTranslator && data.translator) {
          parts.push(`${ref} - ${data.translator}`);
        } else if (incRef) {
          parts.push(ref);
        } else if (incTranslator && data.translator) {
          parts.push(data.translator);
        }
        if (!parts.length) { showToast('Select at least one option to copy'); return; }
        copyTextSafe(parts.join('\n\n')).then(() => {
          showToast(`Copied ${data.key} to clipboard`);
          closeCopyModal();
        });
      });

      // Hero Section: Search (English, Arabic, Transliteration), Voice, Surah List & Popular Modal
      document.getElementById('heroSurahListBtn').addEventListener('click', () => {
        state.navTab = 'surah';
        renderSidebar();
        // Toggle navigation drawer (show/hide)
        if (window.innerWidth >= 768) {
          toggleSidebar();
        } else {
          const sidebar = document.getElementById('sidebarDrawer');
          const isOpen = !sidebar.classList.contains('-translate-x-full');
          toggleSidebar(!isOpen);
        }
      });
      document.getElementById('heroPopularBtn').addEventListener('click', () => {
        document.getElementById('popularModal').classList.remove('hidden');
      });
      document.getElementById('closePopularModalBtn').addEventListener('click', () => {
        document.getElementById('popularModal').classList.add('hidden');
      });
      document.getElementById('popularModal').addEventListener('click', (e) => {
        if (e.target.id === 'popularModal') document.getElementById('popularModal').classList.add('hidden');
      });
      document.getElementById('popularList').addEventListener('click', async (e) => {
        const btn = e.target.closest('.popular-item');
        if (!btn) return;
        const sId = Number(btn.dataset.popSurah);
        const aNum = Number(btn.dataset.popAyah);
        const pNum = Number(btn.dataset.popPage);
        document.getElementById('popularModal').classList.add('hidden');
        state.viewMode = 'page';
        state.currentSurah = sId;
        state.currentPage = pNum;
        state.revealedVerses.clear();
        await renderReadingView();
        const key = `${sId}:${aNum}`;
        requestAnimationFrame(() => {
          const targetEl = document.querySelector(`[data-verse-key="${key}"]`);
          if (targetEl) {
            targetEl.classList.add('active-ayah');
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      });

      async function runHeroSearch() {
        const q = (document.getElementById('heroSearchInput').value || '').trim();
        const resultsEl = document.getElementById('heroSearchResults');
        if (!q) { resultsEl.classList.add('hidden'); return; }
        resultsEl.classList.remove('hidden');
        resultsEl.innerHTML = '<div class="px-3 py-2 text-xs text-mut">Searching Quran...</div>';

        const qLow = q.toLowerCase();
        const surahMatches = state.chapters.filter(c =>
          c.name_simple.toLowerCase().includes(qLow) ||
          (c.name_arabic && c.name_arabic.includes(q)) ||
          (c.translated_name?.name || '').toLowerCase().includes(qLow) ||
          String(c.id) === q
        ).slice(0, 5);

        let apiResults = [];
        try {
          const res = await fetch(`${QURAN_API}/search?q=${encodeURIComponent(q)}&size=12&language=en`);
          if (res.ok) {
            const json = await res.json();
            apiResults = json.search?.results || [];
          }
        } catch (err) { /* fallback to local surah matches */ }

        let rowsHtml = '';
        surahMatches.forEach(c => {
          rowsHtml += `
            <button type="button" data-search-surah="${c.id}" data-search-ayah="1" data-search-page="${c.pages ? c.pages[0] : 1}"
              class="hero-search-item w-full text-left px-3 py-2 rounded-xl hover:opacity-85 muted-bg flex items-center justify-between gap-2">
              <div>
                <span class="text-xs font-bold accent-text">Surah ${c.id}. ${c.name_simple}</span>
                <span class="text-[11px] text-mut ml-1.5">${c.translated_name?.name || ''}</span>
              </div>
              <span class="arabic-text text-base font-bold" style="line-height:1.2;">${c.name_arabic || ''}</span>
            </button>
          `;
        });
        apiResults.forEach(r => {
          const vKey = r.verse_key || '1:1';
          const [sId, aNum] = vKey.split(':').map(Number);
          const chap = getChapter(sId);
          const snippet = stripHtml(r.translations?.[0]?.text || r.highlighted || '');
          rowsHtml += `
            <button type="button" data-search-surah="${sId}" data-search-ayah="${aNum}"
              class="hero-search-item w-full text-left px-3 py-2 rounded-xl hover:opacity-85 border-b" style="border-color: var(--border-color);">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold accent-text">${chap.name_simple} ${vKey}</span>
                <span class="arabic-text text-sm truncate max-w-[60%]" dir="rtl">${r.text || ''}</span>
              </div>
              ${snippet ? `<div class="text-[11px] text-sec line-clamp-2 mt-0.5">${snippet}</div>` : ''}
            </button>
          `;
        });
        resultsEl.innerHTML = rowsHtml || '<div class="px-3 py-2 text-xs text-mut">No matching verses or surahs found.</div>';
      }

      document.getElementById('heroSearchBtn').addEventListener('click', runHeroSearch);
      document.getElementById('heroSearchInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') runHeroSearch();
      });
      document.getElementById('heroSearchResults').addEventListener('click', async (e) => {
        const item = e.target.closest('.hero-search-item');
        if (!item) return;
        const sId = Number(item.dataset.searchSurah);
        const aNum = Number(item.dataset.searchAyah) || 1;
        let pNum = Number(item.dataset.searchPage) || 0;
        document.getElementById('heroSearchResults').classList.add('hidden');
        if (!pNum) {
          const verses = await fetchChapterVerses(sId, state.translationId);
          const found = verses.find(v => v.verse_key === `${sId}:${aNum}`);
          pNum = found?.page_number || getChapter(sId).pages?.[0] || 1;
        }
        state.viewMode = 'verse';
        state.currentSurah = sId;
        state.currentPage = pNum;
        state.revealedVerses.clear();
        await renderReadingView();
        const key = `${sId}:${aNum}`;
        requestAnimationFrame(() => {
          const targetEl = document.querySelector(`article[data-verse-key="${key}"]`) || document.querySelector(`[data-verse-key="${key}"]`);
          if (targetEl) {
            targetEl.classList.add('active-ayah');
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      });

      // Voice Search
      let activeVoiceRec = null;
      const heroVoiceBtn = document.getElementById('heroVoiceBtn');
      function setVoiceListeningUI(isListening) {
        heroVoiceBtn.classList.toggle('accent-soft-bg', isListening);
        heroVoiceBtn.title = isListening ? 'Stop voice search' : 'Voice Search';
        heroVoiceBtn.setAttribute('aria-pressed', String(isListening));
      }
      heroVoiceBtn.addEventListener('click', () => {
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRec) {
          showToast('Voice search is not supported in this browser. Please type your search (works best in Chrome/Edge).');
          document.getElementById('heroSearchInput').focus();
          return;
        }
        if (!window.isSecureContext) {
          showToast('Voice search needs a secure context (HTTPS/localhost). Please type your search.');
          document.getElementById('heroSearchInput').focus();
          return;
        }
        // Toggle off if already listening
        if (activeVoiceRec) {
          try { activeVoiceRec.abort(); } catch (e) {}
          activeVoiceRec = null;
          setVoiceListeningUI(false);
          showToast('Voice search stopped.');
          return;
        }
        const rec = new SpeechRec();
        activeVoiceRec = rec;
        rec.lang = navigator.language || 'en-US';
        rec.interimResults = true;
        rec.maxAlternatives = 1;
        rec.continuous = false;
        setVoiceListeningUI(true);
        showToast('Listening... speak now (e.g. "Al Kahf", "Ayatul Kursi").');

        let lastInterim = '';
        rec.onresult = (ev) => {
          let finalText = '';
          let interim = '';
          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            const t = ev.results[i][0]?.transcript || '';
            if (ev.results[i].isFinal) finalText += t;
            else interim += t;
          }
          const text = (finalText || interim || '').trim();
          if (interim && !finalText) {
            lastInterim = interim;
            document.getElementById('heroSearchInput').value = interim.trim();
          }
          if (finalText) {
            document.getElementById('heroSearchInput').value = finalText.trim();
            runHeroSearch();
          }
        };
        rec.onerror = (e) => {
          const err = e?.error || '';
          activeVoiceRec = null;
          setVoiceListeningUI(false);
          if (err === 'aborted') return; // user toggled off
          if (err === 'not-allowed' || err === 'service-not-allowed') {
            showToast('Microphone permission blocked. Allow mic access for this site, then try again.');
          } else if (err === 'no-speech') {
            showToast('No speech detected. Please try again.');
          } else if (err === 'audio-capture') {
            showToast('No microphone was found. Please check your mic and try again.');
          } else if (err === 'network') {
            // Common in Brave/privacy-hardened browsers or when browser speech service is blocked
            showToast('Voice search could not reach the browser speech service. This can happen in Brave/privacy modes or when speech service is blocked. Please type your search, or try Chrome/Edge.');
          } else {
            showToast('Voice search unavailable right now. Please type your search.');
          }
          // Keep any interim text the user saw
          if (lastInterim && !document.getElementById('heroSearchInput').value) {
            document.getElementById('heroSearchInput').value = lastInterim.trim();
          }
          document.getElementById('heroSearchInput').focus();
        };
        rec.onend = () => {
          const wasActive = activeVoiceRec === rec;
          activeVoiceRec = null;
          setVoiceListeningUI(false);
          // If we only got interim text, run search with it
          const val = (document.getElementById('heroSearchInput').value || '').trim();
          if (wasActive && val && lastInterim && val === lastInterim.trim()) {
            runHeroSearch();
          }
        };
        try {
          rec.start();
        } catch (e) {
          activeVoiceRec = null;
          setVoiceListeningUI(false);
          showToast('Voice search could not start in this browser. Please type your search.');
          document.getElementById('heroSearchInput').focus();
        }
      });

      // Single Word Audio, Floating Mushaf Tooltip & Seek-to-Word
      function playSingleWordAudio(audioUrl, onEndCb) {
        if (!audioUrl) return;
        wordAudioEl.pause();
        wordAudioEl.src = audioUrl;
        wordAudioEl.load();
        wordAudioEl.onended = () => { if (onEndCb) onEndCb(); };
        wordAudioEl.play().catch(() => {});
      }

      let mushafTipTimer = null;
      function showMushafWordTooltip(el, text) {
        const tip = document.getElementById('mushafWordTip');
        if (!tip || !text) return;
        const rect = el.getBoundingClientRect();
        tip.textContent = text;
        tip.style.left = `${rect.left + rect.width / 2}px`;
        tip.style.top = `${Math.max(40, rect.top - 6)}px`;
        tip.classList.remove('hidden');
        clearTimeout(mushafTipTimer);
        mushafTipTimer = setTimeout(() => tip.classList.add('hidden'), 2600);
      }

      async function seekOrStartAtWord(surah, ayah, wordIdx) {
        const targetKey = `${surah}:${ayah}`;
        const computeWordFrac = () => {
          const nodes = Array.from(document.querySelectorAll(`[data-verse-key="${targetKey}"][data-word-index]`))
            .filter(n => Number(n.dataset.wordIndex) >= 0);
          if (!nodes.length || wordIdx < 0) return 0;
          const unique = [...new Set(nodes.map(n => Number(n.dataset.wordIndex)))].sort((a, b) => a - b);
          const weights = unique.map(idx => {
            const n = nodes.find(x => Number(x.dataset.wordIndex) === idx);
            return Math.max(2, Number(n?.dataset.wordLen) || 3);
          });
          const totalW = weights.reduce((acc, w) => acc + w, 0) || 1;
          let beforeW = 0;
          for (let i = 0; i < unique.length; i++) {
            if (unique[i] === wordIdx) break;
            beforeW += weights[i];
          }
          return Math.max(0, Math.min(0.95, beforeW / totalW));
        };

        const frac = computeWordFrac();
        if (state.activeSurah !== surah || !state.audioQueue.length) {
          await startContextPlayback(surah, ayah);
        } else {
          state.activeAyah = ayah;
          highlightActiveVerseInDOM();
        }
        const t = state.currentSurahTimings.find(item => item.ayah === ayah);
        if (t && t.endSec > t.startSec) {
          const targetSec = t.startSec + frac * (t.endSec - t.startSec);
          safeSeek(targetSec);
          if (audioEl.paused) audioEl.play().catch(() => {});
        }
      }

      // Minimize / Expand Player Controls
      function setPlayerMinimized(minimized) {
        const ftr = document.getElementById('audioPlayerFooter');
        ftr.classList.toggle('player-minimized', minimized);
        document.body.classList.toggle('player-minimized', minimized);
      }
      document.getElementById('minimizePlayerBtn').addEventListener('click', () => setPlayerMinimized(true));
      document.getElementById('expandPlayerBtn').addEventListener('click', () => setPlayerMinimized(false));
      document.getElementById('miniPlayPauseBtn').addEventListener('click', () => {
        document.getElementById('playPauseBtn').click();
      });
      document.getElementById('miniStopBtn').addEventListener('click', stopPlayback);

      // Surah Info Modal (Quran.com /info style)
      async function openSurahInfoModal(surahId) {
        const modal = document.getElementById('surahInfoModal');
        const chap = getChapter(surahId);
        document.getElementById('surahInfoTitle').textContent = `Surah ${chap.id}. ${chap.name_simple} (${chap.translated_name?.name || ''})`;
        const revPlace = chap.revelation_place ? (chap.revelation_place.charAt(0).toUpperCase() + chap.revelation_place.slice(1)) : 'Makki/Madani';
        const pagesStr = chap.pages ? `Pages ${chap.pages[0]}–${chap.pages[1]}` : '';
        document.getElementById('surahInfoMeta').textContent = `${revPlace} · ${chap.verses_count} Ayaat${pagesStr ? ' · ' + pagesStr : ''}`;
        const body = document.getElementById('surahInfoBody');
        body.innerHTML = '<div class="text-xs text-mut">Loading surah information...</div>';
        modal.classList.remove('hidden');
        try {
          const res = await fetch(`${QURAN_API}/chapters/${surahId}/info?language=en`);
          if (!res.ok) throw new Error('Info unavailable');
          const json = await res.json();
          const info = json.chapter_info || {};
          const shortTxt = info.short_text ? `<div class="p-3 rounded-xl muted-bg font-medium text-xs">${info.short_text}</div>` : '';
          const fullHtml = info.text ? `<div class="space-y-2 leading-relaxed text-sm">${info.text}</div>` : '<p class="text-xs text-mut">Detailed overview unavailable.</p>';
          body.innerHTML = shortTxt + fullHtml;
        } catch (err) {
          body.innerHTML = `<div class="p-3 rounded-xl muted-bg text-xs">Surah ${chap.name_simple} (${chap.name_arabic || ''}) has ${chap.verses_count} verses (${revPlace}).</div>`;
        }
      }
      document.getElementById('closeSurahInfoBtn').addEventListener('click', () => document.getElementById('surahInfoModal').classList.add('hidden'));
      document.getElementById('surahInfoModal').addEventListener('click', (e) => {
        if (e.target.id === 'surahInfoModal') document.getElementById('surahInfoModal').classList.add('hidden');
      });

      // QuranWBW-style Morphology Modal
      async function openMorphologyModal(loc, ar, tr, mn, fallbackData) {
        document.getElementById('morphWordLocBadge').textContent = loc;
        document.getElementById('morphArabicBig').textContent = ar;
        document.getElementById('morphTranslitBig').textContent = tr;
        document.getElementById('morphMeaningBig').textContent = mn;
        document.getElementById('morphologyModal').classList.remove('hidden');

        const map = await ensureQuranMorphology();
        const entry = map ? map.get(loc) : null;
        if (entry) {
          document.getElementById('morphSummaryBox').textContent = entry.summary;
          document.getElementById('morphRootVal').textContent = entry.root;
          document.getElementById('morphLemmaVal').textContent = entry.lemma;
          document.getElementById('morphPosVal').textContent = entry.pos;
          document.getElementById('morphGrammarVal').textContent = entry.grammar;
          document.getElementById('morphSegmentsVal').innerHTML = entry.segList.map(seg => `
            <div class="p-2 rounded-lg muted-bg border flex items-center justify-between gap-2" style="border-color: var(--border-color);">
              <div>
                <div class="font-semibold text-[11px]">${seg.role} · ${seg.pos}</div>
                ${seg.feats.length ? `<div class="text-[10px] text-mut mt-0.5">${seg.feats.join(' · ')}</div>` : ''}
              </div>
              <span class="arabic-text text-lg font-bold" style="line-height: 1.2;">${seg.form}</span>
            </div>
          `).join('');
        } else {
          document.getElementById('morphSummaryBox').textContent = `Word ${loc}: ${mn || ar}`;
          document.getElementById('morphRootVal').textContent = fallbackData.morphRoot || '—';
          document.getElementById('morphLemmaVal').textContent = '—';
          document.getElementById('morphPosVal').textContent = fallbackData.morphPos || '—';
          document.getElementById('morphSegmentsVal').textContent = fallbackData.morphSegments || '—';
          document.getElementById('morphGrammarVal').textContent = fallbackData.morphGrammar || '—';
        }
      }

      // Double-click on empty space toggles Focus Mode (Hide/Show all menus)
      document.addEventListener('dblclick', (e) => {
        if (window.getSelection && window.getSelection().toString().trim()) return;
        const blocked = e.target.closest('button, a, input, select, textarea, label, .ayah-inline, .wbw-word-btn, .ayah-word-btn, #mainHeader, #audioPlayerFooter, #sidebarDrawer, #studyToolbar, #wordInspector, #repeatBanner, #heroSection, #settingsModal, #morphologyModal, #tafseerModal, #copyOptionsModal, #popularModal, #surahInfoModal, #exitFocusModeBtn');
        if (blocked) return;
        setFocusMode(!document.body.classList.contains('focus-mode'));
      });

      // Focus Mode (Hide Menus & Player)
      function setFocusMode(enabled) {
        document.body.classList.toggle('focus-mode', enabled);
        document.getElementById('exitFocusModeBtn').classList.toggle('hidden', !enabled);
      }
      document.getElementById('toggleFocusModeBtn').addEventListener('click', () => {
        setFocusMode(!document.body.classList.contains('focus-mode'));
      });
      document.getElementById('exitFocusModeBtn').addEventListener('click', () => setFocusMode(false));

      // Keyboard shortcuts: Ctrl+K search, Esc exit focus mode, Left/Right arrows change Mushaf page
      document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          setFocusMode(false);
          toggleSidebar(true);
          const targetInput = state.navTab === 'surah'
            ? document.getElementById('sidebarSearch')
            : document.getElementById('juzPageSearch');
          targetInput.focus();
          targetInput.select();
          return;
        }
        if (e.key === 'Escape' && document.body.classList.contains('focus-mode')) {
          setFocusMode(false);
          return;
        }
        const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        const anyModalOpen = ['settingsModal', 'morphologyModal', 'tafseerModal'].some(id => !document.getElementById(id).classList.contains('hidden'));
        if (anyModalOpen) return;
        if (state.viewMode === 'page') {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            goPrev();
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            goNext();
          }
        }
      });

      // Touch swipe in RTL Mushaf mode: right-to-left (dx < 0) = Prev, left-to-right (dx > 0) = Next
      let swipeStartX = 0;
      let swipeStartY = 0;
      const readingEl = document.getElementById('readingContainer');
      readingEl.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        swipeStartX = e.touches[0].clientX;
        swipeStartY = e.touches[0].clientY;
      }, { passive: true });
      readingEl.addEventListener('touchend', (e) => {
        if (state.viewMode !== 'page' || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - swipeStartX;
        const dy = e.changedTouches[0].clientY - swipeStartY;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0) goPrev();
          else goNext();
        }
      }, { passive: true });

      async function jumpToSurahAyah(sId, ayahNum, opts = {}) {
        const pushUrl = opts.pushUrl !== false;
        state.currentSurah = sId;
        state.activeSurah = sId;
        state.activeAyah = ayahNum;
        state.lastAyah = { surah: sId, ayah: ayahNum };
        state.revealedVerses.clear();
        if (state.viewMode === 'page') {
          try {
            const verses = await fetchChapterVerses(sId, state.translationId);
            const found = verses.find(v => v.verse_key === `${sId}:${ayahNum}`);
            if (found && found.page_number) state.currentPage = found.page_number;
          } catch (e) {
            const chap = getChapter(sId);
            if (chap.pages && chap.pages[0]) state.currentPage = chap.pages[0];
          }
        }
        if (pushUrl) syncUrlForState(true);
        await renderReadingView();
        highlightActiveVerseInDOM();
        const el = document.querySelector(`[data-verse-key="${sId}:${ayahNum}"]`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (window.innerWidth < 768) toggleSidebar(false);
      }

      // Sidebar item delegation
      document.getElementById('sidebarList').addEventListener('click', async (e) => {
        const surahBtn = e.target.closest('.sidebar-surah-item');
        if (surahBtn) {
          const sId = Number(surahBtn.dataset.surahId);
          state.currentSurah = sId;
          state.activeSurah = sId;
          state.activeAyah = 1;
          const chap = getChapter(sId);
          if (chap.pages && chap.pages[0]) state.currentPage = chap.pages[0];
          state.revealedVerses.clear();
          await renderReadingView();
          return;
        }
        const verseBtn = e.target.closest('.sidebar-verse-item');
        if (verseBtn) {
          const sId = Number(verseBtn.dataset.jumpSurah);
          const aNum = Number(verseBtn.dataset.jumpAyah);
          await jumpToSurahAyah(sId, aNum);
          return;
        }
        const juzBtn = e.target.closest('.sidebar-juz-item');
        if (juzBtn) {
          const jNum = Number(juzBtn.dataset.juzNum);
          state.currentJuz = jNum;
          state.currentPage = JUZ_START_PAGES[jNum - 1] || 1;
          state.viewMode = 'page';
          state.revealedVerses.clear();
          syncUrlForState(true);
          renderReadingView();
          if (window.innerWidth < 768) toggleSidebar(false);
          return;
        }
        const pageBtn = e.target.closest('.sidebar-page-item');
        if (pageBtn) {
          state.currentPage = Number(pageBtn.dataset.pageNum);
          state.viewMode = 'page';
          state.revealedVerses.clear();
          syncUrlForState(true);
          renderReadingView();
          if (window.innerWidth < 768) toggleSidebar(false);
        }
      });

      // Goal mode buttons
      document.querySelectorAll('.goal-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.goal = btn.dataset.goal;
          if (state.goal === 'read') state.maskMode = 'none';
          updateHeaderControls();
          renderReadingView();
        });
      });

      // View mode buttons
      document.getElementById('mushafSingleBtn').addEventListener('click', () => {
        state.mushafScrollMode = 'single';
        renderReadingView();
      });
      document.getElementById('mushafContBtn').addEventListener('click', () => {
        state.mushafScrollMode = 'continuous';
        renderReadingView();
      });


      document.getElementById('viewModeToggleBtn').addEventListener('click', () => {
        state.viewMode = state.viewMode === 'page' ? 'verse' : 'page';
        if (state.viewMode === 'page') {
          state.mushafScrollMode = state.mushafScrollMode || 'single';
        }
        syncUrlForState(true);
        renderReadingView();
      });

      // Mask buttons & study helpers
      document.querySelectorAll('.mask-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.maskMode = btn.dataset.mask;
          state.revealedVerses.clear();
          savePrefs();
          renderReadingView();
        });
      });
      document.getElementById('toggleTransHideBtn').addEventListener('click', () => {
        state.hideTranslation = !state.hideTranslation;
        savePrefs();
        updateHeaderControls();
        renderReadingView();
      });
      document.getElementById('revealAllBtn').addEventListener('click', () => {
        document.querySelectorAll('[data-verse-key]').forEach(el => {
          const k = el.dataset.verseKey;
          if (k && k.includes(':')) state.revealedVerses.add(k);
        });
        renderReadingView();
      });
      document.getElementById('hideAllBtn').addEventListener('click', () => {
        state.revealedVerses.clear();
        renderReadingView();
      });

      document.querySelectorAll('.status-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const st = btn.dataset.status;
          const current = getPageStatus(state.currentPage);
          if (current === st) setPageStatus(state.currentPage, null);
          else setPageStatus(state.currentPage, st);
          saveProgress();
          updateHeaderControls();
          renderSidebar();
        });
      });

      // Pagination
      const goPrev = () => {
        if (state.viewMode === 'page' || state.mushafScrollMode === 'single') {
          if (state.currentPage > 1) { state.currentPage--; state.revealedVerses.clear(); syncUrlForState(true); renderReadingView(); }
        } else {
          if (state.currentSurah > 1) { state.currentSurah--; state.revealedVerses.clear(); renderReadingView(); }
        }
      };
      const goNext = () => {
        if (state.viewMode === 'page' || state.mushafScrollMode === 'single') {
          if (state.currentPage < 604) { state.currentPage++; state.revealedVerses.clear(); syncUrlForState(true); renderReadingView(); }
        } else {
          if (state.currentSurah < 114) { state.currentSurah++; state.revealedVerses.clear(); renderReadingView(); }
        }
      };
      window.__goPrevPage = goPrev;
      window.__goNextPage = goNext;
      document.getElementById('prevUnitBtn').addEventListener('click', goPrev);
      document.getElementById('prevUnitBottomBtn').addEventListener('click', goPrev);
      document.getElementById('nextUnitBtn').addEventListener('click', goNext);
      document.getElementById('nextUnitBottomBtn').addEventListener('click', goNext);
      document.getElementById('retryLoadBtn').addEventListener('click', renderReadingView);

      // WBW top-bar toggle
      document.getElementById('wbwToggleBtn').addEventListener('click', () => {
        state.wordByWord = !state.wordByWord;
        if (state.wordByWord) state.viewMode = 'verse';
        updateHeaderControls();
        renderReadingView();
      });

      document.getElementById('closeWordInspectorBtn').addEventListener('click', () => {
        document.getElementById('wordInspector').classList.add('hidden');
      });
      document.getElementById('replayWordBtn').addEventListener('click', () => {
        if (lastInspectedWord && lastInspectedWord.audio) {
          wordAudioEl.src = lastInspectedWord.audio;
          wordAudioEl.play().catch(() => {});
        }
      });

      function copyTextSafe(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
        }
        return Promise.resolve(fallbackCopy(text));
      }
      function fallbackCopy(text) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
      }

      // Reading container clicks (word play, copy, share, reveal, ayah play)
      document.getElementById('readingContainer').addEventListener('click', async (e) => {
        const pageNavBtn = e.target.closest('.js-page-nav-btn');
        if (pageNavBtn) {
          e.preventDefault();
          e.stopPropagation();
          if (pageNavBtn.dataset.pageNav === 'next') window.__goNextPage?.();
          if (pageNavBtn.dataset.pageNav === 'prev') window.__goPrevPage?.();
          return;
        }
        const surahInfoBtn = e.target.closest('.surah-info-btn');
        if (surahInfoBtn) {
          e.stopPropagation();
          openSurahInfoModal(Number(surahInfoBtn.dataset.surahInfo));
          return;
        }

        const infoBtn = e.target.closest('.wbw-info-btn');
        if (infoBtn) {
          e.stopPropagation();
          const loc = infoBtn.dataset.morphLoc;
          const ar = infoBtn.dataset.morphArabic;
          const tr = infoBtn.dataset.morphTranslit;
          const mn = infoBtn.dataset.morphMeaning;
          lastInspectedWord = { audio: infoBtn.dataset.morphAudio };
          await openMorphologyModal(loc, ar, tr, mn, infoBtn.dataset);
          return;
        }

        const tafseerBtn = e.target.closest('.wbw-tafseer-btn');
        if (tafseerBtn) {
          e.stopPropagation();
          openTafseerModal(tafseerBtn.dataset.tafseerVerse);
          return;
        }

        const wordBtn = e.target.closest('.wbw-word-btn, .ayah-word-btn');
        if (wordBtn) {
          const audioUrl = wordBtn.dataset.wordAudio;
          document.querySelectorAll('.wbw-word-btn').forEach(b => b.style.borderColor = 'var(--border-color)');
          document.querySelectorAll('.ayah-word-wrap.show-tip').forEach(w => w.classList.remove('show-tip'));
          if (wordBtn.classList.contains('wbw-word-btn')) {
            wordBtn.style.borderColor = 'var(--accent)';
            playSingleWordAudio(audioUrl);
          } else {
            // Ayah by Ayah mode: always show translation tooltip on top
            const wrap = wordBtn.closest('.ayah-word-wrap');
            if (wrap) wrap.classList.add('show-tip');
            // Only play word audio if main audio is NOT playing
            if (!state.isPlaying) {
              document.querySelectorAll('.active-word').forEach(el => el.classList.remove('active-word'));
              wordBtn.classList.add('active-word');
              playSingleWordAudio(audioUrl, () => {
                if (!state.isPlaying) wordBtn.classList.remove('active-word');
              });
            }
          }
          return;
        }

        const copyBtn = e.target.closest('.copy-verse-btn');
        if (copyBtn) {
          const key = copyBtn.dataset.copyVerse;
          const card = copyBtn.closest('article');
          const ar = card?.dataset?.arabic || card?.querySelector('.arabic-text')?.textContent?.trim() || '';
          const tr = card?.dataset?.translation || card?.querySelector('.translation-block > div')?.textContent?.trim() || '';
          window._pendingCopyVerse = { key, ar, tr, translator: TRANSLATIONS[state.translationId] || '' };
          document.getElementById('copyModalVerseKey').textContent = key;
          document.getElementById('copyOptionsModal').classList.remove('hidden');
          return;
        }

        const shareBtn = e.target.closest('.share-verse-btn');
        if (shareBtn) {
          const key = shareBtn.dataset.shareVerse;
          const card = shareBtn.closest('article');
          const ar = card?.dataset?.arabic || card?.querySelector('.arabic-text')?.textContent?.trim() || '';
          const tr = card?.dataset?.translation || card?.querySelector('.translation-block > div')?.textContent?.trim() || '';
          const [sNum, aNum] = key.split(':').map(Number);
          const chapName = getChapter(sNum).name_simple || `Surah ${sNum}`;
          const ref = `${chapName} ${sNum}:${aNum}`;
          const translator = TRANSLATIONS[state.translationId] || '';
          const payload = `${ar}\n\n${tr}\n\n${ref}${translator ? ' - ' + translator : ''}`.trim();
          if (navigator.share) {
            navigator.share({ title: `Quran ${key}`, text: payload }).catch(() => {});
          } else {
            copyTextSafe(payload).then(() => showToast(`Verse ${key} copied for sharing`));
          }
          return;
        }

        const playBtn = e.target.closest('.play-verse-btn');
        if (playBtn) {
          const [s, a] = playBtn.dataset.playVerse.split(':').map(Number);
          if (state.repeatEnabled) {
            if (!state.audioQueue.length) state.audioQueue = await buildAudioQueueFromRepeatScope();
            const qIdx = state.audioQueue.findIndex(seg => seg.surah === s && a >= seg.startAyah && a <= seg.endAyah);
            if (qIdx !== -1) {
              state.audioQueueIdx = qIdx;
              state.eachAyahLoopCurrent = 1;
              await loadAndPlaySegment(state.audioQueue[qIdx], a);
              return;
            }
          }
          state.repeatEnabled = false;
          resetRepeatLoopsToDefault();
          updateRepeatBanner();
          startContextPlayback(s, a);
          return;
        }
        const revealBtn = e.target.closest('.reveal-btn');
        if (revealBtn) {
          const key = revealBtn.dataset.revealKey;
          if (state.revealedVerses.has(key)) state.revealedVerses.delete(key);
          else state.revealedVerses.add(key);
          renderReadingView();
          return;
        }

        // In memorize/revise mode, tapping the verse card (outside controls) toggles reveal
        if (state.maskMode !== 'none') {
          const card = e.target.closest('article.ayah-card[data-verse-key]');
          if (card && !e.target.closest('button,a,input,select,textarea,.wbw-word-btn,.ayah-word-btn')) {
            const key = card.dataset.verseKey;
            if (state.revealedVerses.has(key)) state.revealedVerses.delete(key);
            else state.revealedVerses.add(key);
            renderReadingView();
            return;
          }
        }
        const openAyahBtn = e.target.closest('[data-open-ayah]');
        if (openAyahBtn) {
          e.stopPropagation();
          const key = openAyahBtn.dataset.openAyah;
          const openPage = Number(openAyahBtn.dataset.openPage) || state.currentPage;
          const [s] = key.split(':').map(Number);
          state.viewMode = 'verse';
          state.currentSurah = s;
          state.currentPage = openPage;
          state.revealedVerses.clear();
          await renderReadingView();
          requestAnimationFrame(() => {
            const targetCard = document.querySelector(`article[data-verse-key="${key}"]`);
            if (targetCard) targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
          });
          return;
        }

        const inlineAyah = e.target.closest('.ayah-inline');
        if (inlineAyah) {
          const key = inlineAyah.dataset.verseKey;
          if (state.maskMode !== 'none') {
            if (state.revealedVerses.has(key)) state.revealedVerses.delete(key);
            else state.revealedVerses.add(key);
            renderReadingView();
            return;
          }
          const [s, a] = key.split(':').map(Number);
          const wordIdx = Number(inlineAyah.dataset.wordIndex);
          const wordAudio = inlineAyah.dataset.wordAudio;
          const wordMeaning = inlineAyah.dataset.wordMeaning;

          if (state.isPlaying) {
            // While audio is playing, jump to that word & continue playing
            await seekOrStartAtWord(s, a, wordIdx);
          } else {
            // Audio not playing: read ONLY that word and show translation on top
            if (wordAudio) playSingleWordAudio(wordAudio);
            if (wordMeaning) showMushafWordTooltip(inlineAyah, wordMeaning);
          }
        }
      });

      // Play Current Context Button ("Play From Page #" continues seamlessly across pages)
      document.getElementById('playCurrentContextBtn').addEventListener('click', async () => {
        if (state.viewMode === 'page' || state.mushafScrollMode === 'single') {
          const verses = await fetchPageVerses(state.currentPage, state.translationId);
          if (verses.length > 0) {
            const [s, a] = verses[0].verse_key.split(':').map(Number);
            state.repeatEnabled = false;
            resetRepeatLoopsToDefault();
            updateRepeatBanner();
            await startContextPlayback(s, a);
          }
        } else {
          state.repeatEnabled = false;
          resetRepeatLoopsToDefault();
          updateRepeatBanner();
          await startContextPlayback(state.currentSurah, 1);
        }
      });

      // Audio Player Controls
      document.getElementById('playPauseBtn').addEventListener('click', async () => {
        if (state.isPlaying) {
          audioEl.pause();
          state.isPlaying = false;
          updatePlayPauseUI();
        } else {
          if (!audioEl.src) {
            await startContextPlayback(state.currentSurah, 1);
          } else {
            try {
              await audioEl.play();
              state.isPlaying = true;
              updatePlayPauseUI();
            } catch (e) { /* ignore */ }
          }
        }
      });

      document.getElementById('stopAudioBtn').addEventListener('click', stopPlayback);
      document.getElementById('rewind10Btn').addEventListener('click', () => {
        if (audioEl.src) audioEl.currentTime = Math.max(0, audioEl.currentTime - 10);
      });
      document.getElementById('forward10Btn').addEventListener('click', () => {
        if (audioEl.src && audioEl.duration) audioEl.currentTime = Math.min(audioEl.duration, audioEl.currentTime + 10);
      });
      document.getElementById('prevAyahBtn').addEventListener('click', () => jumpAyah(-1));
      document.getElementById('nextAyahBtn').addEventListener('click', () => jumpAyah(1));

      document.getElementById('audioSeekBar').addEventListener('input', (e) => {
        if (audioEl.duration) {
          audioEl.currentTime = (Number(e.target.value) / 100) * audioEl.duration;
        }
      });

      // Speed Menu (YouTube style)
      const speedMenu = document.getElementById('speedMenu');
      document.getElementById('speedBtn').addEventListener('click', (e) => {
        e.stopPropagation();
        speedMenu.classList.toggle('hidden');
      });
      document.addEventListener('click', () => speedMenu.classList.add('hidden'));
      function setPlaybackSpeed(val) {
        const clamped = Math.round(Math.max(0.2, Math.min(3.0, val)) * 100) / 100;
        state.playbackSpeed = clamped;
        audioEl.playbackRate = clamped;
        document.getElementById('speedBtn').textContent = `${clamped}x`;
        document.querySelectorAll('.speed-opt').forEach(o => {
          const match = Number(o.dataset.speed) === clamped;
          o.classList.toggle('font-bold', match);
          o.classList.toggle('accent-text', match);
        });
      }
      document.querySelectorAll('.speed-opt').forEach(btn => {
        btn.addEventListener('click', () => {
          setPlaybackSpeed(Number(btn.dataset.speed));
          speedMenu.classList.add('hidden');
        });
      });
      document.getElementById('speedSlowerBtn').addEventListener('click', (e) => {
        e.stopPropagation();
        setPlaybackSpeed(state.playbackSpeed - 0.1);
      });
      document.getElementById('speedFasterBtn').addEventListener('click', (e) => {
        e.stopPropagation();
        setPlaybackSpeed(state.playbackSpeed + 0.1);
      });

      // Unified Settings Modal ("Audio" & "Reader" tabs)
      const settingsModal = document.getElementById('settingsModal');
      let draftSettings = {};
      let activeSettingsTab = 'audio';

      function switchSettingsTab(tab) {
        activeSettingsTab = tab;
        document.querySelectorAll('.settings-tab').forEach(btn => {
          const active = btn.dataset.settingstab === tab;
          btn.className = `settings-tab px-4 py-1.5 rounded-lg text-xs font-bold transition ${active ? 'accent-bg shadow-sm' : 'text-sec'}`;
        });
        document.getElementById('settingsAudioTab').classList.toggle('hidden', tab !== 'audio');
        document.getElementById('settingsReaderTab').classList.toggle('hidden', tab !== 'reader');
      }

      function openUnifiedModal(defaultTab = 'reader') {
        draftSettings = {
          selectedReciterKey: state.selectedReciterKey,
          translationId: state.translationId,
          theme: state.theme,
          fontLevel: state.fontLevel,
          transFontLevel: state.transFontLevel,
          wordByWord: state.wordByWord
        };
        const curRec = getSelectedReciter();
        document.getElementById('reciterSearchInput').value = curRec ? curRec.display : '';
        document.getElementById('reciterSuggestList').classList.add('hidden');
        document.getElementById('translationSelect').value = String(draftSettings.translationId);
        document.getElementById('fontSizeRange').value = draftSettings.fontLevel;
        document.getElementById('fontSizeVal').textContent = String(draftSettings.fontLevel);
        document.getElementById('transFontSizeRange').value = draftSettings.transFontLevel;
        document.getElementById('transFontSizeVal').textContent = String(draftSettings.transFontLevel);
        document.getElementById('wbwSettingsCheckbox').checked = draftSettings.wordByWord;
        document.querySelectorAll('.theme-opt-btn').forEach(btn => {
          btn.style.outline = btn.dataset.themeOpt === draftSettings.theme ? '2px solid var(--accent)' : 'none';
        });

        state.repeatConfig.juz = state.currentJuz;
        state.repeatConfig.surah = state.currentSurah;
        state.repeatConfig.pageStart = state.currentPage;
        state.repeatConfig.pageEnd = state.currentPage;
        state.repeatConfig.ayahSurah = state.currentSurah;
        // Auto-select repeat scope based on current reading mode
        if (defaultTab === 'audio') {
          if (state.viewMode === 'page') {
            state.repeatScope = 'pages';
          } else {
            state.repeatScope = 'ayahs';
            // Prefill ayah range from currently visible/active ayah
            const chap = getChapter(state.currentSurah);
            const startA = state.activeAyah || state.lastAyah || 1;
            state.repeatConfig.ayahSurah = state.currentSurah;
            state.repeatConfig.ayahStart = Math.max(1, Math.min(chap.verses_count || 286, startA));
            state.repeatConfig.ayahEnd = Math.max(state.repeatConfig.ayahStart, Math.min(chap.verses_count || 286, startA + 4));
          }
        }
        renderScopeInputs();
        switchSettingsTab(defaultTab);
        settingsModal.classList.remove('hidden');
      }

      document.querySelectorAll('.settings-tab').forEach(btn => {
        btn.addEventListener('click', () => switchSettingsTab(btn.dataset.settingstab));
      });
      document.getElementById('openSettingsBtn').addEventListener('click', () => openUnifiedModal('reader'));
      document.getElementById('editRepeatBannerBtn').addEventListener('click', () => openUnifiedModal('audio'));
      document.getElementById('repeatToggleBtn').addEventListener('click', () => openUnifiedModal('audio'));
      document.getElementById('closeSettingsBtn').addEventListener('click', () => settingsModal.classList.add('hidden'));
      document.getElementById('cancelSettingsBtn').addEventListener('click', () => settingsModal.classList.add('hidden'));
      settingsModal.addEventListener('click', (e) => { if (e.target === settingsModal) settingsModal.classList.add('hidden'); });

      const recInput = document.getElementById('reciterSearchInput');
      const recList = document.getElementById('reciterSuggestList');
      recInput.addEventListener('focus', () => {
        recInput.select();
        renderReciterSelect('');
        recList.classList.remove('hidden');
      });
      recInput.addEventListener('input', (e) => {
        renderReciterSelect(e.target.value);
        recList.classList.remove('hidden');
      });
      recList.addEventListener('click', (e) => {
        const btn = e.target.closest('.reciter-suggest-item');
        if (!btn) return;
        state.selectedReciterKey = btn.dataset.reciterKey;
        draftSettings.selectedReciterKey = btn.dataset.reciterKey;
        const rec = getSelectedReciter();
        recInput.value = rec ? rec.display : '';
        recList.classList.add('hidden');
        document.getElementById('playerReciterName').textContent = rec ? rec.display : '';
        savePrefs();
        if (state.isPlaying) startContextPlayback(state.activeSurah, state.activeAyah);
      });
      document.addEventListener('click', (e) => {
        if (!e.target.closest('#reciterSearchInput') && !e.target.closest('#reciterSuggestList')) {
          recList.classList.add('hidden');
        }
      });
      document.getElementById('translationSelect').addEventListener('change', (e) => {
        draftSettings.translationId = Number(e.target.value);
      });
      document.querySelectorAll('.theme-opt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          draftSettings.theme = btn.dataset.themeOpt;
          document.querySelectorAll('.theme-opt-btn').forEach(b => {
            b.style.outline = b.dataset.themeOpt === draftSettings.theme ? '2px solid var(--accent)' : 'none';
          });
        });
      });
      document.getElementById('fontSizeRange').addEventListener('input', (e) => {
        draftSettings.fontLevel = Number(e.target.value);
        document.getElementById('fontSizeVal').textContent = String(draftSettings.fontLevel);
      });
      document.getElementById('transFontSizeRange').addEventListener('input', (e) => {
        draftSettings.transFontLevel = Number(e.target.value);
        document.getElementById('transFontSizeVal').textContent = String(draftSettings.transFontLevel);
      });
      document.getElementById('wbwSettingsCheckbox').addEventListener('change', (e) => {
        draftSettings.wordByWord = e.target.checked;
      });

      document.getElementById('saveSettingsBtn').addEventListener('click', () => {
        state.translationId = draftSettings.translationId;
        state.theme = draftSettings.theme;
        state.fontLevel = draftSettings.fontLevel;
        state.transFontLevel = draftSettings.transFontLevel;
        state.wordByWord = draftSettings.wordByWord;
        if (state.wordByWord) state.viewMode = 'verse';

        applyThemeAndTypography();
        updateHeaderControls();
        savePrefs();
        settingsModal.classList.add('hidden');
        renderReadingView();
        showToast('Settings saved');
      });

      document.querySelectorAll('.scope-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.repeatScope = btn.dataset.scope;
          renderScopeInputs();
        });
      });

      document.querySelectorAll('.set-loop-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.repeatLoopsMax = Number(btn.dataset.setloops);
          document.getElementById('manualSetLoopsInput').value = '';
          renderScopeInputs();
        });
      });
      function resetRepeatLoopsToDefault() {
        state.repeatLoopsMax = 1;
        state.eachAyahLoopsMax = 1;
        state.repeatLoopCurrent = 1;
        state.eachAyahLoopCurrent = 1;
        const manSetEl = document.getElementById('manualSetLoopsInput');
        const manAyahEl = document.getElementById('manualAyahLoopsInput');
        if (manSetEl) manSetEl.value = '';
        if (manAyahEl) manAyahEl.value = '';
      }

      document.getElementById('manualSetLoopsInput').addEventListener('input', (e) => {
        const raw = e.target.value.trim();
        const val = parseInt(raw, 10);
        if (raw === '' || isNaN(val) || val < 1) {
          state.repeatLoopsMax = 1;
          document.querySelectorAll('.set-loop-btn').forEach(b => {
            const active = Number(b.dataset.setloops) === 1;
            b.className = `set-loop-btn flex-1 py-1 rounded-lg border text-xs font-semibold ${active ? 'accent-bg' : 'text-sec'}`;
          });
        } else {
          state.repeatLoopsMax = val;
          document.querySelectorAll('.set-loop-btn').forEach(b => {
            b.className = 'set-loop-btn flex-1 py-1 rounded-lg border text-xs font-semibold text-sec';
          });
        }
      });

      document.querySelectorAll('.ayah-loop-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.eachAyahLoopsMax = Number(btn.dataset.ayahloops);
          document.getElementById('manualAyahLoopsInput').value = '';
          renderScopeInputs();
        });
      });
      document.getElementById('manualAyahLoopsInput').addEventListener('input', (e) => {
        const raw = e.target.value.trim();
        const val = parseInt(raw, 10);
        if (raw === '' || isNaN(val) || val < 1) {
          state.eachAyahLoopsMax = 1;
          document.querySelectorAll('.ayah-loop-btn').forEach(b => {
            const active = Number(b.dataset.ayahloops) === 1;
            b.className = `ayah-loop-btn flex-1 py-1 rounded-lg border text-xs font-semibold ${active ? 'accent-bg' : 'text-sec'}`;
          });
        } else {
          state.eachAyahLoopsMax = val;
          document.querySelectorAll('.ayah-loop-btn').forEach(b => {
            b.className = 'ayah-loop-btn flex-1 py-1 rounded-lg border text-xs font-semibold text-sec';
          });
        }
      });

      document.getElementById('modalRepeatOnOffBtn').addEventListener('click', () => {
        state.repeatEnabled = !state.repeatEnabled;
        if (!state.repeatEnabled) {
          resetRepeatLoopsToDefault();
        }
        updateRepeatBanner();
        renderScopeInputs();
      });


      document.getElementById('applyRepeatPlayBtn').addEventListener('click', async () => {
        const rawSet = document.getElementById('manualSetLoopsInput').value.trim();
        if (rawSet !== '') {
          const manSet = parseInt(rawSet, 10);
          state.repeatLoopsMax = manSet >= 1 ? manSet : 1;
        }
        const rawAyah = document.getElementById('manualAyahLoopsInput').value.trim();
        if (rawAyah !== '') {
          const manAyah = parseInt(rawAyah, 10);
          state.eachAyahLoopsMax = manAyah >= 1 ? manAyah : 1;
        }
        if (state.repeatScope === 'juz') {
          state.repeatConfig.juz = Number(document.getElementById('cfgJuz').value);
        } else if (state.repeatScope === 'surah') {
          state.repeatConfig.surah = Number(document.getElementById('cfgSurah').value);
        } else if (state.repeatScope === 'pages') {
          state.repeatConfig.pageStart = Math.max(1, Math.min(604, Number(document.getElementById('cfgPageStart').value) || 1));
          state.repeatConfig.pageEnd = Math.max(state.repeatConfig.pageStart, Math.min(604, Number(document.getElementById('cfgPageEnd').value) || state.repeatConfig.pageStart));
        } else if (state.repeatScope === 'ayahs') {
          state.repeatConfig.ayahSurah = Number(document.getElementById('cfgAyahSurah').value);
          state.repeatConfig.ayahStart = Number(document.getElementById('cfgAyahStart').value);
          state.repeatConfig.ayahEnd = Number(document.getElementById('cfgAyahEnd').value);
        }
        state.repeatEnabled = true;
        state.repeatLoopCurrent = 1;
        state.eachAyahLoopCurrent = 1;
        updateRepeatBanner();
        settingsModal.classList.add('hidden');
        await startContextPlayback(state.currentSurah, 1);
      });

      // Morphology Modal handlers
      const morphModal = document.getElementById('morphologyModal');
      document.getElementById('closeMorphModalBtn').addEventListener('click', () => morphModal.classList.add('hidden'));
      morphModal.addEventListener('click', (e) => { if (e.target === morphModal) morphModal.classList.add('hidden'); });
      document.getElementById('morphPlayAudioBtn').addEventListener('click', () => {
        if (lastInspectedWord && lastInspectedWord.audio) {
          wordAudioEl.src = lastInspectedWord.audio;
          wordAudioEl.play().catch(() => {});
        }
      });

      // Tafseer Modal handlers (Ibn Kathir 169, Jalalain 74, Ma'arif al-Qur'an 168)
      const tafseerModal = document.getElementById('tafseerModal');
      let activeTafseerVerse = '1:1';
      let activeTafseerId = '169';

      async function loadTafseerContent() {
        const body = document.getElementById('tafseerBody');
        body.innerHTML = '<div class="text-mut text-xs">Loading tafseer...</div>';
        document.querySelectorAll('.tafsir-tab').forEach(btn => {
          const active = btn.dataset.tafsir === activeTafseerId;
          btn.className = `tafsir-tab flex-1 py-1.5 rounded-lg text-xs font-semibold ${active ? 'accent-bg shadow-sm' : 'text-sec'}`;
        });
        try {
          const res = await fetch(`${QURAN_API}/tafsirs/${activeTafseerId}/by_ayah/${activeTafseerVerse}`);
          if (!res.ok) throw new Error('Tafsir fetch failed');
          const json = await res.json();
          const htmlText = json.tafsir?.text || '';
          body.innerHTML = htmlText || '<div class="text-mut italic">No commentary available for this verse in this edition.</div>';
        } catch (err) {
          body.innerHTML = '<div class="text-mut italic">Could not load live tafseer right now. Please check your internet connection.</div>';
        }
      }

      window.openTafseerModal = (verseKey) => {
        activeTafseerVerse = verseKey;
        document.getElementById('tafseerVerseKey').textContent = verseKey;
        tafseerModal.classList.remove('hidden');
        loadTafseerContent();
      };

      document.querySelectorAll('.tafsir-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          activeTafseerId = btn.dataset.tafsir;
          loadTafseerContent();
        });
      });
      document.getElementById('closeTafseerModalBtn').addEventListener('click', () => tafseerModal.classList.add('hidden'));
      tafseerModal.addEventListener('click', (e) => { if (e.target === tafseerModal) tafseerModal.classList.add('hidden'); });
    }

    // =========================================================================
    // 9. Initialization
    // =========================================================================
    function showResumeBannerIfNeeded() {
      if (!state._hadSavedSession) return;
      const banner = document.getElementById('resumeBanner');
      const text = document.getElementById('resumeBannerText');
      const chap = getChapter(state.currentSurah);
      const ayah = Math.max(1, Number(state.lastAyah || state.activeAyah || 1));
      const label = chap && chap.name_simple ? chap.name_simple : `Surah ${state.currentSurah}`;
      text.textContent = `Resume where you left off: ${label} ${state.currentSurah}:${ayah} (Page ${state.currentPage})`;
      banner.classList.remove('hidden');

      const hideBanner = () => { banner.classList.add('hidden'); state._hadSavedSession = false; };

      document.getElementById('resumeGoBtn').onclick = async (e) => {
        e.preventDefault();
        hideBanner();
        try {
          state.activeSurah = state.currentSurah;
          state.activeAyah = ayah;
          state.lastAyah = ayah;
          if (state.viewMode === 'page') {
            try {
              const verses = await fetchChapterVerses(state.currentSurah, state.translationId);
              const found = verses.find(v => v.verse_key === `${state.currentSurah}:${ayah}`);
              if (found && found.page_number) state.currentPage = found.page_number;
            } catch (err) { /* keep saved page */ }
          }
          state.revealedVerses.clear();
          await renderReadingView();
          requestAnimationFrame(() => {
            const key = `${state.currentSurah}:${ayah}`;
            const targetEl = document.querySelector(`article[data-verse-key="${key}"]`) || document.querySelector(`[data-verse-key="${key}"]`);
            if (targetEl) {
              document.querySelectorAll('.active-ayah').forEach(el => el.classList.remove('active-ayah'));
              targetEl.classList.add('active-ayah');
              // also mark inner ayah spans in mushaf
              document.querySelectorAll(`[data-verse-key="${key}"]`).forEach(n => n.classList.add('active-ayah'));
              targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            showToast('Resumed where you left off');
          });
        } catch (err) {
          console.error('Resume failed:', err);
          showToast('Could not resume. Please navigate manually.');
        }
      };
      document.getElementById('resumeDismissBtn').onclick = () => {
        hideBanner();
      };
    }

    async function init() {
      loadPrefs();
      applyThemeAndTypography();
      restoreGhPagesRoute(); // handle GitHub Pages 404 redirect fallback
      const routed = applyRouteFromLocation(); // /page/N or /al-baqarah/255 (or hash/query fallback)
      updateHeaderControls();
      bindEvents();
      audioEl.playbackRate = state.playbackSpeed;
      document.getElementById('speedBtn').textContent = `${state.playbackSpeed}x`;
      await Promise.all([fetchMetadata(), fetchReciters()]);
      renderSidebar();
      await renderReadingView();
      if (routed) {
        const route = getRouteFromLocation();
        if (route && (route.type === 'ayah' || route.type === 'surah')) {
          const s = Math.max(1, Math.min(114, Number(route.surah) || 1));
          const a = Math.max(1, Number(route.ayah) || 1);
          // Clamp ayah to chapter length once metadata is known
          const chap = getChapter(s);
          const aa = Math.min(a, chap?.verses_count || a);
          state.activeSurah = s; state.activeAyah = aa; state.currentSurah = s; state.lastAyah = { surah:s, ayah:aa };
          highlightActiveVerseInDOM();
          requestAnimationFrame(() => {
            const el = document.querySelector(`[data-verse-key="${s}:${aa}"]`);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          });
        }
      }
      syncUrlForState(false);
      // Show resume banner after initial render (position already restored from prefs)
      showResumeBannerIfNeeded();
    }

    init();
