/**
 * api.js — CAT SKD Hub
 * Adapter pattern: jika GAS_URL diisi → fetch ke Google Apps Script.
 * Jika kosong → gunakan mock-data.js + localStorage secara transparan.
 */

'use strict';

/* ═══════════════════════════════════════════════════════════════
   KONFIGURASI — isi GAS_URL dengan URL deploy Google Apps Script
   ketika backend sudah siap. Biarkan kosong untuk mode offline.
   ════════════════════════════════════════════════════════════════ */
const GAS_URL = 'https://script.google.com/macros/s/AKfycbxa3KndfRhtgyD00Y3hWq8PuZTdn9-pHb31zR4x1WrxFhN-xQX2sJJybbxWLFZVpDKz/exec'; // contoh: 'https://script.google.com/macros/s/xxx/exec'

/* ════════════════════════════════════════════════════════════════
   STORAGE HELPERS
   ════════════════════════════════════════════════════════════════ */
const LS = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* quota */ }
  },
  del(key) { localStorage.removeItem(key); },
  keys() { return Object.keys(localStorage); }
};

/* ════════════════════════════════════════════════════════════════
   GOOGLE DRIVE LINK CONVERTER
   Konversi link share Google Drive ke direct image URL
   ════════════════════════════════════════════════════════════════ */
function convertGDriveLink(url) {
  if (!url) return url;
  // Format: https://drive.google.com/file/d/FILE_ID/view?...
  const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (match) return `https://drive.google.com/uc?export=view&id=${match[1]}`;
  // Format: https://drive.google.com/open?id=FILE_ID
  const match2 = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (match2) return `https://drive.google.com/uc?export=view&id=${match2[1]}`;
  return url;
}

/* ════════════════════════════════════════════════════════════════
   MOCK ADAPTER — operasi berbasis localStorage + mock-data.js
   ════════════════════════════════════════════════════════════════ */
const MockAdapter = {

  /* ── Konfigurasi Grup ── */
  async getGroupConfig() {
    const stored = LS.get('cat_group_config');
    return stored || window.MOCK_GROUP_CONFIG;
  },

  async saveGroupConfig(config) {
    LS.set('cat_group_config', config);
    return { ok: true };
  },

  /* ── Paket Soal ── */
  async getPackages() {
    const stored = LS.get('cat_packages');
    return stored || window.MOCK_PACKAGES;
  },

  async savePackage(pkg) {
    const pkgs = await this.getPackages();
    const idx = pkgs.findIndex(p => p.id === pkg.id);
    if (idx >= 0) pkgs[idx] = pkg; else pkgs.push(pkg);
    LS.set('cat_packages', pkgs);
    return { ok: true, data: pkg };
  },

  async togglePackageStatus(pkgId, newStatus) {
    const pkgs = await this.getPackages();
    const pkg = pkgs.find(p => p.id === pkgId);
    if (!pkg) return { ok: false, error: 'Paket tidak ditemukan' };
    pkg.status = newStatus;
    LS.set('cat_packages', pkgs);
    return { ok: true, data: pkg };
  },

  /* ── Soal ── */
  async getQuestions(filter = {}) {
    const stored = LS.get('cat_questions');
    let qs = stored || window.MOCK_QUESTIONS;
    if (filter.blok)       qs = qs.filter(q => q.blok === filter.blok);
    if (filter.sub_materi) qs = qs.filter(q => q.sub_materi === filter.sub_materi);
    if (filter.ids)        qs = qs.filter(q => filter.ids.includes(q.id));
    return qs;
  },

  async saveQuestion(q) {
    const qs = LS.get('cat_questions') || [...window.MOCK_QUESTIONS];
    const idx = qs.findIndex(x => x.id === q.id);
    if (idx >= 0) qs[idx] = q; else qs.push(q);
    LS.set('cat_questions', qs);
    return { ok: true, data: q };
  },

  async bulkImportQuestions(questionsArr) {
    const errors = [];
    const valid  = [];
    for (const q of questionsArr) {
      const e = validateQuestion(q);
      if (e.length) { errors.push({ id: q.id || '?', errors: e }); continue; }
      valid.push(q);
    }
    if (valid.length) {
      const existing = LS.get('cat_questions') || [...window.MOCK_QUESTIONS];
      for (const q of valid) {
        const idx = existing.findIndex(x => x.id === q.id);
        if (idx >= 0) existing[idx] = q; else existing.push(q);
      }
      LS.set('cat_questions', existing);
    }
    return { ok: true, imported: valid.length, errors };
  },

  /* ── Jawaban & Progress User ── */
  async saveSession(sessionData) {
    LS.set(`cat_session_${sessionData.pkg_id}_${sessionData.user}`, sessionData);
    return { ok: true };
  },

  async getSession(pkgId, user) {
    return LS.get(`cat_session_${pkgId}_${user}`, null);
  },

  async clearSession(pkgId, user) {
    LS.del(`cat_session_${pkgId}_${user}`);
    return { ok: true };
  },

  /* ── Hasil / Rapor ── */
  async saveResult(result) {
    const results = LS.get('cat_results') || [];
    // upsert berdasarkan pkg_id + user + timestamp unik
    results.unshift(result);
    if (results.length > 200) results.splice(200); // simpan max 200 entri
    LS.set('cat_results', results);
    return { ok: true };
  },

  async getResults(user) {
    const results = LS.get('cat_results') || [];
    return user ? results.filter(r => r.user === user) : results;
  },

  async getAllResultsForLeaderboard(pkgId) {
    const results = LS.get('cat_results') || [];
    const filtered = pkgId ? results.filter(r => r.pkg_id === pkgId) : results;
    // Ambil hasil terbaik per user
    const best = {};
    for (const r of filtered) {
      if (!best[r.user] || r.total_score > best[r.user].total_score) {
        best[r.user] = r;
      }
    }
    return Object.values(best).sort((a, b) => b.total_score - a.total_score);
  },

  /* ── Brankas (Soal Salah & Bookmark) ── */
  async getBrankas(user) {
    return LS.get(`cat_brankas_${user}`) || { salah: [], bookmark: [] };
  },

  async saveBrankas(user, brankas) {
    LS.set(`cat_brankas_${user}`, brankas);
    return { ok: true };
  },

  async addToBrankas(user, questionId, type = 'salah') {
    const brankas = await this.getBrankas(user);
    if (!brankas[type].includes(questionId)) brankas[type].push(questionId);
    return this.saveBrankas(user, brankas);
  },

  async removeFromBrankas(user, questionId, type) {
    const brankas = await this.getBrankas(user);
    brankas[type] = brankas[type].filter(id => id !== questionId);
    return this.saveBrankas(user, brankas);
  }
};

/* ════════════════════════════════════════════════════════════════
   GAS ADAPTER — operasi via fetch ke Google Apps Script
   ════════════════════════════════════════════════════════════════ */
const GasAdapter = {
  _cfgCache: null,

  _getPins() {
    return {
      pin_grup: this._cfgCache?.pin_grup || sessionStorage.getItem('cat_pin_grup') || '',
      pin_admin: this._cfgCache?.pin_admin || sessionStorage.getItem('cat_pin_admin') || ''
    };
  },

  async _call(action, payload = {}) {
    if (action !== 'getGroupConfig' && !this._getPins().pin_grup) {
      await this.getGroupConfig();
    }
    const pins = this._getPins();
    const body = {
      action,
      auth_pin_grup: pins.pin_grup,
      auth_pin_admin: pins.pin_admin,
      ...payload
    };
    try {
      const res = await fetch(GAS_URL, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json && json.ok === false) {
        throw new Error(json.error || `GAS error pada ${action}`);
      }
      return json && json.data !== undefined ? json.data : json;
    } catch (err) {
      console.error(`[GAS] ${action} error:`, err);
      throw err;
    }
  },

  async getGroupConfig() {
    const cfg = await this._call('getGroupConfig');
    this._cfgCache = cfg;
    if (cfg?.pin_grup) sessionStorage.setItem('cat_pin_grup', cfg.pin_grup);
    if (cfg?.pin_admin) sessionStorage.setItem('cat_pin_admin', cfg.pin_admin);
    return cfg;
  },
  async saveGroupConfig(c) {
    const res = await this._call('saveGroupConfig', c);
    this._cfgCache = { ...(this._cfgCache || {}), ...c };
    if (c?.pin_grup) sessionStorage.setItem('cat_pin_grup', c.pin_grup);
    if (c?.pin_admin) sessionStorage.setItem('cat_pin_admin', c.pin_admin);
    return res;
  },
  async getPackages()                       { return this._call('getPackages'); },
  async savePackage(p)                      { return this._call('savePackage', p); },
  async togglePackageStatus(id, status)     { return this._call('togglePackageStatus', { id, status }); },
  async getQuestions(filter = {})           { return this._call('getQuestions', filter || {}); },
  async saveQuestion(q)                     { return this._call('saveQuestion', { question: q }); },
  async bulkImportQuestions(questions)      { return this._call('bulkImportQuestions', { questions }); },
  async saveSession(s)                      { return this._call('saveSession', s); },
  async getSession(pkg_id, user)            { return this._call('getSession', { pkg_id, user }); },
  async clearSession(pkg_id, user)          { return this._call('clearSession', { pkg_id, user }); },
  async saveResult(r)                       { return this._call('saveResult', r); },
  async getResults(user)                    { return this._call('getResults', { user }); },
  async getAllResultsForLeaderboard(pkg_id) { return this._call('getLeaderboard', { pkg_id }); },
  async getBrankas(user)                    { return this._call('getBrankas', { user }); },
  async saveBrankas(user, brankas)          { return this._call('saveBrankas', { user, brankas }); },
  async addToBrankas(user, questionId, type = 'salah') { return this._call('addToBrankas', { user, questionId, type }); },
  async removeFromBrankas(user, questionId, type)      { return this._call('removeFromBrankas', { user, questionId, type }); }
};

/* ════════════════════════════════════════════════════════════════
   PUBLIC API — pilih adapter secara otomatis
   ════════════════════════════════════════════════════════════════ */
const API = GAS_URL ? GasAdapter : MockAdapter;

/* ════════════════════════════════════════════════════════════════
   VALIDATOR SOAL
   ════════════════════════════════════════════════════════════════ */
function validateQuestion(q) {
  const errors = [];
  if (!q.id)       errors.push('id wajib diisi');
  if (!q.blok || !['TWK','TIU','TKP'].includes(q.blok)) errors.push('blok harus TWK/TIU/TKP');
  if (!q.sub_materi) errors.push('sub_materi wajib');
  if (!q.teks)     errors.push('teks soal wajib');
  const opsiKeys = Object.keys(q.opsi || {});
  if (opsiKeys.length < 2) errors.push('minimal 2 opsi');
  if (q.blok === 'TKP') {
    if (!q.kunci_tkp) errors.push('kunci_tkp wajib untuk TKP');
    else if (!/^\d{5}$/.test(q.kunci_tkp)) errors.push('kunci_tkp harus 5 digit angka 1-5 (contoh: "45213")');
    else {
      const digits = q.kunci_tkp.split('').map(Number);
      if (digits.some(d => d < 1 || d > 5)) errors.push('setiap digit kunci_tkp harus antara 1-5');
    }
  } else {
    if (!q.kunci) errors.push('kunci wajib untuk TWK/TIU');
    else if (!opsiKeys.includes(q.kunci)) errors.push(`kunci "${q.kunci}" tidak ada di opsi`);
  }
  return errors;
}

/* ════════════════════════════════════════════════════════════════
   CSV PARSER UNTUK BULK IMPORT
   ════════════════════════════════════════════════════════════════ */
function parseCsvToQuestions(csvText) {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g,''));
  return lines.slice(1).map(line => {
    // Sederhana: split koma, tanpa handle koma dalam kutip (extend jika perlu)
    const vals = line.split(',').map(v => v.trim().replace(/^"|"$/g,''));
    const obj  = {};
    headers.forEach((h, i) => { obj[h] = vals[i] || ''; });
    // Konversi opsi
    const opsi = {};
    ['A','B','C','D','E'].forEach(k => { if (obj[`opsi_${k}`]) opsi[k] = obj[`opsi_${k}`]; });
    return {
      id: obj.id,
      blok: obj.blok,
      nomor_blok: parseInt(obj.nomor_blok) || 0,
      sub_materi: obj.sub_materi,
      teks: obj.teks,
      opsi,
      kunci: obj.kunci || undefined,
      kunci_tkp: obj.kunci_tkp || undefined,
      pembahasan: obj.pembahasan || '',
      gambar_soal: obj.gambar_soal || undefined
    };
  });
}

/* ════════════════════════════════════════════════════════════════
   EXPORTS — global untuk app.js
   ════════════════════════════════════════════════════════════════ */
window.API                 = API;
window.LS                  = LS;
window.validateQuestion    = validateQuestion;
window.parseCsvToQuestions = parseCsvToQuestions;
window.convertGDriveLink   = convertGDriveLink;
