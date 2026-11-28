/**
 * app.js — CAT SKD Hub · Core Engine
 * Arsitektur: SPA berbasis hash routing (#/gate, #/dashboard, #/exam, #/result, #/admin)
 * Semua state perubahan layar dikelola oleh Router.navigate()
 */

'use strict';

/* ═══════════════════════════════════════════════════════════════
   KONFIGURASI GLOBAL
   ════════════════════════════════════════════════════════════════ */
const APP_CONFIG = {
  APP_NAME     : 'CAT SKD Hub',
  PASSING_GRADE: { TWK: 65, TIU: 80, TKP: 166 },
  BLOK_CONFIG  : { TWK: { count: 30, start: 1  },
                   TIU: { count: 35, start: 31 },
                   TKP: { count: 45, start: 66 } },
  EXAM_DURATION: 100 * 60, // 6000 detik
  FONT_SIZES   : ['text-sm', 'text-base', 'text-lg'],
  VERSION      : '1.0.0'
};

/* ═══════════════════════════════════════════════════════════════
   STATE MANAGER
   ════════════════════════════════════════════════════════════════ */
const State = (() => {
  let _state = {
    activeUser    : null,
    groupConfig   : null,
    packages      : [],
    currentPkg    : null,
    currentSession: null,  // { answers:{}, flags:{}, bookmarks:Set, timers:{} }
    drillQuestions: [],
    examQuestions : [],    // soal yang sudah diacak untuk sesi ini
    examCurrentIdx: 0,
    examTimer     : null,
    examSecondsLeft: 0,
    examStartTime : null,
    examSubTimers : { TWK: 0, TIU: 0, TKP: 0 },
    examSubStart  : null,
    fontSizeIdx   : 1,     // 0=kecil 1=normal 2=besar
    darkMode      : false,
    brankasData   : { salah: [], bookmark: [] },
    lastResult    : null,
    adminAuthed   : false
  };

  return {
    get: (key)        => key ? _state[key] : { ..._state },
    set: (key, val)   => { _state[key] = val; },
    merge: (key, obj) => { _state[key] = { ..._state[key], ...obj }; }
  };
})();

/* ═══════════════════════════════════════════════════════════════
   UTILITY HELPERS
   ════════════════════════════════════════════════════════════════ */
const Utils = {
  /** Acak array in-place (Fisher-Yates) */
  shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },

  /** Format detik → MM:SS */
  formatTime(secs) {
    const m = Math.floor(secs / 60).toString().padStart(2,'0');
    const s = (secs % 60).toString().padStart(2,'0');
    return `${m}:${s}`;
  },

  /** Ambil bobot TKP dari string "45213" untuk opsi tertentu */
  getTkpWeight(kunci_tkp, opsiKey) {
    const opsiOrder = ['A','B','C','D','E'];
    const idx = opsiOrder.indexOf(opsiKey);
    if (idx < 0 || !kunci_tkp) return 0;
    return parseInt(kunci_tkp[idx]) || 0;
  },

  /** Hitung skor akhir dari jawaban yang dikumpulkan */
  calcScore(answers, questions) {
    let twk = 0, tiu = 0, tkp = 0;
    for (const q of questions) {
      const ans = answers[q.id];
      if (q.blok === 'TWK' || q.blok === 'TIU') {
        if (ans && ans === q.kunci) {
          if (q.blok === 'TWK') twk += 5; else tiu += 5;
        }
      } else if (q.blok === 'TKP') {
        tkp += ans ? Utils.getTkpWeight(q.kunci_tkp, ans) : 0;
      }
    }
    return { twk, tiu, tkp, total: twk + tiu + tkp };
  },

  /** Escape HTML untuk mencegah XSS pada input admin */
  escHtml(str) {
    return String(str ?? '')
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;')
      .replace(/'/g,'&#39;');
  },

  /** Generate ID unik sederhana */
  uid() {
    return 'q' + Date.now().toString(36) + Math.random().toString(36).slice(2,6);
  },

  /** Acak opsi A-E per soal sambil menjaga pemetaan kunci/bobot */
  shuffleOptions(q) {
    // 1. Bangun peta bobot dari kunci_tkp (posisi 0=A, 1=B, ...) ke key opsi saat ini
    const opsiOrder = ['A','B','C','D','E'];
    const weightMap = {}; // key (A/B/C/D/E) → bobot
    opsiOrder.forEach((k, i) => {
      weightMap[k] = q.kunci_tkp ? parseInt(q.kunci_tkp[i]) || 0 : 0;
    });

    // 2. Kumpulkan key yang benar-benar ada di q.opsi (urutan kanonik A..E)
    const keys = opsiOrder.filter(k => q.opsi[k] != null);
    const shuffled = Utils.shuffle([...keys]); // copy agar array asli tak termutasi

    // 3. Acak opsi & bangun mapping oldKey → newKey
    const newOpsi = {};
    const mapping = {}; // oldKey → newKey
    shuffled.forEach((oldKey, i) => {
      const newKey = String.fromCharCode(65 + i); // A, B, C, ...
      newOpsi[newKey] = q.opsi[oldKey];
      mapping[oldKey] = newKey;
    });

    // 4. Susun ulang kunci_tkp: bobot mengikuti TEKS opsi (via mapping)
    let newKunciTkp = '';
    opsiOrder.forEach(newKey => {
      // cari oldKey yang sekarang berada di posisi newKey
      const oldKey = Object.keys(mapping).find(ok => mapping[ok] === newKey);
      newKunciTkp += (oldKey ? weightMap[oldKey] : 0).toString();
    });

    const newQ = { ...q, opsi: newOpsi, _optionMap: mapping };
    if (q.kunci)     newQ.kunci     = mapping[q.kunci];
    if (q.kunci_tkp) newQ.kunci_tkp = newKunciTkp;
    return newQ;
  },

  /** Konversi newline ke <br> (aman untuk teks soal) */
  nl2br(str) {
    return Utils.escHtml(str).replace(/\n/g,'<br>');
  }
};

/* ═══════════════════════════════════════════════════════════════
   ICON SYSTEM — SVG inline tipis (gaya Lucide/Heroicons)
   ════════════════════════════════════════════════════════════════ */
const ICONS = {
  target: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
  users: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  lock: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  userPlus: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>',
  sun: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
  moon: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
  logout: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
  chevronLeft: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
  chevronRight: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
  chevronDown: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
  flag: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
  star: '<svg class="icon" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  starOutline: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  clock: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  play: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>',
  refresh: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 1-9 9c-2.52 0-4.93-1-6.74-2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9c2.52 0 4.93-1 6.74-2.74L21 16"/><path d="M21 21v-5h-5"/></svg>',
  book: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  archive: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>',
  trophy: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.98.98H4.98c-.51 0-.98-.43-.98-.98V14.66"/><path d="M14 14.66V17c0 .55.47.98.98.98h9.02c.51 0 .98-.43.98-.98V14.66"/></svg>',
  zap: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  settings: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  check: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  x: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  alertTriangle: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  fileText: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>',
  trash: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>',
  edit: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  upload: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  download: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  menu: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
  chevronUp: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>',
  activity: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
  award: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"/><path d="M8.21 13.89 7 23l5-4 5 4L15.79 13.88"/></svg>',
  shield: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  eye: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',
  minus: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  plus: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  arrowLeft: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
  arrowRight: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
  filter: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>',
  grid: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
  home: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
  clipboard: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>',
  lightbulb: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 12.5V11c0-2.5-2-4.5-4.5-4.5S9 8.5 9 11v1.5"/><path d="M12 18a3 3 0 0 0 3-3v-2.5"/><path d="M12 2a3 3 0 0 1 3 3v2.5"/><circle cx="12" cy="12" r="2"/></svg>',
  chevronsLeft: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="11 17 6 12 11 7"/><polyline points="18 17 13 12 18 7"/></svg>',
  chevronsRight: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg>'
};

/* ═══════════════════════════════════════════════════════════════
   ROUTER (hash-based SPA)
   ════════════════════════════════════════════════════════════════ */
const Router = {
  routes: {
    '/gate'     : () => Screens.renderGate(),
    '/dashboard': () => Screens.renderDashboard(),
    '/exam'     : () => Screens.renderExam(),
    '/result'   : () => Screens.renderResult(),
    '/brankas'  : () => Screens.renderBrankas(),
    '/arsip'    : () => Screens.renderArsip(),
    '/leaderboard': () => Screens.renderLeaderboard(),
    '/drill'    : () => Screens.renderDrill(),
    '/admin'    : () => Screens.renderAdmin()
  },

  navigate(path, pushState = true) {
    if (pushState) window.location.hash = path;
    const handler = this.routes[path] || this.routes['/gate'];
    handler();
  },

  init() {
    window.addEventListener('hashchange', () => {
      const path = window.location.hash.replace('#','') || '/gate';
      const handler = this.routes[path] || this.routes['/gate'];
      handler();
    });
    const initial = window.location.hash.replace('#','') || '/gate';
    this.navigate(initial, false);
  }
};

/* ═══════════════════════════════════════════════════════════════
   EXAM ENGINE
   ════════════════════════════════════════════════════════════════ */
const ExamEngine = {

  /** Siapkan soal: acak per blok, acak opsi, tambah metadata navigasi */
  prepareQuestions(allQuestions) {
    const twk = Utils.shuffle(allQuestions.filter(q => q.blok === 'TWK'));
    const tiu = Utils.shuffle(allQuestions.filter(q => q.blok === 'TIU'));
    const tkp = Utils.shuffle(allQuestions.filter(q => q.blok === 'TKP'));
    return [...twk, ...tiu, ...tkp].map(q => Utils.shuffleOptions(q));
  },

  /** Mulai sesi ujian baru */
  async startExam(pkg) {
    State.set('currentPkg', pkg);
    // Ambil soal lengkap untuk paket ini
    const qs = await API.getQuestions({ ids: pkg.question_ids });
    const prepared = this.prepareQuestions(qs);
    State.set('examQuestions', prepared);
    State.set('examCurrentIdx', 0);
    State.set('examSecondsLeft', pkg.durasi_menit * 60);
    State.set('examStartTime', Date.now());
    State.set('examSubTimers', { TWK: 0, TIU: 0, TKP: 0 });
    State.set('examSubStart', Date.now());

    const session = {
      pkg_id    : pkg.id,
      user      : State.get('activeUser'),
      answers   : {},
      flags     : {},      // 'doubt' | 'visited'
      bookmarks : [],
      seconds_left: pkg.durasi_menit * 60,
      sub_timers: { TWK: 0, TIU: 0, TKP: 0 },
      question_order: prepared.map(q => q.id)
    };
    State.set('currentSession', session);
    await this._saveSession();
    Router.navigate('/exam');
  },

  /** Resume sesi tersimpan */
  async resumeExam(pkg, session) {
    State.set('currentPkg', pkg);
    const qs = await API.getQuestions({ ids: session.question_order });
    // Susun ulang sesuai order yang tersimpan
    const ordered = session.question_order
      .map(id => qs.find(q => q.id === id))
      .filter(Boolean)
      .map(q => {
        // Jika sesi sudah punya jawaban (sess.answers), JANGAN acak ulang opsi
        // karena huruf jawaban (A-E) sudah terikat ke teks opsi saat jawab
        // Hanya acak jika belum ada jawaban (first load resume tanpa answer)
        if (session.answers && Object.keys(session.answers).length > 0) {
          return q;
        }
        return Utils.shuffleOptions(q);
      });
    State.set('examQuestions', ordered);
    State.set('examCurrentIdx', 0);
    State.set('examSecondsLeft', session.seconds_left || 0);
    State.set('examStartTime', Date.now());
    State.set('currentSession', {
      ...session,
      bookmarks: session.bookmarks || []
    });
    Router.navigate('/exam');
  },

  /** Simpan sesi ke localStorage/API secara real-time */
  async _saveSession() {
    const sess = State.get('currentSession');
    const pkg  = State.get('currentPkg');
    if (!sess || !pkg) return;
    sess.seconds_left = State.get('examSecondsLeft');
    sess.sub_timers   = State.get('examSubTimers');
    await API.saveSession(sess);
  },

  /** Record jawaban user */
  async answer(questionId, selectedKey) {
    const sess = State.get('currentSession');
    if (!sess) return;
    if (sess.flags[questionId] !== 'doubt') sess.flags[questionId] = 'answered';
    sess.answers[questionId] = selectedKey;
    State.set('currentSession', sess);
    await this._saveSession();
  },

  /** Toggle status ragu-ragu */
  async toggleDoubt(questionId) {
    const sess = State.get('currentSession');
    if (!sess) return;
    const isDoubt = sess.flags[questionId] === 'doubt';
    if (isDoubt) {
      sess.flags[questionId] = sess.answers[questionId] ? 'answered' : 'visited';
    } else {
      sess.flags[questionId] = 'doubt';
    }
    State.set('currentSession', sess);
    await this._saveSession();
  },

  /** Toggle bookmark */
  async toggleBookmark(questionId) {
    const sess = State.get('currentSession');
    if (!sess) return;
    const idx = sess.bookmarks.indexOf(questionId);
    if (idx >= 0) sess.bookmarks.splice(idx, 1); else sess.bookmarks.push(questionId);
    State.set('currentSession', sess);
    await this._saveSession();
  },

  /** Pindah ke soal berikutnya, tandai soal ini sebagai 'visited' jika belum terjawab */
  navigate(direction) {
    const qs  = State.get('examQuestions');
    const idx = State.get('examCurrentIdx');
    const sess = State.get('currentSession');
    const curQ = qs[idx];
    if (curQ && sess && !sess.answers[curQ.id] && sess.flags[curQ.id] !== 'doubt') {
      sess.flags[curQ.id] = 'visited';
    }
    // Hitung waktu sub-tes
    this._updateSubTimer(curQ?.blok);

    const newIdx = Math.max(0, Math.min(qs.length - 1, idx + direction));
    State.set('examCurrentIdx', newIdx);
    State.set('examSubStart', Date.now());
    Screens.renderExamQuestion();
  },

  jumpTo(idx) {
    const qs   = State.get('examQuestions');
    const sess = State.get('currentSession');
    const curQ = qs[State.get('examCurrentIdx')];
    if (curQ && sess && !sess.answers[curQ.id] && sess.flags[curQ.id] !== 'doubt') {
      sess.flags[curQ.id] = 'visited';
    }
    this._updateSubTimer(curQ?.blok);
    State.set('examCurrentIdx', Math.max(0, Math.min(qs.length-1, idx)));
    State.set('examSubStart', Date.now());
    Screens.renderExamQuestion();
  },

  _updateSubTimer(blok) {
    if (!blok) return;
    const timers = State.get('examSubTimers');
    const start  = State.get('examSubStart');
    if (start) timers[blok] += Math.floor((Date.now() - start) / 1000);
    State.set('examSubTimers', timers);
    State.set('examSubStart', Date.now());
  },

  /** Timer tick (dipanggil setiap detik) */
  tick() {
    let secs = State.get('examSecondsLeft') - 1;
    if (secs <= 0) {
      secs = 0;
      State.set('examSecondsLeft', 0);
      // Update display one last time
      const el = document.getElementById('exam-timer');
      if (el) el.textContent = Utils.formatTime(0);
      this.finishExam(true);
      return;
    }
    State.set('examSecondsLeft', secs);
    // Update timer display tanpa re-render penuh
    const el = document.getElementById('exam-timer');
    if (el) {
      el.textContent = Utils.formatTime(secs);
      // Use CSS variable-based critical class instead of Tailwind
      if (secs <= 300) el.classList.add('timer-critical');
      else el.classList.remove('timer-critical');
    }
    // Auto-save setiap 30 detik
    if (secs % 30 === 0) this._saveSession();
  },

  startTimer() {
    this.stopTimer();
    // Immediately tick once to ensure display is correct
    this.tick();
    const id = setInterval(() => ExamEngine.tick(), 1000);
    State.set('examTimer', id);
  },

  stopTimer() {
    const id = State.get('examTimer');
    if (id) { clearInterval(id); State.set('examTimer', null); }
  },

  /** Selesaikan ujian & hitung skor */
  async finishExam(autoFinish = false) {
    this.stopTimer();
    const qs   = State.get('examQuestions');
    const sess = State.get('currentSession');
    if (!sess) return;

    // Update timer sub-tes terakhir
    const curQ = qs[State.get('examCurrentIdx')];
    this._updateSubTimer(curQ?.blok);

    const scores = Utils.calcScore(sess.answers, qs);
    const timers = State.get('examSubTimers');
    const twkQs  = qs.filter(q => q.blok === 'TWK');
    const tiuQs  = qs.filter(q => q.blok === 'TIU');
    const tkpQs  = qs.filter(q => q.blok === 'TKP');

    // Analisis akurasi per sub_materi
    const subMateriStats = {};
    for (const q of qs) {
      const sm = q.sub_materi;
      if (!subMateriStats[sm]) subMateriStats[sm] = { blok: q.blok, benar: 0, total: 0 };
      subMateriStats[sm].total++;
      const ans = sess.answers[q.id];
      if (q.blok === 'TKP') {
        const w = ans ? Utils.getTkpWeight(q.kunci_tkp, ans) : 0;
        if (w >= 4) subMateriStats[sm].benar++;
      } else {
        if (ans && ans === q.kunci) subMateriStats[sm].benar++;
      }
    }

    const result = {
      id         : Utils.uid(),
      pkg_id     : State.get('currentPkg')?.id,
      pkg_judul  : State.get('currentPkg')?.judul,
      user       : sess.user,
      timestamp  : new Date().toISOString(),
      scores,
      lulus      : scores.twk >= APP_CONFIG.PASSING_GRADE.TWK &&
                   scores.tiu >= APP_CONFIG.PASSING_GRADE.TIU &&
                   scores.tkp >= APP_CONFIG.PASSING_GRADE.TKP,
      answers    : sess.answers,
      flags      : sess.flags,
      bookmarks  : sess.bookmarks,
      questions  : qs.map(q => ({ id: q.id, blok: q.blok, sub_materi: q.sub_materi,
                                   kunci: q.kunci, kunci_tkp: q.kunci_tkp,
                                   teks: q.teks, opsi: q.opsi, pembahasan: q.pembahasan })),
      sub_timers : timers,
      avg_time   : {
        TWK: twkQs.length ? Math.round(timers.TWK / twkQs.length) : 0,
        TIU: tiuQs.length ? Math.round(timers.TIU / tiuQs.length) : 0,
        TKP: tkpQs.length ? Math.round(timers.TKP / tkpQs.length) : 0
      },
      sub_materi_stats: subMateriStats,
      auto_finish: autoFinish
    };

    State.set('lastResult', result);
    await API.saveResult(result);

    // Masukkan soal salah ke brankas
    const user    = sess.user;
    const brankas = await API.getBrankas(user);
    for (const q of qs) {
      const ans = sess.answers[q.id];
      let isSalah = false;
      if (q.blok === 'TKP') {
        const w = ans ? Utils.getTkpWeight(q.kunci_tkp, ans) : 0;
        isSalah = (w < 4);
      } else {
        isSalah = !ans || ans !== q.kunci;
      }
      if (isSalah && !brankas.salah.includes(q.id)) brankas.salah.push(q.id);
    }
    // Simpan bookmark dari ujian ke brankas
    for (const bid of (sess.bookmarks || [])) {
      if (!brankas.bookmark.includes(bid)) brankas.bookmark.push(bid);
    }
    await API.saveBrankas(user, brankas);
    State.set('brankasData', brankas);

    // Bersihkan sesi aktif
    await API.clearSession(sess.pkg_id, user);

    Router.navigate('/result');
  }
};

/* ═══════════════════════════════════════════════════════════════
   DRILL ENGINE (Mini Drill – Instant Feedback)
   ════════════════════════════════════════════════════════════════ */
const DrillEngine = {
  async start(blok, subMateri, jumlah) {
    const filter = { blok };
    if (subMateri) filter.sub_materi = subMateri;
    let qs = await API.getQuestions(filter);
    qs = Utils.shuffle(qs).slice(0, jumlah);
    qs = qs.map(q => Utils.shuffleOptions(q));
    State.set('drillQuestions', qs);
    State.set('examCurrentIdx', 0);
    Router.navigate('/drill');
  }
};

/* ═══════════════════════════════════════════════════════════════
   SCREENS — render setiap layar ke #app
   ════════════════════════════════════════════════════════════════ */
const Screens = {
  _root: () => document.getElementById('app'),

  _html(html) {
    const root = this._root();
    if (root) root.innerHTML = html;
  },

  _applyDarkMode() {
    if (State.get('darkMode')) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  },

  /* ─────────────────── LAYAR 1: GATE ─────────────────── */
    async renderGate() {
      ExamEngine.stopTimer();
      const cfg = await API.getGroupConfig();
      State.set('groupConfig', cfg);

      this._html(`
        <div class="gate-screen">
          <div class="gate-card">
            <div class="gate-header">
              <div class="gate-icon">
                ${ICONS.target}
              </div>
              <h1 class="gate-title">${Utils.escHtml(APP_CONFIG.APP_NAME)}</h1>
              <p class="gate-subtitle">Try Out & Latihan SKD CPNS 2026</p>
            </div>

            <!-- PIN Card -->
            <div class="gate-form" id="gate-pin-card">
              <h2 class="gate-label">${ICONS.lock} Masukkan PIN Grup</h2>
              <div class="gate-input-group">
                <input id="gate-pin-input" type="password" maxlength="12"
                  placeholder="PIN Grup..."
                  class="gate-input"
                  autocomplete="off">
                <p id="gate-pin-error" class="gate-error hidden">${ICONS.alertTriangle} PIN salah. Coba lagi!</p>
              </div>
              <button onclick="GateController.verifyPin()" class="btn btn-primary btn-lg gate-btn w-full">
                Masuk ${ICONS.chevronRight}
              </button>
              <p class="text-center text-sm" style="color: var(--text-muted);">Hubungi koordinator untuk PIN grup</p>
            </div>

            <!-- Peserta Card (hidden by default) -->
            <div class="gate-form hidden" id="gate-user-card">
              <h2 class="gate-label">${ICONS.users} Pilih Namamu</h2>
              <div id="gate-user-list" class="gate-user-list"></div>
              <div style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid var(--border-subtle);">
                <p class="text-sm" style="color: var(--text-muted); margin-bottom: 0.75rem;">Atau tambahkan nama baru:</p>
                <div style="display: flex; gap: 0.5rem;">
                  <input id="gate-new-name" type="text" maxlength="40" placeholder="Nama panggilanmu..."
                    class="input flex-1">
                  <button onclick="GateController.addName()"
                    class="btn btn-primary">
                    ${ICONS.plus} Tambah
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `);

      // Shortcut Enter
      document.getElementById('gate-pin-input')?.addEventListener('keydown', e => {
        if (e.key === 'Enter') GateController.verifyPin();
      });
      document.getElementById('gate-new-name')?.addEventListener('keydown', e => {
        if (e.key === 'Enter') GateController.addName();
      });

      // Jika sudah ada sesi aktif, langsung ke dashboard
      const savedUser = LS.get('cat_active_user');
      if (savedUser) {
        State.set('activeUser', savedUser);
        Router.navigate('/dashboard');
      }
    },

  /* ─────────────────── LAYAR 2: DASHBOARD ─────────────────── */
    async renderDashboard() {
      ExamEngine.stopTimer();
      const user     = State.get('activeUser');
      if (!user) { Router.navigate('/gate'); return; }

      const pkgs     = await API.getPackages();
      State.set('packages', pkgs);
      const activePkg= pkgs.find(p => p.status === 'AKTIF');
      const brankas  = await API.getBrankas(user);
      State.set('brankasData', brankas);
      const allQs    = await API.getQuestions({});
      const subMateris = [...new Set(allQs.map(q => q.sub_materi))].sort();
      const bloks    = ['TWK','TIU','TKP'];

      // Cek apakah ada sesi tersimpan untuk paket aktif
      const savedSession = activePkg ? await API.getSession(activePkg.id, user) : null;

      this._html(`
        <div class="min-h-screen bg-canvas">
          <!-- Dashboard Header -->
          <header class="dashboard-header">
            <div class="dashboard-header-inner">
              <div class="dashboard-brand">
                <div class="dashboard-brand-icon">
                  ${ICONS.target}
                </div>
                <div>
                  <h1 class="dashboard-brand-name">${Utils.escHtml(APP_CONFIG.APP_NAME)}</h1>
                  <p class="dashboard-brand-user">Halo, <strong>${Utils.escHtml(user)}</strong></p>
                </div>
              </div>
              <div class="dashboard-actions">
                <button onclick="AppController.toggleDark()" title="Toggle Dark Mode"
                  class="btn btn-ghost icon-md" aria-label="Toggle Dark Mode">
                  ${State.get('darkMode') ? ICONS.sun : ICONS.moon}
                </button>
                <button onclick="AppController.logout()" class="btn btn-ghost icon-md" aria-label="Keluar">
                  ${ICONS.logout}
                </button>
              </div>
            </div>
          </header>

          <main class="dashboard-main">
            <!-- Left Column: Active Package + Drill -->
            <div class="dashboard-section">
              <!-- SIMULASI CAT SECTION -->
              <section class="dashboard-card active-package-card">
                <div class="section-header">
                  <h2 class="section-title">${ICONS.clipboard} Simulasi CAT Mingguan</h2>
                </div>
                ${activePkg ? `
                <span class="active-badge">${ICONS.zap} AKTIF</span>
                <h3 class="package-title">${Utils.escHtml(activePkg.judul)}</h3>
                <div class="package-meta">
                  <span>${ICONS.fileText} ${activePkg.total_soal} soal</span>
                  <span>TWK ${activePkg.twk_count} · TIU ${activePkg.tiu_count} · TKP ${activePkg.tkp_count}</span>
                  <span>${ICONS.clock} ${activePkg.durasi_menit} menit</span>
                </div>
                ${savedSession ? `
                <p class="session-warning">${ICONS.alertTriangle} Sesi belum selesai – ${Utils.formatTime(savedSession.seconds_left || 0)} tersisa</p>
                ` : ''}
                <div class="package-actions">
                  ${savedSession
                    ? `<button onclick="DashController.resumeExam()" class="btn btn-primary btn-lg">${ICONS.play} Lanjutkan</button>
                       <button onclick="DashController.startFreshExam()" class="btn btn-secondary btn-lg">${ICONS.refresh} Mulai Baru</button>`
                    : `<button onclick="DashController.startFreshExam()" class="btn btn-primary btn-lg">${ICONS.play} Mulai Ujian</button>`
                  }
                </div>
                ` : `
                <div class="empty-state">
                  <div class="empty-icon">${ICONS.archive}</div>
                  <h3 class="empty-title">Belum Ada Paket Aktif</h3>
                  <p class="empty-desc">Admin belum mempublikasikan paket ujian minggu ini. Silakan hubungi koordinator grup.</p>
                </div>
                `}
              </section>

              <!-- LATIHAN FOKUS SECTION -->
              <section class="dashboard-card">
                <div class="section-header">
                  <h2 class="section-title">${ICONS.zap} Latihan Fokus (Mini Drill)</h2>
                </div>
                <div class="drill-form">
                  <div class="drill-form-group">
                    <label class="drill-form-label" for="drill-blok">Kategori</label>
                    <select id="drill-blok" onchange="DashController.updateSubMateris()" class="input drill-select">
                      <option value="">Semua</option>
                      ${bloks.map(b => `<option value="${b}">${b}</option>`).join('')}
                    </select>
                  </div>
                  <div class="drill-form-group">
                    <label class="drill-form-label" for="drill-submateri">Sub Materi</label>
                    <select id="drill-submateri" class="input drill-select">
                      <option value="">Semua</option>
                      ${subMateris.map(sm => `<option value="${Utils.escHtml(sm)}">${Utils.escHtml(sm)}</option>`).join('')}
                    </select>
                  </div>
                  <div class="drill-form-group">
                    <label class="drill-form-label" for="drill-count">Jumlah Soal</label>
                    <select id="drill-count" class="input drill-select">
                      ${[5,10,15,20].map(n => `<option value="${n}">${n} soal</option>`).join('')}
                    </select>
                  </div>
                </div>
                <button onclick="DashController.startDrill()" class="btn btn-primary w-full sm:w-auto mt-2">
                  ${ICONS.zap} Mulai Latihan Fokus
                </button>
              </section>
            </div>

            <!-- Right Column: Feature Cards -->
            <aside class="dashboard-section">
              <h2 class="section-title" style="font-size: 1rem; margin-bottom: 0.75rem;">Fitur Pendukung</h2>
              <div class="feature-grid">
                <a href="#/brankas" class="feature-card" onclick="event.preventDefault(); Router.navigate('/brankas')">
                  <div class="feature-icon brankas">${ICONS.flag}</div>
                  <h3 class="feature-title">Brankas Soal</h3>
                  <p class="feature-desc">Soal salah & bookmark tersimpan</p>
                  <div class="feature-count">
                    <span style="color: var(--status-err);">${ICONS.x} ${brankas.salah.length} salah</span>
                    <span style="color: var(--status-warn);">${ICONS.star} ${brankas.bookmark.length} simpan</span>
                  </div>
                </a>
                <a href="#/arsip" class="feature-card" onclick="event.preventDefault(); Router.navigate('/arsip')">
                  <div class="feature-icon arsip">${ICONS.book}</div>
                  <h3 class="feature-title">Arsip Paket</h3>
                  <p class="feature-desc">Riwayat ujian & rekap nilai</p>
                  <p class="feature-count">${pkgs.filter(p=>p.status==='ARSIP').length} paket diarsipkan</p>
                </a>
                <a href="#/leaderboard" class="feature-card" onclick="event.preventDefault(); Router.navigate('/leaderboard')">
                  <div class="feature-icon leaderboard">${ICONS.trophy}</div>
                  <h3 class="feature-title">Leaderboard Grup</h3>
                  <p class="feature-desc">Peringkat nilai terbaik grup</p>
                </a>
              </div>
            </aside>
          
            <!-- Full-Width: Referensi Belajar -->
            <section class="dashboard-card learning-panel" aria-label="Referensi Belajar YouTube">
              <div class="learning-header">
                <div class="learning-heading">
                  <h2 class="section-title">${ICONS.book} Referensi Belajar</h2>
                  <p class="learning-subtitle">Channel YouTube terkurasi untuk pendalaman materi SKD</p>
                </div>
                <div class="learning-filters" role="tablist" aria-label="Filter kategori materi">
                  ${['Semua', 'TWK', 'TIU', 'TKP'].map((tab, i) => `
                    <button type="button"
                      class="learning-filter-btn${i === 0 ? ' is-active' : ''}"
                      data-filter="${tab}"
                      onclick="DashController.filterLearning('${tab}', this)">${tab}</button>
                  `).join('')}
                </div>
              </div>
              <div class="learning-grid" id="learning-grid">
                ${LEARNING_CHANNELS.map(ch => `
                  <a href="${Utils.escHtml(ch.url)}" target="_blank" rel="noopener noreferrer"
                     class="learning-card" data-tags="${ch.tags.join(',')}">
                    <div class="learning-card-top">
                      <div class="learning-identity">
                        <div class="learning-avatar tone-${ch.tone}" aria-hidden="true">${Utils.escHtml(ch.initials)}</div>
                        <div class="learning-meta">
                          <h3 class="learning-name">${Utils.escHtml(ch.name)}</h3>
                          <span class="learning-handle">${Utils.escHtml(ch.handle)}</span>
                        </div>
                      </div>
                      <span class="learning-ext" aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>
                      </span>
                    </div>
                    <p class="learning-desc">${Utils.escHtml(ch.desc)}</p>
                    <div class="learning-tags">
                      ${ch.tags.map(t => `<span class="learning-tag tag-${t.toLowerCase()}">${Utils.escHtml(t)}</span>`).join('')}
                    </div>
                  </a>
                `).join('')}
              </div>
            </section>
          </main>
        </div>
      `);

      this._applyDarkMode();
    },

  /* ─────────────────── LAYAR 3: EXAM ─────────────────── */
  renderExam() {
    const qs   = State.get('examQuestions');
    const sess = State.get('currentSession');
    if (!qs?.length || !sess) { Router.navigate('/dashboard'); return; }

    const pkg = State.get('currentPkg');
    const blokNames = { TWK: 'TWK', TIU: 'TIU', TKP: 'TKP' };

    this._html(`
      <div id="exam-root">
        <!-- Exam Header -->
        <header class="bg-surface border-b border-border sticky top-0 z-30">
          <div class="container-wide px-4 py-3 flex items-center justify-between gap-4">
            <div class="flex items-center gap-3 min-w-0">
            </div>
            <div class="flex items-center gap-2 flex-shrink-0 flex-1 justify-center min-w-0">
              <h1 class="exam-title truncate" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${Utils.escHtml(sess.package_title || APP_CONFIG.APP_NAME)}</h1>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0">
              <!-- Font Size Controls -->
              <div class="flex gap-1 hidden sm:flex">
                <button onclick="AppController.changeFontSize(-1)" class="btn btn-ghost btn-sm icon-sm" aria-label="Kecilkan font">${ICONS.minus}</button>
                <button onclick="AppController.changeFontSize(0)"  class="btn btn-ghost btn-sm" aria-label="Font normal">A</button>
                <button onclick="AppController.changeFontSize(1)"  class="btn btn-ghost btn-sm icon-sm" aria-label="Perbesar font">${ICONS.plus}</button>
              </div>
              <!-- Dark Mode -->
              <button onclick="AppController.toggleDark()" class="btn btn-ghost icon-md" aria-label="Toggle Dark Mode">
                ${State.get('darkMode') ? ICONS.sun : ICONS.moon}
              </button>
              <!-- Timer -->
              <div class="btn btn-ghost gap-2 px-3 py-1.5" style="background: color-mix(in srgb, var(--accent) 8%, var(--bg-surface)); border-color: var(--accent);">
                <span class="icon-sm" style="color: var(--accent);">${ICONS.clock}</span>
                <span id="exam-timer" class="mono-font text-lg font-bold" style="color: var(--accent);">${Utils.formatTime(State.get('examSecondsLeft'))}</span>
              </div>
              <!-- Finish Button -->
              <button onclick="ExamController.confirmFinish()" class="btn btn-danger btn-sm hidden sm:flex">
                ${ICONS.flag} Selesai
              </button>
              <!-- Mobile: Selesai button next to timer -->
              <button onclick="ExamController.confirmFinish()" class="btn btn-danger btn-sm sm:hidden" style="white-space: nowrap; flex-shrink: 0;">
                ${ICONS.flag} Selesai
              </button>
              <!-- Mobile Finish Button (bottom fixed) -->
              <button onclick="ExamController.confirmFinish()" class="btn btn-danger btn-sm sm:hidden w-full" style="position: fixed; bottom: 1rem; left: 1rem; right: 1rem; z-index: 45;">
                ${ICONS.flag} Selesai Ujian
              </button>
            </div>
          </div>
        </header>

        <div class="exam-main">
          <!-- Question Area -->
          <main id="exam-question-area"></main>

          <!-- Nomor Navigator Sidebar — Desktop: sticky right; Mobile: bottom sheet -->
          <aside id="exam-sidebar">
            <div class="sidebar-backdrop" onclick="ExamController.toggleSidebar()"></div>
            <div class="sidebar-handle sm:hidden" onclick="ExamController.toggleSidebar()"></div>
            <div class="sidebar-content">
              <div class="sidebar-header">
                <h3 class="sidebar-title">Navigasi Soal</h3>
                <button onclick="ExamController.toggleSidebar()" class="btn btn-ghost icon-md sm:hidden" aria-label="Tutup navigasi">${ICONS.chevronDown}</button>
              </div>
              <!-- Legenda -->
              <div class="sidebar-legend">
                <span class="legend-item"><span class="legend-dot answered"></span> Terjawab</span>
                <span class="legend-item"><span class="legend-dot doubt"></span> Ragu</span>
                <span class="legend-item"><span class="legend-dot visited"></span> Dilewati</span>
                <span class="legend-item"><span class="legend-dot unopened"></span> Belum</span>
              </div>
              <div id="exam-nav-grid"></div>
              <!-- Mobile Finish Button in Sidebar -->
              <button onclick="ExamController.confirmFinish()" class="btn btn-danger w-full mt-4 sm:hidden">${ICONS.flag} Selesai Ujian</button>
            </div>
          </aside>
        </div>

        <!-- Mobile Bottom Bar -->
        <div class="exam-bottom-bar sm:hidden">
          <button onclick="ExamEngine.navigate(-1)" class="btn btn-secondary flex-1" id="btn-prev">${ICONS.chevronLeft} Sebelum</button>
          <button onclick="ExamController.toggleSidebar()" class="btn btn-primary flex-1">${ICONS.grid} Navigasi</button>
          <button onclick="ExamEngine.navigate(1)" class="btn btn-primary flex-1" id="btn-next">Selanjut ${ICONS.chevronRight}</button>
        </div>
      </div>
    `);

    this._applyDarkMode();
    this.renderExamQuestion();
    ExamEngine.startTimer();

    // Keyboard shortcuts
    document.addEventListener('keydown', ExamController.handleKeyboard);
  },

  renderExamQuestion() {
      const qs   = State.get('examQuestions');
      const idx  = State.get('examCurrentIdx');
      const sess = State.get('currentSession');
      const q    = qs[idx];
      if (!q || !sess) return;

      const answered   = sess.answers[q.id];
      const isDoubt    = sess.flags[q.id] === 'doubt';
      const isBookmark = sess.bookmarks.includes(q.id);
      const fontSize   = APP_CONFIG.FONT_SIZES[State.get('fontSizeIdx')];
      const blokLabels = { TWK: 'Tes Wawasan Kebangsaan', TIU: 'Tes Intelegensi Umum', TKP: 'Tes Karakteristik Pribadi' };
      const blokLabel  = blokLabels[q.blok];

      // Question area HTML
      const qHtml = `
        <article class="exam-question-card animate-fade-in">
          <!-- Blok & Nomor -->
          <header class="exam-question-header">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="exam-block-badge">${ICONS.shield} ${q.blok}</span>
              <span class="text-sm text-muted">${idx + 1} / ${qs.length}</span>
            </div>
            <div class="exam-question-actions">
              <button id="btn-doubt" onclick="ExamController.toggleDoubt()"
                class="btn btn-sm ${isDoubt ? 'btn-danger' : 'btn-outline'}"
                style="--accent: var(--status-warn); --accent-hover: var(--status-warn); --accent-fg: var(--accent-fg);">
                ${ICONS.flag} ${isDoubt ? 'Ragu-ragu' : 'Tandai Ragu'}
              </button>
              <button id="btn-bookmark" onclick="ExamController.toggleBookmark()"
                class="btn btn-ghost icon-md ${isBookmark ? 'text-warn' : ''}"
                aria-label="${isBookmark ? 'Hapus bookmark' : 'Tambah bookmark'}">
                ${isBookmark ? ICONS.star : ICONS.starOutline}
              </button>
            </div>
          </header>

          <!-- Soal -->
          <div class="exam-question-text ${fontSize}" id="q-teks">
            ${Utils.nl2br(q.teks)}
          </div>

          <!-- Gambar soal (jika ada) -->
          ${q.gambar_soal ? `
          <div class="exam-image">
            <img src="${Utils.escHtml(convertGDriveLink(q.gambar_soal))}"
              alt="Gambar soal" loading="lazy"
              onclick="AppController.showImageModal(this.src)">
          </div>` : ''}

          <!-- Opsi Jawaban -->
          <div class="option-list" id="option-list">
            ${Object.entries(q.opsi).map(([key, val]) => `
            <button data-key="${key}" onclick="ExamController.selectOption('${key}')"
              class="option-btn ${answered === key ? 'selected' : ''}">
              <span class="option-marker">${key}</span>
              <span class="option-text ${fontSize}">${Utils.nl2br(val)}</span>
            </button>
            `).join('')}
          </div>

          <!-- Navigation Buttons (Desktop only - mobile uses bottom bar) -->
          <div class="exam-nav-buttons hidden sm:flex">
            <button onclick="ExamEngine.navigate(-1)" ${idx === 0 ? 'disabled' : ''}
              class="btn btn-secondary">${ICONS.chevronLeft} Sebelumnya</button>
            ${idx < qs.length - 1
              ? `<button onclick="ExamEngine.navigate(1)" class="btn btn-primary">Selanjutnya ${ICONS.chevronRight}</button>`
              : `<button onclick="ExamController.confirmFinish()" class="btn btn-danger">${ICONS.flag} Selesai Ujian</button>`
            }
          </div>
        </article>
      `;

      const qArea = document.getElementById('exam-question-area');
      if (qArea) qArea.innerHTML = qHtml;

      // Update prev/next button states in bottom bar
      const btnPrev = document.getElementById('btn-prev');
      const btnNext = document.getElementById('btn-next');
      if (btnPrev) btnPrev.disabled = idx === 0;
      if (btnNext) {
        if (idx >= qs.length - 1) {
          btnNext.innerHTML = `${ICONS.flag} Selesai`;
          btnNext.onclick = () => ExamController.confirmFinish();
          btnNext.classList.remove('btn-primary');
          btnNext.classList.add('btn-danger');
        } else {
          btnNext.innerHTML = `Selanjut ${ICONS.chevronRight}`;
          btnNext.onclick = () => ExamEngine.navigate(1);
          btnNext.classList.remove('btn-danger');
          btnNext.classList.add('btn-primary');
        }
      }

      // Render nav grid
      this._renderNavGrid(qs, sess, idx);
    },

    _renderNavGrid(qs, sess, currentIdx) {
      const grid = document.getElementById('exam-nav-grid');
      if (!grid) return;

      let html = '';
      let lastBlok = null;

      qs.forEach((q, i) => {
        if (q.blok !== lastBlok) {
          html += `<button class="nav-btn blok-label" disabled>${q.blok}</button>`;
          lastBlok = q.blok;
        }
        const flag = sess.flags[q.id];
        const ans  = sess.answers[q.id];
        const isBk = sess.bookmarks.includes(q.id);
        let cls = 'nav-btn unopened';
        if (ans)                           cls = 'nav-btn answered';
        if (flag === 'doubt')              cls = 'nav-btn doubt';
        if (flag === 'visited' && !ans)    cls = 'nav-btn visited';
        if (i === currentIdx)              cls += ' current';
        html += `
          <button onclick="ExamEngine.jumpTo(${i})"
            class="${cls}">
            ${i + 1}
            ${isBk ? `<span class="bookmark-star">${ICONS.star}</span>` : ''}
          </button>
        `;
      });
      grid.innerHTML = html;
    },

  /* ─────────────────── LAYAR 4: RESULT ─────────────────── */
  async renderResult() {
    ExamEngine.stopTimer();
    document.removeEventListener('keydown', ExamController.handleKeyboard);

    const result = State.get('lastResult');
    if (!result) { Router.navigate('/dashboard'); return; }

    const { scores, lulus, avg_time, sub_materi_stats, questions, answers, flags, bookmarks } = result;
    const pg = APP_CONFIG.PASSING_GRADE;

    // Build sub_materi accuracy table
    const smRows = Object.entries(sub_materi_stats).map(([sm, s]) => {
      const pct = s.total ? Math.round((s.benar / s.total) * 100) : 0;
      const fillCls = pct >= 70 ? 'high' : pct >= 50 ? 'med' : 'low';
      return `<tr>
        <td class="submateri-name">${Utils.escHtml(sm)}</td>
        <td class="submateri-blok">${s.blok}</td>
        <td class="submateri-score mono-font">${s.benar}/${s.total}</td>
        <td>
          <div class="submateri-bar">
            <div class="submateri-fill ${fillCls}" style="width:${pct}%"></div>
          </div>
        </td>
        <td class="submateri-pct">${pct}%</td>
      </tr>`;
    }).join('');

    this._html(`
      <div class="min-h-screen bg-canvas">
        <header class="bg-surface border-b border-border sticky top-0 z-30">
          <div class="container-wide px-4 py-3 flex items-center justify-between">
            <h1 class="text-xl font-bold text-primary">${ICONS.clipboard} Hasil Ujian</h1>
            <button onclick="Router.navigate('/dashboard')" class="btn btn-primary">${ICONS.chevronLeft} Dashboard</button>
          </div>
        </header>

        <main class="container-wide px-4 py-6 space-y-6 result-main">
          <!-- Status Lulus / Tidak -->
          <div class="result-status ${lulus ? 'pass' : 'fail'}">
            <div class="result-status-icon">
              ${lulus ? ICONS.check : ICONS.x}
            </div>
            <h2 class="text-2xl font-bold mb-1 ${lulus ? 'text-ok' : 'text-err'}">
              ${lulus ? 'LOLOS Ambang Batas!' : 'Belum Lolos Ambang Batas'}
            </h2>
            <p class="text-muted text-sm">${Utils.escHtml(result.user)} · ${new Date(result.timestamp).toLocaleString('id-ID')}</p>
            ${result.auto_finish ? '<p class="text-warn text-sm mt-1">${ICONS.clock} Waktu habis – otomatis dikirim</p>' : ''}
          </div>

          <!-- Score Cards -->
          <div class="result-score-grid">
            ${[
              { label:'Total', value: scores.total, max: 500, pass: null, cls: 'neutral' },
              { label:'TWK',   value: scores.twk,   max: 150, pass: pg.TWK, cls: scores.twk >= pg.TWK ? 'pass' : 'fail' },
              { label:'TIU',   value: scores.tiu,   max: 175, pass: pg.TIU, cls: scores.tiu >= pg.TIU ? 'pass' : 'fail' },
              { label:'TKP',   value: scores.tkp,   max: 225, pass: pg.TKP, cls: scores.tkp >= pg.TKP ? 'pass' : 'fail' }
            ].map(s => `
              <article class="score-card">
                <p class="score-label">${ICONS.activity} ${s.label}</p>
                <p class="score-value ${s.cls} mono-font">${s.value}</p>
                ${s.pass !== null ? `<p class="score-passing ${s.cls}">PG: ${s.pass} ${s.value >= s.pass ? ICONS.check : ICONS.x}</p>` : ''}
              </article>
            `).join('')}
          </div>

          <!-- Time Management -->
          <article class="dashboard-card">
            <h3 class="section-title mb-4">${ICONS.clock} Manajemen Waktu (Rata-rata detik/soal)</h3>
            <div class="time-stats">
              ${['TWK','TIU','TKP'].map(blok => `
              <div class="time-stat">
                <div class="time-stat-value mono-font">${avg_time[blok]}s</div>
                <div class="time-stat-label">${blok}</div>
                <div class="time-stat-bar">
                  <div class="time-stat-fill" style="width:${Math.min(100, (avg_time[blok]/120)*100)}%"></div>
                </div>
              </div>`).join('')}
            </div>
          </article>

          <!-- Sub Materi Accuracy -->
          <article class="dashboard-card">
            <h3 class="section-title mb-4">${ICONS.activity} Akurasi per Sub Materi</h3>
            <div class="overflow-x-auto">
              <table class="submateri-table">
                <thead>
                  <tr>
                    <th>Sub Materi</th>
                    <th>Blok</th>
                    <th>Benar/Total</th>
                    <th>Akurasi</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>${smRows}</tbody>
              </table>
            </div>
          </article>

          <!-- Pembahasan Section -->
          <article class="dashboard-card">
            <div class="section-header mb-4">
              <h3 class="section-title">${ICONS.book} Pembahasan</h3>
              <div class="pembahasan-filter">
                ${['Semua','Salah/Poin<4','Ragu & Bookmark'].map((f,i) => `
                  <button onclick="ResultController.filterPembahasan(${i})"
                    data-filter="${i}"
                    class="filter-btn ${i===0 ? 'active' : ''}">${f}</button>
                `).join('')}
              </div>
            </div>
            <div id="pembahasan-list" class="space-y-4"></div>
          </article>
        </main>
      </div>
    `);

    this._applyDarkMode();
    // Initial render semua pembahasan
    ResultController.filterPembahasan(0);
  },

  /* ─────────────────── BRANKAS ─────────────────── */
  async renderBrankas() {
    const user    = State.get('activeUser');
    const brankas = await API.getBrankas(user);
    State.set('brankasData', brankas);
    const allIds  = [...new Set([...brankas.salah, ...brankas.bookmark])];
    const qs      = allIds.length ? await API.getQuestions({ ids: allIds }) : [];

    const renderList = (ids, type) => ids.length === 0
      ? `<div class="empty-state"><div class="empty-icon">${ICONS.fileText}</div><h3 class="empty-title">Belum Ada Soal</h3><p class="empty-desc">Kumpulan soal ${type === 'salah' ? 'salah' : 'dibookmark'} akan tampil di sini.</p></div>`
      : ids.map(id => {
          const q = qs.find(x => x.id === id);
          if (!q) return '';
          return `
          <div class="dashboard-card">
            <div class="flex items-start justify-between gap-2 mb-2">
              <span class="exam-block-badge">${ICONS.shield} ${q.blok} · ${Utils.escHtml(q.sub_materi)}</span>
              <button onclick="BrankasController.remove('${id}','${type}')" class="btn btn-ghost btn-sm icon-sm" aria-label="Hapus">${ICONS.trash}</button>
            </div>
            <p class="exam-question-text text-sm mb-2">${Utils.nl2br(q.teks)}</p>
            <details class="text-sm">
              <summary class="text-accent cursor-pointer font-medium">${ICONS.eye} Lihat Pembahasan</summary>
              <div class="mt-2 p-3 bg-elevated rounded-lg leading-relaxed text-primary">
                ${Utils.nl2br(q.pembahasan || '-')}
              </div>
            </details>
          </div>`;
        }).join('');

    this._html(`
      <div class="min-h-screen bg-canvas">
        <header class="bg-surface border-b border-border sticky top-0 z-30">
          <div class="container-wide px-4 py-3 flex items-center gap-3">
            <button onclick="Router.navigate('/dashboard')" class="btn btn-ghost icon-md" aria-label="Kembali">${ICONS.chevronLeft}</button>
            <h1 class="text-xl font-bold text-primary">${ICONS.flag} Brankas Soal</h1>
          </div>
        </header>
        <main class="container-wide px-4 py-6 page-main">
          <div class="tab-nav">
            <button onclick="BrankasController.showTab('salah')" id="tab-salah" class="tab-btn active">
              ${ICONS.x} Soal Salah (${brankas.salah.length})
            </button>
            <button onclick="BrankasController.showTab('bookmark')" id="tab-bookmark" class="tab-btn">
              ${ICONS.star} Bookmark (${brankas.bookmark.length})
            </button>
          </div>
          <div id="brankas-salah">${renderList(brankas.salah, 'salah')}</div>
          <div id="brankas-bookmark" class="hidden">${renderList(brankas.bookmark, 'bookmark')}</div>
        </main>
      </div>
    `);
    this._applyDarkMode();
  },

  /* ─────────────────── ARSIP ─────────────────── */
  async renderArsip() {
    const user    = State.get('activeUser');
    const results = await API.getResults(user);
    const pkgs    = State.get('packages').length ? State.get('packages') : await API.getPackages();

    this._html(`
      <div class="min-h-screen bg-canvas">
        <header class="bg-surface border-b border-border sticky top-0 z-30">
          <div class="container-wide px-4 py-3 flex items-center gap-3">
            <button onclick="Router.navigate('/dashboard')" class="btn btn-ghost icon-md" aria-label="Kembali">${ICONS.chevronLeft}</button>
            <h1 class="text-xl font-bold text-primary">${ICONS.archive} Arsip Paket & Riwayat Nilai</h1>
          </div>
        </header>
        <main class="container-wide px-4 py-6 space-y-4 page-main">
          ${results.length === 0
            ? `<div class="empty-state"><div class="empty-icon">${ICONS.archive}</div><h3 class="empty-title">Belum Ada Riwayat</h3><p class="empty-desc">Riwayat ujian yang sudah diselesaikan akan tampil di sini.</p></div>`
            : results.map(r => `
            <article class="dashboard-card">
              <div class="flex items-start justify-between">
                <div>
                  <p class="text-primary font-semibold text-sm">${Utils.escHtml(r.pkg_judul || 'Ujian')}</p>
                  <p class="text-muted text-xs mt-0.5">${new Date(r.timestamp).toLocaleString('id-ID')}</p>
                </div>
                <span class="status-badge ${r.lulus ? 'status-ok' : 'status-err'}">
                  ${r.lulus ? `${ICONS.check} LOLOS` : `${ICONS.x} Belum`}
                </span>
              </div>
              <div class="mt-3 grid grid-cols-4 gap-2 text-center">
                ${[['Total',r.scores.total,'activity'],['TWK',r.scores.twk,'activity'],['TIU',r.scores.tiu,'activity'],['TKP',r.scores.tkp,'activity']].map(([l,v,icon]) => `
                  <div class="p-2 bg-elevated rounded-lg">
                    <div class="text-lg font-bold mono-font text-accent">${v}</div>
                    <div class="text-xs text-muted">${l}</div>
                  </div>`).join('')}
              </div>
            </article>
            `).join('')}
        </main>
      </div>
    `);
    this._applyDarkMode();
  },

  /* ─────────────────── LEADERBOARD ─────────────────── */
  async renderLeaderboard() {
    const pkgs   = State.get('packages').length ? State.get('packages') : await API.getPackages();
    const actPkg = pkgs.find(p => p.status === 'AKTIF');
    const board  = await API.getAllResultsForLeaderboard(actPkg?.id);

    // Sort: Lolos dulu (true > false), lalu total skor DESC
    board.sort((a, b) => {
      if (a.lulus !== b.lulus) return b.lulus ? 1 : -1;
      return b.scores.total - a.scores.total;
    });

    this._html(`
      <div class="min-h-screen bg-canvas">
        <header class="bg-surface border-b border-border sticky top-0 z-30">
          <div class="container-wide px-4 py-3 flex items-center gap-3">
            <button onclick="Router.navigate('/dashboard')" class="btn btn-ghost icon-md" aria-label="Kembali">${ICONS.chevronLeft}</button>
            <h1 class="text-xl font-bold text-primary">${ICONS.trophy} Leaderboard Grup</h1>
          </div>
        </header>
        <main class="container-wide px-4 py-6 page-main">
          ${board.length === 0
            ? `<div class="empty-state"><div class="empty-icon">${ICONS.trophy}</div><h3 class="empty-title">Belum Ada Data</h3><p class="empty-desc">Data leaderboard akan muncul setelah ada peserta yang menyelesaikan ujian.</p></div>`
            : `<div class="space-y-3">
                ${board.map((r, i) => `
                <article class="leaderboard-row">
                  <div class="leaderboard-rank ${i===0?'rank-1':i===1?'rank-2':i===2?'rank-3':'other'}">
                    ${i===0 ? ICONS.trophy : i===1 ? ICONS.award : i===2 ? ICONS.shield : i+1}
                  </div>
                  <div class="leaderboard-info">
                    <p class="leaderboard-name">${Utils.escHtml(r.user)}</p>
                    <div class="leaderboard-scores">
                      <span>TWK: ${r.scores.twk}</span>
                      <span>·</span>
                      <span>TIU: ${r.scores.tiu}</span>
                      <span>·</span>
                      <span>TKP: ${r.scores.tkp}</span>
                    </div>
                  </div>
                  <div class="leaderboard-total">
                    <div class="leaderboard-total-value mono-font">${r.scores.total}</div>
                    <div class="leaderboard-total-status ${r.lulus ? 'pass' : 'fail'}">
                      ${r.lulus ? `${ICONS.check} Lolos` : `${ICONS.x} Belum`}
                    </div>
                  </div>
                </article>
                `).join('')}
              </div>`
          }
        </main>
      </div>
    `);
    this._applyDarkMode();
  },

  /* ─────────────────── DRILL ─────────────────── */
  renderDrill() {
    const qs  = State.get('drillQuestions');
    const idx = State.get('examCurrentIdx');
    const q   = qs[idx];
    if (!qs?.length || !q) { Router.navigate('/dashboard'); return; }

    const answered = LS.get(`drill_ans_${q.id}`) || null;
    const fontSize = APP_CONFIG.FONT_SIZES[State.get('fontSizeIdx')];

    this._html(`
      <div class="min-h-screen bg-canvas">
        <header class="bg-surface border-b border-border sticky top-0 z-30">
          <div class="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <button onclick="DrillController.exit()" class="btn btn-ghost icon-md" aria-label="Kembali">${ICONS.chevronLeft}</button>
              <h1 class="text-lg font-bold text-primary">${ICONS.zap} Latihan Fokus</h1>
            </div>
            <span class="text-sm text-muted">${idx+1} / ${qs.length}</span>
          </div>
        </header>
        <main class="max-w-3xl mx-auto px-4 py-6" id="drill-area">
          <!-- Soal -->
          <article class="exam-question-card animate-fade-in mb-4">
            <header class="exam-question-header">
              <span class="exam-block-badge">${ICONS.shield} ${q.blok} · ${Utils.escHtml(q.sub_materi)}</span>
            </header>
            <p class="exam-question-text ${fontSize} mb-4">${Utils.nl2br(q.teks)}</p>
            ${q.gambar_soal ? `<div class="exam-image"><img src="${Utils.escHtml(convertGDriveLink(q.gambar_soal))}" class="max-w-full rounded-xl border cursor-zoom-in" onclick="AppController.showImageModal(this.src)"></div>` : ''}
            <div class="space-y-2.5" id="drill-options">
                          ${Object.entries(q.opsi).map(([key, val]) => {
                            let cls = 'drill-option';
                            let markerCls = 'option-marker';
                            let iconHtml = '';
                            if (answered) {
                              if (q.blok === 'TKP') {
                                const w = Utils.getTkpWeight(q.kunci_tkp, key);
                                if (w === 5) {
                                  cls += ' correct';
                                  iconHtml = `<span class="text-lg shrink-0" style="color: var(--status-ok);">${ICONS.check}</span>`;
                                } else if (key === answered && w < 4) {
                                  cls += ' incorrect';
                                  iconHtml = `<span class="text-lg shrink-0" style="color: var(--status-err);">${ICONS.x}</span>`;
                                } else if (key === answered) {
                                  cls += ' active';
                                } else {
                                  cls += ' disabled';
                                }
                              } else {
                                if (key === q.kunci) {
                                  cls += ' correct';
                                  iconHtml = `<span class="text-lg shrink-0" style="color: var(--status-ok);">${ICONS.check}</span>`;
                                } else if (key === answered) {
                                  cls += ' incorrect';
                                  iconHtml = `<span class="text-lg shrink-0" style="color: var(--status-err);">${ICONS.x}</span>`;
                                } else {
                                  cls += ' disabled';
                                }
                              }
                            }
                            return `
                            <button data-key="${key}" onclick="DrillController.answer('${key}')"
                              class="${cls} ${answered ? 'cursor-default pointer-events-none' : ''}">
                              <span class="${markerCls}">${key}</span>
                              <div class="flex-1">
                                <span class="option-text ${fontSize}">${Utils.nl2br(val)}</span>
                                ${answered && q.blok === 'TKP' && q.kunci_tkp
                                  ? `<span class="ml-2 text-xs font-bold" style="color: var(--accent);">[Bobot: ${Utils.getTkpWeight(q.kunci_tkp, key)}]</span>` : ''}
                              </div>
                              ${iconHtml}
                            </button>`}).join('')}
            </div>
          </article>

          <!-- Pembahasan (muncul setelah menjawab) -->
          <div id="drill-feedback" class="${answered ? '' : 'hidden'}">
            <div class="drill-feedback">
              <div class="drill-feedback-title">${ICONS.target} Pembahasan</div>
              <p class="drill-feedback-text">${Utils.nl2br(q.pembahasan || '-')}</p>
            </div>
          </div>

          <!-- Nav Buttons -->
          <div class="flex gap-3">
            <button onclick="DrillController.prev()" ${idx === 0 ? 'disabled' : ''}
              class="btn btn-secondary flex-1">${ICONS.chevronLeft} Sebelumnya</button>
            ${idx < qs.length - 1
              ? `<button onclick="DrillController.next()" class="btn btn-primary flex-1">Selanjutnya ${ICONS.chevronRight}</button>`
              : `<button onclick="DrillController.exit()" class="btn btn-success flex-1">${ICONS.check} Selesai Latihan</button>`
            }
          </div>
        </main>
      </div>
    `);
    this._applyDarkMode();
  },

  /* ─────────────────── ADMIN ─────────────────── */
  async renderAdmin() {
    if (!State.get('adminAuthed')) {
      this._renderAdminLogin();
      return;
    }

    const pkgs = await API.getPackages();
    const qs   = await API.getQuestions({});
    State.set('packages', pkgs);

    this._html(`
      <div class="min-h-screen bg-canvas">
        <header class="admin-header">
          <div class="admin-header-inner">
            <div class="admin-brand">
              <div class="admin-brand-icon">${ICONS.settings}</div>
              <h1 class="admin-brand-title">Panel Admin — ${Utils.escHtml(APP_CONFIG.APP_NAME)}</h1>
            </div>
            <div class="flex gap-2">
              <button onclick="Router.navigate('/dashboard')" class="btn btn-ghost">${ICONS.chevronLeft} Kembali</button>
              <button onclick="AdminController.logout()" class="btn btn-danger">${ICONS.logout} Keluar Admin</button>
            </div>
          </div>
        </header>

        <main class="admin-main">
          <!-- KELOLA PAKET -->
          <section class="admin-section">
            <h2 class="admin-section-title">${ICONS.clipboard} Kelola Paket Ujian</h2>
            <div class="space-y-3">
              ${pkgs.map(p => `
              <div class="admin-package-row ${p.status.toLowerCase()}">
                <div class="admin-package-info">
                  <p class="admin-package-name">${Utils.escHtml(p.judul)}</p>
                  <p class="admin-package-desc">${p.total_soal} soal · ${new Date(p.created_at).toLocaleDateString('id-ID')}</p>
                </div>
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="admin-package-status ${p.status.toLowerCase()}">${p.status}</span>
                  <select onchange="AdminController.changeStatus('${p.id}', this.value)"
                    class="input admin-select" style="min-width: 140px;">
                    <option value="">Ubah Status</option>
                    ${['DRAFT','AKTIF','ARSIP'].filter(s=>s!==p.status).map(s=>`<option value="${s}">${s}</option>`).join('')}
                  </select>
                </div>
              </div>`).join('')}
            </div>
          </section>

          <!-- UBAH PIN GRUP -->
          <section class="admin-section">
            <h2 class="admin-section-title">${ICONS.lock} Kelola PIN & Peserta</h2>
            <div class="admin-form-grid">
              <div class="admin-form-group">
                <label class="admin-label" for="admin-new-pin">PIN Grup Baru</label>
                <div class="flex gap-2">
                  <input id="admin-new-pin" type="text" maxlength="20" placeholder="PIN baru..."
                    class="input admin-input flex-1">
                  <button onclick="AdminController.savePinGrup()" class="btn btn-primary">${ICONS.check} Simpan</button>
                </div>
              </div>
              <div class="admin-form-group">
                <label class="admin-label" for="admin-new-peserta">Tambah Peserta</label>
                <div class="flex gap-2">
                  <input id="admin-new-peserta" type="text" maxlength="40" placeholder="Nama peserta..."
                    class="input admin-input flex-1">
                  <button onclick="AdminController.addPeserta()" class="btn btn-success">${ICONS.plus} Tambah</button>
                </div>
              </div>
            </div>
          </section>

          <!-- QUICK EDIT SOAL -->
          <section class="admin-section">
            <h2 class="admin-section-title">${ICONS.edit} Quick Edit Soal</h2>
            <div class="admin-form-group">
              <label class="admin-label" for="admin-edit-blok">Filter Blok</label>
              <select id="admin-edit-blok" onchange="AdminController.loadQsForEdit()"
                class="input admin-select">
                <option value="">Semua Blok</option>
                ${['TWK','TIU','TKP'].map(b => `<option value="${b}">${b}</option>`).join('')}
              </select>
            </div>
            <p class="text-sm text-muted mb-3">${qs.length} soal total</p>
            <div id="admin-qs-list" class="admin-q-list"></div>
          </section>

          <!-- BULK IMPORT -->
          <section class="admin-section">
            <h2 class="admin-section-title">${ICONS.upload} Bulk Import Soal</h2>
            <div class="space-y-4">
              <div class="admin-form-group">
                <label class="admin-label" for="admin-import-json">Paste JSON Array Soal</label>
                <textarea id="admin-import-json" rows="6"
                  placeholder='[{"id":"q999","blok":"TWK","sub_materi":"...","teks":"...","opsi":{"A":"..."},"kunci":"A","pembahasan":"..."}]'
                  class="admin-textarea input"></textarea>
              </div>
              <div class="admin-form-group">
                <label class="admin-label">Atau Upload CSV</label>
                <input type="file" id="admin-import-csv" accept=".csv"
                  class="input">
              </div>
              <button onclick="AdminController.bulkImport()" class="btn btn-primary">
                ${ICONS.upload} Import & Validasi
              </button>
              <div id="admin-import-result" class="hidden text-sm mt-2"></div>
            </div>
          </section>
        </main>
      </div>
    `);
    this._applyDarkMode();
    AdminController.loadQsForEdit();
  },

  _renderAdminLogin() {
    this._html(`
      <div class="gate-screen">
        <div class="gate-card" style="max-width: 360px;">
          <div class="gate-header">
            <div class="gate-icon" style="background: color-mix(in srgb, var(--accent) 10%, var(--bg-surface)); border-color: var(--accent);">
              ${ICONS.settings}
            </div>
            <h1 class="gate-title">Panel Admin</h1>
            <p class="gate-subtitle">Akses terbatas untuk koordinator</p>
          </div>

          <div class="gate-form">
            <div class="gate-input-group">
              <input id="admin-pin-input" type="password" maxlength="20" placeholder="PIN Admin..."
                class="gate-input"
                autocomplete="off">
              <p id="admin-pin-error" class="gate-error hidden">${ICONS.alertTriangle} PIN admin salah.</p>
            </div>
            <button onclick="AdminController.login()" class="btn btn-primary btn-lg gate-btn w-full">
              Masuk Admin ${ICONS.chevronRight}
            </button>
            <button onclick="Router.navigate('/dashboard')" class="btn btn-secondary btn-lg w-full mt-2">
              ${ICONS.chevronLeft} Kembali ke Dashboard
            </button>
          </div>
        </div>
      </div>
    `);
    document.getElementById('admin-pin-input')?.addEventListener('keydown', e => {
      if (e.key === 'Enter') AdminController.login();
    });
  }
};

/* ═══════════════════════════════════════════════════════════════
   CONTROLLERS — event handlers & business logic per layar
   ════════════════════════════════════════════════════════════════ */

/* ── GATE CONTROLLER ── */
const GateController = {
  async verifyPin() {
    const input = document.getElementById('gate-pin-input');
    const cfg   = State.get('groupConfig');
    if (!cfg || !input) return;
    if (input.value === cfg.pin_grup) {
      document.getElementById('gate-pin-card').classList.add('hidden');
      document.getElementById('gate-user-card').classList.remove('hidden');
      this._renderUserList(cfg.peserta);
    } else {
      const err = document.getElementById('gate-pin-error');
      if (err) { err.classList.remove('hidden'); input.value = ''; input.focus(); }
    }
  },

  _renderUserList(peserta) {
    const list = document.getElementById('gate-user-list');
    if (!list) return;
    list.innerHTML = peserta.map(nama =>
      `<button onclick="GateController.selectUser('${Utils.escHtml(nama)}')"
        class="w-full text-left px-4 py-3 rounded-xl bg-elevated hover:bg-surface border border-border hover:border-accent text-primary transition-all font-medium flex items-center gap-3">
        ${ICONS.users}
        ${Utils.escHtml(nama)}
       </button>`
    ).join('');
  },

  selectUser(nama) {
    State.set('activeUser', nama);
    LS.set('cat_active_user', nama);
    Router.navigate('/dashboard');
  },

  async addName() {
    const input = document.getElementById('gate-new-name');
    if (!input) return;
    const nama = input.value.trim();
    if (!nama) return;
    const cfg = State.get('groupConfig');
    if (!cfg.peserta.includes(nama)) {
      cfg.peserta.push(nama);
      await API.saveGroupConfig(cfg);
      State.set('groupConfig', cfg);
    }
    this.selectUser(nama);
  }
};

/* ── DASHBOARD CONTROLLER ── */
const DashController = {
  async startFreshExam() {
    const pkg  = State.get('packages').find(p => p.status === 'AKTIF');
    if (!pkg) { alert('Tidak ada paket ujian aktif.'); return; }
    const user = State.get('activeUser');
    // Hapus sesi lama jika ada
    await API.clearSession(pkg.id, user);
    await ExamEngine.startExam(pkg);
  },

  async resumeExam() {
    const pkg  = State.get('packages').find(p => p.status === 'AKTIF');
    if (!pkg) return;
    const user = State.get('activeUser');
    const sess = await API.getSession(pkg.id, user);
    if (sess) await ExamEngine.resumeExam(pkg, sess);
    else await ExamEngine.startExam(pkg);
  },

  async updateSubMateris() {
    const blok     = document.getElementById('drill-blok')?.value;
    const sel      = document.getElementById('drill-submateri');
    if (!sel) return;
    const allQs    = await API.getQuestions(blok ? { blok } : {});
    const sms      = [...new Set(allQs.map(q => q.sub_materi))].sort();
    sel.innerHTML  = `<option value="">Semua</option>` + sms.map(sm =>
      `<option value="${Utils.escHtml(sm)}">${Utils.escHtml(sm)}</option>`).join('');
  },

  async startDrill() {
    const blok     = document.getElementById('drill-blok')?.value;
    const subMateri= document.getElementById('drill-submateri')?.value;
    const jumlah   = parseInt(document.getElementById('drill-count')?.value) || 10;
    // Clear drill answer cache
    LS.keys().filter(k => k.startsWith('drill_ans_')).forEach(k => LS.del(k));
    await DrillEngine.start(blok, subMateri, jumlah);
  },

  filterLearning(tag, btnEl) {
    document.querySelectorAll('.learning-filter-btn').forEach(b => b.classList.remove('is-active'));
    if (btnEl) btnEl.classList.add('is-active');
    document.querySelectorAll('#learning-grid .learning-card').forEach(card => {
      const tags = (card.dataset.tags || '').split(',');
      const show = tag === 'Semua' || tags.includes(tag);
      card.classList.toggle('is-hidden', !show);
    });
  }
};

/* ── KURASI CHANNEL YOUTUBE REFERENSI BELAJAR ── */
const LEARNING_CHANNELS = [
  {
    name: 'Privat Al Faiz',
    handle: '@privatalfaiz',
    initials: 'AF',
    tone: 'all',
    url: 'https://www.youtube.com/@privatalfaiz',
    tags: ['TWK', 'TIU', 'TKP'],
    desc: 'Pembahasan komprehensif TWK, TIU, dan TKP dengan alur pengerjaan terstruktur.'
  },
  {
    name: 'Sang Tutor',
    handle: '@sangtutor',
    initials: 'ST',
    tone: 'tiu',
    url: 'https://www.youtube.com/@sangtutor',
    tags: ['TIU'],
    desc: 'Trik cepat hitung, deret angka, silogisme, dan penalaran analitis TIU.'
  },
  {
    name: 'Viracun',
    handle: '@viracun',
    initials: 'VC',
    tone: 'tiu',
    url: 'https://www.youtube.com/@viracun',
    tags: ['TIU'],
    desc: 'Strategi praktis dan pola cepat untuk menaklukkan tipe soal TIU terbaru.'
  },
  {
    name: 'Dhedi R Ghazali',
    handle: '@tanyacpns',
    initials: 'DG',
    tone: 'twk',
    url: 'https://www.youtube.com/@tanyacpns',
    tags: ['TWK'],
    desc: 'Pendalaman penalaran pilar negara, integritas, dan wawasan kebangsaan.'
  },
  {
    name: 'Fandi AP',
    handle: '@bimbelcpns',
    initials: 'FA',
    tone: 'tkp',
    url: 'https://www.youtube.com/@bimbelcpns',
    tags: ['TKP'],
    desc: 'Bedah pola jawaban skor tertinggi dan studi kasus pelayanan publik TKP.'
  }
];

/* ── EXAM CONTROLLER ── */
const ExamController = {
  async selectOption(key) {
    const qs  = State.get('examQuestions');
    const idx = State.get('examCurrentIdx');
    const q   = qs[idx];
    if (!q) return;
    await ExamEngine.answer(q.id, key);
    Screens.renderExamQuestion();
  },

  async toggleDoubt() {
    const qs  = State.get('examQuestions');
    const idx = State.get('examCurrentIdx');
    const q   = qs[idx];
    if (!q) return;
    await ExamEngine.toggleDoubt(q.id);
    Screens.renderExamQuestion();
  },

  async toggleBookmark() {
    const qs  = State.get('examQuestions');
    const idx = State.get('examCurrentIdx');
    const q   = qs[idx];
    if (!q) return;
    await ExamEngine.toggleBookmark(q.id);
    Screens.renderExamQuestion();
  },

  confirmFinish() {
    const qs   = State.get('examQuestions');
    const sess = State.get('currentSession');
    const answered = Object.keys(sess?.answers || {}).length;
    const unanswered = qs.length - answered;
    const msg = unanswered > 0
      ? `Masih ada ${unanswered} soal belum dijawab. Yakin ingin mengakhiri ujian?`
      : 'Semua soal sudah dijawab. Akhiri ujian sekarang?';
    if (confirm(msg)) ExamEngine.finishExam();
  },

  handleKeyboard(e) {
    // Jangan aktifkan shortcut jika sedang fokus di input
    if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') return;
    const key = e.key.toUpperCase();
    if (['A','B','C','D','E'].includes(key)) ExamController.selectOption(key);
    else if (e.key === 'ArrowRight') ExamEngine.navigate(1);
    else if (e.key === 'ArrowLeft')  ExamEngine.navigate(-1);
    else if (e.key === 'r' || e.key === 'R') ExamController.toggleDoubt();
    else if (e.key === 'b' || e.key === 'B') ExamController.toggleBookmark();
  },

  toggleSidebar() {
    const sidebar = document.getElementById('exam-sidebar');
    if (sidebar) sidebar.classList.toggle('open');
  }
};

/* ── RESULT CONTROLLER ── */
const ResultController = {
  filterPembahasan(filterIdx) {
    // Update active button — ganti style attribute agar tidak konflik dengan Tailwind
    document.querySelectorAll('.filter-btn').forEach((btn, i) => {
      const isActive = (i === filterIdx);
      btn.style.backgroundColor = isActive ? '#4F46E5' : '';
      btn.style.color           = isActive ? '#ffffff' : '';
      btn.style.borderColor     = isActive ? '#4F46E5' : '';
      if (!isActive) {
        btn.style.backgroundColor = '';
        btn.style.color           = '';
        btn.style.borderColor     = '';
      }
      btn.setAttribute('data-active', isActive ? '1' : '0');
    });

    const result = State.get('lastResult');
    if (!result) return;
    const { questions, answers, flags, bookmarks } = result;
    const container = document.getElementById('pembahasan-list');
    if (!container) return;

    let filtered = questions;
    if (filterIdx === 1) {
      filtered = questions.filter(q => {
        const ans = answers[q.id];
        if (q.blok === 'TKP') return !ans || Utils.getTkpWeight(q.kunci_tkp, ans) < 4;
        return !ans || ans !== q.kunci;
      });
    } else if (filterIdx === 2) {
      filtered = questions.filter(q => flags[q.id] === 'doubt' || bookmarks.includes(q.id));
    }

    if (!filtered.length) {
      container.innerHTML = '<p class="text-center text-gray-400 py-8">Tidak ada soal yang sesuai filter</p>';
      return;
    }

    container.innerHTML = filtered.map((q, num) => {
      const ans     = answers[q.id];
      const isDoubt = flags[q.id] === 'doubt';
      const isBk    = bookmarks.includes(q.id);
      let isCorrect = false, label = '';

      if (q.blok === 'TKP') {
        const w = ans ? Utils.getTkpWeight(q.kunci_tkp, ans) : 0;
        isCorrect = w >= 4;
        label = ans ? `Poin: ${w}` : 'Tidak dijawab';
      } else {
        isCorrect = ans && ans === q.kunci;
        label = ans ? `Dijawab: ${ans}` : 'Tidak dijawab';
      }

      return `
      <div class="rounded-xl border p-4 ${isCorrect ? 'border-green-200 dark:border-green-700 bg-green-50 dark:bg-green-900/20' : 'border-red-200 dark:border-red-700 bg-red-50 dark:bg-red-900/20'}">
        <div class="flex items-start justify-between gap-2 mb-2">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-xs font-semibold text-gray-500 dark:text-gray-400">${num+1}. ${Utils.escHtml(q.blok)} · ${Utils.escHtml(q.sub_materi)}</span>
            ${isDoubt ? `<span class="text-xs bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300 px-2 py-0.5 rounded">${ICONS.alertTriangle} Ragu</span>` : ''}
            ${isBk ? '<span class="text-xs bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded">★ Bookmark</span>' : ''}
          </div>
          <span class="text-xs font-bold ${isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'} shrink-0">${label}</span>
        </div>
        <p class="text-sm text-gray-800 dark:text-gray-200 leading-relaxed mb-3">${Utils.nl2br(q.teks)}</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mb-3">
          ${Object.entries(q.opsi).map(([k,v]) => `
          <div class="flex gap-2 items-start text-xs px-3 py-2 rounded-lg
            ${q.blok!=='TKP'&&k===q.kunci ? 'bg-green-100 dark:bg-green-900/40 font-medium' : ans===k&&ans!==q.kunci&&q.blok!=='TKP' ? 'bg-red-100 dark:bg-red-900/40' : 'bg-white/50 dark:bg-gray-700/40'}">
            <span class="font-bold w-4 shrink-0">${k}.</span>
            <span class="text-gray-700 dark:text-gray-300">${Utils.nl2br(v)}</span>
            ${q.blok==='TKP'&&q.kunci_tkp ? `<span class="ml-auto font-bold text-indigo-500 shrink-0">[${Utils.getTkpWeight(q.kunci_tkp,k)}]</span>` : ''}
          </div>`).join('')}
        </div>
        ${q.blok!=='TKP'?`<p class="text-xs text-green-700 dark:text-green-300 font-semibold mb-2">Kunci: ${q.kunci}</p>` : ''}
        <div class="bg-white/70 dark:bg-gray-800/70 rounded-lg p-3 text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
          <strong>${ICONS.lightbulb} Pembahasan:</strong> ${Utils.nl2br(q.pembahasan || '-')}
        </div>
      </div>`;
    }).join('');
  }
};

/* ── DRILL CONTROLLER ── */
const DrillController = {
  async answer(key) {
    const qs  = State.get('drillQuestions');
    const idx = State.get('examCurrentIdx');
    const q   = qs[idx];
    if (!q || LS.get(`drill_ans_${q.id}`)) return; // Sudah dijawab
    LS.set(`drill_ans_${q.id}`, key);
    // Simpan ke brankas jika salah
    const user = State.get('activeUser');
    if (user) {
      let isSalah = false;
      if (q.blok === 'TKP') isSalah = Utils.getTkpWeight(q.kunci_tkp, key) < 4;
      else isSalah = key !== q.kunci;
      if (isSalah) await API.addToBrankas(user, q.id, 'salah');
    }
    Screens.renderDrill();
  },
  next() {
    State.set('examCurrentIdx', State.get('examCurrentIdx') + 1);
    Screens.renderDrill();
  },
  prev() {
    State.set('examCurrentIdx', Math.max(0, State.get('examCurrentIdx') - 1));
    Screens.renderDrill();
  },
  exit() {
    // Bersihkan cache jawaban drill
    LS.keys().filter(k => k.startsWith('drill_ans_')).forEach(k => LS.del(k));
    Router.navigate('/dashboard');
  }
};

/* ── BRANKAS CONTROLLER ── */
const BrankasController = {
  showTab(type) {
    const isBookmark = type === 'bookmark';
    document.getElementById('brankas-salah')?.classList.toggle('hidden', isBookmark);
    document.getElementById('brankas-bookmark')?.classList.toggle('hidden', !isBookmark);
    document.getElementById('tab-salah')?.classList.toggle('border-indigo-600', !isBookmark);
    document.getElementById('tab-salah')?.classList.toggle('text-indigo-600', !isBookmark);
    document.getElementById('tab-salah')?.classList.toggle('border-transparent', isBookmark);
    document.getElementById('tab-salah')?.classList.toggle('text-gray-500', isBookmark);
    document.getElementById('tab-bookmark')?.classList.toggle('border-indigo-600', isBookmark);
    document.getElementById('tab-bookmark')?.classList.toggle('text-indigo-600', isBookmark);
    document.getElementById('tab-bookmark')?.classList.toggle('border-transparent', !isBookmark);
    document.getElementById('tab-bookmark')?.classList.toggle('text-gray-500', !isBookmark);
  },
  async remove(qId, type) {
    if (!confirm('Hapus soal ini dari brankas?')) return;
    const user = State.get('activeUser');
    await API.removeFromBrankas(user, qId, type);
    await Screens.renderBrankas();
  }
};

/* ── ADMIN CONTROLLER ── */
const AdminController = {
  async login() {
    const input = document.getElementById('admin-pin-input');
    if (!input) return;
    const cfg = await API.getGroupConfig();
    if (input.value === cfg.pin_admin) {
      State.set('adminAuthed', true);
      await Screens.renderAdmin();
    } else {
      const err = document.getElementById('admin-pin-error');
      if (err) { err.classList.remove('hidden'); input.value = ''; input.focus(); }
    }
  },
  logout() {
    State.set('adminAuthed', false);
    Router.navigate('/dashboard');
  },
  async changeStatus(pkgId, newStatus) {
    if (!newStatus) return;
    await API.togglePackageStatus(pkgId, newStatus);
    await Screens.renderAdmin();
  },
  async savePinGrup() {
    const input = document.getElementById('admin-new-pin');
    const val   = input?.value.trim();
    if (!val) return alert('PIN tidak boleh kosong');
    const cfg = await API.getGroupConfig();
    cfg.pin_grup = val;
    await API.saveGroupConfig(cfg);
    alert('PIN Grup berhasil diperbarui!');
    if (input) input.value = '';
  },
  async addPeserta() {
    const input = document.getElementById('admin-new-peserta');
    const nama  = input?.value.trim();
    if (!nama) return;
    const cfg = await API.getGroupConfig();
    if (!cfg.peserta.includes(nama)) {
      cfg.peserta.push(nama);
      await API.saveGroupConfig(cfg);
      alert(`Peserta "${nama}" ditambahkan!`);
    } else { alert('Nama sudah ada.'); }
    if (input) input.value = '';
  },
  async loadQsForEdit() {
    const blok = document.getElementById('admin-edit-blok')?.value;
    const qs   = await API.getQuestions(blok ? { blok } : {});
    const list = document.getElementById('admin-qs-list');
    if (!list) return;
    list.innerHTML = qs.slice(0, 50).map(q => `
      <div class="p-3 border border-gray-200 dark:border-gray-600 rounded-xl text-xs">
        <div class="flex items-center justify-between gap-2 mb-1">
          <span class="font-semibold text-gray-700 dark:text-gray-300">[${q.id}] ${q.blok} · ${Utils.escHtml(q.sub_materi)}</span>
          <button onclick="AdminController.editQuestion('${q.id}')"
            class="px-2 py-1 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-lg hover:bg-indigo-200 text-xs font-medium">Edit</button>
        </div>
        <p class="text-gray-600 dark:text-gray-400 line-clamp-2">${Utils.escHtml(q.teks.substring(0,120))}...</p>
      </div>`).join('') + (qs.length > 50 ? `<p class="text-xs text-gray-400 text-center mt-2">... dan ${qs.length - 50} soal lagi</p>` : '');
  },
  async editQuestion(qId) {
    const qs = await API.getQuestions({});
    const q  = qs.find(x => x.id === qId);
    if (!q) return;
    const newTeks = prompt('Edit teks soal:', q.teks);
    if (newTeks === null) return;
    q.teks = newTeks;
    const newPembahasan = prompt('Edit pembahasan:', q.pembahasan);
    if (newPembahasan !== null) q.pembahasan = newPembahasan;
    await API.saveQuestion(q);
    await this.loadQsForEdit();
    alert('Soal berhasil disimpan!');
  },
  async bulkImport() {
    const jsonTA = document.getElementById('admin-import-json')?.value.trim();
    const csvFile = document.getElementById('admin-import-csv')?.files?.[0];
    const resultEl = document.getElementById('admin-import-result');

    let questionsArr = [];
    try {
      if (jsonTA) {
        questionsArr = JSON.parse(jsonTA);
      } else if (csvFile) {
        const text = await csvFile.text();
        questionsArr = parseCsvToQuestions(text);
      } else {
        alert('Masukkan JSON atau pilih file CSV terlebih dahulu.'); return;
      }
    } catch (e) {
      if (resultEl) { resultEl.className = 'text-sm mt-2 text-red-600'; resultEl.textContent = 'JSON tidak valid: ' + e.message; resultEl.classList.remove('hidden'); }
      return;
    }
    const res = await API.bulkImportQuestions(questionsArr);
    if (resultEl) {
      resultEl.classList.remove('hidden');
      if (res.errors?.length) {
        resultEl.className = 'text-sm mt-2 text-orange-600';
        resultEl.innerHTML = `✅ ${res.imported} soal diimpor. ⚠️ ${res.errors.length} error:<br>` +
          res.errors.map(e => `<span class="ml-2">• [${Utils.escHtml(e.id)}]: ${Utils.escHtml(e.errors.join(', '))}</span>`).join('<br>');
      } else {
        resultEl.className = 'text-sm mt-2 text-green-600';
        resultEl.textContent = `✅ ${res.imported} soal berhasil diimpor!`;
      }
    }
    await this.loadQsForEdit();
  }
};

/* ── APP-LEVEL CONTROLLER ── */
const AppController = {
  toggleDark() {
    const dark = !State.get('darkMode');
    State.set('darkMode', dark);
    LS.set('cat_dark_mode', dark);
    if (dark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    // Update icon tanpa re-render
    const icons = document.querySelectorAll('#dark-icon');
    icons.forEach(el => { el.textContent = dark ? '☀️' : '🌙'; });
  },
  changeFontSize(direction) {
    // direction: -1 kecil, 0 reset, 1 besar
    let idx = State.get('fontSizeIdx');
    if (direction === 0) idx = 1;
    else idx = Math.max(0, Math.min(APP_CONFIG.FONT_SIZES.length-1, idx + direction));
    State.set('fontSizeIdx', idx);
    LS.set('cat_font_idx', idx);
    Screens.renderExamQuestion();
  },
  logout() {
    if (!confirm('Keluar dari sesi aktif?')) return;
    LS.del('cat_active_user');
    State.set('activeUser', null);
    ExamEngine.stopTimer();
    Router.navigate('/gate');
  },
  showImageModal(src) {
    const overlay = document.createElement('div');
    overlay.id = 'img-modal';
    overlay.className = 'fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 cursor-zoom-out';
    overlay.innerHTML = `
      <img src="${Utils.escHtml(src)}" class="max-w-full max-h-full rounded-xl shadow-2xl object-contain" alt="Gambar soal">
      <button class="absolute top-4 right-4 text-white text-3xl font-bold hover:text-gray-300" onclick="document.getElementById('img-modal')?.remove()">✕</button>
    `;
    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
    document.body.appendChild(overlay);
  }
};

/* ═══════════════════════════════════════════════════════════════
   BOOTSTRAP
   ════════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Restore preferences
  const darkPref   = LS.get('cat_dark_mode', false);
  const fontPref   = LS.get('cat_font_idx', 1);
  State.set('darkMode', darkPref);
  State.set('fontSizeIdx', fontPref);
  if (darkPref) document.documentElement.classList.add('dark');

  // Expose controllers to global scope (diperlukan oleh onclick inline HTML)
  window.GateController   = GateController;
  window.DashController   = DashController;
  window.ExamController   = ExamController;
  window.ExamEngine       = ExamEngine;
  window.ResultController = ResultController;
  window.DrillController  = DrillController;
  window.BrankasController= BrankasController;
  window.AdminController  = AdminController;
  window.AppController    = AppController;
  window.Router           = Router;

  // Boot router
  Router.init();
});
