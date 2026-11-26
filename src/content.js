// All text shown or read aloud in the app. Edit here, not in main.js.
// Items marked review: true are advice, not facts. Get clinical approval before use.

export const CONFIG = {
  appVersion: '0.1.0',
  bankVersion: '0.1',
  adminPin: '2468', // change before handing the tablet to the RA
  timeoutMs: { 1: 20000, 2: 25000, 3: 30000 },
  audio: true,
};

export const CHARACTER = {
  name: 'Pintar',
  icon: '🤖',
};

export const UI = {
  title: { ms: 'MedKids Pintar', en: 'MedKids Pintar' },
  start: { ms: 'Mula', en: 'Start' },
  next: { ms: 'Seterusnya', en: 'Next' },
  done: { ms: 'Siap', en: 'Done' },
  replay: { ms: 'Dengar semula', en: 'Listen again' },
  help: { ms: 'Perlukan bantuan', en: 'I need help' },
  understood: { ms: 'Faham', en: 'Got it' },
  good: { ms: 'Bagus!', en: 'Well done!' },
  noPain: { ms: 'Tiada sakit', en: 'No pain' },
  front: { ms: 'Depan', en: 'Front' },
  back: { ms: 'Belakang', en: 'Back' },
  handBack: { ms: 'Terima kasih! Sila serahkan tablet kepada penyelidik.', en: 'Thank you! Please give the tablet back to the researcher.' },
  intro: {
    ms: `Hai! Nama aku ${CHARACTER.name}. Hari ini kita akan bermain dan belajar bersama. Tiada jawapan betul atau salah untuk soalan tentang perasaan kamu.`,
    en: `Hi! My name is ${CHARACTER.name}. Today we will play and learn together. There are no right or wrong answers about how you feel.`,
  },
  checkinIntro: { ms: 'Aku nak tahu keadaan kamu hari ini.', en: 'I want to know how you are today.' },
  bodyQ: { ms: 'Tunjukkan di mana badan kamu rasa sakit. Kamu boleh tekan lebih daripada satu.', en: 'Show me where your body hurts. You can tap more than one.' },
  quizIntro: {
    ms: `Kawan-kawan ${CHARACTER.name} ada beberapa soalan. Jom bantu ${CHARACTER.name} jawab!`,
    en: `${CHARACTER.name}'s friends have some questions. Let's help ${CHARACTER.name} answer them!`,
  },
  closingIntro: { ms: 'Dua soalan terakhir!', en: 'Two last questions!' },
  gonogoIntro: {
    ms: 'Jom main permainan! Tekan skrin apabila kucing muncul. Jangan tekan apabila anjing muncul.',
    en: "Let's play a game! Tap the screen when the cat appears. Don't tap when the dog appears.",
  },
  practice: { ms: 'Cuba dahulu', en: 'Practice first' },
  realGame: { ms: 'Sekarang permainan sebenar!', en: 'Now the real game!' },
};

// ---------- Check-in ----------
const FACES_PAIN = [
  { v: 0, icon: '😀', ms: 'Tiada sakit', en: 'No pain' },
  { v: 2, icon: '🙂', ms: '', en: '' },
  { v: 4, icon: '😐', ms: '', en: '' },
  { v: 6, icon: '😟', ms: '', en: '' },
  { v: 8, icon: '😣', ms: '', en: '' },
  { v: 10, icon: '😭', ms: 'Sangat sakit', en: 'Worst pain' },
];
const five = (icons, lo, hi) => icons.map((icon, i) => ({
  v: i + 1, icon,
  ms: i === 0 ? lo.ms : i === 4 ? hi.ms : '',
  en: i === 0 ? lo.en : i === 4 ? hi.en : '',
}));

export const CHECKIN = [
  { id: 'tahap_sakit', q: { ms: 'Berapa sakit badan kamu sekarang?', en: 'How much does your body hurt right now?' }, scale: FACES_PAIN },
  { id: 'gangguan_sakit', q: { ms: 'Adakah sakit menghalang kamu bermain atau belajar hari ini?', en: 'Did pain stop you from playing or learning today?' },
    scale: five(['🟢', '🟡', '🟠', '🔴', '⛔'], { ms: 'Tidak langsung', en: 'Not at all' }, { ms: 'Sangat banyak', en: 'A lot' }) },
  { id: 'tidur', q: { ms: 'Bagaimana tidur kamu malam tadi?', en: 'How did you sleep last night?' },
    scale: five(['😫', '😕', '😐', '🙂', '😴'], { ms: 'Sangat teruk', en: 'Very bad' }, { ms: 'Sangat nyenyak', en: 'Very well' }) },
  { id: 'perasaan', q: { ms: 'Apa perasaan kamu hari ini?', en: 'How do you feel today?' },
    scale: five(['😢', '🙁', '😐', '🙂', '😄'], { ms: 'Sangat sedih', en: 'Very sad' }, { ms: 'Sangat gembira', en: 'Very happy' }) },
  { id: 'risau', q: { ms: 'Berapa risau kamu hari ini?', en: 'How worried are you today?' },
    scale: five(['😌', '🙂', '😐', '😟', '😰'], { ms: 'Tidak risau', en: 'Not worried' }, { ms: 'Sangat risau', en: 'Very worried' }) },
  { id: 'tenaga', q: { ms: 'Berapa bertenaga kamu hari ini?', en: 'How much energy do you have today?' },
    scale: five(['😴', '🥱', '😐', '🙂', '🤸'], { ms: 'Sangat letih', en: 'Very tired' }, { ms: 'Sangat bertenaga', en: 'Full of energy' }) },
];

export const BODY_REGIONS = {
  front: [
    { id: 'kepala', ms: 'Kepala', en: 'Head', shape: 'circle', a: [100, 45, 32] },
    { id: 'leher', ms: 'Leher', en: 'Neck', shape: 'rect', a: [88, 77, 24, 16] },
    { id: 'dada', ms: 'Dada', en: 'Chest', shape: 'rect', a: [62, 93, 76, 55] },
    { id: 'perut', ms: 'Perut', en: 'Tummy', shape: 'rect', a: [62, 148, 76, 55] },
    { id: 'lengan_kanan', ms: 'Lengan kanan', en: 'Right arm', shape: 'rect', a: [30, 95, 30, 85] },
    { id: 'lengan_kiri', ms: 'Lengan kiri', en: 'Left arm', shape: 'rect', a: [140, 95, 30, 85] },
    { id: 'tangan_kanan', ms: 'Tangan kanan', en: 'Right hand', shape: 'circle', a: [45, 198, 16] },
    { id: 'tangan_kiri', ms: 'Tangan kiri', en: 'Left hand', shape: 'circle', a: [155, 198, 16] },
    { id: 'kaki_kanan', ms: 'Kaki kanan', en: 'Right leg', shape: 'rect', a: [64, 205, 34, 115] },
    { id: 'kaki_kiri', ms: 'Kaki kiri', en: 'Left leg', shape: 'rect', a: [102, 205, 34, 115] },
  ],
  back: [
    { id: 'belakang_kepala', ms: 'Belakang kepala', en: 'Back of head', shape: 'circle', a: [100, 45, 32] },
    { id: 'belakang_atas', ms: 'Belakang atas', en: 'Upper back', shape: 'rect', a: [62, 93, 76, 55] },
    { id: 'belakang_bawah', ms: 'Belakang bawah', en: 'Lower back', shape: 'rect', a: [62, 148, 76, 55] },
    { id: 'belakang_kaki', ms: 'Belakang kaki', en: 'Back of legs', shape: 'rect', a: [64, 205, 72, 115] },
  ],
};

// ---------- Quiz (same items for every age; level = thinking demand) ----------
const TF = [
  { id: 'betul', icon: '✅', ms: 'Betul', en: 'True' },
  { id: 'salah', icon: '❌', ms: 'Salah', en: 'False' },
];

export const QUIZ = [
  { id: 'L1-01', aras: 1, topic: 'tidak_berjangkit', options: TF, correct: 'salah',
    q: { ms: 'NF1 boleh berjangkit kepada kawan, sama seperti selsema.', en: 'NF1 can spread to friends, like a cold.' },
    hint: { ms: 'NF1 datang daripada gen dalam badan kita.', en: 'NF1 comes from the genes in our body.' },
    explain: { ms: 'NF1 tidak berjangkit. Ia datang daripada gen, jadi kawan tidak akan dapat NF1 kerana bermain dengan kamu.', en: 'NF1 does not spread. It comes from genes, so friends cannot catch it by playing with you.' } },
  { id: 'L1-02', aras: 1, topic: 'tompok', options: TF, correct: 'betul',
    q: { ms: 'Tompok coklat cair pada kulit adalah perkara biasa bagi kanak-kanak dengan NF1.', en: 'Light brown spots on the skin are common in children with NF1.' },
    hint: { ms: 'Hampir semua kanak-kanak dengan NF1 ada tompok ini.', en: 'Almost all children with NF1 have these spots.' },
    explain: { ms: 'Betul. Hampir semua kanak-kanak dengan NF1 ada tompok coklat cair. Tompok ini dipanggil café-au-lait.', en: 'True. Almost all children with NF1 have light brown spots. They are called café-au-lait spots.' } },
  { id: 'L1-03', aras: 1, topic: 'pemeriksaan', options: TF, correct: 'betul',
    q: { ms: 'Kanak-kanak dengan NF1 perlu berjumpa doktor untuk pemeriksaan berkala.', en: 'Children with NF1 need to see the doctor for regular check-ups.' },
    hint: { ms: 'Doktor mahu memastikan badan kamu sentiasa sihat.', en: 'The doctor wants to make sure your body stays healthy.' },
    explain: { ms: 'Betul. Doktor memeriksa kanak-kanak dengan NF1 setiap tahun untuk memastikan semuanya baik.', en: 'True. Doctors check children with NF1 every year to make sure everything is fine.' } },
  { id: 'L1-04', aras: 1, topic: 'beritahu_sakit', review: true, correct: 'beritahu',
    options: [
      { id: 'beritahu', icon: '🗣️', ms: 'Beritahu ibu bapa atau doktor', en: 'Tell a parent or doctor' },
      { id: 'simpan', icon: '🤐', ms: 'Simpan sendiri', en: 'Keep it to myself' },
    ],
    q: { ms: 'Jika badan kamu rasa sakit, apa yang patut kamu buat?', en: 'If your body hurts, what should you do?' },
    hint: { ms: 'Orang dewasa boleh membantu kamu.', en: 'Adults can help you.' },
    explain: { ms: 'Beritahu ibu bapa atau doktor apabila badan kamu rasa sakit. Mereka boleh membantu.', en: 'Tell a parent or doctor when your body hurts. They can help.' } },

  { id: 'L2-01', aras: 2, topic: 'punca', correct: 'gen',
    options: [
      { id: 'gen', icon: '🧬', ms: 'Perubahan pada gen', en: 'A change in a gene' },
      { id: 'makanan', icon: '🍔', ms: 'Makanan tertentu', en: 'Certain foods' },
      { id: 'luar', icon: '⚽', ms: 'Bermain di luar', en: 'Playing outside' },
    ],
    q: { ms: 'NF1 berlaku kerana apa?', en: 'What causes NF1?' },
    hint: { ms: 'Ia ada dalam badan sejak lahir.', en: 'It is in the body from birth.' },
    explain: { ms: 'NF1 berlaku kerana perubahan pada gen. Ia bukan kerana makanan atau sesuatu yang kamu buat.', en: 'NF1 happens because of a change in a gene. It is not caused by food or anything you did.' } },
  { id: 'L2-02', aras: 2, topic: 'pemeriksaan_mata', correct: 'mata',
    options: [
      { id: 'mata', icon: '👁️', ms: 'Pemeriksaan mata', en: 'Eye check-up' },
      { id: 'tiada', icon: '🚫', ms: 'Tidak perlu jumpa doktor', en: 'No need to see a doctor' },
      { id: 'demam', icon: '🤒', ms: 'Hanya bila demam', en: 'Only when you have a fever' },
    ],
    q: { ms: 'Pemeriksaan apa yang biasanya dibuat setiap tahun untuk kanak-kanak dengan NF1?', en: 'Which check-up is usually done every year for children with NF1?' },
    hint: { ms: 'Ia berkaitan dengan penglihatan.', en: 'It is about seeing.' },
    explain: { ms: 'Doktor memeriksa mata kanak-kanak dengan NF1 setiap tahun.', en: 'Doctors check the eyes of children with NF1 every year.' } },
  { id: 'L2-03', aras: 2, topic: 'benjolan', correct: 'remaja',
    options: [
      { id: 'remaja', icon: '🧑', ms: 'Semasa remaja', en: 'In the teenage years' },
      { id: 'lahir', icon: '👶', ms: 'Sejak lahir', en: 'From birth' },
      { id: 'jatuh', icon: '🤕', ms: 'Selepas jatuh', en: 'After a fall' },
    ],
    q: { ms: 'Benjolan kecil pada kulit biasanya mula muncul bila?', en: 'When do small bumps on the skin usually start to appear?' },
    hint: { ms: 'Ia biasanya muncul apabila kanak-kanak semakin besar.', en: 'They usually appear as children grow older.' },
    explain: { ms: 'Benjolan kecil pada kulit biasanya mula muncul semasa remaja. Doktor akan memantaunya.', en: 'Small bumps on the skin usually start in the teenage years. The doctor will keep an eye on them.' } },
  { id: 'L2-04', aras: 2, topic: 'pewarisan', review: true, correct: 'separuh',
    options: [
      { id: 'separuh', icon: '🌗', ms: 'Separuh', en: 'Half' },
      { id: 'semua', icon: '💯', ms: 'Semua anak', en: 'Every child' },
      { id: 'tiada', icon: '0️⃣', ms: 'Tiada langsung', en: 'None at all' },
    ],
    q: { ms: 'Jika ibu atau bapa ada NF1, berapa peluang anak mendapat NF1?', en: 'If a mother or father has NF1, what is the chance their child gets NF1?' },
    hint: { ms: 'Peluangnya seperti melambung duit syiling.', en: 'The chance is like flipping a coin.' },
    explain: { ms: 'Peluangnya separuh, sama seperti melambung duit syiling. Ia bukan salah sesiapa.', en: 'The chance is half, like flipping a coin. It is nobody\'s fault.' } },

  { id: 'L3-01', aras: 3, topic: 'mri', correct: 'gambar',
    options: [
      { id: 'gambar', icon: '📷', ms: 'Mengambil gambar bahagian dalam badan', en: 'To take pictures of the inside of the body' },
      { id: 'ubat', icon: '💊', ms: 'Mengubati NF1', en: 'To cure NF1' },
      { id: 'darah', icon: '🩸', ms: 'Mengambil darah', en: 'To take blood' },
      { id: 'cermin', icon: '👓', ms: 'Menguji penglihatan', en: 'To test eyesight' },
    ],
    q: { ms: 'Sara perlu buat MRI. Apakah tujuan MRI?', en: 'Sara needs an MRI. What is an MRI for?' },
    hint: { ms: 'MRI ialah sejenis kamera yang besar.', en: 'An MRI is a kind of big camera.' },
    explain: { ms: 'MRI mengambil gambar bahagian dalam badan supaya doktor dapat melihatnya. Ia tidak sakit.', en: 'An MRI takes pictures of the inside of the body so the doctor can see it. It does not hurt.' } },
  { id: 'L3-02', aras: 3, topic: 'jawab_kawan', correct: 'nf1',
    options: [
      { id: 'nf1', icon: '💬', ms: '"Ini tanda NF1. Ia tidak berjangkit."', en: '"This is a sign of NF1. It does not spread."' },
      { id: 'kotor', icon: '🧼', ms: '"Ini sebab saya kotor."', en: '"It is because I am dirty."' },
      { id: 'hilang', icon: '✨', ms: '"Tompok ini akan hilang esok."', en: '"These spots will be gone tomorrow."' },
      { id: 'sentuh', icon: '✋', ms: '"Kamu akan dapat jika sentuh."', en: '"You will get it if you touch me."' },
    ],
    q: { ms: 'Kawan bertanya tentang tompok di tangan Adam. Jawapan manakah yang betul?', en: 'A friend asks about the spots on Adam\'s hand. Which answer is right?' },
    hint: { ms: 'Ingat, NF1 tidak berjangkit.', en: 'Remember, NF1 does not spread.' },
    explain: { ms: 'Tompok itu tanda NF1 dan tidak berjangkit. Adam boleh menerangkannya kepada kawan dengan tenang.', en: 'The spots are a sign of NF1 and do not spread. Adam can calmly explain this to his friend.' } },
  { id: 'L3-03', aras: 3, topic: 'saraf_mata', correct: 'sihat',
    options: [
      { id: 'sihat', icon: '👁️', ms: 'Supaya doktor dapat pastikan saraf mata sihat', en: 'So the doctor can make sure the eye nerves are healthy' },
      { id: 'besar', icon: '🔍', ms: 'Supaya mata menjadi lebih besar', en: 'To make the eyes bigger' },
      { id: 'warna', icon: '🎨', ms: 'Untuk menukar warna mata', en: 'To change eye colour' },
      { id: 'jangkit', icon: '🦠', ms: 'Kerana NF1 berjangkit melalui mata', en: 'Because NF1 spreads through the eyes' },
    ],
    q: { ms: 'Kenapa pemeriksaan mata penting untuk kanak-kanak dengan NF1?', en: 'Why are eye check-ups important for children with NF1?' },
    hint: { ms: 'Doktor mahu mengesan perubahan awal.', en: 'The doctor wants to spot changes early.' },
    explain: { ms: 'Doktor memeriksa saraf mata supaya sebarang perubahan dapat dikesan awal.', en: 'The doctor checks the eye nerves so any change can be found early.' } },
  { id: 'L3-04', aras: 3, topic: 'belajar', review: true, correct: 'beritahu',
    options: [
      { id: 'beritahu', icon: '🙋', ms: 'Beritahu guru atau ibu bapa', en: 'Tell a teacher or parent' },
      { id: 'berhenti', icon: '🚪', ms: 'Berhenti sekolah', en: 'Stop going to school' },
      { id: 'sembunyi', icon: '🙈', ms: 'Sembunyikan daripada semua orang', en: 'Hide it from everyone' },
      { id: 'marah', icon: '😠', ms: 'Marah diri sendiri', en: 'Get angry at myself' },
    ],
    q: { ms: 'Daniel rasa sukar membaca di sekolah. Apa yang boleh membantu?', en: 'Daniel finds reading hard at school. What can help?' },
    hint: { ms: 'Orang di sekeliling Daniel boleh membantu.', en: 'People around Daniel can help.' },
    explain: { ms: 'Ramai kanak-kanak dengan NF1 perlukan bantuan tambahan untuk belajar. Beritahu guru atau ibu bapa supaya mereka boleh membantu.', en: 'Many children with NF1 need extra help with learning. Tell a teacher or parent so they can help.' } },
];

// ---------- Closing ----------
export const CLOSING = [
  { id: 'faham', q: { ms: 'Adakah kamu faham apa yang kamu belajar tadi?', en: 'Did you understand what you learned today?' },
    scale: [
      { v: 1, icon: '😕', ms: 'Tak faham', en: 'No' },
      { v: 2, icon: '🤔', ms: 'Sikit-sikit', en: 'A little' },
      { v: 3, icon: '😊', ms: 'Faham', en: 'Yes' },
    ] },
  { id: 'bersedia', q: { ms: 'Berapa bersedia kamu untuk berjumpa doktor atau buat pemeriksaan seterusnya?', en: 'How ready do you feel for your next doctor visit or check-up?' },
    scale: five(['▁', '▂', '▄', '▆', '█'], { ms: 'Tidak bersedia', en: 'Not ready' }, { ms: 'Sangat bersedia', en: 'Very ready' }) },
];


// ---------- Mini-games ----------
// Each game gives raw measures plus a 1 to 10 task score (skor). The skor describes
// performance on this task only. It is not a clinical rating. Compare raw values
// with the age norms in the references during analysis, not in the app.
export const GAMES = {
  // Response inhibition and attention. Children with NF1 show weaker response
  // inhibition and spatial working memory than typically developing peers
  // (Payne et al., Dev Med Child Neurol). Go/no-go on a tablet: FarmApp
  // (PubMed 35332845).
  // skor = round(10 x accuracy over all trials), minimum 1.
  gonogo: {
    go: '🐱', nogo: '🐶', trials: 20, goRatio: 0.7, practice: 4, showMs: 1200, gapMs: [700, 1200],
    title: { ms: 'Tekan Kucing', en: 'Tap the Cat' },
    intro: { ms: 'Tekan skrin apabila kucing muncul. Jangan tekan apabila anjing muncul.', en: "Tap the screen when the cat appears. Don't tap when the dog appears." },
  },
  // Visuospatial working memory: Corsi block-tapping task. Developmental norms
  // from grade 1 (about 7 years) to grade 8 (about 14 years): Farrell Pagulayan
  // et al. 2006, J Clin Exp Neuropsychol, doi:10.1080/13803390500350977.
  // Span = longest sequence recalled correctly at least once (2 tries per length).
  // skor = span (span already falls on a 1 to 9 scale), capped at 10.
  corsi: {
    startLen: 2, maxLen: 9, triesPerLen: 2, litMs: 700, gapMs: 300,
    // irregular block layout (percent of the board), similar to the original board
    blocks: [[10, 18], [40, 6], [72, 12], [22, 44], [54, 36], [84, 42], [8, 76], [42, 70], [74, 78]],
    title: { ms: 'Ingat Bintang', en: 'Remember the Stars' },
    intro: { ms: 'Perhatikan kotak yang menyala. Kemudian tekan kotak itu mengikut susunan yang sama.', en: 'Watch the boxes light up. Then tap them in the same order.' },
    yourTurn: { ms: 'Giliran kamu!', en: 'Your turn!' },
  },
  // Selective attention and visual search (cancellation task). Game versions of
  // the D2-R attention test have been compared with the D2-R itself
  // (Attention Robots, JMIR Serious Games 2026, e80441).
  // skor = round(10 x (hits - wrong taps) / targets), between 1 and 10.
  search: {
    target: '🐱', distractors: ['🐯', '🦊', '🐶', '🐰'], cells: 24, targets: 8, limitMs: 30000,
    title: { ms: 'Cari Kucing', en: 'Find the Cats' },
    intro: { ms: 'Cari dan tekan semua kucing secepat mungkin. Tekan Siap apabila sudah habis.', en: 'Find and tap all the cats as fast as you can. Tap Done when you have found them all.' },
  },
};
