// Offline-first storage. Every session is kept on the tablet (localStorage)
// and uploaded to Firestore when a connection and Firebase config exist.
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';

const KEY = 'medkids_sessions_v1';
const DRAFT = 'medkids_draft_v1';

export const COLUMNS = [
  'peserta', 'umur', 'sumber', 'tarikh_masa', 'jenis', 'item', 'nilai', 'rt_ms', 'bantuan', 'aras', 'catatan',
  // proposed extra columns (need team agreement)
  'cubaan', 'bahasa', 'ulang_audio', 'baca_sendiri', 'sentuhan_tersasar', 'tamat_masa', 'pilihan', 'session_id',
];

const cfg = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

let db = null;
try {
  if (cfg.apiKey && cfg.projectId) db = getFirestore(initializeApp(cfg));
} catch (e) { console.warn('Firebase not configured', e); }

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

export const Store = {
  cloudEnabled: () => !!db,
  all: () => read(KEY, []),
  saveDraft: (s) => write(DRAFT, s),
  draft: () => read(DRAFT, null),
  clearDraft: () => localStorage.removeItem(DRAFT),

  finish(s) {
    const all = this.all().filter((x) => x.id !== s.id);
    all.push({ ...s, uploaded: false });
    write(KEY, all);
    this.clearDraft();
  },

  // A draft left behind means the app was closed mid-session.
  recoverDraft() {
    const d = this.draft();
    if (!d) return null;
    d.stopped_early = true;
    d.stop_reason = d.stop_reason || 'aplikasi ditutup sebelum tamat';
    this.finish(d);
    return d;
  },

  async syncAll() {
    const res = { ok: 0, fail: 0, cloud: !!db };
    if (!db || !navigator.onLine) return res;
    const all = this.all();
    for (const s of all) {
      if (s.uploaded) continue;
      try {
        const { uploaded, ...payload } = s;
        await setDoc(doc(db, 'sessions', s.id), { ...payload, uploaded_at: serverTimestamp() });
        s.uploaded = true; res.ok++;
      } catch (e) { console.warn('upload failed', s.id, e); res.fail++; }
    }
    write(KEY, all);
    return res;
  },

  deleteUploaded() {
    const keep = this.all().filter((s) => !s.uploaded);
    write(KEY, keep);
  },

  csv() {
    const esc = (v) => {
      const s = v === undefined || v === null ? '' : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [COLUMNS.join(',')];
    for (const s of this.all()) for (const r of s.rows) lines.push(COLUMNS.map((c) => esc(r[c])).join(','));
    return '﻿' + lines.join('\n'); // BOM so Excel reads UTF-8 (BM characters)
  },
};
