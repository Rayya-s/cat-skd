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
    const keys   = Object.keys(q.opsi);
    const shuffled = Utils.shuffle(keys);
    const newOpsi  = {};
    const mapping  = {}; // kunci_lama → kunci_baru
    shuffled.forEach((oldKey, i) => {
      const newKey = String.fromCharCode(65 + i); // A, B, C, ...
      newOpsi[newKey] = q.opsi[oldKey];
      mapping[oldKey] = newKey;
    });
    const newQ = { ...q, opsi: newOpsi, _optionMap: mapping };
    if (q.kunci)     newQ.kunci     = mapping[q.kunci];
    if (q.kunci_tkp) {
      // Susun ulang kunci_tkp sesuai mapping
      const opsiOrder = ['A','B','C','D','E'];
      const weights   = {};
      opsiOrder.forEach((k,i) => { weights[k] = parseInt(q.kunci_tkp[i]) || 0; });
      let newKunciTkp = '';
      opsiOrder.forEach(newKey => {
        const oldKey = Object.keys(mapping).find(ok => mapping[ok] === newKey);
        newKunciTkp += (oldKey ? weights[oldKey] : 0).toString();
      });
      newQ.kunci_tkp = newKunciTkp;
    }
    return newQ;
  },

  /** Konversi newline ke <br> (aman untuk teks soal) */
  nl2br(str) {
    return Utils.escHtml(str).replace(/\n/g,'<br>');
  }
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
      .map(q => Utils.shuffleOptions(q)); // acak ulang opsi (kunci sudah disimpan di jawaban)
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
      this.finishExam(true);
      return;
    }
    State.set('examSecondsLeft', secs);
    // Update timer display tanpa re-render penuh
    const el = document.getElementById('exam-timer');
    if (el) {
      el.textContent = Utils.formatTime(secs);
      if (secs <= 300) el.classList.add('text-red-500','animate-pulse');
    }
    // Auto-save setiap 30 detik
    if (secs % 30 === 0) this._saveSession();
  },

  startTimer() {
    this.stopTimer();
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
      <div class="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-blue-900 flex items-center justify-center p-4">
        <div class="w-full max-w-md">
          <!-- Logo & Title -->
          <div class="text-center mb-8">
            <div class="inline-flex items-center justify-center w-20 h-20 bg-white/10 rounded-2xl mb-4 backdrop-blur-sm border border-white/20">
              <span class="text-4xl">🎯</span>
            </div>
            <h1 class="text-3xl font-bold text-white">${Utils.escHtml(APP_CONFIG.APP_NAME)}</h1>
            <p class="text-indigo-200 mt-1">Try Out &amp; Latihan SKD CPNS 2026</p>
          </div>

          <!-- PIN Card -->
          <div class="bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 p-6 mb-4" id="gate-pin-card">
            <h2 class="text-white font-semibold text-lg mb-4 text-center">🔐 Masukkan PIN Grup</h2>
            <input id="gate-pin-input" type="password" maxlength="12"
              placeholder="PIN Grup..."
              class="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/30 text-white placeholder-white/40 text-center text-2xl tracking-widest focus:outline-none focus:ring-2 focus:ring-indigo-400">
            <p id="gate-pin-error" class="text-red-300 text-sm text-center mt-2 hidden">PIN salah. Coba lagi!</p>
            <button onclick="GateController.verifyPin()"
              class="mt-4 w-full py-3 bg-indigo-500 hover:bg-indigo-400 text-white font-semibold rounded-xl transition-all active:scale-95">
              Masuk →
            </button>
            <p class="text-white/40 text-xs text-center mt-3">Hubungi koordinator untuk PIN grup</p>
          </div>

          <!-- Peserta Card (hidden by default) -->
          <div class="bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 p-6 hidden" id="gate-user-card">
            <h2 class="text-white font-semibold text-lg mb-4">👥 Pilih Namamu</h2>
            <div id="gate-user-list" class="space-y-2 max-h-60 overflow-y-auto pr-1"></div>
            <div class="mt-4 pt-4 border-t border-white/20">
              <p class="text-white/60 text-sm mb-2">Atau tambahkan nama baru:</p>
              <div class="flex gap-2">
                <input id="gate-new-name" type="text" maxlength="40" placeholder="Nama panggilanmu..."
                  class="flex-1 px-3 py-2 rounded-xl bg-white/10 border border-white/30 text-white placeholder-white/40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400">
                <button onclick="GateController.addName()"
                  class="px-4 py-2 bg-green-500 hover:bg-green-400 text-white rounded-xl text-sm font-medium transition-all">
                  + Tambah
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
      <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
        <!-- Top Bar -->
        <header class="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-30">
          <div class="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <span class="text-2xl">🎯</span>
              <div>
                <h1 class="font-bold text-gray-900 dark:text-white">${Utils.escHtml(APP_CONFIG.APP_NAME)}</h1>
                <p class="text-xs text-gray-500 dark:text-gray-400">Halo, <strong>${Utils.escHtml(user)}</strong></p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <button onclick="AppController.toggleDark()" title="Toggle Dark Mode"
                class="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-300">
                <span id="dark-icon">${State.get('darkMode') ? '☀️' : '🌙'}</span>
              </button>
              <button onclick="AppController.logout()"
                class="px-3 py-1.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-gray-700 rounded-lg font-medium">
                Keluar
              </button>
            </div>
          </div>
        </header>

        <main class="max-w-5xl mx-auto px-4 py-6 space-y-6">
          <!-- SIMULASI CAT SECTION -->
          <section>
            <h2 class="text-lg font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
              <span>📋</span> Simulasi CAT Mingguan
            </h2>
            ${activePkg ? `
            <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
              <div class="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span class="inline-block px-2.5 py-1 bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300 text-xs font-semibold rounded-full mb-2">● AKTIF</span>
                  <h3 class="font-bold text-gray-900 dark:text-white text-lg">${Utils.escHtml(activePkg.judul)}</h3>
                  <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    ${activePkg.total_soal} soal
                    <span class="mx-1">·</span>
                    TWK ${activePkg.twk_count} · TIU ${activePkg.tiu_count} · TKP ${activePkg.tkp_count}
                    <span class="mx-1">·</span>
                    ${activePkg.durasi_menit} menit
                  </p>
                  ${savedSession ? `<p class="text-xs text-orange-500 mt-1">⚠️ Sesi belum selesai – ${Utils.formatTime(savedSession.seconds_left || 0)} tersisa</p>` : ''}
                </div>
                <div class="flex flex-col gap-2 min-w-[140px]">
                  ${savedSession
                    ? `<button onclick="DashController.resumeExam()" class="px-4 py-2.5 bg-orange-500 hover:bg-orange-400 text-white font-semibold rounded-xl text-sm transition-all active:scale-95">▶ Lanjutkan</button>
                       <button onclick="DashController.startFreshExam()" class="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-xl text-sm transition-all">🔄 Mulai Baru</button>`
                    : `<button onclick="DashController.startFreshExam()" class="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm transition-all active:scale-95">🚀 Mulai Ujian</button>`
                  }
                </div>
              </div>
            </div>
            ` : `
            <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 text-center">
              <span class="text-4xl block mb-2">📭</span>
              <p class="text-gray-500 dark:text-gray-400">Belum ada paket ujian aktif minggu ini.</p>
            </div>
            `}
          </section>

          <!-- LATIHAN FOKUS SECTION -->
          <section>
            <h2 class="text-lg font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
              <span>⚡</span> Latihan Fokus (Mini Drill)
            </h2>
            <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                <!-- Filter Kategori -->
                <div>
                  <label class="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">Kategori</label>
                  <select id="drill-blok" onchange="DashController.updateSubMateris()"
                    class="w-full px-3 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl text-sm bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-indigo-400 focus:outline-none">
                    <option value="">Semua</option>
                    ${bloks.map(b => `<option value="${b}">${b}</option>`).join('')}
                  </select>
                </div>
                <!-- Filter Sub Materi -->
                <div>
                  <label class="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">Sub Materi</label>
                  <select id="drill-submateri"
                    class="w-full px-3 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl text-sm bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-indigo-400 focus:outline-none">
                    <option value="">Semua</option>
                    ${subMateris.map(sm => `<option value="${Utils.escHtml(sm)}">${Utils.escHtml(sm)}</option>`).join('')}
                  </select>
                </div>
                <!-- Jumlah Soal -->
                <div>
                  <label class="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">Jumlah Soal</label>
                  <select id="drill-count"
                    class="w-full px-3 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl text-sm bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-indigo-400 focus:outline-none">
                    ${[5,10,15,20].map(n => `<option value="${n}">${n} soal</option>`).join('')}
                  </select>
                </div>
              </div>
              <button onclick="DashController.startDrill()"
                class="w-full sm:w-auto px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-xl text-sm transition-all active:scale-95">
                ⚡ Mulai Latihan Fokus
              </button>
            </div>
          </section>

          <!-- FITUR PENDUKUNG -->
          <section>
            <h2 class="text-lg font-bold text-gray-800 dark:text-white mb-3">🗂️ Fitur Pendukung</h2>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button onclick="Router.navigate('/brankas')"
                class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 text-left hover:border-indigo-300 dark:hover:border-indigo-600 transition-all group">
                <div class="text-3xl mb-2">🔖</div>
                <h3 class="font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">Brankas Soal</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Soal salah &amp; bookmark tersimpan</p>
                <div class="mt-2 flex gap-3 text-xs">
                  <span class="text-red-500 font-medium">❌ ${brankas.salah.length} salah</span>
                  <span class="text-yellow-500 font-medium">⭐ ${brankas.bookmark.length} simpan</span>
                </div>
              </button>
              <button onclick="Router.navigate('/arsip')"
                class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 text-left hover:border-indigo-300 dark:hover:border-indigo-600 transition-all group">
                <div class="text-3xl mb-2">📚</div>
                <h3 class="font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">Arsip Paket</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Riwayat ujian &amp; rekap nilai</p>
                <p class="text-xs text-gray-400 dark:text-gray-500 mt-2">${pkgs.filter(p=>p.status==='ARSIP').length} paket diarsipkan</p>
              </button>
              <button onclick="Router.navigate('/leaderboard')"
                class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 text-left hover:border-indigo-300 dark:hover:border-indigo-600 transition-all group">
                <div class="text-3xl mb-2">🏆</div>
                <h3 class="font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">Leaderboard Grup</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Peringkat nilai terbaik grup</p>
              </button>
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

    this._html(`
      <div class="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col" id="exam-root">
        <!-- Exam Header -->
        <header class="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-30">
          <div class="max-w-6xl mx-auto px-4 py-2 flex items-center justify-between gap-4">
            <div class="flex items-center gap-3">
              <span class="text-sm font-medium text-gray-500 dark:text-gray-400">📋 ${Utils.escHtml(State.get('currentPkg')?.judul || 'Ujian')}</span>
            </div>
            <div class="flex items-center gap-3">
              <!-- Font Size Controls -->
              <div class="flex gap-1">
                <button onclick="AppController.changeFontSize(-1)" class="px-2 py-1 text-xs border border-gray-200 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300">A-</button>
                <button onclick="AppController.changeFontSize(0)"  class="px-2 py-1 text-xs border border-gray-200 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300">A</button>
                <button onclick="AppController.changeFontSize(1)"  class="px-2 py-1 text-xs border border-gray-200 dark:border-gray-600 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300">A+</button>
              </div>
              <!-- Dark Mode -->
              <button onclick="AppController.toggleDark()" class="p-1.5 rounded text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-300">
                <span id="dark-icon">${State.get('darkMode') ? '☀️' : '🌙'}</span>
              </button>
              <!-- Timer -->
              <div class="flex items-center gap-1 bg-indigo-50 dark:bg-indigo-900/40 px-3 py-1 rounded-lg">
                <span class="text-indigo-500 text-sm">⏱</span>
                <span id="exam-timer" class="font-mono font-bold text-indigo-700 dark:text-indigo-300 text-lg">
                  ${Utils.formatTime(State.get('examSecondsLeft'))}
                </span>
              </div>
              <!-- Finish Button -->
              <button onclick="ExamController.confirmFinish()"
                class="px-3 py-1.5 bg-red-500 hover:bg-red-400 text-white text-sm font-semibold rounded-lg transition-all">
                Selesai
              </button>
            </div>
          </div>
        </header>

        <div class="flex-1 flex max-w-6xl mx-auto w-full px-4 py-4 gap-4">
          <!-- Question Area -->
          <main class="flex-1 min-w-0" id="exam-question-area"></main>

          <!-- Nomor Navigator Sidebar — selalu di-render, visibilitas lewat CSS -->
          <aside id="exam-sidebar" style="width:256px;flex-shrink:0;">
            <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 sticky top-20">
              <h3 class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Navigasi Soal</h3>
              <!-- Legenda -->
              <div class="grid grid-cols-2 gap-1 text-xs mb-3 text-gray-600 dark:text-gray-400">
                <span class="flex items-center gap-1"><span class="w-3 h-3 rounded bg-green-500 inline-block"></span> Terjawab</span>
                <span class="flex items-center gap-1"><span class="w-3 h-3 rounded bg-yellow-400 inline-block"></span> Ragu</span>
                <span class="flex items-center gap-1"><span class="w-3 h-3 rounded bg-red-400 inline-block"></span> Dilewati</span>
                <span class="flex items-center gap-1"><span class="w-3 h-3 rounded bg-gray-200 dark:bg-gray-600 inline-block"></span> Belum</span>
              </div>
              <div id="exam-nav-grid" class="grid grid-cols-5 gap-1 overflow-y-auto" style="max-height:420px;"></div>
            </div>
          </aside>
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
    const blokLabel  = { TWK: '📘 Tes Wawasan Kebangsaan', TIU: '🔢 Tes Intelegensi Umum', TKP: '💡 Tes Karakteristik Pribadi' }[q.blok];

    // Question area HTML
    const qHtml = `
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 mb-4">
        <!-- Blok & Nomor -->
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2">
            <span class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/40 px-2.5 py-1 rounded-full">${blokLabel}</span>
            <span class="text-xs text-gray-400">${idx + 1} / ${qs.length}</span>
          </div>
          <div class="flex items-center gap-2">
            <button id="btn-doubt" onclick="ExamController.toggleDoubt()"
              class="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all
              ${isDoubt ? 'bg-yellow-100 border-yellow-400 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300' : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}">
              ⚠️ ${isDoubt ? 'Ragu-ragu' : 'Tandai Ragu'}
            </button>
            <button id="btn-bookmark" onclick="ExamController.toggleBookmark()"
              class="text-xl transition-transform hover:scale-110 ${isBookmark ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'}">
              ★
            </button>
          </div>
        </div>

        <!-- Soal -->
        <div class="${fontSize} text-gray-800 dark:text-gray-100 leading-relaxed mb-4" id="q-teks">
          ${Utils.nl2br(q.teks)}
        </div>

        <!-- Gambar soal (jika ada) -->
        ${q.gambar_soal ? `
        <div class="mb-4">
          <img src="${Utils.escHtml(convertGDriveLink(q.gambar_soal))}"
            alt="Gambar soal" loading="lazy"
            onclick="AppController.showImageModal(this.src)"
            class="max-w-full h-auto rounded-xl border border-gray-200 dark:border-gray-600 cursor-zoom-in hover:opacity-90 transition-opacity">
        </div>` : ''}

        <!-- Opsi Jawaban -->
        <div class="space-y-2.5" id="option-list">
          ${Object.entries(q.opsi).map(([key, val]) => `
          <button data-key="${key}" onclick="ExamController.selectOption('${key}')"
            class="option-btn w-full flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all
            ${answered === key
              ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/40 dark:border-indigo-500'
              : 'border-gray-200 dark:border-gray-600 hover:border-indigo-300 hover:bg-indigo-50/50 dark:hover:bg-gray-700/50'}">
            <span class="shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center font-bold text-sm
              ${answered === key
                ? 'border-indigo-500 bg-indigo-500 text-white'
                : 'border-gray-300 dark:border-gray-500 text-gray-500 dark:text-gray-400'}">
              ${key}
            </span>
            <span class="${fontSize} text-gray-800 dark:text-gray-100">${Utils.nl2br(val)}</span>
          </button>
          `).join('')}
        </div>
      </div>

      <!-- Navigation Buttons -->
      <div class="flex gap-3">
        <button onclick="ExamEngine.navigate(-1)" ${idx === 0 ? 'disabled' : ''}
          class="flex-1 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
          ← Sebelumnya
        </button>
        ${idx < qs.length - 1
          ? `<button onclick="ExamEngine.navigate(1)"
              class="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-all">
              Selanjutnya →
            </button>`
          : `<button onclick="ExamController.confirmFinish()"
              class="flex-1 py-3 bg-red-500 hover:bg-red-400 text-white rounded-xl font-semibold transition-all">
              🏁 Selesai Ujian
            </button>`
        }
      </div>
    `;

    const qArea = document.getElementById('exam-question-area');
    if (qArea) qArea.innerHTML = qHtml;

    // Render nav grid
    this._renderNavGrid(qs, sess, idx);
  },

  _renderNavGrid(qs, sess, currentIdx) {
    const grid = document.getElementById('exam-nav-grid');
    if (!grid) return;

    // Group by blok
    const blokBoundaries = { TWK: null, TIU: null, TKP: null };
    qs.forEach((q, i) => {
      if (!blokBoundaries[q.blok]) blokBoundaries[q.blok] = i;
    });

    let html = '';
    let lastBlok = null;

    qs.forEach((q, i) => {
      if (q.blok !== lastBlok) {
        const blokNames = { TWK: 'TWK', TIU: 'TIU', TKP: 'TKP' };
        html += `<div class="col-span-5 text-xs font-bold text-gray-400 dark:text-gray-500 mt-2 mb-1 uppercase">${blokNames[q.blok]}</div>`;
        lastBlok = q.blok;
      }
      const flag = sess.flags[q.id];
      const ans  = sess.answers[q.id];
      const isBk = sess.bookmarks.includes(q.id);
      let cls    = 'bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300';
      if (ans)                           cls = 'bg-green-500 text-white';
      if (flag === 'doubt')              cls = 'bg-yellow-400 text-white';
      if (flag === 'visited' && !ans)    cls = 'bg-red-400 text-white';
      if (i === currentIdx)              cls += ' ring-2 ring-offset-1 ring-indigo-500';
      html += `
        <button onclick="ExamEngine.jumpTo(${i})"
          class="relative w-9 h-9 rounded-lg text-xs font-bold transition-all hover:scale-105 ${cls}">
          ${i + 1}
          ${isBk ? `<span class="absolute -top-1 -right-1 text-yellow-400 text-xs">★</span>` : ''}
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
      return `<tr class="border-b border-gray-100 dark:border-gray-700">
        <td class="py-2 px-3 text-sm font-medium text-gray-700 dark:text-gray-300">${Utils.escHtml(sm)}</td>
        <td class="py-2 px-3 text-xs text-gray-500 dark:text-gray-400">${s.blok}</td>
        <td class="py-2 px-3 text-sm text-center">${s.benar}/${s.total}</td>
        <td class="py-2 px-3">
          <div class="flex items-center gap-2">
            <div class="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div class="h-2 rounded-full ${pct>=70?'bg-green-500':pct>=50?'bg-yellow-500':'bg-red-500'}" style="width:${pct}%"></div>
            </div>
            <span class="text-xs font-medium text-gray-600 dark:text-gray-400 w-10 text-right">${pct}%</span>
          </div>
        </td>
      </tr>`;
    }).join('');

    this._html(`
      <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
        <header class="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-30">
          <div class="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
            <h1 class="font-bold text-gray-900 dark:text-white">📊 Hasil Ujian</h1>
            <button onclick="Router.navigate('/dashboard')"
              class="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition-all">
              ← Dashboard
            </button>
          </div>
        </header>

        <main class="max-w-4xl mx-auto px-4 py-6 space-y-6">
          <!-- Status Lulus / Tidak -->
          <div class="rounded-2xl p-6 text-center ${lulus
            ? 'bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700'
            : 'bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700'}">
            <div class="text-5xl mb-3">${lulus ? '🎉' : '📚'}</div>
            <h2 class="text-2xl font-bold ${lulus ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}">
              ${lulus ? 'LOLOS Ambang Batas!' : 'Belum Lolos Ambang Batas'}
            </h2>
            <p class="text-gray-500 dark:text-gray-400 text-sm mt-1">
              ${Utils.escHtml(result.user)} · ${new Date(result.timestamp).toLocaleString('id-ID')}
            </p>
            ${result.auto_finish ? '<p class="text-orange-500 text-sm mt-1">⏰ Waktu habis – otomatis dikirim</p>' : ''}
          </div>

          <!-- Score Cards -->
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            ${[
              { label:'Total', value: scores.total, max: 500, color: 'indigo', pass: null },
              { label:'TWK',   value: scores.twk,   max: 150, color: scores.twk>=pg.TWK?'green':'red', pass: pg.TWK },
              { label:'TIU',   value: scores.tiu,   max: 175, color: scores.tiu>=pg.TIU?'green':'red', pass: pg.TIU },
              { label:'TKP',   value: scores.tkp,   max: 225, color: scores.tkp>=pg.TKP?'green':'red', pass: pg.TKP }
            ].map(s => `
              <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 text-center">
                <p class="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">${s.label}</p>
                <p class="text-3xl font-black text-${s.color}-600 dark:text-${s.color}-400 mt-1">${s.value}</p>
                ${s.pass !== null ? `<p class="text-xs text-gray-400 mt-1">PG: ${s.pass} ${s.value >= s.pass ? '✅' : '❌'}</p>` : ''}
              </div>
            `).join('')}
          </div>

          <!-- Time Management -->
          <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
            <h3 class="font-bold text-gray-900 dark:text-white mb-4">⏱ Manajemen Waktu (Rata-rata detik/soal)</h3>
            <div class="grid grid-cols-3 gap-4">
              ${['TWK','TIU','TKP'].map(blok => `
              <div class="text-center">
                <div class="text-2xl font-bold text-indigo-600 dark:text-indigo-400">${avg_time[blok]}s</div>
                <div class="text-xs text-gray-500 dark:text-gray-400 mt-1">${blok}</div>
                <div class="mt-2 bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                  <div class="bg-indigo-500 h-2 rounded-full" style="width:${Math.min(100, (avg_time[blok]/120)*100)}%"></div>
                </div>
              </div>`).join('')}
            </div>
          </div>

          <!-- Sub Materi Accuracy -->
          <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
            <h3 class="font-bold text-gray-900 dark:text-white mb-4">📈 Akurasi per Sub Materi</h3>
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="text-left text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
                    <th class="pb-2 px-3">Sub Materi</th>
                    <th class="pb-2 px-3">Blok</th>
                    <th class="pb-2 px-3 text-center">Benar/Total</th>
                    <th class="pb-2 px-3">Akurasi</th>
                  </tr>
                </thead>
                <tbody>${smRows}</tbody>
              </table>
            </div>
          </div>

          <!-- Pembahasan Section -->
          <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
            <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h3 class="font-bold text-gray-900 dark:text-white">📖 Pembahasan</h3>
              <div class="flex gap-2">
                ${['Semua','Salah/Poin<4','Ragu & Bookmark'].map((f,i) =>
                  `<button onclick="ResultController.filterPembahasan(${i})"
                    data-filter="${i}"
                    class="filter-btn px-3 py-1 rounded-lg text-xs font-medium border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
                    style="${i===0 ? 'background-color:#4F46E5;color:#ffffff;border-color:#4F46E5' : ''}">
                    ${f}
                  </button>`
                ).join('')}
              </div>
            </div>
            <div id="pembahasan-list" class="space-y-4"></div>
          </div>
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
      ? `<p class="text-gray-400 dark:text-gray-600 text-center py-8">Belum ada soal di sini</p>`
      : ids.map(id => {
          const q = qs.find(x => x.id === id);
          if (!q) return '';
          return `
          <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4">
            <div class="flex items-start justify-between gap-2 mb-2">
              <span class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/40 px-2 py-0.5 rounded">${q.blok} · ${Utils.escHtml(q.sub_materi)}</span>
              <button onclick="BrankasController.remove('${id}','${type}')"
                class="text-xs text-red-400 hover:text-red-600 shrink-0">✕ Hapus</button>
            </div>
            <p class="text-sm text-gray-800 dark:text-gray-200 leading-relaxed mb-2">${Utils.nl2br(q.teks)}</p>
            <details class="text-sm">
              <summary class="text-indigo-600 dark:text-indigo-400 cursor-pointer font-medium">Lihat Pembahasan</summary>
              <div class="mt-2 p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg text-gray-700 dark:text-gray-300 leading-relaxed">
                ${Utils.nl2br(q.pembahasan || '-')}
              </div>
            </details>
          </div>`;
        }).join('');

    this._html(`
      <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
        <header class="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-30">
          <div class="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
            <button onclick="Router.navigate('/dashboard')" class="text-gray-500 dark:text-gray-400 hover:text-gray-700">←</button>
            <h1 class="font-bold text-gray-900 dark:text-white">🔖 Brankas Soal</h1>
          </div>
        </header>
        <main class="max-w-3xl mx-auto px-4 py-6">
          <div class="border-b border-gray-200 dark:border-gray-700 mb-6 flex gap-4">
            <button onclick="BrankasController.showTab('salah')" id="tab-salah"
              class="pb-3 font-semibold text-sm border-b-2 border-indigo-600 text-indigo-600">
              ❌ Soal Salah (${brankas.salah.length})
            </button>
            <button onclick="BrankasController.showTab('bookmark')" id="tab-bookmark"
              class="pb-3 font-semibold text-sm border-b-2 border-transparent text-gray-500 dark:text-gray-400">
              ⭐ Bookmark (${brankas.bookmark.length})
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
      <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
        <header class="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-30">
          <div class="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
            <button onclick="Router.navigate('/dashboard')" class="text-gray-500 dark:text-gray-400">←</button>
            <h1 class="font-bold text-gray-900 dark:text-white">📚 Arsip Paket & Riwayat Nilai</h1>
          </div>
        </header>
        <main class="max-w-3xl mx-auto px-4 py-6 space-y-4">
          ${results.length === 0 ? '<p class="text-center text-gray-400 py-12">Belum ada riwayat ujian</p>' :
            results.map(r => `
            <div class="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4">
              <div class="flex items-start justify-between">
                <div>
                  <p class="font-semibold text-gray-900 dark:text-white text-sm">${Utils.escHtml(r.pkg_judul || 'Ujian')}</p>
                  <p class="text-xs text-gray-400 mt-0.5">${new Date(r.timestamp).toLocaleString('id-ID')}</p>
                </div>
                <span class="text-xs font-bold px-2 py-1 rounded-full ${r.lulus ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300' : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'}">
                  ${r.lulus ? '✅ LOLOS' : '❌ Belum'}
                </span>
              </div>
              <div class="mt-3 grid grid-cols-4 gap-2 text-center">
                ${[['Total',r.scores.total,'indigo'],['TWK',r.scores.twk,'blue'],['TIU',r.scores.tiu,'purple'],['TKP',r.scores.tkp,'pink']].map(([l,v,c]) =>
                  `<div class="bg-${c}-50 dark:bg-${c}-900/20 rounded-lg py-2">
                    <div class="text-sm font-bold text-${c}-700 dark:text-${c}-400">${v}</div>
                    <div class="text-xs text-gray-400">${l}</div>
                  </div>`).join('')}
              </div>
            </div>
            `).join('')
          }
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

    this._html(`
      <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
        <header class="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-30">
          <div class="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
            <button onclick="Router.navigate('/dashboard')" class="text-gray-500 dark:text-gray-400">←</button>
            <h1 class="font-bold text-gray-900 dark:text-white">🏆 Leaderboard Grup</h1>
          </div>
        </header>
        <main class="max-w-3xl mx-auto px-4 py-6">
          ${board.length === 0
            ? '<p class="text-center text-gray-400 py-12">Belum ada data nilai</p>'
            : `<div class="space-y-3">
              ${board.map((r, i) => `
              <div class="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 flex items-center gap-4">
                <div class="text-2xl font-black ${i===0?'text-yellow-500':i===1?'text-gray-400':i===2?'text-orange-400':'text-gray-300'} w-10 text-center">
                  ${i===0?'🥇':i===1?'🥈':i===2?'🥉':i+1}
                </div>
                <div class="flex-1">
                  <p class="font-bold text-gray-900 dark:text-white">${Utils.escHtml(r.user)}</p>
                  <div class="flex gap-2 mt-1 text-xs text-gray-400">
                    <span>TWK: ${r.scores.twk}</span>
                    <span>·</span>
                    <span>TIU: ${r.scores.tiu}</span>
                    <span>·</span>
                    <span>TKP: ${r.scores.tkp}</span>
                  </div>
                </div>
                <div class="text-right">
                  <div class="text-xl font-black text-indigo-600 dark:text-indigo-400">${r.scores.total}</div>
                  <div class="text-xs ${r.lulus ? 'text-green-500' : 'text-red-400'}">${r.lulus ? '✅ Lolos' : '❌ Belum'}</div>
                </div>
              </div>`).join('')}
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
      <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
        <header class="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-30">
          <div class="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <button onclick="DrillController.exit()" class="text-gray-500 dark:text-gray-400">←</button>
              <h1 class="font-bold text-gray-900 dark:text-white">⚡ Latihan Fokus</h1>
            </div>
            <span class="text-sm text-gray-500 dark:text-gray-400">${idx+1} / ${qs.length}</span>
          </div>
        </header>
        <main class="max-w-3xl mx-auto px-4 py-6" id="drill-area">
          <!-- Soal -->
          <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 mb-4">
            <div class="mb-3">
              <span class="text-xs font-semibold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/40 px-2.5 py-1 rounded-full">${q.blok} · ${Utils.escHtml(q.sub_materi)}</span>
            </div>
            <p class="${fontSize} text-gray-800 dark:text-gray-100 leading-relaxed mb-4">${Utils.nl2br(q.teks)}</p>
            ${q.gambar_soal ? `<div class="mb-4"><img src="${Utils.escHtml(convertGDriveLink(q.gambar_soal))}" class="max-w-full rounded-xl border cursor-zoom-in" onclick="AppController.showImageModal(this.src)"></div>` : ''}
            <div class="space-y-2.5" id="drill-options">
              ${Object.entries(q.opsi).map(([key, val]) => `
              <button data-key="${key}" onclick="DrillController.answer('${key}')"
                class="drill-opt w-full flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all
                ${answered ? (key===q.kunci ? 'border-green-500 bg-green-50 dark:bg-green-900/30' : key===answered&&answered!==q.kunci ? 'border-red-400 bg-red-50 dark:bg-red-900/30' : 'border-gray-200 dark:border-gray-600 opacity-60') : 'border-gray-200 dark:border-gray-600 hover:border-purple-400 hover:bg-purple-50/50 dark:hover:bg-gray-700/50'}
                ${answered ? 'cursor-default pointer-events-none' : ''}">
                <span class="shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center font-bold text-sm
                  ${answered && key===q.kunci ? 'border-green-500 bg-green-500 text-white' : answered && key===answered ? 'border-red-400 bg-red-400 text-white' : 'border-gray-300 dark:border-gray-500 text-gray-500'}">
                  ${key}
                </span>
                <div class="flex-1">
                  <span class="${fontSize} text-gray-800 dark:text-gray-100">${Utils.nl2br(val)}</span>
                  ${answered && q.blok === 'TKP' && q.kunci_tkp
                    ? `<span class="ml-2 text-xs font-bold text-indigo-500">[Bobot: ${Utils.getTkpWeight(q.kunci_tkp, key)}]</span>` : ''}
                </div>
                ${answered && key === q.kunci ? `<span class="text-green-500 text-lg shrink-0">✓</span>` : ''}
                ${answered && key === answered && answered !== q.kunci ? `<span class="text-red-400 text-lg shrink-0">✗</span>` : ''}
              </button>`).join('')}
            </div>
          </div>

          <!-- Pembahasan (muncul setelah menjawab) -->
          <div id="drill-feedback" class="${answered ? '' : 'hidden'}">
            <div class="bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl border border-indigo-200 dark:border-indigo-700 p-4 mb-4">
              <p class="font-semibold text-indigo-800 dark:text-indigo-200 mb-1">💡 Pembahasan</p>
              <p class="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">${Utils.nl2br(q.pembahasan || '-')}</p>
            </div>
          </div>

          <!-- Nav Buttons -->
          <div class="flex gap-3">
            <button onclick="DrillController.prev()" ${idx === 0 ? 'disabled' : ''}
              class="flex-1 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl font-medium text-gray-700 dark:text-gray-300 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all">
              ← Sebelumnya
            </button>
            ${idx < qs.length - 1
              ? `<button onclick="DrillController.next()"
                  class="flex-1 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-medium transition-all">
                  Selanjutnya →
                </button>`
              : `<button onclick="DrillController.exit()"
                  class="flex-1 py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl font-semibold transition-all">
                  🏁 Selesai Latihan
                </button>`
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
      <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
        <header class="bg-gray-900 shadow-sm sticky top-0 z-30">
          <div class="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <span class="text-lg">⚙️</span>
              <h1 class="font-bold text-white">Panel Admin — ${Utils.escHtml(APP_CONFIG.APP_NAME)}</h1>
            </div>
            <div class="flex gap-3">
              <button onclick="Router.navigate('/dashboard')" class="text-gray-300 hover:text-white text-sm">← Kembali</button>
              <button onclick="AdminController.logout()" class="text-red-400 hover:text-red-300 text-sm">Keluar Admin</button>
            </div>
          </div>
        </header>

        <main class="max-w-5xl mx-auto px-4 py-6 space-y-6">
          <!-- KELOLA PAKET -->
          <section class="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
            <h2 class="font-bold text-gray-900 dark:text-white mb-4">📋 Kelola Paket Ujian</h2>
            <div class="space-y-3">
              ${pkgs.map(p => `
              <div class="flex items-center justify-between p-3 rounded-xl border ${p.status==='AKTIF'?'border-green-200 bg-green-50 dark:border-green-700 dark:bg-green-900/20':p.status==='ARSIP'?'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/30':'border-yellow-200 bg-yellow-50 dark:border-yellow-700 dark:bg-yellow-900/20'}">
                <div>
                  <p class="font-medium text-sm text-gray-900 dark:text-white">${Utils.escHtml(p.judul)}</p>
                  <p class="text-xs text-gray-400 mt-0.5">${p.total_soal} soal · ${new Date(p.created_at).toLocaleDateString('id-ID')}</p>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs font-bold px-2 py-1 rounded-full
                    ${p.status==='AKTIF'?'bg-green-100 text-green-700':p.status==='ARSIP'?'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400':'bg-yellow-100 text-yellow-700'}">
                    ${p.status}
                  </span>
                  <select onchange="AdminController.changeStatus('${p.id}', this.value)"
                    class="text-xs border border-gray-200 dark:border-gray-600 rounded-lg px-2 py-1 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                    <option value="">Ubah →</option>
                    ${['DRAFT','AKTIF','ARSIP'].filter(s=>s!==p.status).map(s=>`<option value="${s}">${s}</option>`).join('')}
                  </select>
                </div>
              </div>`).join('')}
            </div>
          </section>

          <!-- UBAH PIN GRUP -->
          <section class="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
            <h2 class="font-bold text-gray-900 dark:text-white mb-4">🔑 Kelola PIN & Peserta</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">PIN Grup Baru</label>
                <div class="flex gap-2">
                  <input id="admin-new-pin" type="text" maxlength="20" placeholder="PIN baru..."
                    class="flex-1 px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-xl text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-400 focus:outline-none">
                  <button onclick="AdminController.savePinGrup()"
                    class="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium">Simpan</button>
                </div>
              </div>
              <div>
                <label class="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">Tambah Peserta</label>
                <div class="flex gap-2">
                  <input id="admin-new-peserta" type="text" maxlength="40" placeholder="Nama peserta..."
                    class="flex-1 px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-xl text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-400 focus:outline-none">
                  <button onclick="AdminController.addPeserta()"
                    class="px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-xl text-sm font-medium">+ Tambah</button>
                </div>
              </div>
            </div>
          </section>

          <!-- QUICK EDIT SOAL -->
          <section class="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
            <h2 class="font-bold text-gray-900 dark:text-white mb-4">✏️ Quick Edit Soal</h2>
            <div class="mb-3 flex flex-wrap gap-2">
              <select id="admin-edit-blok" onchange="AdminController.loadQsForEdit()"
                class="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-xl text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none">
                <option value="">Semua Blok</option>
                ${['TWK','TIU','TKP'].map(b => `<option value="${b}">${b}</option>`).join('')}
              </select>
              <span class="text-xs text-gray-400 self-center">${qs.length} soal total</span>
            </div>
            <div id="admin-qs-list" class="space-y-2 max-h-80 overflow-y-auto pr-1"></div>
          </section>

          <!-- BULK IMPORT -->
          <section class="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
            <h2 class="font-bold text-gray-900 dark:text-white mb-4">📥 Bulk Import Soal</h2>
            <div class="space-y-3">
              <div>
                <label class="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">Paste JSON Array Soal</label>
                <textarea id="admin-import-json" rows="6" placeholder='[{"id":"q999","blok":"TWK","sub_materi":"...","teks":"...","opsi":{"A":"..."},"kunci":"A","pembahasan":"..."}]'
                  class="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-xl text-xs font-mono bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-400 focus:outline-none resize-y"></textarea>
              </div>
              <div>
                <label class="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1 block">Atau Upload CSV</label>
                <input type="file" id="admin-import-csv" accept=".csv"
                  class="text-xs text-gray-500 dark:text-gray-400 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 dark:file:bg-indigo-900/40 dark:file:text-indigo-300 hover:file:bg-indigo-100">
              </div>
              <button onclick="AdminController.bulkImport()"
                class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition-all">
                📥 Import & Validasi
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
      <div class="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div class="w-full max-w-sm">
          <div class="text-center mb-8">
            <span class="text-5xl block mb-3">⚙️</span>
            <h1 class="text-2xl font-bold text-white">Panel Admin</h1>
            <p class="text-gray-400 text-sm mt-1">Akses terbatas untuk koordinator</p>
          </div>
          <div class="bg-gray-800 rounded-2xl border border-gray-700 p-6">
            <input id="admin-pin-input" type="password" maxlength="20" placeholder="PIN Admin..."
              class="w-full px-4 py-3 rounded-xl bg-gray-700 border border-gray-600 text-white placeholder-gray-500 text-center text-xl tracking-widest focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <p id="admin-pin-error" class="text-red-400 text-sm text-center mt-2 hidden">PIN admin salah.</p>
            <button onclick="AdminController.login()"
              class="mt-4 w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all">
              Masuk Admin →
            </button>
            <button onclick="Router.navigate('/dashboard')"
              class="mt-2 w-full py-2 text-gray-400 hover:text-gray-200 text-sm transition-all">
              ← Kembali ke Dashboard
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
        class="w-full text-left px-4 py-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 hover:border-indigo-400 text-white transition-all font-medium">
        👤 ${Utils.escHtml(nama)}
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
  }
};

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
            ${isDoubt ? '<span class="text-xs bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300 px-2 py-0.5 rounded">⚠️ Ragu</span>' : ''}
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
          <strong>💡 Pembahasan:</strong> ${Utils.nl2br(q.pembahasan || '-')}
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
