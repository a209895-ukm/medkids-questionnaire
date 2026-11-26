import './style.css';
import { CONFIG, CHARACTER, UI, CHECKIN, BODY_REGIONS, QUIZ, CLOSING, GAMES } from './content.js';
const GONOGO = GAMES.gonogo;
import { Store } from './store.js';

const app = document.getElementById('app');
let S = null; // current session

// ---------- helpers ----------
const L = () => (S ? S.bahasa : 'ms');
const t = (o) => (o == null ? '' : typeof o === 'string' ? o : (o[L()] ?? o.ms));
const pad = (n) => String(n).padStart(2, '0');
const stamp = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const ageGroup = (u) => (u <= 9 ? '6-9' : u <= 12 ? '10-12' : '13-18');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

class Stopped extends Error {}

function row(jenis, item, nilai, extra = {}) {
  S.rows.push({
    peserta: S.peserta, umur: S.umur, sumber: 'anak', tarikh_masa: stamp(), jenis, item, nilai,
    rt_ms: '', bantuan: '', aras: '', catatan: '', cubaan: '', bahasa: S.bahasa, ulang_audio: '',
    baca_sendiri: S.baca_sendiri, sentuhan_tersasar: '', tamat_masa: '', pilihan: '', session_id: S.id,
    ...extra,
  });
  Store.saveDraft(S);
}

function render(html, { stopBtn = true } = {}) {
  app.innerHTML = html + (stopBtn && S ? '<button class="stop" id="stopBtn" title="Hentikan sesi (RA)">⏹</button>' : '');
  const sb = document.getElementById('stopBtn');
  if (sb) sb.onclick = requestStop;
}

const click = (el) => new Promise((res) => { el.addEventListener('click', () => res(), { once: true }); });

// ---------- audio (Web Speech API; replace with recorded audio later) ----------
function pickVoice() {
  const vs = speechSynthesis.getVoices();
  const want = L() === 'en' ? ['en-GB', 'en-US', 'en'] : ['ms', 'id'];
  for (const w of want) { const v = vs.find((x) => x.lang.toLowerCase().startsWith(w.toLowerCase())); if (v) return v; }
  return null;
}
function speak(text) {
  return new Promise((resolve) => {
    if (!CONFIG.audio || !('speechSynthesis' in window) || !text) { setTimeout(resolve, 200); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice();
    if (v) u.voice = v;
    u.lang = L() === 'en' ? 'en-GB' : 'ms-MY';
    u.rate = 0.9;
    let done = false;
    const fin = () => { if (!done) { done = true; resolve(); } };
    u.onend = fin; u.onerror = fin;
    // some Android browsers never fire onend: fall back to an estimate
    setTimeout(fin, Math.min(20000, 800 + text.split(/\s+/).length * 480));
    speechSynthesis.speak(u);
  });
}
const stopAudio = () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); };

// ---------- stop (RA only) ----------
let stopRequested = false;
function requestStop() {
  const pin = prompt('PIN penyelidik untuk hentikan sesi:');
  if (pin !== CONFIG.adminPin) return;
  const reason = prompt('Sebab berhenti (cth. letih, tertekan, mahu berhenti):') || 'tidak dinyatakan';
  S.stopped_early = true; S.stop_reason = reason; stopRequested = true;
  stopAudio();
  finishSession();
}
const checkStop = () => { if (stopRequested) throw new Stopped(); };

// ---------- screens ----------
async function setupScreen() {
  S = null; stopRequested = false;
  const pending = Store.all().filter((s) => !s.uploaded).length;
  render(`
    <div class="card form">
      <h1>MedKids Pintar <small>v${CONFIG.appVersion}</small></h1>
      <p class="muted">Untuk penyelidik (RA). Jangan masukkan nama atau maklumat pengenalan.</p>
      <label>Kod peserta <input id="kod" placeholder="cth. K13" autocomplete="off" /></label>
      <label>Umur (tahun) <input id="umur" type="number" min="6" max="18" /></label>
      <label>Bahasa
        <select id="bahasa"><option value="ms">Bahasa Melayu</option><option value="en">English</option></select>
      </label>
      <label>Boleh membaca sendiri?
        <select id="baca"><option value="">Pilih</option><option value="1">Ya</option><option value="0">Tidak / sukar</option></select>
      </label>
      <p id="err" class="err"></p>
      <button class="big" id="go">${UI.start.ms}</button>
      <button class="link" id="admin">Panel RA (${pending} sesi belum dimuat naik)</button>
    </div>`, { stopBtn: false });
  document.getElementById('admin').onclick = adminPanel;
  document.getElementById('go').onclick = () => {
    const kod = document.getElementById('kod').value.trim().toUpperCase();
    const umur = parseInt(document.getElementById('umur').value, 10);
    const bahasa = document.getElementById('bahasa').value;
    const baca = document.getElementById('baca').value;
    const err = document.getElementById('err');
    if (!/^[A-Z]{1,3}\d{1,4}$/.test(kod)) { err.textContent = 'Kod peserta tidak sah (contoh: K13).'; return; }
    if (!(umur >= 6 && umur <= 18)) { err.textContent = 'Umur mesti antara 6 hingga 18.'; return; }
    if (baca === '') { err.textContent = 'Sila pilih sama ada peserta boleh membaca sendiri.'; return; }
    S = {
      id: uid(), peserta: kod, umur, kumpulan_umur: ageGroup(umur), bahasa, baca_sendiri: Number(baca),
      app_version: CONFIG.appVersion, bank_version: CONFIG.bankVersion,
      started_at: stamp(), ended_at: '', stopped_early: false, stop_reason: '', catatan_ra: '', rows: [],
    };
    row('sesi', 'mula', '', { catatan: `app ${CONFIG.appVersion}; bank ${CONFIG.bankVersion}; kumpulan ${S.kumpulan_umur}` });
    runSession();
  };
}

async function runSession() {
  try {
    // questions and mini-games alternate so the session stays interesting
    await introScreen();
    await checkinScreens();
    await goNoGo();
    await bodyMapScreen();
    await quizIntro();
    await quizLevel(1);
    await corsiGame();
    await quizLevel(2);
    await searchGame();
    await quizLevel(3);
    await closingScreens();
    finishSession();
  } catch (e) {
    if (!(e instanceof Stopped)) { console.error(e); S.stop_reason = `ralat: ${e.message}`; S.stopped_early = true; finishSession(); }
  }
}

function charLine(text) {
  return `<div class="char"><span class="avatar">${CHARACTER.icon}</span><div class="bubble">${esc(text)}</div></div>`;
}

async function introScreen() {
  render(`<div class="card center">${charLine(t(UI.intro))}<button class="big" id="n">${t(UI.next)}</button></div>`);
  speak(t(UI.intro));
  await click(document.getElementById('n')); stopAudio(); checkStop();
}

async function scaleQuestion(qText, scale, { lead = '' } = {}) {
  render(`
    <div class="card center">
      ${lead ? charLine(lead) : ''}
      <h2 class="q">${esc(qText)} <button class="icon" id="rep" title="${t(UI.replay)}">🔊</button></h2>
      <div class="scale">${scale.map((s, i) => `
        <button class="opt face" data-i="${i}"><span class="emo">${s.icon}</span><span class="lab">${esc(t(s))}</span></button>`).join('')}
      </div>
    </div>`);
  let replays = 0;
  document.getElementById('rep').onclick = () => { replays++; speak(qText); };
  speak((lead ? lead + ' ' : '') + qText);
  const t0 = performance.now();
  const i = await new Promise((res) => document.querySelectorAll('.opt').forEach((b) => (b.onclick = () => res(+b.dataset.i))));
  stopAudio(); checkStop();
  return { v: scale[i].v, rt: Math.round(performance.now() - t0), replays };
}

async function checkinScreens() {
  for (let k = 0; k < CHECKIN.length; k++) {
    const it = CHECKIN[k];
    const r = await scaleQuestion(t(it.q), it.scale, { lead: k === 0 ? t(UI.checkinIntro) : '' });
    row('check-in', it.id, r.v, { rt_ms: r.rt, ulang_audio: r.replays });
  }
}

function bodySvg(side) {
  const shapes = BODY_REGIONS[side].map((r) => {
    const label = esc(t(r));
    if (r.shape === 'circle') return `<circle class="reg" data-id="${r.id}" cx="${r.a[0]}" cy="${r.a[1]}" r="${r.a[2]}"><title>${label}</title></circle>`;
    return `<rect class="reg" data-id="${r.id}" x="${r.a[0]}" y="${r.a[1]}" width="${r.a[2]}" height="${r.a[3]}" rx="10"><title>${label}</title></rect>`;
  }).join('');
  return `<figure><svg viewBox="0 0 200 330">${shapes}</svg><figcaption>${t(side === 'front' ? UI.front : UI.back)}</figcaption></figure>`;
}

async function bodyMapScreen() {
  render(`
    <div class="card center">
      <h2 class="q">${esc(t(UI.bodyQ))} <button class="icon" id="rep">🔊</button></h2>
      <div class="bodies">${bodySvg('front')}${bodySvg('back')}</div>
      <p class="picked" id="picked"></p>
      <div class="row"><button class="big alt" id="none">${t(UI.noPain)}</button><button class="big" id="ok" disabled>${t(UI.done)}</button></div>
    </div>`);
  const sel = new Set(); let replays = 0;
  const names = Object.fromEntries([...BODY_REGIONS.front, ...BODY_REGIONS.back].map((r) => [r.id, t(r)]));
  const ok = document.getElementById('ok');
  const upd = () => { document.getElementById('picked').textContent = [...sel].map((id) => names[id]).join(', '); ok.disabled = sel.size === 0; };
  document.querySelectorAll('.reg').forEach((el) => (el.onclick = () => {
    const id = el.dataset.id; if (sel.has(id)) { sel.delete(id); el.classList.remove('on'); } else { sel.add(id); el.classList.add('on'); } upd();
  }));
  document.getElementById('rep').onclick = () => { replays++; speak(t(UI.bodyQ)); };
  speak(t(UI.bodyQ));
  const t0 = performance.now();
  const none = await new Promise((res) => { ok.onclick = () => res(false); document.getElementById('none').onclick = () => res(true); });
  stopAudio(); checkStop();
  row('rajah badan', 'kawasan_sakit', none ? 0 : sel.size, { rt_ms: Math.round(performance.now() - t0), ulang_audio: replays, catatan: none ? 'tiada sakit' : [...sel].join('|') });
}

// ---------- go/no-go baseline (tap speed, not a clinical test) ----------
async function goNoGo() {
  render(`<div class="card center"><h2>🎮 ${esc(t(GONOGO.title))}</h2>${charLine(t(GONOGO.intro))}
    <div class="gng-demo"><span>${GONOGO.go} 👆</span><span>${GONOGO.nogo} ✋</span></div>
    <button class="big" id="n">${t(UI.practice)}</button></div>`);
  speak(t(GONOGO.intro));
  await click(document.getElementById('n')); stopAudio(); checkStop();
  await gngRun(GONOGO.practice, true);
  render(`<div class="card center">${charLine(t(UI.realGame))}<button class="big" id="n">${t(UI.start)}</button></div>`);
  speak(t(UI.realGame));
  await click(document.getElementById('n')); stopAudio(); checkStop();
  const res = await gngRun(GONOGO.trials, false);
  const acc = res.filter((r) => r.correct).length / res.length;
  const goRts = res.filter((r) => r.go && r.rt !== null).map((r) => r.rt).sort((a, b) => a - b);
  const med = goRts.length ? goRts[Math.floor(goRts.length / 2)] : '';
  row('permainan', 'skor_tekan_kucing', Math.max(1, Math.round(10 * acc)), {
    rt_ms: med,
    catatan: `ketepatan=${Math.round(acc * 100)}%; go_betul=${res.filter((r) => r.go && r.correct).length}/${res.filter((r) => r.go).length}; nogo_betul=${res.filter((r) => !r.go && r.correct).length}/${res.filter((r) => !r.go).length}; median_rt_go=${med}`,
  });
}

async function gngRun(n, practice) {
  const nGo = Math.round(n * GONOGO.goRatio);
  const seq = shuffle([...Array(nGo).fill(true), ...Array(n - nGo).fill(false)]);
  render(`<div class="gng" id="pad"><div class="stim" id="stim"></div></div>`);
  const pad = document.getElementById('pad'); const stim = document.getElementById('stim');
  const out = [];
  for (let i = 0; i < seq.length; i++) {
    checkStop();
    const go = seq[i];
    stim.textContent = ''; pad.className = 'gng';
    await sleep(GONOGO.gapMs[0] + Math.random() * (GONOGO.gapMs[1] - GONOGO.gapMs[0]));
    stim.textContent = go ? GONOGO.go : GONOGO.nogo;
    const t0 = performance.now();
    const tapped = await new Promise((res) => {
      const tm = setTimeout(() => { pad.onpointerdown = null; res(null); }, GONOGO.showMs);
      pad.onpointerdown = () => { clearTimeout(tm); pad.onpointerdown = null; res(Math.round(performance.now() - t0)); };
    });
    const correct = go ? tapped !== null : tapped === null;
    pad.className = 'gng ' + (correct ? 'good' : 'bad');
    stim.textContent = '';
    if (!practice) {
      row('gonogo', `T${pad2(i + 1)}`, correct ? 1 : 0, { rt_ms: tapped ?? '', catatan: go ? 'go' : 'nogo' });
    }
    out.push({ go, rt: tapped, correct });
    await sleep(250);
  }
  return out;
}
const pad2 = (n) => String(n).padStart(2, '0');

// ---------- quiz ----------
async function askItem(item, { jenis, attempt }) {
  let opts = shuffle(item.options);
  const level = item.aras;
  const qText = t(item.q);
  render(`
    <div class="card quiz" id="area">
      <div class="lvl">Aras ${level}</div>
      <h2 class="q">${esc(qText)}</h2>
      <div class="opts n${opts.length}">${opts.map((o) => `
        <button class="opt" data-id="${o.id}" disabled><span class="emo">${o.icon}</span><span class="lab">${esc(t(o))}</span></button>`).join('')}
      </div>
      <p class="hint" id="hint"></p>
      <div class="tools">
        <button class="tool" id="rep">🔊 ${t(UI.replay)}</button>
        <button class="tool" id="help">🙋 ${t(UI.help)}</button>
      </div>
      <div class="timer"><div id="bar"></div></div>
    </div>`);
  const area = document.getElementById('area');
  const btns = [...document.querySelectorAll('.opt')];
  const readAll = () => `${qText} ${opts.map((o, i) => `${i + 1}. ${t(o)}.`).join(' ')}`;

  let replays = 0, misses = 0, helped = 0;
  // taps that land on the card but not on a control count as missed taps
  area.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) misses++; });
  document.getElementById('rep').onclick = () => { replays++; speak(readAll()); };
  document.getElementById('help').onclick = (e) => {
    if (helped) return; helped = 1; e.currentTarget.disabled = true;
    if (opts.length > 2) {
      const wrong = btns.filter((b) => b.dataset.id !== item.correct && !b.classList.contains('gone'));
      const rm = wrong[Math.floor(Math.random() * wrong.length)];
      rm.classList.add('gone'); rm.disabled = true;
      speak(readAll());
    } else {
      document.getElementById('hint').textContent = '💡 ' + t(item.hint);
      speak(t(item.hint));
    }
  };

  await speak(readAll());
  checkStop();
  btns.forEach((b) => { if (!b.classList.contains('gone')) b.disabled = false; });
  const limit = CONFIG.timeoutMs[level];
  const bar = document.getElementById('bar');
  bar.style.transition = `width ${limit}ms linear`; requestAnimationFrame(() => (bar.style.width = '0%'));
  const t0 = performance.now();

  const choice = await new Promise((res) => {
    let iv = null;
    const tm = setTimeout(() => { clearInterval(iv); res(null); }, limit);
    btns.forEach((b) => (b.onclick = () => { clearTimeout(tm); clearInterval(iv); res(b.dataset.id); }));
    iv = setInterval(() => { if (stopRequested) { clearTimeout(tm); clearInterval(iv); res(null); } }, 300);
  });
  stopAudio(); checkStop();
  const rt = choice === null ? limit : Math.round(performance.now() - t0);
  const correct = choice === item.correct;
  row(jenis, item.id, correct ? 1 : 0, {
    rt_ms: rt, bantuan: helped, aras: level, cubaan: attempt, ulang_audio: replays,
    sentuhan_tersasar: misses, tamat_masa: choice === null ? 1 : 0, pilihan: choice ?? '', catatan: item.topic,
  });

  if (correct) {
    render(`<div class="card center"><div class="good">🌟</div><h2>${t(UI.good)}</h2></div>`);
    await speak(t(UI.good));
    await sleep(300);
  } else {
    render(`<div class="card center">${charLine(t(item.explain))}<button class="big" id="n">${t(UI.understood)}</button></div>`);
    speak(t(item.explain));
    await click(document.getElementById('n')); stopAudio();
  }
  checkStop();
  return correct;
}

async function quizIntro() {
  render(`<div class="card center">${charLine(t(UI.quizIntro))}<button class="big" id="n">${t(UI.start)}</button></div>`);
  speak(t(UI.quizIntro));
  await click(document.getElementById('n')); stopAudio(); checkStop();
}

async function quizLevel(lvl) {
  const items = QUIZ.filter((q) => q.aras === lvl);
  const retry = [];
  for (const it of items) if (!(await askItem(it, { jenis: 'kuiz', attempt: 1 }))) retry.push(it);
  for (const it of retry) await askItem(it, { jenis: 'kuiz', attempt: 2 }); // asked once more at the end of the level
}

// ---------- mini-game: Ingat Bintang (Corsi block-tapping) ----------
async function gameIntro(g, extra = '') {
  render(`<div class="card center"><h2>🎮 ${esc(t(g.title))}</h2>${charLine(t(g.intro))}${extra}
    <button class="big" id="n">${t(UI.start)}</button></div>`);
  speak(t(g.intro));
  await click(document.getElementById('n')); stopAudio(); checkStop();
}

function corsiBoard() {
  const G = GAMES.corsi;
  render(`<div class="card center"><p class="q" id="cmsg">👀</p>
    <div class="board" id="board">${G.blocks.map((b, i) =>
      `<button class="blk" data-i="${i}" style="left:${b[0]}%;top:${b[1]}%" disabled></button>`).join('')}</div></div>`);
  return [...document.querySelectorAll('.blk')];
}

async function corsiTrial(len, practice) {
  const G = GAMES.corsi;
  const blks = corsiBoard();
  const msg = document.getElementById('cmsg');
  const seq = shuffle([...Array(G.blocks.length).keys()]).slice(0, len);
  await sleep(600);
  for (const i of seq) {
    checkStop();
    blks[i].classList.add('lit'); await sleep(G.litMs);
    blks[i].classList.remove('lit'); await sleep(G.gapMs);
  }
  msg.textContent = t(G.yourTurn); speak(t(G.yourTurn));
  blks.forEach((b) => (b.disabled = false));
  const t0 = performance.now();
  const resp = await new Promise((res) => {
    const got = [];
    blks.forEach((b) => (b.onclick = () => {
      const i = +b.dataset.i; got.push(i);
      b.classList.add('tap'); setTimeout(() => b.classList.remove('tap'), 250);
      if (got.length === seq.length) res(got);
    }));
  });
  stopAudio(); checkStop();
  const ok = resp.every((v, k) => v === seq[k]);
  if (!practice) {
    row('ingat_bintang', `panjang${len}`, ok ? 1 : 0, {
      rt_ms: Math.round(performance.now() - t0), aras: len, catatan: `urutan=${seq.join('-')}; jawapan=${resp.join('-')}`,
    });
  }
  msg.textContent = ok ? '🌟' : '👍'; await sleep(700);
  return ok;
}

async function corsiGame() {
  const G = GAMES.corsi;
  await gameIntro(G);
  await corsiTrial(2, true); // practice
  let span = 0;
  for (let len = G.startLen; len <= G.maxLen; len++) {
    let passed = 0;
    for (let k = 0; k < G.triesPerLen; k++) if (await corsiTrial(len, false)) passed++;
    if (passed === 0) break;
    span = len;
  }
  row('permainan', 'skor_ingat_bintang', Math.max(1, Math.min(10, span)), { catatan: `span=${span}` });
}

// ---------- mini-game: Cari Kucing (visual search / cancellation) ----------
async function searchGame() {
  const G = GAMES.search;
  await gameIntro(G);
  const cells = shuffle([
    ...Array(G.targets).fill(G.target),
    ...Array(G.cells - G.targets).fill(0).map((_, i) => G.distractors[i % G.distractors.length]),
  ]);
  render(`<div class="card center"><p class="q">${esc(t(G.title))} <span id="found">0</span>/${G.targets}</p>
    <div class="grid" id="grid">${cells.map((c, i) => `<button class="cell" data-i="${i}">${c}</button>`).join('')}</div>
    <button class="big" id="done">${t(UI.done)}</button>
    <div class="timer"><div id="bar"></div></div></div>`);
  const bar = document.getElementById('bar');
  bar.style.transition = `width ${G.limitMs}ms linear`; requestAnimationFrame(() => (bar.style.width = '0%'));
  let hits = 0, wrong = 0;
  const t0 = performance.now();
  await new Promise((res) => {
    const tm = setTimeout(res, G.limitMs);
    const end = () => { clearTimeout(tm); res(); };
    document.getElementById('done').onclick = end;
    document.querySelectorAll('.cell').forEach((b) => (b.onclick = () => {
      if (b.classList.contains('hit')) return;
      if (cells[+b.dataset.i] === G.target) {
        b.classList.add('hit'); hits++; document.getElementById('found').textContent = hits;
        if (hits === G.targets) setTimeout(end, 400);
      } else { wrong++; b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 300); }
    }));
    const iv = setInterval(() => { if (stopRequested) { clearInterval(iv); end(); } }, 300);
  });
  checkStop();
  const ms = Math.round(performance.now() - t0);
  const skor = Math.max(1, Math.min(10, Math.round(10 * (hits - wrong) / G.targets)));
  row('cari_kucing', 'hasil', hits, { rt_ms: ms, catatan: `sasaran=${G.targets}; salah_tekan=${wrong}; masa_ms=${ms}` });
  row('permainan', 'skor_cari_kucing', skor, { catatan: `jumpa=${hits}/${G.targets}; salah_tekan=${wrong}` });
}

async function closingScreens() {
  for (let k = 0; k < CLOSING.length; k++) {
    const it = CLOSING[k];
    const r = await scaleQuestion(t(it.q), it.scale, { lead: k === 0 ? t(UI.closingIntro) : '' });
    row('rasa', it.id, r.v, { rt_ms: r.rt, ulang_audio: r.replays });
  }
}

// ---------- end of session ----------
let finishing = false;
async function finishSession() {
  if (finishing) return; finishing = true;
  stopAudio();
  render(`<div class="card center">${charLine(t(UI.handBack))}
      <div class="ra">
        <p><b>Untuk penyelidik.</b> ${S.stopped_early ? `Sesi dihentikan: ${esc(S.stop_reason)}` : 'Sesi lengkap.'}</p>
        <label>Catatan (cth. bising, adik-beradik mengganggu, sesi terputus)
          <textarea id="nota" rows="3"></textarea></label>
        <button class="big" id="save">Simpan sesi</button>
      </div></div>`, { stopBtn: false });
  speak(t(UI.handBack));
  await click(document.getElementById('save'));
  S.catatan_ra = document.getElementById('nota').value.trim();
  S.ended_at = stamp();
  row('sesi', 'tamat', S.stopped_early ? 0 : 1, { catatan: [S.stop_reason, S.catatan_ra].filter(Boolean).join('; ') });
  Store.finish(S);
  render(`<div class="card center"><h2>Sesi disimpan pada tablet.</h2><p id="sync" class="muted">Cuba memuat naik…</p>
      <button class="big" id="new">Sesi baharu</button></div>`, { stopBtn: false });
  const r = await Store.syncAll();
  document.getElementById('sync').textContent = !r.cloud
    ? 'Firebase belum disambung. Data kekal pada tablet. Eksport CSV melalui Panel RA.'
    : r.fail ? `Tiada sambungan. ${r.fail} sesi akan dimuat naik kemudian.` : 'Dimuat naik ke pangkalan data.';
  await click(document.getElementById('new'));
  finishing = false;
  setupScreen();
}

// ---------- RA panel ----------
async function adminPanel() {
  if (prompt('PIN penyelidik:') !== CONFIG.adminPin) return;
  const draw = (msg = '') => {
    const all = Store.all();
    const up = all.filter((s) => s.uploaded).length;
    render(`<div class="card form">
      <h1>Panel RA</h1>
      <p>Pangkalan data: <b>${Store.cloudEnabled() ? 'Firebase disambung' : 'Tidak disambung (data pada tablet sahaja)'}</b></p>
      <p>Sesi pada tablet: <b>${all.length}</b> (dimuat naik: ${up}, belum: ${all.length - up})</p>
      <table class="list"><tr><th>Peserta</th><th>Umur</th><th>Mula</th><th>Baris</th><th>Status</th></tr>
        ${all.slice(-20).reverse().map((s) => `<tr><td>${esc(s.peserta)}</td><td>${s.umur}</td><td>${esc(s.started_at)}</td><td>${s.rows.length}</td><td>${s.uploaded ? '✅' : '⏳'}${s.stopped_early ? ' ⏹' : ''}</td></tr>`).join('')}
      </table>
      <p class="muted">${esc(msg)}</p>
      <button class="big" id="sync">Muat naik sekarang</button>
      <button class="big alt" id="csv">Eksport CSV</button>
      <button class="big danger" id="del">Padam salinan yang sudah dimuat naik</button>
      <button class="link" id="back">Kembali</button>
    </div>`, { stopBtn: false });
    document.getElementById('sync').onclick = async () => { const r = await Store.syncAll(); draw(!r.cloud ? 'Firebase belum disambung.' : `Berjaya: ${r.ok}, gagal: ${r.fail}`); };
    document.getElementById('csv').onclick = () => {
      const blob = new Blob([Store.csv()], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = `medkids_${stamp().replace(/[: ]/g, '-')}.csv`; a.click();
    };
    document.getElementById('del').onclick = () => {
      if (!confirm('Padam semua sesi yang SUDAH dimuat naik daripada tablet ini? Sesi yang belum dimuat naik tidak dipadam.')) return;
      Store.deleteUploaded(); draw('Salinan yang sudah dimuat naik dipadam.');
    };
    document.getElementById('back').onclick = setupScreen;
  };
  draw();
}

// ---------- start ----------
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => {};
const rec = Store.recoverDraft();
window.addEventListener('online', () => Store.syncAll());
setupScreen();
if (rec) setTimeout(() => alert(`Sesi ${rec.peserta} tidak tamat sebelum aplikasi ditutup. Ia disimpan sebagai sesi yang dihentikan.`), 300);
Store.syncAll();
