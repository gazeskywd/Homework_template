// ═══════════════════════════════════════════════════════════
//  야작 주크박스
//  서로 다른 곳에서 밤새는 친구 다섯 명이 같이 쓰는 주크박스.
//  밤마다 판이 한 장씩 생기고, 판들이 아치 모양으로 늘어서 주크박스가 된다.
//  오늘 밤 판은 친구들이 요즘 넣은 곡과 내가 요즘 들은 곡을 섞어서 만들어진다.
//
//  화면
//   · 누구     다섯 명 중 나를 고름
//   · 주크박스  아치 창 안에 판들이 늘어섬 / 검정 띠: 지금 나오는 곡 / 회색 스피커: 동전
//              옆: 이름, 오늘 밤 깨어 있는 사람
//   · 판 고르기 아치 창을 눌러 확대. 판을 돌리고 골라서 재생
//   · 기록     한 달의 밤을 줄무늬로. 판이 있는 밤을 누르면 속지
//   · 판 속지   하룻밤의 곡을 큰 원으로. 넣은 사람·시각·들은 곡 제목·좋아요
//
//  손 (판 고르기 화면에서 '카메라'를 켰을 때만. MediaPipe Hand Landmarker)
//   · 손바닥을 편 채 옆으로 쓸기 → 판이 돌아감
//   · (판 고르기 화면) 동전을 끌어 넣어야 판을 돌리고 카메라를 켤 수 있음. 동전 하나 = 판 하나
//   · OK 손(엄지·검지 붙이고 나머지 펴기)을 잠깐 유지 → 맨 위 판 고르기 (동전을 씀)
//   · 주먹 → 멈추기 / 다시 재생
//   · 엄지 척 (곡이 나오는 동안, 어느 화면에서나) → 그 곡을 넣은 친구에게 좋아요
//  소리: 동전 · 판 넘김 · 판 고르기 · 좋아요 · 곡 실림 (CONFIG.SFX_VOLUME)
//  마우스
//   · 휠·끌기·방향키로 판 돌리기, 판·곡 누르기, 재생/다음/볼륨, ⌘V로 유튜브 링크 넣기
// ═══════════════════════════════════════════════════════════

const CONFIG = {
  ME: "jy",
  FRIENDS: ["jy", "hl", "hj", "hy", "sj"], // 모두 두 글자 이니셜 (jy가 나)
  MAX_TRACKS_PER_NIGHT: 5,               // 한 사람이 하룻밤에 넣을 수 있는 곡 (= 동전 5개)
  NIGHT_ENDS_AT: 5,                      // 새벽 5시에 오늘 밤 판이 닫힘
  MIX_DAYS: 7, MIX_SIZE: 8,              // 오늘 밤 판: 최근 7일 동안 친구들이 넣은 곡에서 8곡
  HEARD_DAYS: 14, HEARD_PICK: 2,         //  + 최근 14일 동안 내가 들은 곡 중 2곡

  // 손 인식 (거리는 손바닥 크기 기준)
  SWIPE_DIST: 1.5,                       // 0.35초 안에 편 손바닥이 옆으로 이만큼(손바닥 길이의 몇 배) 움직이면 쓸기
  SWIPE_MS: 350,
  SWIPE_BACK_MS: 1100,                   // 쓸고 나서 이 시간 안에 반대로 움직이는 건 '손 돌아오는 것'으로 보고 무시
  PICK_HOLD: 350,                        // OK 손(엄지·검지 붙이고 나머지 펴기)을 이만큼(ms) 가만히 유지해야 집기
  GRAB_HOLD: 500,                        // 주먹을 이만큼(ms) 쥐고 있어야 멈추기/다시 재생
  GRAB_FROM_OPEN: 1200,                  // 주먹 쥐기 직전 이 시간(ms) 안에 손을 펴고 있었어야 함
  THUMB_HOLD: 600,
  PAPER: 1,
  SFX_VOLUME: 0.5,                       // 효과음 크기 (0이면 끔)
  SHOW_VIDEO: false,                     // false면 카메라 영상은 숨기고 손의 점과 선만 보여줘요 (true면 영상도)                              // 종이 질감 세기 (0이면 없음, 1.5면 진하게)                       // 엄지 척을 이만큼(ms) 들고 있으면 좋아요

  SEED_DAYS: 40,
  // 유튜브 밖(이 페이지)에서도 재생되는 영상만 골랐어요 (2026.11.30 확인)
  // 음반사·VEVO·'- Topic' 채널 영상은 대부분 막혀 있어서 라이브·가사 영상으로 바꿨어요
  SEED_SONGS: [
    ["cSg5WvzChb4", "betcover!! – 異星人 (live)"], ["uE2Aun3fN6E", "betcover!! – 幽霊"], ["jXcmbbyv5FY", "Khaki – 自由"],
    ["QsbUAY3D38c", "파란노을 – 아날로그 센티멘탈리즘"], ["DFHhQ55gxSc", "공중도둑 – 감은 듯"], ["cRmx14ZSz9E", "공중도둑 – 곡선과 투과광"],
    ["e1pZIfretEs", "toe – グッドバイ"], ["TR_GMdQZzsg", "toe – 孤独の発明"], ["Q3rwHIC5No8", "잠비나이 – 그대가 잃어버린 그 모든 것들을 위해서 (live)"],
    ["qknDI1k39Ic", "羊文学 – 光るとき"], ["MXUKC6_Hg6w", "쏜애플 – 시퍼런 봄"], ["JaIMSzE5yLA", "실리카겔 – NO PAIN"],
    ["m6eGamcDaF8", "mass of the fermenting dregs – ハイライト (live)"], ["_NfnXdXpjL0", "American Football – Never Meant"],
    ["O5iK_mqtJ04", "Slowdive – When the Sun Hits (live)"], ["ArYTlxNyarE", "Have a Nice Life – Bloodhail"],
    ["TU8k3GGWaKM", "MONO – Ashes in the Snow"], ["4jqcVdEJkFM", "Explosions in the Sky – Your Hand in Mine"],
  ],
};

// ───────── 색과 글자 ─────────
// 포스터처럼: 흰 바탕, 검정 띠, 납작한 원색 면. 둥근 모서리·그라디언트·그림자 없음
// 다섯 면의 색: 종이 흰색 · 민트 · 남색 밤 · 레몬 + 귤색 주크박스. 글자는 거의 검정
// 기본은 검정과 흰색(스모크). 보조색 다섯 가지는 납작한 면으로만, 글자는 거의 검정
const BG = "#F5F2EA", PAPER = "#F5F2EA", INK = "#111111", GREY = "#E3DED2", MUTE = "#7E7A72", LINE = "#D3CDC0";
const MAUVE = "#D98CF0", GREEN = "#4AA67A", YELLOW = "#F5C84C", LBLUE = "#BEDCDC", ORANGE = "#E9724A", SAND = "#E9E3D3";
const VIOLET = INK, DEEP = "#1C1C1C", LEMON = YELLOW, LILAC = LBLUE, TANG = ORANGE, PINK = MAUVE, SKY = LBLUE; // 예전 이름은 새 팔레트로
const NIGHT = INK, MINT = GREEN, CORAL = MAUVE;
const PAIRS = [[YELLOW, INK], [MAUVE, GREEN], [LBLUE, ORANGE], [GREEN, YELLOW], [ORANGE, LBLUE], [SAND, MAUVE]];
const FRIEND_COL = { jy: MAUVE, hl: GREEN, hj: YELLOW, hy: LBLUE, sj: ORANGE };
// 이름 고르는 화면: [바탕, 도형 색, 도형]
const WHO_COL = { jy: [MAUVE, GREEN, "circle"], hl: [GREEN, YELLOW, "cross"], hj: [YELLOW, ORANGE, "square"], hy: [LBLUE, MAUVE, "arch"], sj: [ORANGE, LBLUE, "diamond"] };
const STATUS = { work: "작업 중", break: "잠깐 쉬는 중", sleep: "자러 감" };
const MEMO_EX = ["포트폴리오 3/10", "렌더 걸어 둠", "졸전 포스터 시안", "타이포 과제 9시 마감", "모델링 중… 살려줘", "레퍼런스 찾는 중", "영상 편집 2차", "도면 다시 그리는 중"];
const FONT = "Pretendard", MONO = "IBM Plex Mono", M = 32;
const VW = 640, VH = 480;
function isDark(hex) { const n = parseInt(hex.slice(1), 16); return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) < 150; }



// ───────── 유틸 ─────────
const pad2 = (n) => String(n).padStart(2, "0");
const uniq = (a) => [...new Set(a)];
const ease = (a, b, k = 0.16) => a + (b - a) * k;
function nightKeyOf(date = new Date()) {
  const d = new Date(date.getTime() - CONFIG.NIGHT_ENDS_AT * 3600e3);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
function shiftKey(k, days) { const [y, m, d] = k.split("-").map(Number); const t = new Date(y, m - 1, d + days); return `${t.getFullYear()}-${pad2(t.getMonth() + 1)}-${pad2(t.getDate())}`; }
const keyLabel = (k) => { const [, m, d] = k.split("-").map(Number); return `${m}월 ${d}일 밤`; };
const keyShort = (k) => { const [, m, d] = k.split("-"); return `${m}.${d}`; };
const timeOf = (ts) => { const d = new Date(ts); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
function hashOf(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function parseYouTubeId(t) {
  const m = (t || "").trim().match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|music\.youtube\.com\/watch\?(?:.*&)?v=)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

// ───────── 저장 (이 브라우저에만) ─────────
const STORE_KEY = "yajak-crate-v8"; // 이름을 이니셜로 바꿔서 새로 채움
const Store = {
  data: null,
  load() {
    try { this.data = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { this.data = null; }
    if (!this.data || !this.data.nights) { this.data = { nights: {}, heard: [] }; this.seed(); this.save(); }
    if (!this.data.heard) this.data.heard = [];
    // 예전 이니셜로 남은 기록(내가 들은 곡 · 오늘 밤 섞은 판)도 새 이니셜로
    this.data.heard.forEach((h) => (h.by = renameOld(h.by)));
    if (this.data.mix) this.data.mix.picks.forEach((t) => { t.by = renameOld(t.by); if (t.likes) t.likes = uniq(t.likes.map(renameOld)); });
  },
  save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(this.data)); } catch (e) {} },
  night(k, create) { let n = this.data.nights[k]; if (!n && create) n = this.data.nights[k] = { tracks: [] }; return n || null; },
  keys() { const t = nightKeyOf(); return uniq([...Object.keys(this.data.nights).filter((k) => k < t && this.data.nights[k].tracks.length), t]).sort(); },
  // 판에 실린 곡: 지난 밤은 그날 넣은 곡, 오늘 밤은 섞은 곡 + 오늘 넣은 곡(맨 뒤에 쌓임)
  tracks(k) {
    if (k !== nightKeyOf()) { const n = this.night(k); return n ? n.tracks : []; }
    if (!this.data.mix || this.data.mix.key !== k) this.buildMix(k);
    const mine = (this.night(k) || { tracks: [] }).tracks, ids = new Set(mine.map((t) => t.id));
    return [...this.data.mix.picks.filter((t) => !ids.has(t.id)), ...mine];
  },
  // 오늘 밤 판 섞기: 하룻밤 동안은 그대로
  buildMix(today) {
    const r = rng(hashOf(today)), now = Date.now(), picks = [], ids = new Set();
    const heard = this.data.heard.filter((h) => now - h.at < CONFIG.HEARD_DAYS * 864e5);
    const liked = {}; heard.forEach((h) => (liked[h.by] = (liked[h.by] || 0) + 1));
    // 최근에 들은 곡 몇 개를 다시
    const again = uniq(heard.map((h) => h.id)).map((id) => heard.find((h) => h.id === id));
    for (let i = 0; i < CONFIG.HEARD_PICK && again.length; i++) { const h = again.splice(Math.floor(r() * again.length), 1)[0]; picks.push({ id: h.id, title: h.title, by: h.by, from: h.from, again: true }); ids.add(h.id); }
    // 친구들이 최근 넣은 곡: 내가 자주 들은 친구 곡일수록 잘 뽑힘
    const pool = [];
    for (let d = 1; d <= CONFIG.MIX_DAYS; d++) { const k = shiftKey(today, -d), n = this.night(k); if (n) n.tracks.forEach((t) => pool.push({ ...t, from: k, w: 1 + (liked[t.by] || 0) })); }
    while (picks.length < CONFIG.MIX_SIZE && pool.length) {
      let sum = pool.reduce((a, t) => a + t.w, 0), x = r() * sum, i = 0;
      while (x > pool[i].w) { x -= pool[i].w; i++; }
      const t = pool.splice(i, 1)[0];
      if (!ids.has(t.id)) { delete t.w; picks.push(t); ids.add(t.id); }
    }
    for (let i = picks.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [picks[i], picks[j]] = [picks[j], picks[i]]; }
    this.data.mix = { key: today, picks };
    this.save();
  },
  addTrack(k, t) {
    Cloud.addTrack(k, t); // 연결돼 있으면 클라우드에 먼저 (그 결과가 곧바로 되돌아와 아래 배열에 들어옴)
    const arr = this.night(k, true).tracks;
    if (!t._k || !arr.some((x) => x._k === t._k)) arr.push(t);
    this.touch(k, t.by); this.save();
  },
  // 클라우드에서 받은 밤들로 바꿔 끼움. 곡은 {키: 곡} → 넣은 시간 순 배열, 좋아요는 {이름: true} → 이름 배열
  fromCloud(v) {
    if (Cloud.on && migrateCloud(v)) return; // 예전 이니셜이 남아 있으면 바꿔서 다시 올림 → 곧바로 고친 데이터가 다시 들어옴
    const nights = {};
    for (const [k, n] of Object.entries(v || {})) {
      const tracks = Object.entries(n.tracks || {}).map(([key, t]) => ({ ...t, _k: key, likes: t.likes ? Object.keys(t.likes) : undefined })).sort((a, b) => (a.at || 0) - (b.at || 0));
      nights[k] = { tracks };
      if (n.status) nights[k].status = { ...n.status };
    }
    this.data.nights = nights;
    if (!Cloud.loaded) { Cloud.loaded = true; delete this.data.mix; App.refresh(); App.rot = App.target = App.count() - 1; } // 첫 연결: 오늘 밤 판을 다시 섞음
    else App.refresh();
    this.save();
  },
  // 상태: { 이름: { s, memo, at(처음 들어온 때), last(마지막으로 움직인 때) } }
  status(k) {
    const n = this.night(k, k === nightKeyOf());
    if (!n) return {};
    if (!n.status) {
      n.status = {};
      if (k < nightKeyOf()) { // 지난 밤: 곡 넣은 시간으로 대신 만들어 둠
        const r = rng(hashOf(k) + 3);
        for (const t of n.tracks) {
          const e = n.status[t.by] || (n.status[t.by] = { s: "sleep", memo: MEMO_EX[Math.floor(r() * MEMO_EX.length)], at: t.at - Math.floor(r() * 40) * 60e3, last: t.at });
          e.at = Math.min(e.at, t.at); e.last = Math.max(e.last, t.at + Math.floor(r() * 90) * 60e3);
        }
      }
      this.save();
    }
    if (k === nightKeyOf() && !n.fake && !Cloud.on) { // 오늘 밤: 친구 두세 명이 먼저 와 있는 것처럼 (서버가 없어서 보여 주기용)
      n.fake = true;
      const r = rng(hashOf(k) + 9), others = CONFIG.FRIENDS.slice().sort(() => r() - 0.5).slice(0, 2 + Math.floor(r() * 2)), now = Date.now();
      others.forEach((f) => { if (!n.status[f]) { const at = now - (20 + Math.floor(r() * 130)) * 60e3; n.status[f] = { s: r() < 0.75 ? "work" : "break", memo: MEMO_EX[Math.floor(r() * MEMO_EX.length)], at, last: at + Math.floor(r() * 15) * 60e3 }; } });
      this.save();
    }
    return n.status;
  },
  setStatus(k, name, s, memo) {
    const st = this.status(k), now = Date.now(), e = st[name] || { at: now };
    st[name] = { ...e, s, memo: memo || "", last: now }; this.save();
    Cloud.setStatus(k, name, st[name]);
  },
  touch(k, name) { const st = this.status(k); if (st[name]) { st[name].last = Date.now(); Cloud.setStatus(k, name, st[name]); } },
  // 깨어 있는 사람: 오늘 상태가 작업 중·쉬는 중인 사람 + 곡을 넣고 아직 자러 가지 않은 사람
  awake(k) {
    const st = this.status(k), out = [];
    for (const f of CONFIG.FRIENDS) { const e = st[f]; if (e ? e.s !== "sleep" : this.countBy(k, f) > 0) out.push(f); }
    return out;
  },
  markHeard(t) { this.data.heard.push({ id: t.id, title: t.title, by: t.by, from: t.from, at: Date.now() }); this.data.heard = this.data.heard.slice(-300); this.save(); },
  heardIds() { return new Set(this.data.heard.map((h) => h.id)); },
  countBy(k, n) { const x = this.night(k); return x ? x.tracks.filter((t) => t.by === n).length : 0; },
  people(k) { return uniq(this.tracks(k).map((t) => t.by)); },
  seed() {
    const today = nightKeyOf(), r = rng(7), U = CONFIG.FRIENDS, S = CONFIG.SEED_SONGS;
    for (let d = CONFIG.SEED_DAYS; d >= 1; d--) {
      if (r() < 0.45) continue;
      const k = shiftKey(today, -d);
      const [y, m, dd] = k.split("-").map(Number);
      const base = new Date(y, m - 1, dd, 22, 40).getTime();
      const n = 1 + Math.floor(r() * r() * 6);
      const tracks = [];
      for (let i = 0; i < n; i++) { const s = S[Math.floor(r() * S.length)]; tracks.push({ id: s[0], title: s[1], by: U[Math.floor(r() * U.length)], from: k, at: base + (i * 37 + Math.floor(r() * 30)) * 60e3 }); }
      this.data.nights[k] = { tracks };
    }
  },
};
function colorsOf(key) { const i = Math.max(0, Store.keys().indexOf(key)); const p = PAIRS[(i * 3) % PAIRS.length]; return { base: p[0], second: p[1], vol: i + 1 }; }

// ───────── 손 (MediaPipe Hand Landmarker) ─────────
// 쓸기: 손바닥을 '편' 채로 옆으로 빠르게 (돌아오는 손은 무시). 집기: OK 손을 잠깐 가만히. 주먹: 멈추기/다시.
// 손이 막 들어오거나 반쯤 오므린 상태에선 아무것도 하지 않음 (잘못 재생되는 것 방지)
const Hand = {
  mp: null, model: null, video: null, hands: [], status: "", engine: "",
  camOn: false, loading: false, listeners: {},
  hist: [], seenSince: 0, openAt: -1e9, fistSince: 0, grabbed: false, lastSwipe: 0, lastGrab: 0,
  shape: "", flash: { type: "", at: -1e9, dir: 0 },
  on(e, f) { (this.listeners[e] = this.listeners[e] || []).push(f); },
  emit(e, a) { this.flash = { type: e, at: millis(), dir: a || 0 }; (this.listeners[e] || []).forEach((f) => f(a)); },
  async start() {
    if (this.video) return;
    this.camOn = true;
    this.video = createCapture(VIDEO); // 거울 뒤집기는 직접 함
    this.video.size(VW, VH);
    this.video.hide();
    this.seenSince = 0;
    if (!this.mp && !this.model && !this.loading) { this.loading = true; await this.loadModel(); this.loading = false; }
    if (this.model && this.video && !this.mp) this.model.detectStart(this.video, (r) => (this.hands = mirrorHands(r)));
  },
  stop() {
    this.camOn = false;
    if (this.model && this.model.detectStop) { try { this.model.detectStop(); } catch (e) {} }
    if (this.video) {
      const st = this.video.elt.srcObject;
      if (st) st.getTracks().forEach((t) => t.stop());
      this.video.remove(); this.video = null;
    }
    this.hands = []; this.hist = []; this.fistSince = 0; this.shape = "";
  },
  async loadModel() {
    const MP = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
    try {
      const vision = await import(`${MP}/vision_bundle.mjs`);
      const files = await vision.FilesetResolver.forVisionTasks(`${MP}/wasm`);
      const opts = (delegate) => ({
        baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task", delegate },
        runningMode: "VIDEO", numHands: 1, minHandDetectionConfidence: 0.6, minHandPresenceConfidence: 0.6, minTrackingConfidence: 0.6,
      });
      try { this.mp = await vision.HandLandmarker.createFromOptions(files, opts("GPU")); }
      catch (e) { this.mp = await vision.HandLandmarker.createFromOptions(files, opts("CPU")); }
      this.engine = "MEDIAPIPE";
      return;
    } catch (e) { console.warn("MediaPipe를 못 불러와서 ml5로 바꿈", e); }
    if (!window.ml5) { this.status = "NO MODEL"; return; }
    try { this.model = await waitReady(ml5.handPose({ maxHands: 1 })); this.engine = "ML5"; }
    catch (e) { console.error(e); this.status = "NO MODEL"; }
  },
  detect() {
    if (!this.mp || !this.video) return;
    const v = this.video.elt;
    if (v.readyState < 2 || v.currentTime === this.lastT) return;
    this.lastT = v.currentTime;
    try {
      const r = this.mp.detectForVideo(v, performance.now());
      this.hands = (r.landmarks || []).map((lm) => ({ keypoints: lm.map((p) => ({ x: VW - p.x * VW, y: p.y * VH })) }));
    } catch (e) {}
  },
  palmOf(kp) {
    const ids = [0, 5, 9, 13, 17];
    return { x: ids.reduce((a, i) => a + kp[i].x, 0) / 5, y: ids.reduce((a, i) => a + kp[i].y, 0) / 5, s: dist(kp[0].x, kp[0].y, kp[9].x, kp[9].y) || 1 };
  },
  // 손가락 네 개(검지~새끼)가 펴졌는지: 손끝이 가운데 마디보다 손목에서 충분히 멀면 편 것
  openCount(kp) {
    const w = kp[0];
    let n = 0;
    for (const [tip, pip] of [[8, 6], [12, 10], [16, 14], [20, 18]]) if (dist(w.x, w.y, kp[tip].x, kp[tip].y) > dist(w.x, w.y, kp[pip].x, kp[pip].y) * 1.12) n++;
    return n;
  },
  // 엄지 척: 네 손가락은 접고, 엄지만 위로 (엄지 끝이 엄지 뿌리·검지 뿌리보다 충분히 위)
  thumbUp(kp, palm) {
    return this.openCount(kp) === 0 && kp[4].y < kp[2].y - palm * 0.55 && kp[4].y < kp[5].y - palm * 0.25 && kp[4].y < kp[8].y - palm * 0.2;
  },
  thumbProgress() { return this.thumbSince && !this.thumbDone ? constrain((millis() - this.thumbSince) / CONFIG.THUMB_HOLD, 0, 1) : 0; },
  grabProgress() { return this.fistSince && !this.grabbed && millis() - this.openAt < CONFIG.GRAB_FROM_OPEN + CONFIG.GRAB_HOLD ? constrain((millis() - this.fistSince) / CONFIG.GRAB_HOLD, 0, 1) : 0; },
  update(now) {
    if (!this.video) return;
    this.detect();
    const kp = this.hands[0] && this.hands[0].keypoints;
    if (!(kp && kp.length >= 21)) {
      if (this.pinch) { this.pinch = false; this.emit("pinchEnd"); }
      this.hist = []; this.seenSince = 0; this.fistSince = 0; this.grabbed = false; this.shape = ""; if (this.ptr) this.ptr.on = false; return;
    }
    if (!this.seenSince) this.seenSince = now;
    const settled = now - this.seenSince > 400; // 손이 막 들어온 0.4초는 무시
    const p = this.palmOf(kp), open = this.openCount(kp);
    // 집기: 엄지 끝과 검지 끝이 붙으면 (켜고 끄는 기준을 달리해서 떨림 방지). 손 위치는 두 손끝의 가운데
    const pd = dist(kp[4].x, kp[4].y, kp[8].x, kp[8].y) / p.s;
    const mx = (kp[4].x + kp[8].x) / 2, my = (kp[4].y + kp[8].y) / 2;
    this.ptr = { x: map(mx / VW, 0.15, 0.85, 0, width, true), y: map(my / VH, 0.15, 0.85, 0, height, true), on: true };
    // 나머지 세 손가락(중지·약지·새끼) 중 둘 이상이 펴져 있어야 'OK 손' — 주먹은 엄지·검지가 붙어도 집기가 아님
    const w0 = kp[0], restOpen = [[12, 10], [16, 14], [20, 18]].filter(([t, q]) => dist(w0.x, w0.y, kp[t].x, kp[t].y) > dist(w0.x, w0.y, kp[q].x, kp[q].y) * 1.12).length;
    if (!this.pinch && pd < 0.3 && restOpen >= 2 && settled) { this.pinch = true; this.pinchAt = now; this.pinchP = { x: p.x, y: p.y }; this.picked = false; this.emit("pinchStart"); }
    else if (this.pinch && (pd > 0.5 || restOpen < 1)) { this.pinch = false; this.emit("pinchEnd"); }
    if (this.pinch && !this.picked && now - this.pinchAt > CONFIG.PICK_HOLD && now - this.lastSwipe > 900) {
      const moved = Math.hypot(p.x - this.pinchP.x, p.y - this.pinchP.y) / p.s;
      if (moved < 0.6) { this.picked = true; this.emit("pick"); } else { this.pinchAt = now; this.pinchP = { x: p.x, y: p.y }; } // 움직이는 중이면 다시 셈
    }
    this.shape = open >= 4 ? "open" : this.thumbUp(kp, p.s) ? "thumb" : open === 0 ? "fist" : "half";
    // 엄지 척을 잠깐 유지하면 좋아요 (한 번 하면 손을 바꿔야 다시)
    if (this.shape === "thumb") {
      this.lastThumb = now;
      if (!this.thumbSince) this.thumbSince = now;
      if (!this.thumbDone && settled && now - this.thumbSince > CONFIG.THUMB_HOLD) { this.thumbDone = true; this.emit("like"); }
    } else if (now - (this.lastThumb || 0) > 200) { this.thumbSince = 0; this.thumbDone = false; }
    if (this.shape === "open") this.openAt = now;
    this.hist.push({ t: now, ...p, open: this.shape === "open" });
    this.hist = this.hist.filter((q) => now - q.t <= CONFIG.SWIPE_MS);
    if (!settled) return;
    // 쓸기: 0.25초 동안 계속 편 손바닥이 옆으로 크게
    // 빨리 움직이면 손가락이 흐려져 잠깐 '덜 편 손'으로 잡히므로, 70%만 편 손이어도 쓸기로 봄
    const openRatio = this.hist.filter((q) => q.open).length / Math.max(1, this.hist.length);
    if (this.shape !== "fist" && !this.pinch && now - this.lastSwipe > 650 && now - this.lastGrab > 800 && this.hist.length > 3 && openRatio >= 0.75) {
      const a = this.hist[0], dx = (p.x - a.x) / p.s, dy = (p.y - a.y) / p.s, dir = dx > 0 ? 1 : -1;
      const goingBack = dir === -this.lastDir && now - this.lastSwipe < CONFIG.SWIPE_BACK_MS; // 쓸고 나서 손이 제자리로 돌아오는 움직임
      if (Math.abs(dx) > CONFIG.SWIPE_DIST && Math.abs(dx) > Math.abs(dy) * 2) {
        this.hist = [];
        if (!goingBack) { this.lastSwipe = now; this.lastDir = dir; this.emit("swipe", dir); }
      }
    }
    // 집기: 펴져 있던 손이 주먹이 되고, 그대로 잠깐 유지
    if (this.shape === "fist") {
      this.lastFist = now;
      if (!this.fistSince) this.fistSince = now;
      if (!this.grabbed && now - this.fistSince > CONFIG.GRAB_HOLD && this.fistSince - this.openAt < CONFIG.GRAB_FROM_OPEN && now - this.lastSwipe > 300) {
        this.grabbed = true; this.lastGrab = now; this.emit("grab");
      }
    } else {
      if (now - (this.lastFist || 0) > 150) this.fistSince = 0; // 잠깐 흔들린 건 봐줌
      if (this.shape === "open") this.grabbed = false;           // 다시 펴야 다음 집기
    }
  },
};

async function waitReady(m) {
  if (m && typeof m.then === "function") m = await m;
  if (m && m.ready && typeof m.ready.then === "function") await m.ready;
  return m;
}
function mirrorHands(results) {
  return (results || []).map((r) => ({ ...r, keypoints: (r.keypoints || []).map((k) => ({ ...k, x: VW - k.x })) }));
}

// ───────── 유튜브 ─────────
const Player = {
  yt: null, ready: false, pending: null, wrap: null, started: false, shown: false,
  // 유튜브 API와 페이지 중 늦게 준비된 쪽에서 한 번만 플레이어를 만듦
  init() {
    if (this.started || !(window.YT && YT.Player) || !document.getElementById("yt")) return;
    this.started = true;
    this.wrap = document.getElementById("yt-wrap");
    this.yt = new YT.Player("yt", {
      width: 160, height: 90, playerVars: { playsinline: 1, rel: 0, modestbranding: 1, origin: location.origin },
      events: {
        onReady: () => { this.ready = true; this.yt.setVolume(App.volume); if (this.pending) { this.yt.loadVideoById(this.pending); this.pending = null; } },
        onStateChange: (e) => App.onPlayerState(e.data),
        onError: (e) => App.onPlayerError(e.data),
      },
    });
  },
  load(id) { this.loadAt = millis(); this.lastT = -1; this.movedAt = millis(); this.adSince = 0; if (!this.ready) { this.pending = id; return; } this.yt.loadVideoById(id); },
  // 광고 감지(추정): 재생 중인데 곡 시간이 3초 넘게 안 움직이면 광고로 봄.
  // 유튜브는 광고를 코드로 넘길 수 없게 막아 두어서, 대신 영상을 크게 띄워 직접 '건너뛰기'를 누르게 함
  loadAt: 0, lastT: -1, movedAt: 0, adSince: 0,
  watchAd() {
    if (!this.ready || !App.playing || App.paused || App.blocked) { this.movedAt = millis(); this.adSince = 0; return false; }
    let t = 0; try { t = this.yt.getCurrentTime() || 0; } catch (e) {}
    if (Math.abs(t - this.lastT) > 0.05) { this.lastT = t; this.movedAt = millis(); }
    const st = this.stateOf(), stuck = millis() - this.movedAt > 3000 && st !== 2 && st !== 0;
    if (stuck && !this.adSince) this.adSince = millis();
    if (!stuck) this.adSince = 0;
    return stuck;
  },
  pause() { if (this.ready) this.yt.pauseVideo(); },
  resume() { if (this.ready) this.yt.playVideo(); },
  stopIt() { if (this.ready) this.yt.stopVideo(); },
  setVolume(v) { if (this.ready) this.yt.setVolume(v); },
  stateOf() { return this.ready ? this.yt.getPlayerState() : -2; },
  progress() { try { const d = this.yt.getDuration(); return d ? constrain(this.yt.getCurrentTime() / d, 0, 1) : 0; } catch (e) { return 0; } },
  title() { try { return this.yt.getVideoData().title; } catch (e) { return ""; } },
  times() { try { return { pos: Math.floor(this.yt.getCurrentTime() || 0), dur: Math.floor(this.yt.getDuration() || 0) }; } catch (e) { return { pos: 0, dur: 0 }; } },
  // 넣기 전에 확인: 이 페이지 안에서 재생되는 영상인지 (안 보이는 작은 플레이어로 잠깐 틀어 봄)
  probe(id) {
    return new Promise((resolve) => {
      if (!(window.YT && YT.Player)) return resolve("ok");
      const d = document.createElement("div");
      d.id = "probe-" + Date.now();
      d.style.cssText = "position:fixed;left:-999px;top:0;width:200px;height:120px;";
      document.body.appendChild(d);
      let p = null, done = false;
      const finish = (r) => { if (done) return; done = true; clearTimeout(timer); try { p && p.destroy(); } catch (e) {} const el = document.getElementById(d.id); if (el) el.remove(); resolve(r); };
      const timer = setTimeout(() => finish("ok"), 7000);
      p = new YT.Player(d.id, {
        videoId: id, playerVars: { origin: location.origin, mute: 1, autoplay: 1, playsinline: 1 },
        events: {
          onReady: () => { try { p.mute(); p.playVideo(); } catch (e) {} },
          onStateChange: (e) => { if (e.data === 1 || e.data === 3) finish("ok"); },
          onError: (e) => finish(e.data === 101 || e.data === 150 ? "blocked" : e.data === 153 ? "ok" : "gone"),
        },
      });
    });
  },
};
window.onYouTubeIframeAPIReady = () => Player.init();
document.addEventListener("DOMContentLoaded", () => Player.init());

// ───────── 글자 ─────────
// ───────── 글자 ─────────
// 그리기와 재기를 캔버스에서 직접, 같은 설정으로 (p5 버전에 따라 자간·굵기가 달라지지 않게)
// 긱산스(Kigsans)가 컴퓨터에 설치·활성화돼 있으면 그걸 쓰고, 없으면 무료 글꼴 Wanted Sans
const FAMILY = '"Kigsans", "긱산스", "Wanted Sans Variable", "Wanted Sans", "Pretendard", "Apple SD Gothic Neo", sans-serif';
const BASE_W = 500; // 본문은 미디엄 한 가지, 제목만 600 (위계는 크기로)
function fontStr(size, w, mono) { return `${w} ${size}px ${mono ? '"IBM Plex Mono", "Wanted Sans Variable", "Pretendard", monospace' : FAMILY}`; }
// 자간: 큰 글씨는 꽤 좁게, 본문은 살짝 좁게
function trackOf(size, mono) { return mono ? 0 : size >= 30 ? -0.025 : size >= 16 ? -0.01 : 0.005; }
function txt(s, x, y, o = {}) {
  const c = drawingContext, size = o.size || 14, w = o.w || (o.bold ? 700 : BASE_W);
  c.save();
  c.font = fontStr(size, w, o.mono);
  c.letterSpacing = `${size * (o.ls ?? trackOf(size, o.mono))}px`;
  c.fillStyle = o.color || INK;
  if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
  c.globalAlpha *= App.textA ?? 1; // 처음 켤 때 글자가 서서히 나타남
  c.textAlign = o.align === CENTER ? "center" : o.align === RIGHT ? "right" : "left";
  c.textBaseline = o.valign === CENTER ? "middle" : o.valign === BOTTOM ? "bottom" : "top";
  String(s).split("\n").forEach((ln, i) => c.fillText(ln, x, y + i * size * (o.lh || 1.45)));
  c.restore();
}
function tw(s, size, bold, mono, ls, w) {
  const c = drawingContext;
  c.save(); c.font = fontStr(size, w || (bold ? 700 : BASE_W), mono); c.letterSpacing = `${size * (ls ?? trackOf(size, mono))}px`;
  const r = c.measureText(String(s)).width; c.restore(); return r;
}
function vtxt(s, x, y, o = {}) {
  const size = o.size || 14, gap = size * (o.lh || 1.12), units = s.match(/\d+|./gu) || [];
  units.forEach((u, i) => { if (u !== " ") txt(u, x, y + i * gap, { ...o, align: CENTER }); });
  return units.length * gap;
}
function fitText(s, maxW, size, bold, mono) { s = String(s); if (tw(s, size, bold, mono) <= maxW) return s; while (s.length > 1 && tw(s + "…", size, bold, mono) > maxW) s = s.slice(0, -1); return s + "…"; }
let hits = [];
const addHit = (r, fn, drag) => hits.push({ ...r, fn, drag });
const inR = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
const lerpR = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });
// cubic-bezier(0.65, 0, 0.35, 1)에 가까운 곡선: 출발과 도착은 천천히, 가운데는 빠르게
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
// 0→1 사이 값을 정해진 시간(ms)에 걸쳐 일정하게 이동 (모양은 easeIO가 입힘)
const glide = (v, to, ms) => { const d = Math.min(50, typeof deltaTime === "number" && deltaTime > 0 ? deltaTime : 16) / ms; return v < to ? Math.min(to, v + d) : Math.max(to, v - d); };
function block(x, y, w, h, c) { push(); noStroke(); fill(c); rect(x, y, w, h); pop(); }
// 글자 링크: 마우스를 올리면 밑줄. 반환값은 너비
function tag(s, x, y, o = {}) {
  const size = o.size || 12, w = tw(s, size, false, false, o.ls, o.w), h = size * 1.3;
  const r = { x: o.right ? x - w : x, y, w, h }, ov = o.fn && inR(r, mouseX, mouseY);
  if (o.bg) block(r.x - size * 0.5, y - size * 0.35, w + size, h + size * 0.5, o.bg);
  txt(s, r.x, y, { size, w: o.w, ls: o.ls, color: ov ? o.hover || TANG : o.color || INK });
  if (ov || o.underline) block(r.x, y + size * 1.2, w, Math.max(1, size * 0.06), ov ? o.hover || TANG : o.color || INK);
  if (o.fn) addHit({ x: r.x - 4, y: y - 4, w: w + 8, h: h + 8 }, o.fn);
  return w;
}

// ═══════════════════════════════════════════════════════════
//  앱
// ═══════════════════════════════════════════════════════════
const App = {
  me: CONFIG.ME, keys: [], L: {}, J: {}, view: { s: 1, cx: 0, cy: 0, tx: 0, ty: 0 },
  coin: { x: null, y: null, held: null, ins: null }, page: "who", zoom: 0, whoT: 1, chkT: 0, rcpT: 0, brkT: 0, slpT: 0, phnT: 0, breakMin: 10, wantCam: false,
  rot: 0, target: 0,                        // 판 돌리기: rot(지금) → target(멈출 자리)
  pendingPlay: null, playing: null, paused: false, adOn: false, volume: 80, discAngle: 0, armT: 0,
  recPos: [], trackPos: [], toastMsg: "", toastAt: -1e9, err: "", drag: null,

  refresh() { this.keys = Store.keys(); },
  count() { return this.keys.length; },
  wrapIdx(i) { const n = this.count(); return ((Math.round(i) % n) + n) % n; },
  frontKey() { return this.keys[this.wrapIdx(this.target)]; },
  turn(step) { this.target += step; },
  turnTo(i) { const n = this.count(); let d = i - this.wrapIdx(this.target); if (d > n / 2) d -= n; if (d < -n / 2) d += n; this.target += d; },
  go(p) {
    if (p === "archive" && this.page !== "liner") this.archMonth = monthOf(nightKeyOf());
    const TK = { checkin: "chkT", receipt: "rcpT", break: "brkT", sleep: "slpT", phone: "phnT" };
    if (TK[p] && this.page !== p) { this.wipe = { x: mouseX || width / 2, y: mouseY || height / 2 }; this[TK[p]] = 0; this.pageAt = millis(); }
    if (p === "receipt") { this.rcpAt = millis(); this.rcScroll = 0; this.rcLines = 0; }
    if (p === "checkin") { const e = Store.status(nightKeyOf())[this.me]; this.chkS = e && e.s !== "sleep" ? e.s : "work"; if (this.memoEl) this.memoEl.value = e ? e.memo || "" : ""; this.chkAt = millis(); }
    this.page = p;
  },
  openLiner(key, from) { this.linerKey = key; this.linerFrom = from || "home"; this.page = "liner"; this.linerAt = millis(); },
  // 좋아요: 지금 나오는 곡을 넣은 친구에게. 곡에 이름이 남아서 목록에 보임
  like(who) {
    const name = who || this.me, t = this.playing && Store.tracks(this.playing.key)[this.playing.idx];
    if (!t) return;
    if (t.by === name) { toast("내가 넣은 곡이에요"); return; }
    t.likes = uniq([...(t.likes || []), name]); Cloud.like(t.from || this.playing.key, t, name); Store.touch(nightKeyOf(), name); Store.save();
    this.likeAt = millis(); Sfx.like();
    const C = this.L.C; if (C) Fx.burst(C.x + C.w * 0.5, C.y + C.h * 0.55, 30, [MAUVE, YELLOW, GREEN, PAPER]);
    toast(`${t.by}에게 좋아요를 보냈어요`);
  },
  toggleCam() { this.wantCam = !Hand.camOn; if (Hand.camOn) Hand.stop(); else Hand.start(); },
  // 이름을 고르면: (안 본 지난밤 영수증이 있으면 먼저) → 오늘 밤 체크인 → 주크박스
  setMe(name) {
    this.me = name;
    const rk = receiptKey();
    let seen = null; try { seen = localStorage.getItem("yajak-receipt-seen"); } catch (e) {}
    if (rk && seen !== rk) { try { localStorage.setItem("yajak-receipt-seen", rk); } catch (e) {} this.go("receipt"); }
    else this.go("checkin");
  },
  confirmCheckin() {
    const s = this.chkS || "work", prev = Store.status(nightKeyOf())[this.me];
    // 작업 중이면 입력한 한 줄, 쉬거나 자러 갈 땐 하던 작업 메모를 그대로 둠
    const memo = s === "work" ? (this.memoEl ? this.memoEl.value : "").trim().slice(0, 24) : prev ? prev.memo || "" : "";
    Store.setStatus(nightKeyOf(), this.me, s, memo);
    if (this.memoEl) this.memoEl.blur();
    // 작업 중 → 주크박스 / 잠깐 쉬는 중 → 쉬는 시간 화면(타이머) / 자러 감 → 잘 자요 화면(음악 끔)
    if (s === "break") { this.startBreak(this.breakMin || 10); this.go("break"); return; }
    if (s === "sleep") { this.goSleep(); return; }
    this.page = "home"; this.introT0 = millis() + 150; Sfx.add();
    toast("작업 중으로 들어왔어요");
    setTimeout(() => Fx.burst(width / 2, height * 0.45, 46), 520);
  },
  startBreak(min) { this.breakMin = min; this.breakEnd = Date.now() + min * 60e3; this.breakRang = false; },
  backToWork() {
    const e = Store.status(nightKeyOf())[this.me];
    Store.setStatus(nightKeyOf(), this.me, "work", e ? e.memo : "");
    this.breakEnd = null; this.page = "home"; toast("다시 작업 중"); Sfx.add();
  },
  goSleep() {
    const e = Store.status(nightKeyOf())[this.me];
    Store.setStatus(nightKeyOf(), this.me, "sleep", e ? e.memo : "");
    if (this.playing) { Player.stopIt(); this.playing = null; } // 자러 가면 음악도 끔
    this.breakEnd = null; Hand.camOn && Hand.stop();
    this.go("sleep");
  },

  loadRecord(key, idx = 0) {
    const tracks = Store.tracks(key);
    if (!tracks.length) { toast("빈 판"); return; }
    if (this.playing && this.playing.key === key) { this.playTrack(key, idx); return; }
    if (this.playing) Player.stopIt();
    this.playing = null;
    this.pendingPlay = { key, idx, at: millis() + 500 };
  },
  playTrack(key, idx) {
    const t = Store.tracks(key)[idx];
    if (!t) return;
    this.playing = { key, idx, heard: false };
    this.paused = false; this.blocked = null;
    Player.load(t.id);
  },
  // 이전 곡: 판의 앞 곡으로 (맨 앞이면 처음부터 다시)
  prevTrack() { if (this.playing) this.playTrack(this.playing.key, Math.max(0, this.playing.idx - 1)); },
  nextTrack() {
    if (!this.playing) return;
    const n = Store.tracks(this.playing.key).length, i = this.playing.idx + 1;
    if (i >= n) { Player.stopIt(); this.playing = null; return; }
    this.playTrack(this.playing.key, i);
  },
  onPlayerState(st) {
    if (st === 0) this.nextTrack();
    if (st === 2) this.paused = true;
    if (st === 1 && this.playing) {
      this.paused = false;
      const t = Store.tracks(this.playing.key)[this.playing.idx], title = Player.title();
      if (t && t.pending && title) { t.title = title; delete t.pending; Store.save(); Cloud.patchTrack(t.from || this.playing.key, t, { title, pending: null }); }
      if (t && !this.playing.heard) { this.playing.heard = true; Store.markHeard(t); } // 들은 곡 → 다음 밤 판 섞을 때 반영
    }
  },
  // 101·150: 올린 사람(주로 음반사)이 유튜브 밖 재생을 막은 영상. 건너뛰지 않고 멈춰서 유튜브에서 들을 수 있게
  onPlayerError(code) {
    if (code === 153) { toast("Live Server(http://)로 열어 주세요"); return; }
    const p = this.playing, t = p && Store.tracks(p.key)[p.idx];
    if ((code === 101 || code === 150) && t) { t.blocked = true; Store.save(); Cloud.patchTrack(t.from || p.key, t, { blocked: true }); this.blocked = { id: t.id }; this.paused = true; return; }
    toast("없어진 영상이라 넘겼어요");
    setTimeout(() => this.nextTrack(), 1200);
  },
  openOnYouTube() { if (this.blocked) window.open(`https://www.youtube.com/watch?v=${this.blocked.id}`, "yajak-youtube", "width=560,height=360"); },
  sounding() { const st = Player.stateOf(); return st === 1 || st === 3; },
  togglePause() {
    if (!this.playing) return;
    const st = Player.stateOf();
    if (this.blocked) { this.openOnYouTube(); return; }
    if (st !== 1 && st !== 3) {
      if (st === -2 || st === -1 || st === 5) Player.load(Store.tracks(this.playing.key)[this.playing.idx].id); else Player.resume();
      this.paused = false; return;
    }
    Player.pause(); this.paused = true;
  },
  setVolume(v) { this.volume = Math.round(constrain(v, 0, 100)); Player.setVolume(this.volume); try { localStorage.setItem("yajak-vol", this.volume); } catch (e) {} },
  // 링크를 붙여 넣으면: 확인 중 → 실렸어요(썸네일·제목) 또는 안 되는 이유. 주크박스 면 아래에 카드로 떠요
  async addFromLink(text, who) {
    const me = who || this.me;
    const no = (msg, sub) => popup({ kind: "no", msg, sub });
    const id = parseYouTubeId(text);
    if (!id) { no("유튜브 링크가 아니에요", "youtube.com 이나 youtu.be 주소를 붙여 넣어 주세요"); return; }
    const today = nightKeyOf();
    if (Store.countBy(today, me) >= CONFIG.MAX_TRACKS_PER_NIGHT) { no("오늘 넣을 수 있는 곡을 다 넣었어요", `한 사람이 하룻밤에 ${CONFIG.MAX_TRACKS_PER_NIGHT}곡까지 넣을 수 있어요`); return; }
    if ((Store.night(today) || { tracks: [] }).tracks.some((t) => t.id === id)) { no("이미 오늘 밤 판에 있는 곡이에요"); return; }
    if (this.checking) return;
    const img = new Image(); img.src = `https://img.youtube.com/vi/${id}/mqdefault.jpg`;
    this.checking = true; popup({ kind: "wait", msg: "재생되는 영상인지 보고 있어요", img, stay: true });
    const r = await Player.probe(id);
    this.checking = false;
    if (r === "blocked") { no("유튜브 밖에서 재생이 막힌 영상이에요", "같은 곡의 라이브나 가사 영상 링크로 넣어 주세요"); return; }
    if (r === "gone") { no("재생할 수 없는 영상이에요"); return; }
    const track = { id, title: "제목 불러오는 중", by: me, from: today, at: Date.now(), pending: true };
    Store.addTrack(today, track); this.refresh(); this.turnTo(this.keys.indexOf(today));
    popup({ kind: "ok", msg: "오늘 밤 판에 실었어요", track, img }); Sfx.add();
    Fx.burst(this.L.B.x + this.L.B.w / 2, height * 0.7, 36);
    try {
      const res = await fetch(`https://noembed.com/embed?url=${encodeURIComponent("https://www.youtube.com/watch?v=" + id)}`);
      const j = await res.json();
      if (j.title) { track.title = j.title; delete track.pending; Store.save(); Cloud.patchTrack(today, track, { title: j.title, pending: null }); }
    } catch (e) {}
  },
};
function toast(msg) { App.toastMsg = msg; App.toastAt = millis(); App.note = { text: msg, at: Date.now() }; }
function popup(o) { App.pop = { ...o, at: millis() }; if (o.kind !== "wait") App.note = { text: o.kind === "ok" ? `실렸어요: ${o.track.title}` : `${o.msg}${o.sub ? ` — ${o.sub}` : ""}`, at: Date.now() }; }
// 곡 넣기 카드: 아래에서 올라왔다가 몇 초 뒤 내려감
//  [썸네일 | 라벨(작게)        ]
//  [       | 제목(본문, 두 줄까지)]
//  [       | 넣은 사람 · 남은 곡(작게)]
function drawPopup() {
  const p = App.pop;
  if (!p || ["who", "checkin", "receipt", "sleep"].includes(App.page)) return;
  const life = p.stay ? 1e9 : p.kind === "ok" ? 3800 : 3200, age = millis() - p.at;
  if (age > life + 400) { App.pop = null; return; }
  const e = easeIO(constrain(age / 260, 0, 1)) * (1 - easeIO(constrain((age - life) / 400, 0, 1)));
  const T = type(), P = T.P, B = App.L.B, lhL = T.L * 1.28, pad = Math.round(T.L * 0.85);
  const no = p.kind === "no", bg = no ? INK : PAPER, fg = no ? PAPER : INK, sub = no ? "#A9A6A0" : MUTE;
  const cw = Math.min(B.w - P * 2, 500), x = B.x + (B.w - cw) / 2;
  // 내용
  const left = CONFIG.MAX_TRACKS_PER_NIGHT - Store.countBy(nightKeyOf(), App.me);
  const label = p.kind === "ok" ? "오늘 밤 판에 실렸어요" : p.kind === "wait" ? "링크 확인 중" : "넣지 못했어요";
  const main = p.kind === "ok" ? p.track.title : p.msg;
  const small = p.kind === "ok" ? `${p.track.by}  ·  오늘 남은 곡 ${left}` : p.kind === "wait" ? "·".repeat((Math.floor(age / 300) % 3) + 1) : p.sub || "";
  // 크기: 썸네일은 카드 왼쪽에 위아래로 꽉 차게 (16:9)
  const thW = p.img && !no ? Math.round(cw * 0.34) : 0;
  const tx = x + thW + pad, tw2 = x + cw - pad - tx;
  const mainLines = Math.min(2, linesOf(main, tw2, T.L));
  const textH = LABH + mainLines * lhL + (small ? 13 * 1.5 : 0);
  const ch = Math.max(Math.round(thW * 9 / 16), Math.round(textH + pad * 2));
  const y = height - TICKER - P - ch + (1 - e) * (ch + P * 2 + TICKER);
  const c = drawingContext; c.save(); c.globalAlpha *= e;
  block(x, y, cw, ch, bg);
  if (thW) {
    block(x, y, thW, ch, "#E6E3DC");
    if (p.img.complete && p.img.naturalWidth) { // 칸 비율에 맞게 가운데를 잘라서
      const iw = p.img.naturalWidth, ih = p.img.naturalHeight, r = Math.max(thW / iw, ch / ih), sw = thW / r, sh = ch / r;
      c.drawImage(p.img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, thW, ch);
    }
  }
  let ty = y + (ch - textH) / 2;
  ty += lab(label, tx, ty, p.kind === "ok" ? TANG : sub);
  para(main, tx, ty, tw2, T.L, { color: fg, maxLines: 2, lh: 1.28 });
  ty += mainLines * lhL;
  if (small) txt(fitText(small, tw2, 13), tx, ty + 2, { size: 13, color: sub });
  c.restore();
}
// 단어 단위로 줄바꿈하면 몇 줄이 되는지
function linesOf(s, w, size) {
  const words = String(s).split(/(\s+)/); let n = 1, cur = "";
  for (const wd of words) { const t = cur + wd; if (tw(t.trim(), size) > w && cur.trim()) { n++; cur = wd.trimStart(); } else cur = t; }
  return n;
}
// 판 고르기 화면에서 판을 고르면 동전 하나를 씀
function playFront(idx = 0) { Sfx.select(); if (App.page === "pick") App.credit = Math.max(0, (App.credit || 0) - 1); App.loadRecord(App.frontKey(), idx); App.go("home"); }
const canPick = () => App.page === "pick" && (App.credit || 0) > 0;

// ═══════════════════════════════════════════════════════════
//  소리 — 파일 없이 Web Audio로 직접 만든 기계 소리 (작게)
//   coin   동전이 구멍으로 떨어져 안에서 구르는 소리
//   flip   판이 한 장 넘어갈 때 '탁'
//   select 판을 고르면 기계가 '철컥' 움직이고 바늘이 내려앉는 소리
//   like   좋아요 '띵'
//   add    곡이 실릴 때 짧은 두 음
// ═══════════════════════════════════════════════════════════
const Sfx = {
  ctx: null, out: null,
  init() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.out = this.ctx.createGain();
    this.out.gain.value = CONFIG.SFX_VOLUME;
    this.out.connect(this.ctx.destination);
  },
  ok() { return this.ctx && this.ctx.state === "running" && CONFIG.SFX_VOLUME > 0; },
  // 짧은 금속음: 주파수 몇 개를 겹쳐 빠르게 사라지게
  ping(t, freqs, dur, gain) {
    const c = this.ctx;
    for (const f of freqs) {
      const o = c.createOscillator(), g = c.createGain();
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.out); o.start(t); o.stop(t + dur + 0.02);
    }
  },
  // 짧은 잡음 (나무·플라스틱이 부딪히는 소리)
  knock(t, freq, dur, gain, q = 2) {
    const c = this.ctx, n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q; g.gain.value = gain;
    s.connect(f); f.connect(g); g.connect(this.out); s.start(t);
  },
  coin() {
    if (!this.ok()) return;
    const t = this.ctx.currentTime;
    this.ping(t, [2350, 3520, 5100], 0.35, 0.18);               // 구멍에 닿는 '칭'
    [0.16, 0.27, 0.35, 0.41].forEach((dt, i) => {                // 안에서 떨어지며 구르는 소리
      this.ping(t + dt, [1700 - i * 180, 2600 - i * 200], 0.08, 0.07 / (i + 1));
      this.knock(t + dt, 2400, 0.04, 0.25 / (i + 1), 4);
    });
    this.knock(t + 0.5, 180, 0.12, 0.5, 1);                       // 바닥에 '툭'
  },
  flip() {
    if (!this.ok()) return;
    const t = this.ctx.currentTime;
    this.knock(t, 1400 + Math.random() * 300, 0.035, 0.35, 3);
    this.knock(t + 0.012, 420, 0.06, 0.25, 2);
  },
  select() {
    if (!this.ok()) return;
    const t = this.ctx.currentTime;
    this.knock(t, 260, 0.14, 0.7, 1.5);                           // 기계가 '철'
    this.knock(t + 0.09, 900, 0.07, 0.45, 3);                     //        '컥'
    this.knock(t + 0.75, 3000, 0.02, 0.2, 2);                     // 바늘이 판에 닿는 '틱'
    const c = this.ctx;                                           // 판 위 잡음 '지직' 1초
    for (let k = 0; k < 14; k++) this.knock(t + 0.8 + Math.random() * 1.0, 3500 + Math.random() * 2500, 0.006, 0.12 * Math.random(), 6);
  },
  like() { if (this.ok()) this.ping(this.ctx.currentTime, [1568, 2352], 0.6, 0.12); },
  tick() { if (this.ok()) this.knock(this.ctx.currentTime, 4200 + Math.random() * 800, 0.012, 0.12, 5); },
  add() {
    if (!this.ok()) return;
    const t = this.ctx.currentTime;
    this.ping(t, [1318], 0.25, 0.1); this.ping(t + 0.11, [1975], 0.4, 0.1);
  },
};

// ═══════════════════════════════════════════════════════════
//  p5
// ═══════════════════════════════════════════════════════════
function setup() {
  ["pointerdown", "keydown"].forEach((ev) => window.addEventListener(ev, () => Sfx.init(), { capture: true }));
  createCanvas(windowWidth, windowHeight);
  pixelDensity(Math.min(2, displayDensity()));
  window.addEventListener("error", (e) => (App.err = e.message));
  window.addEventListener("unhandledrejection", (e) => (App.err = String((e.reason && e.reason.message) || e.reason)));
  let vol = null; try { vol = localStorage.getItem("yajak-vol"); } catch (e) {}
  if (vol !== null) App.volume = Number(vol);
  Store.load();
  App.refresh();
  App.rot = App.target = App.count() - 1; // 오늘 밤 판이 맨 위
  // 처음엔 누구인지부터. 주소에 ?me=K가 있으면 바로 주크박스로
  const q = new URLSearchParams(location.search).get("me");
  if (q && CONFIG.FRIENDS.includes(q)) { App.me = q; App.page = "home"; App.whoT = 0; App.introT0 = 0; }

  Player.init();
  Cloud.init();
  makePaper();
  if (location.protocol === "file:") App.err = "http:// 주소(Live Server)로 열어야 유튜브가 재생돼요";

  // 손은 판 고르는 화면에서만
  Hand.on("swipe", (dir) => { if (canPick()) App.turn(-dir); }); // 손을 오른쪽으로 쓸면 판도 오른쪽으로
  Hand.on("pick", () => { if (canPick() && App.zoom > 0.9) playFront(); }); // OK 손을 잠깐 유지 = 맨 위 판 고르기
  Hand.on("grab", () => { if ((App.page === "pick" || App.page === "home") && App.playing) { App.togglePause(); toast(App.paused ? "멈췄어요 · 다시 주먹 쥐면 재생" : "다시 재생"); } }); // 주먹 = 멈추기/다시
  Hand.on("like", () => { if (App.page === "home" || App.page === "pick") App.like(); });
  window.addEventListener("wheel", (e) => {
    if (App.page === "receipt") { App.rcScroll = Math.max(0, (App.rcScroll || 0) + e.deltaY * 0.6); return; }
    // 주크박스 화면에서 곡 목록 위면: 판을 돌리지 않고 목록을 스크롤
    const Ls = App.L.list;
    if (App.page === "home" && App.zoom < 0.05 && Ls && Ls.max > 0 && inR(Ls, mouseX, mouseY)) { App.dTarget = constrain((App.dTarget || 0) + e.deltaY, 0, Ls.max); return; }
    if (App.page !== "home" && !canPick()) return;
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(d) > 6 && millis() - (App.lastWheel || 0) > 110) { App.lastWheel = millis(); App.turn(d > 0 ? 1 : -1); }
  }, { passive: true });
  window.addEventListener("keydown", (e) => {
    if (App.page === "who") return;
    if (App.page === "checkin") { if (e.key === "Enter") App.confirmCheckin(); return; }
    if (App.page === "receipt") { if (e.key === "Escape" || e.key === "Enter") receiptNext(); return; }
    if (App.page === "break") { if (e.key === "Enter") App.backToWork(); if (e.key === " ") { App.togglePause(); e.preventDefault(); } return; }
    if (App.page === "sleep") return;
    if (App.page === "phone") { if (e.key === "Escape") App.go("home"); return; }
    if (App.page === "archive" || App.page === "liner") { if (e.key === "Escape") App.go(App.page === "liner" ? App.linerFrom || "home" : "home"); return; }
    const turnOk = App.page === "home" || canPick();
    if (e.key === "ArrowLeft" && turnOk) App.turn(-1);
    if (e.key === "ArrowRight" && turnOk) App.turn(1);
    if (e.key === "Enter") { if (App.page === "pick") { if (canPick()) playFront(); } else App.go("pick"); }
    if (e.key === "Escape") App.go("home");
    if (e.key === " ") { App.togglePause(); e.preventDefault(); }
  });
  document.addEventListener("paste", (e) => { if (!["who", "checkin", "receipt", "sleep"].includes(App.page)) App.addFromLink((e.clipboardData || window.clipboardData).getData("text")); });
  const inp = document.createElement("input");
  inp.id = "memo"; inp.maxLength = 24; inp.autocomplete = "off"; inp.placeholder = "예: 포트폴리오 3/10, 렌더 걸어 둠";
  inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter" && !e.isComposing) App.confirmCheckin(); });
  document.body.appendChild(inp); App.memoEl = inp;
  if (document.fonts) ["600 16px 'Wanted Sans Variable'", "700 16px 'Wanted Sans Variable'", "800 16px 'Wanted Sans Variable'", "600 16px Pretendard", "700 16px Pretendard", "400 12px 'IBM Plex Mono'"].forEach((f) => document.fonts.load(f));
}
function windowResized() { resizeCanvas(windowWidth, windowHeight); makePaper(); }

// ───────── 종이에 인쇄한 질감 ─────────
// 세 겹: 고운 입자(잉크가 종이에 스민 느낌) + 큰 얼룩(종이의 고르지 않은 결) + 하얀 점(잉크가 덜 묻은 곳)
// 한 번만 만들어서 화면 위에 얹고, 마우스는 그대로 아래로 지나감. 세기는 CONFIG.PAPER 로 조절
function makePaper() {
  const W = window.innerWidth, H = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
  const layer = (id, blend, opacity) => {
    let cv = document.getElementById(id);
    if (!cv) {
      cv = document.createElement("canvas"); cv.id = id;
      cv.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:10;mix-blend-mode:${blend};opacity:${opacity};`;
      document.body.appendChild(cv);
    }
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px";
    return cv.getContext("2d");
  };
  const k = CONFIG.PAPER;
  // 고운 입자 + 큰 얼룩 → 곱하기(어둡게)
  const g = layer("paper-grain", "multiply", 1);
  const small = document.createElement("canvas"); small.width = Math.ceil(W / 60); small.height = Math.ceil(H / 60);
  const sc = small.getContext("2d"), sd = sc.createImageData(small.width, small.height);
  for (let i = 0; i < sd.data.length; i += 4) { const v = 255 - Math.random() * 7 * k; sd.data[i] = v; sd.data[i + 1] = v - 2 * k; sd.data[i + 2] = v - 6 * k; sd.data[i + 3] = 255; }
  sc.putImageData(sd, 0, 0);
  g.imageSmoothingEnabled = true; g.drawImage(small, 0, 0, W * dpr, H * dpr);
  const fine = g.getImageData(0, 0, W * dpr, H * dpr), fd = fine.data;
  for (let i = 0; i < fd.length; i += 4) { const n = (Math.random() - 0.5) * 18 * k; fd[i] = Math.min(255, fd[i] + n); fd[i + 1] = Math.min(255, fd[i + 1] + n); fd[i + 2] = Math.min(255, fd[i + 2] + n); }
  g.putImageData(fine, 0, 0);
  // 하얀 점 → 밝게
  const w = layer("paper-specks", "screen", 1);
  w.clearRect(0, 0, W * dpr, H * dpr);
  const count = Math.round(W * H * 0.00035 * k);
  for (let i = 0; i < count; i++) { w.fillStyle = `rgba(255,255,255,${0.2 + Math.random() * 0.35})`; const r = (Math.random() < 0.9 ? 1 : 1.8) * dpr * 0.6; w.fillRect(Math.random() * W * dpr, Math.random() * H * dpr, r, r); }
}

function draw() {
  hits = []; App.recPos = []; App.trackPos = [];
  Hand.update(millis());
  stepMotion();
  layout();
  computeView();
  const V = App.view, homeLive = App.page === "home" && App.zoom < 0.01 && App.whoT < 0.15 && (App.archT || 0) < 0.15 && (App.linerT || 0) < 0.15 && App.chkT < 0.15 && App.rcpT < 0.15 && App.brkT < 0.15 && App.slpT < 0.15 && App.phnT < 0.15;
  App.textA = introTextAlpha();
  drawPanels(homeLive);
  App.textA = 1;
  // 판 고르기: 민트 면이 화면 전체로 넓어지고, 주크박스 창이 확대됨
  if (App.zoom > 0) { const r = lerpR(App.L.B, { x: 0, y: 0, w: width, h: height }, easeIO(App.zoom)); block(r.x, r.y, r.w, r.h, MAUVE); }
  push(); translate(V.tx, V.ty); scale(V.s); translate(-V.cx, -V.cy);
  drawJukebox(homeLive);
  pop();
  if (App.zoom > 0.6 && App.page === "pick" && !(App.credit > 0)) { push(); noStroke(); fill(29, 29, 31, 46 * Math.min(1, (App.zoom - 0.6) / 0.4)); rect(0, 0, width, height); pop(); } // 동전 전: 불이 꺼진 주크박스
  if (App.zoom > 0.6) drawPickOverlay(App.page === "pick");
  if (App.archT > 0) drawArchive((1 - easeIO(App.archT)) * height, App.page === "archive" && App.archT === 1);
  if (App.linerT > 0) drawLiner((1 - easeIO(App.linerT)) * width, App.page === "liner" && App.linerT === 1);
  drawTicker();
  if (App.chkT > 0) wiped(App.chkT, () => drawCheckin(App.page === "checkin" && App.chkT === 1));
  if (App.rcpT > 0) wiped(App.rcpT, () => drawReceipt(App.page === "receipt" && App.rcpT === 1));
  if (App.brkT > 0) wiped(App.brkT, () => drawBreak(App.page === "break" && App.brkT === 1));
  if (App.slpT > 0) wiped(App.slpT, () => drawSleep(App.page === "sleep" && App.slpT === 1));
  if (App.phnT > 0) wiped(App.phnT, () => drawPhone(App.page === "phone" && App.phnT === 1));
  if (App.whoT > 0.001) drawWho();
  drawIntro();
  Fx.draw();
  drawCoin();
  placeMemo();
  Cloud.pushState();
  drawToast();
  drawPopup();
  if (App.err) tag(App.err, width - 20, height - 40, { right: true, bg: PAPER });
  placePlayer();
  const J = App.J, [lx, ly] = toLocal(mouseX, mouseY);
  const overWin = App.page === "home" && lx > J.wx && lx < J.wx + J.ww && ly > J.wy && ly < J.wb;
  cursor(App.drag ? "grabbing" : hits.some((b) => inR(b, mouseX, mouseY)) || overWin ? HAND : ARROW);
}

function stepMotion() {
  const n = App.count();
  App.zoom = glide(App.zoom, App.page === "pick" ? 1 : 0, 800);
  App.whoT = glide(App.whoT, App.page === "who" ? 1 : 0, 500);
  App.chkT = glide(App.chkT || 0, App.page === "checkin" ? 1 : 0, 750);
  App.rcpT = glide(App.rcpT || 0, App.page === "receipt" ? 1 : 0, 750);
  App.brkT = glide(App.brkT || 0, App.page === "break" ? 1 : 0, 750);
  App.slpT = glide(App.slpT || 0, App.page === "sleep" ? 1 : 0, 900);
  App.phnT = glide(App.phnT || 0, App.page === "phone" ? 1 : 0, 750);
  // 기록은 아래에서 올라오고, 속지는 오른쪽에서 들어옴
  App.archT = glide(App.archT || 0, App.page === "archive" || (App.page === "liner" && App.linerFrom === "archive") ? 1 : 0, 700);
  App.linerT = glide(App.linerT || 0, App.page === "liner" ? 1 : 0, 700);
  if (!App.drag) App.rot = ease(App.rot, App.target, 0.15);
  // 판이 한 장 지나갈 때마다 '탁'
  const ri = Math.round(App.rot);
  if (App.lastRi !== undefined && ri !== App.lastRi && (App.page === "pick" || App.page === "home")) Sfx.flip();
  App.lastRi = ri;
  if (App.pendingPlay && millis() >= App.pendingPlay.at) { const p = App.pendingPlay; App.pendingPlay = null; App.playTrack(p.key, p.idx); }
  if (App.sounding()) App.discAngle += 0.04;
  // 주크박스를 보며 쉬다가 시간이 다 되면 알려 줌
  if (App.breakEnd && !App.breakRang && Date.now() >= App.breakEnd && App.page !== "break") { App.breakRang = true; Sfx.like(); toast("쉬는 시간이 끝났어요"); }
  App.armT = ease(App.armT, App.playing && !App.paused ? 1 : 0, 0.08);
  if (Math.abs(App.target) > n * 4) { const k = Math.floor(App.target / n) * n; App.target -= k; App.rot -= k; }
}

// ───────── 배치: 스위스 포스터처럼 화면 전체를 다섯 면으로 나눔 ─────────
//  ┌─────────┬───────────────┬────────────┐
//  │ A 이름   │               │ C 지금      │
//  ├─────────┤  B 주크박스    ├────────────┤
//  │ D 판 목록 │               │ E 영상·음량  │
//  └─────────┴───────────────┴────────────┘
const TICKER = 36;
function layout() {
  const L = App.L, J = App.J, W = width, H = height - TICKER;
  const c0 = Math.round(W * 0.27), c1 = Math.round(W * 0.67), r0 = Math.round(H * 0.44);
  L.A = { x: 0, y: 0, w: c0, h: r0, bg: PAPER };
  L.D = { x: 0, y: r0, w: c0, h: H - r0, bg: LBLUE };
  L.B = { x: c0, y: 0, w: c1 - c0, h: H, bg: MAUVE };
  L.C = { x: c1, y: 0, w: W - c1, h: r0, bg: NIGHT };
  L.E = { x: c1, y: r0, w: W - c1, h: H - r0, bg: PAPER };
  L.pad = type().P;
  // 주크박스는 B 안에
  const B = L.B, ph = B.h - L.pad * 4, pw = B.w - L.pad * 2;
  let h = ph, w = h * 0.6;
  if (w > pw) { w = pw; h = w / 0.6; }
  J.x = B.x + B.w / 2 - w / 2; J.y = B.y + (B.h - h) / 2 + L.pad * 0.5; J.w = w; J.h = h;
  J.wx = J.x + w * 0.13; J.ww = w * 0.74; J.wy = J.y + w * 0.13; J.wb = J.y + h * 0.64;
  J.px = J.wx; J.pw = J.ww; J.py = J.y + h * 0.68; J.ph = h * 0.24;
}
function computeView() {
  const J = App.J, e = easeIO(App.zoom), wh = J.wb - J.wy;
  const cx = J.wx + J.ww / 2, cy = J.wy + wh / 2;
  const s1 = Math.min((height * 0.94) / wh, (width * 0.5) / J.ww);
  App.view = { s: lerp(1, s1, e), cx, cy, tx: lerp(cx, width / 2, e), ty: lerp(cy, height / 2, e) };
}
function toLocal(x, y) { const V = App.view; return [(x - V.tx) / V.s + V.cx, (y - V.ty) / V.s + V.cy]; }
function toScreen(x, y) { const V = App.view; return [(x - V.cx) * V.s + V.tx, (y - V.cy) * V.s + V.ty]; }
function archShape(x, y, w, h, col) {
  const c = drawingContext, r = w / 2;
  c.save(); c.fillStyle = col; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + r); c.arc(x + r, y + r, r, Math.PI, Math.PI * 2); c.lineTo(x + w, y + h); c.closePath(); c.fill(); c.restore();
}
// 글자 체계: 세 크기만. 제목(XL)은 앱 이름과 지금 나오는 곡에만, 나머지는 모두 본문(L), 잠깐 뜨는 알림·카메라 설명만 작게(S)
function type() {
  const L = constrain(Math.round(width * 0.0142), 16, 21);
  // 크기 네 가지: S 13 · L 본문 · M 소제목(L×1.3) · XL 제목(L×2.1). 행간: 제목 1.18 · 본문 1.55
  return { XL: Math.round(L * 2.1), M: Math.round(L * 1.3), L, S: 13, lhXL: 1.18, lhL: 1.55, P: Math.round(L * 1.3), XXL: Math.round(constrain(Math.min(width * 0.062, height * 0.115), 48, 124)) };
}
// 단어 단위로 줄바꿈해서 쓰고, 쓴 높이를 돌려줌
function para(s, x, y, w, size, o = {}) {
  const lh = size * (o.lh || 1.5), words = String(s).split(/(\s+)/), lines = [];
  let cur = "";
  for (const wd of words) { const t = cur + wd; if (tw(t.trim(), size, false, false, undefined, o.w) > w && cur.trim()) { lines.push(cur.trim()); cur = wd.trimStart(); } else cur = t; }
  if (cur.trim()) lines.push(cur.trim());
  const out = [];
  for (const ln of lines) { let rest = ln; while (tw(rest, size, false, false, undefined, o.w) > w) { let i = rest.length; while (i > 1 && tw(rest.slice(0, i), size, false, false, undefined, o.w) > w) i--; out.push(rest.slice(0, i)); rest = rest.slice(i); } out.push(rest); }
  const max = o.maxLines || 99, show = out.slice(0, max);
  if (out.length > max) show[max - 1] = fitText(show[max - 1] + "…", w, size);
  show.forEach((ln, i) => txt(ln, x, y + i * lh, { size, color: o.color, w: o.w }));
  return show.length * lh;
}
// 라벨: 작고 흐리게. '라벨 → 본문' 한 쌍이 정보의 기본 단위. 반환값은 라벨이 차지한 높이
const LABH = 13 * 1.95; // 라벨 한 줄이 차지하는 높이
function labW(s) { return tw(s, 13, false, false, 0.005, 500) + 4; }
// 둥근 모서리 면 (r을 높이의 반으로 주면 알약)
function rblock(x, y, w, h, c, r) {
  const g = drawingContext; g.save(); g.fillStyle = c; g.beginPath();
  if (g.roundRect) g.roundRect(x, y, w, h, Math.min(r ?? h / 2, h / 2, w / 2)); else g.rect(x, y, w, h);
  g.fill(); g.restore();
}
function rline(x, y, w, h, c, lw, r) {
  const g = drawingContext; g.save(); g.strokeStyle = c; g.lineWidth = lw; g.beginPath();
  if (g.roundRect) g.roundRect(x + lw / 2, y + lw / 2, w - lw, h - lw, Math.min(r ?? h / 2, h / 2)); else g.rect(x, y, w, h);
  g.stroke(); g.restore();
}
// 라벨: 작고 흐린 글씨 한 줄. 반환값은 라벨이 차지한 높이
function lab(s, x, y, color) {
  txt(s, x, y, { size: 13, w: 500, ls: 0.005, color: color || MUTE });
  return LABH;
}
// 카메라 화면 오른쪽 위 모서리의 작은 '끄기' (어두운 화면 위 종이색 알약)
function camOff(x, y, w, live) {
  const s = 12, bw = tw("끄기", s, false, false, 0, 500) + s * 1.6, bh = s * 2, m = 8;
  btn("끄기", x + w - m - bw, y + m, { size: s, fill: "rgba(245,242,234,0.92)", color: INK, hover: YELLOW, fn: live ? () => App.toggleCam() : null });
}
// 기호 버튼 (폰 리모컨과 같은 모양): prev · next · play · pause · heart
//  가운데 (cx, cy), 지름 d. o.fill(동그라미 바탕) · o.color(기호 색) · o.on(하트 채움) · o.hover
function icon(kind, cx, cy, d, o = {}) {
  const r = { x: cx - d / 2, y: cy - d / 2, w: d, h: d }, ov = !!o.fn && inR(r, mouseX, mouseY);
  const k = `ic-${kind}@${Math.round(cx)},${Math.round(cy)}`; App.hov = App.hov || {};
  const a = (App.hov[k] = ease(App.hov[k] || 0, ov ? 1 : 0, 0.25));
  const c = drawingContext, col = o.color || PAPER, u = d * 0.18;
  if (o.fill) rblock(r.x, r.y, d, d, o.fill);
  if (a > 0.01) { c.save(); c.globalAlpha *= a * (o.fill ? 0.25 : 0.14); rblock(r.x, r.y, d, d, o.fill ? INK : PAPER); c.restore(); }
  c.save(); c.translate(cx, cy); c.fillStyle = col; c.strokeStyle = col; c.lineJoin = "round"; c.lineCap = "round";
  const tri = (x0, dir, w) => { c.beginPath(); c.moveTo(x0, -u * 1.2); c.lineTo(x0 + dir * w, 0); c.lineTo(x0, u * 1.2); c.closePath(); c.fill(); };
  if (kind === "play") tri(-u * 0.75, 1, u * 2.1);
  else if (kind === "pause") { rblock(-u * 0.95, -u * 1.15, u * 0.7, u * 2.3, col, 1.5); rblock(u * 0.25, -u * 1.15, u * 0.7, u * 2.3, col, 1.5); }
  else if (kind === "next") { tri(-u * 1.05, 1, u * 1.7); rblock(u * 0.75, -u * 1.15, u * 0.42, u * 2.3, col, 1); }
  else if (kind === "prev") { tri(u * 1.05, -1, u * 1.7); rblock(-u * 1.17, -u * 1.15, u * 0.42, u * 2.3, col, 1); }
  else if (kind === "heart") {
    const h = u * 1.25; c.lineWidth = Math.max(1.4, d * 0.045);
    c.beginPath(); c.moveTo(0, h * 1.05);
    c.bezierCurveTo(-h * 1.7, -h * 0.05, -h * 1.05, -h * 1.45, 0, -h * 0.55);
    c.bezierCurveTo(h * 1.05, -h * 1.45, h * 1.7, -h * 0.05, 0, h * 1.05); c.closePath();
    if (o.on) { c.fillStyle = o.onColor || MAUVE; c.fill(); } else c.stroke();
  }
  c.restore();
  if (o.fn) addHit(r, o.fn);
  return d;
}
// 알약 버튼: 마우스를 올리면 색이 차오름. 반환값은 너비
//  o.fill(바탕) · o.color(글자) · o.line(테두리만) · o.hover(올렸을 때 바탕) · o.size
function btn(s, x, y, o = {}) {
  const size = o.size || 15, padX = size * 1.0, h = Math.round(size * 2.2), dotW = o.dot ? size * 0.95 : 0, w = tw(s, size, false, false, 0, 500) + padX * 2 + dotW;
  const r = { x: o.right ? x - w : x, y, w, h }, ov = !!o.fn && inR(r, mouseX, mouseY);
  const k = `${s}@${Math.round(r.x)},${Math.round(y)}`; App.hov = App.hov || {};
  const a = (App.hov[k] = ease(App.hov[k] || 0, ov ? 1 : 0, 0.25));
  const base = o.fill || (o.line ? null : INK), hov = o.hover || LEMON;
  if (base) rblock(r.x, y, w, h, base);
  if (o.line) rline(r.x, y, w, h, o.line, 1.2);
  if (a > 0.01) { const c = drawingContext; c.save(); c.globalAlpha *= a; rblock(r.x, y, w, h, hov); c.restore(); }
  const fg = a > 0.5 ? (o.hoverText || (isDark(hov) ? PAPER : INK)) : o.color || (base && isDark(base) ? PAPER : INK);
  if (o.dot) { push(); noStroke(); fill(o.dot); circle(r.x + padX + size * 0.3, y + h / 2, size * 0.45); pop(); }
  txt(s, r.x + padX + dotW, y + h / 2 + 1, { size, w: 500, ls: 0, valign: CENTER, color: fg });
  if (o.fn) addHit(r, o.fn);
  return w;
}
// 한글 이름이면 받침에 따라 '으로', 영문 이니셜이면 '로'
function euro(n) { const c = n.charCodeAt(n.length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 && (c - 0xac00) % 28 !== 8 ? `${n}으로` : `${n}로`; }
function closesIn() {
  const close = new Date(); close.setHours(CONFIG.NIGHT_ENDS_AT, 0, 0, 0); if (close <= new Date()) close.setDate(close.getDate() + 1);
  const left = Math.max(0, close - new Date()), h = Math.floor(left / 3600e3), m = Math.floor((left % 3600e3) / 60e3);
  return h ? `${h}시간 ${m}분` : `${m}분`;
}

function drawPanels(live) {
  const L = App.L, T = type(), P = T.P, today = nightKeyOf();
  L.pad = P;
  for (const k of ["A", "D", "C", "E", "B"]) block(L[k].x, L[k].y, L[k].w, L[k].h, L[k].bg);
  const lhL = T.L * T.lhL;

  // A — 이름(크고 굵게) / (아래) 오늘 밤 · 깨어 있는 사람 · 나
  const A = L.A, st = Store.status(today), mine = st[App.me];
  const awake = Store.awake(today);
  const left = App.breakEnd && mine && mine.s === "break" ? Math.max(0, Math.ceil((App.breakEnd - Date.now()) / 60e3)) : null;
  const tS = Math.min(T.XL, (A.w - P * 2) / (tw("All-Nighter", 100, false, false, -0.03, 700) / 100));
  txt("All-Nighter\nJukebox", A.x + P, A.y + P * 0.9, { size: tS, lh: 1.12, w: 600 });
  // 시간: 제목 바로 아래 한 줄 (사람들과 다른 위계)
  const titleB = A.y + P * 0.9 + tS * 1.12 * 2;
  txt(`${keyLabel(today)}  ·  5시까지 ${closesIn()}`, A.x + P, titleB + T.L * 0.15, { size: T.S + 1, color: MUTE });
  // 사람: 아래에 한 묶음. 깨어 있는 사람은 이니셜 동그라미, 나는 상태 한 줄
  const chipD = Math.round(T.L * 1.6), meVal = `${App.me}  ·  ${mine ? STATUS[mine.s] : "체크인 전"}${left !== null ? `  ·  ${left}분 남음` : ""}`;
  const chips = (x, cy) => {
    if (!awake.length) { txt("아직 없어요", x, cy, { size: T.L, valign: CENTER, color: MUTE }); return; }
    awake.forEach((f, i) => { const cx = x + chipD / 2 + i * (chipD + 6); push(); noStroke(); fill(FRIEND_COL[f]); circle(cx, cy, chipD); pop(); if (f === App.me) { push(); noFill(); stroke(INK); strokeWeight(1.2); circle(cx, cy, chipD + 5); pop(); } txt(f, cx, cy + 1, { size: Math.round(chipD * 0.38), w: 600, align: CENTER, valign: CENTER }); });
  };
  const groupH = LABH + chipD + T.L * 0.7 + LABH + lhL, top0 = titleB + T.L * 2;
  let lastX, lastY;
  if (A.y + A.h - P - groupH > top0) {
    let ay = A.y + A.h - P - groupH;
    block(A.x + P, ay - T.L * 0.8, A.w - P * 2, 1, LINE);
    ay += lab("깨어 있는 사람", A.x + P, ay); chips(A.x + P, ay + chipD / 2); ay += chipD + T.L * 0.7;
    ay += lab("나", A.x + P, ay); txt(fitText(meVal, A.w - P * 2, T.L), A.x + P, ay, { size: T.L }); lastX = A.x + P; lastY = ay;
  } else { // 화면이 낮으면 '라벨 옆에 내용' 두 줄
    const rowH = Math.max(chipD, lhL) + 8, vx = A.x + P + Math.max(labW("깨어 있는 사람"), labW("나")) + T.L * 0.5;
    let ay = A.y + A.h - P - rowH * 2 + 4;
    block(A.x + P, ay - 10, A.w - P * 2, 1, LINE);
    lab("깨어 있는 사람", A.x + P, ay + rowH / 2 - 8); chips(vx, ay + rowH / 2); ay += rowH;
    lab("나", A.x + P, ay + rowH / 2 - 8); txt(fitText(meVal, A.x + A.w - P - vx, T.L), vx, ay + rowH / 2, { size: T.L, valign: CENTER }); lastX = vx; lastY = ay + rowH / 2 - T.L * 0.6;
  }
  const chW = tw("바꾸기", T.L * 0.8, false, false, 0);
  if (lastX + tw(meVal, T.L) + T.L * 0.6 + chW < A.x + A.w - P) tag("바꾸기", lastX + tw(meVal, T.L) + T.L * 0.6, lastY + T.L * 0.12, { size: Math.round(T.L * 0.8), color: MUTE, fn: live ? () => (mine && mine.s === "break" && App.breakEnd ? App.go("break") : App.go("checkin")) : null });

  // D — 맨 위 판: 날짜 / 넣은 사람 / 곡 목록 (번호 · 사람 · 제목, 들은 곡만 제목)
  const D = L.D, fk = App.frontKey(), tracks = fk ? Store.tracks(fk) : [], heard = Store.heardIds(), dim = "#4F7473";
  const dy = D.y + P;
  if (fk && tracks.length) btn("속지 보기", D.x + D.w - P, D.y + P - 3, { size: 13, right: true, fill: PAPER, hover: LEMON, fn: live ? () => App.openLiner(fk, "home") : null });
  txt(fk === today ? "오늘 밤 판" : `${keyLabel(fk || today)}의 판`, D.x + P, dy, { size: T.M, w: 600 });
  const dy2 = dy + T.M * 1.4;
  txt(`${tracks.length}곡`, D.x + P, dy2, { size: T.L, color: dim });
  // 곡 목록: 칸보다 길면 마우스 휠로 스크롤 (위아래 끝은 흐리게, 오른쪽에 가는 막대)
  const ly0 = dy2 + lhL + T.L * 0.8, listH = Math.max(0, D.y + D.h - P * 0.6 - ly0), fullH = tracks.length * lhL;
  const maxS = Math.max(0, fullH - listH);
  if (App.dKey !== fk) { App.dKey = fk; App.dScroll = App.dTarget = 0; }
  // 재생 중인 곡이 바뀌면 그 줄이 보이게
  const pi = App.playing && App.playing.key === fk ? App.playing.idx : -1;
  if (pi !== App.dFollow) { App.dFollow = pi; if (pi >= 0) { const py = pi * lhL; if (py < App.dTarget || py + lhL > App.dTarget + listH) App.dTarget = py - listH / 2 + lhL / 2; } }
  App.dTarget = constrain(App.dTarget || 0, 0, maxS); App.dScroll = ease(App.dScroll || 0, App.dTarget, 0.25);
  App.L.list = { x: D.x, y: ly0, w: D.w, h: listH, max: maxS };
  const c1 = D.x + P + tw("00", T.L) + T.L * 0.9, c2 = c1 + Math.max(...CONFIG.FRIENDS.map((f) => tw(f, T.L))) + T.L * 0.9;
  const g = drawingContext; g.save(); g.beginPath(); g.rect(D.x, ly0 - 4, D.w, listH + 4); g.clip();
  tracks.forEach((t, i) => {
    const y = ly0 + i * lhL - App.dScroll;
    if (y < ly0 - lhL || y > ly0 + listH) return;
    const now = pi === i, known = heard.has(t.id) || now;
    txt(now ? "▶" : pad2(i + 1), D.x + P, y, { size: T.L, color: now ? INK : dim });
    txt(t.by, c1, y, { size: T.L, w: 600 });
    const like = (t.likes || []).length ? `  ♥${t.likes.length}` : "";
    txt(fitText((known ? t.title : "· · ·") + like, D.x + D.w - P - c2 - 10, T.L), c2, y, { size: T.L, color: known ? INK : dim });
  });
  g.restore();
  if (maxS > 1) {
    // 가려진 쪽 끝을 바탕색으로 흐리게
    const fade = (y0, up) => { const gr = g.createLinearGradient(0, y0, 0, y0 + (up ? lhL : -lhL)); gr.addColorStop(0, D.bg); gr.addColorStop(1, "rgba(190,220,220,0)"); g.fillStyle = gr; g.fillRect(D.x, up ? y0 : y0 - lhL, D.w, lhL); };
    if (App.dScroll > 2) fade(ly0 - 4, true);
    if (App.dScroll < maxS - 2) fade(ly0 + listH, false);
    // 스크롤 막대
    const bh = Math.max(24, listH * (listH / fullH)), by = ly0 + (listH - bh) * (App.dScroll / maxS);
    rblock(D.x + D.w - P * 0.45, ly0, 3, listH, "rgba(17,17,17,0.08)"); rblock(D.x + D.w - P * 0.45, by, 3, bh, "rgba(17,17,17,0.45)");
  }

  // C — 지금 나오는 곡 (보라 면, 흰 글씨, 아주 크게)
  const C = L.C, cw = C.w - P * 2, t = App.playing && Store.tracks(App.playing.key)[App.playing.idx], soft = "#A8A39A";
  const cy0 = C.y + P + lab("지금 나오는 곡", C.x + P, C.y + P, soft);
  const bh = Math.round(T.L * 0.85 * 2.15), by = C.y + C.h - P - bh;
  if (t) {
    const maxL = constrain(Math.floor((by - cy0 - lhL * 1.6) / (T.XL * T.lhXL)), 1, 3);
    const th = para(t.title, C.x + P, cy0, cw, T.XL, { color: PAPER, maxLines: maxL, lh: T.lhXL, w: 600 });
    const memo = (Store.status(today)[t.by] || {}).memo;
    txt(fitText(`${t.by}  ·  ${App.playing.idx + 1}/${Store.tracks(App.playing.key).length}`, cw, T.L), C.x + P, cy0 + th + T.L * 0.35, { size: T.L, color: soft });
    // 음악이 나오는 동안 통통 튀는 점 다섯 개 (친구 색)
    if (App.sounding()) CONFIG.FRIENDS.forEach((f, i) => { const k = Math.abs(Math.sin(millis() * 0.006 + i * 1.3)); push(); noStroke(); fill(FRIEND_COL[f]); circle(C.x + C.w - P - (4 - i) * T.L * 0.9 - T.L * 0.3, C.y + P + 10 - k * 8, T.L * 0.55); pop(); });
    const o = { size: Math.round(T.L * 0.85), line: PAPER, color: PAPER, hover: LEMON }, d = Math.round(bh * 1.15), cyB = by + bh / 2;
    let bx = C.x + P;
    if (App.blocked) {
      // 올린 사람이 '다른 사이트에서 재생'을 막아 둔 영상 → 여기선 소리가 안 나요. 유튜브에서 듣거나 다음 곡으로
      txt("유튜브 밖에서는 재생이 막힌 곡이에요", C.x + P, by - lhL * 0.9, { size: T.S, color: LEMON });
      icon("prev", bx + d * 0.45, cyB, d * 0.9, { fn: live ? () => App.prevTrack() : null });
      const yw = btn("유튜브에서 듣기 ↗", bx + d * 0.9 + 4, by, { ...o, fill: LEMON, line: null, color: INK, fn: live ? () => App.openOnYouTube() : null });
      icon("next", bx + d * 0.9 + 4 + yw + 4 + d * 0.45, cyB, d * 0.9, { fn: live ? () => App.nextTrack() : null });
    } else {
      // ⏮ ▶/❚❚ ⏭ — 가운데 재생은 종이색 동그라미
      icon("prev", bx + d * 0.45, cyB, d * 0.9, { fn: live ? () => App.prevTrack() : null });
      icon(App.sounding() ? "pause" : "play", bx + d * 0.9 + d * 0.6, cyB, d * 1.2, { fill: PAPER, color: INK, fn: live ? () => App.togglePause() : null });
      icon("next", bx + d * 0.9 + d * 1.2 + d * 0.45 + d * 0.3 - d * 0.3, cyB, d * 0.9, { fn: live ? () => App.nextTrack() : null });
      bx += d * 0.9 * 2 + d * 1.2 + T.L * 0.8;
    }
    // 하트: 오른쪽 끝. 좋아요 누른 사람 수는 하트 옆에 작게
    const liked = (t.likes || []).includes(App.me), lk = (t.likes || []).length, hx = C.x + C.w - P - d * 0.45;
    if (t.by !== App.me) icon("heart", hx, cyB, d * 0.9, { on: liked, fn: live && !liked ? () => App.like() : null });
    else icon("heart", hx, cyB, d * 0.9, { on: lk > 0, onColor: LEMON });
    if (lk) txt(t.by === App.me ? t.likes.join(", ") : String(lk), hx - d * 0.55, cyB, { size: T.S, align: RIGHT, valign: CENTER, color: soft });
    if (!App.sounding() && !App.paused && !App.blocked && navigator.userActivation && !navigator.userActivation.hasBeenActive) txt("소리를 내려면 ▶를 한 번 눌러 주세요", C.x + P, by - lhL, { size: T.S, color: LEMON });
  } else {
    txt("아직 조용해요", C.x + P, cy0, { size: T.XL, w: 600, color: soft, lh: T.lhXL });
  }

  // E — 영상 / 아래 두 칸: 왼쪽 음량 · 남은 곡 · 곡 넣기, 오른쪽 카메라
  const E = L.E, ew = E.w - P * 2, colGap = T.L, colW = (ew - colGap) / 2;
  const grpE = LABH + lhL, below = grpE * 2 + T.L * 0.5;
  let vh = Math.round((ew * 9) / 16);
  vh = Math.max(40, Math.min(vh, E.h - P * 2 - T.L * 0.8 - below));
  const vw = Math.round((vh * 16) / 9);
  rblock(E.x + P, E.y + P, vw, vh, GREY, 14);
  App.L.yt = { x: E.x + P, y: E.y + P, w: vw, h: vh };
  const top2 = E.y + P + vh + T.L * 0.8, lx = E.x + P, rx = lx + colW + colGap;
  let ey = top2 + lab("음량", lx, top2);
  const vl = colW - T.L * 2.4, k = lx + (App.volume / 100) * vl, vy = ey + T.L * 0.55;
  rblock(lx, vy - 2, vl, 4, GREY); rblock(lx, vy - 2, Math.max(4, k - lx), 4, INK); push(); noStroke(); fill(TANG); circle(k, vy, 14); pop();
  txt(String(App.volume), lx + vl + T.L * 0.6, ey, { size: T.L, color: MUTE });
  if (live) addHit({ x: lx - 8, y: vy - 12, w: vl + 16, h: 24 }, () => {}, (mx) => App.setVolume(((mx - lx) / vl) * 100));
  ey += lhL + T.L * 0.5;
  const cl = CONFIG.MAX_TRACKS_PER_NIGHT - Store.countBy(today, App.me), dot = T.L * 0.6;
  ey += lab("곡 넣기 · 유튜브 링크 ⌘V", lx, ey);
  for (let i = 0; i < CONFIG.MAX_TRACKS_PER_NIGHT; i++) { push(); noStroke(); fill(i < cl ? TANG : GREY); circle(lx + dot / 2 + i * dot * 1.6, ey + T.L * 0.55, dot); pop(); }
  const camY = top2 + lab("카메라", rx, top2), camH = Math.min(below - LABH, colW * 0.75), camW = camH / 0.75;
  if (Hand.camOn) {
    drawCamera(rx, camY, camW, camH);
    camOff(rx, camY, camW, live);
    const hot = Hand.flash.type === "like" && millis() - Hand.flash.at < 900;
    if (E.x + E.w - P - tw("엄지 척 = 좋아요", 12) > rx + labW("카메라") + 16) txt("엄지 척 = 좋아요", E.x + E.w - P, top2, { size: 12, align: RIGHT, color: hot ? TANG : MUTE });
  } else {
    const r = { x: rx, y: camY, w: camW, h: camH }, ov = live && inR(r, mouseX, mouseY);
    rblock(rx, camY, camW, camH, ov ? INK : GREY, 14);
    txt("켜기", rx + camW / 2, camY + camH / 2, { size: T.L, w: 600, align: CENTER, valign: CENTER, color: ov ? LEMON : INK });
    if (live) addHit(r, () => App.toggleCam());
  }

  // B — 위쪽 알약 버튼: 판 고르기 / 지난밤 영수증 · 기록
  if (live) {
    const B = L.B, bs = Math.round(T.L * 0.85);
    btn("판 고르기 →", B.x + P, B.y + P * 0.8, { size: bs, fn: () => App.go("pick") });
    let rx2 = B.x + B.w - P;
    rx2 -= btn("기록", rx2, B.y + P * 0.8, { size: bs, right: true, line: INK, color: INK, hover: VIOLET, hoverText: PAPER, fn: () => App.go("archive") }) + T.L * 0.4;
    rx2 -= btn(Cloud.phoneOn() ? "폰 연결됨" : "폰 리모컨", rx2, B.y + P * 0.8, { size: bs, right: true, line: INK, color: INK, dot: Cloud.phoneOn() ? GREEN : null, hover: INK, hoverText: PAPER, fn: () => App.go("phone") }) + T.L * 0.4;
    if (receiptKey()) btn("영수증", rx2, B.y + P * 0.8, { size: bs, right: true, line: INK, color: INK, hover: VIOLET, hoverText: PAPER, fn: () => App.go("receipt") });
  }
}

// ═══════════════════════════════════════════════════════════
//  누구: 다섯 사람이 다섯 개의 색 기둥. 이니셜은 동글동글한 덩어리 글자로 통통 튀어요
//  기둥은 차례로 올라오고(들어올 때) 차례로 위로 빠져요(나갈 때). 아래엔 오늘 밤 그 사람의 상태
// ═══════════════════════════════════════════════════════════
function puffy(s, x, y, size, blob, ink, o = {}) {
  const c = drawingContext, chars = [...s], t = millis() * 0.004 * (o.speed || 1);
  c.save(); c.font = fontStr(size, 800); c.letterSpacing = "0px";
  const ws = chars.map((ch) => c.measureText(ch).width), gap = size * 0.06, total = ws.reduce((a, b) => a + b, 0) + gap * (chars.length - 1);
  let xx = o.center ? x - total / 2 : x;
  c.textBaseline = "middle"; c.lineJoin = "round"; c.lineCap = "round";
  chars.forEach((ch, i) => {
    const bob = Math.sin(t + i * 1.7 + (o.phase || 0)) * size * 0.035 * (o.amp ?? 1), rot = Math.sin(t * 0.8 + i * 2.1 + (o.phase || 0)) * 0.06 * (o.amp ?? 1);
    c.save(); c.translate(xx + ws[i] / 2, y + bob); c.rotate(rot);
    c.strokeStyle = blob; c.lineWidth = size * 0.38; c.strokeText(ch, -ws[i] / 2, 0);
    c.fillStyle = blob; c.fillText(ch, -ws[i] / 2, 0);
    c.fillStyle = ink; c.font = fontStr(size * 0.92, 700); c.fillText(ch, -c.measureText(ch).width / 2, 0);
    c.font = fontStr(size, 800);
    c.restore();
    xx += ws[i] + gap;
  });
  c.restore();
  return total;
}
// 레퍼런스의 'Genuine·Warm' 카드처럼: 색 면 위에 납작한 도형 하나, 그 위에 이니셜
function shapeOf(kind, cx, cy, d, col) {
  const c = drawingContext, r = d / 2;
  c.save(); c.fillStyle = col; c.beginPath();
  if (kind === "circle") c.arc(cx, cy, r, 0, Math.PI * 2);
  else if (kind === "square") c.rect(cx - r * 0.86, cy - r * 0.86, r * 1.72, r * 1.72);
  else if (kind === "diamond") { c.moveTo(cx, cy - r); c.lineTo(cx + r, cy); c.lineTo(cx, cy + r); c.lineTo(cx - r, cy); }
  else if (kind === "arch") { c.moveTo(cx - r * 0.8, cy + r); c.lineTo(cx - r * 0.8, cy - r * 0.2); c.arc(cx, cy - r * 0.2, r * 0.8, Math.PI, 0); c.lineTo(cx + r * 0.8, cy + r); }
  else if (kind === "cross") { const t = r * 0.42; c.translate(cx, cy); c.rotate(Math.PI / 4); c.rect(-r, -t, r * 2, t * 2); c.rect(-t, -r, t * 2, r * 2); }
  c.closePath(); c.fill(); c.restore();
}
function drawWho() {
  const n = CONFIG.FRIENDS.length, cw = width / n, T = type(), P = T.P, today = nightKeyOf(), st = Store.status(today), live = App.page === "who" && App.whoT > 0.98;
  const g = drawingContext; g.save(); g.globalAlpha *= easeIO(App.whoT); // 들고 날 때는 조용히 흐려지기만
  CONFIG.FRIENDS.forEach((name, i) => {
    const [bg, sc, kind] = WHO_COL[name], r = { x: i * cw, y: 0, w: cw + 1, h: height }, ov = live && inR(r, mouseX, mouseY);
    App.hov = App.hov || {}; const a = (App.hov["who" + name] = ease(App.hov["who" + name] || 0, ov ? 1 : 0, 0.2));
    block(r.x, 0, r.w, height, bg);
    if (i) block(r.x, 0, 1, height, "rgba(17,17,17,0.18)");
    const d = Math.min(cw * 0.62, height * 0.34) * (1 + a * 0.05), cy = height * 0.4;
    shapeOf(kind, r.x + cw / 2, cy, d, a > 0.5 ? INK : sc);
    txt(name, r.x + cw / 2, cy + 2, { size: Math.round(d * 0.34), w: 500, ls: -0.02, align: CENTER, valign: CENTER, color: a > 0.5 ? PAPER : INK });
    // 아래: 오늘 밤 상태 · 메모 · 시간 (라벨 → 본문)
    const e = st[name], sy = height * 0.66;
    txt(e ? STATUS[e.s] : "아직 안 왔어요", r.x + P, sy, { size: T.M, w: 600, color: INK, alpha: e ? 1 : 0.45 });
    let yy = sy + T.M * 1.4;
    if (e && e.memo) yy += para(e.memo, r.x + P, yy, cw - P * 2, T.L, { color: INK, maxLines: 2 });
    if (e && e.s !== "sleep") txt(`${timeOf(e.at)}부터`, r.x + P, yy + 2, { size: T.S, color: "rgba(17,17,17,0.55)" });
    if (live) addHit(r, () => App.setMe(name));
  });
  txt("All-Nighter Jukebox", P, P, { size: T.L, w: 600, color: INK });
  txt("누가 들어왔나요?", width - P, P, { size: T.L, w: 500, align: RIGHT, color: INK });
  g.restore();
}

// 판 고르기 화면 위: 돌아가기 · 맨 위 판 · 카메라 · 손동작 · 곡 제목
function drawPickOverlay(live) {
  const T = type(), P = T.P, lhL = T.L * T.lhL, fk = App.frontKey(), soft = "#6B3F82";
  tag("← 돌아가기", P, P, { size: T.L, fn: live ? () => App.go("home") : null });
  if (fk) {
    txt(fk === nightKeyOf() ? "오늘 밤 판" : `${keyLabel(fk)}의 판`, P, P + lhL * 2, { size: T.L });
    txt(`${Store.tracks(fk).length}곡`, P, P + lhL * 3, { size: T.L, color: soft });
  }
  // 왼쪽: 지금 나오는 곡 + 일시정지 · 다음 곡 (한 번 틀면 멈출 수 없던 문제)
  const nt = App.playing && Store.tracks(App.playing.key)[App.playing.idx];
  if (nt) {
    let ny = P + lhL * 5;
    lab("지금 나오는 곡", P, ny, soft); ny += LABH;
    // 제목은 두 줄까지 감싸고, 누가 넣었는지는 아래 작은 줄로 분리
    const V = App.view, J = App.J, boxL = J && V ? V.tx + (J.x - V.cx) * V.s : width * 0.2;
    const tw0 = Math.max(140, Math.min(320, boxL - P - T.L * 1.5));
    ny += para(nt.title, P, ny, tw0, T.L, { color: INK, maxLines: 2, lh: 1.35, w: 600 });
    txt(`${nt.by}  ·  ${App.playing.idx + 1}/${Store.tracks(App.playing.key).length}`, P, ny + 2, { size: T.L * 0.82, color: soft });
    ny += T.L * 0.82 * 1.5 + T.L * 1.1;
    // 재생 버튼: 왼쪽 끝을 글자 줄에 맞추고, 셋을 같은 간격으로
    const d = Math.round(T.L * 2.6), gap = Math.round(T.L * 0.9), cyI = ny + d / 2, sm = d * 0.62;
    icon("prev", P + sm / 2, cyI, sm, { color: INK, fn: live ? () => App.prevTrack() : null });
    icon(App.sounding() ? "pause" : "play", P + sm + gap + d / 2, cyI, d, { fill: INK, color: PAPER, fn: live ? () => App.togglePause() : null });
    icon("next", P + sm + gap * 2 + d + sm / 2, cyI, sm, { color: INK, fn: live ? () => App.nextTrack() : null });
  }
  // 왼쪽 아래: 안내 / '카메라 · 끄기' 라벨 줄 / 카메라 칸
  const cw = Math.min(220, width * 0.17), ch = cw * 0.75, cx = P, cy = height - P - ch, ly = cy - 12 * 1.75;
  const paid = (App.credit || 0) > 0, camOk = paid || Hand.camOn;
  lab("카메라", cx, ly, INK);

  block(cx, cy, cw, ch, Hand.camOn ? INK : "#E6E3DC");
  if (Hand.camOn) { drawCamera(cx, cy, cw, ch); camOff(cx, cy, cw, live); }
  else {
    const r = { x: cx, y: cy, w: cw, h: ch };
    if (paid) {
      txt("켜기", cx + cw / 2, cy + ch / 2, { size: T.L, align: CENTER, valign: CENTER, color: live && inR(r, mouseX, mouseY) ? TANG : INK });
      if (live) addHit(r, () => App.toggleCam());
    } else txt("동전이 필요해요", cx + cw / 2, cy + ch / 2, { size: 12, w: 500, align: CENTER, valign: CENTER, color: MUTE });
  }
  const F2 = Hand.flash, hot = (t) => F2.type === t && millis() - F2.at < 700, sl = T.S * 1.6, hc = paid && Hand.camOn ? INK : soft;
  // 손동작 두 가지 (카메라 칸 너비 안에서)
  if (Hand.camOn) {
    txt("손바닥 펴서 쓸기 — 판 돌리기", cx, ly - sl * 3 - 4, { size: T.S, color: hot("swipe") ? TANG : hc });
    txt("OK 손 잠깐 — 맨 위 판 듣기", cx, ly - sl * 2 - 4, { size: T.S, color: hot("pick") ? TANG : hc });
    txt("주먹 — 멈추기 · 다시 듣기", cx, ly - sl - 4, { size: T.S, color: hot("grab") ? TANG : hc });
  }
  // 오른쪽: 동전 넣는 곳 (넣으면 구멍에 불이 들어오고 남은 동전 수가 보임)
  const sp = coinSpot();
  if (sp) {
    const pl = sp.plate;
    block(pl.x, pl.y, pl.w, pl.h, PAPER);
    block(pl.x + pl.w / 2 - pl.w * 0.08, pl.y + pl.h * 0.18, pl.w * 0.16, pl.h * 0.42, App.coin.held && App.coin.over ? TANG : paid ? LEMON : INK);
  }
  if (!live || !paid) return; // 동전을 넣기 전엔 판·곡을 누를 수 없음
  const s = App.view.s;
  for (const p of App.trackPos) {
    const [x, y] = toScreen(p.x, p.y), d = p.d * s, r = { x: x - d / 2, y: y - d / 2, w: d, h: d };
    if (inR(r, mouseX, mouseY)) tag(`${p.t.by}  ${p.known ? fitText(p.t.title, 280, T.L) : "· · ·"}`, x - d / 2, y - d / 2 - T.L * 1.9, { size: T.L, bg: PAPER });
    addHit(r, () => playFront(p.j));
  }
  for (const it of App.recPos) {
    const [x, y] = toScreen(it.x, it.y), d = it.d * s;
    addHit({ x: x - d / 2, y: y - d / 2, w: d, h: d }, () => (it.key === App.frontKey() ? playFront() : App.turnTo(it.i)));
  }
}
// ═══════════════════════════════════════════════════════════
//  동전 — 주크박스는 동전을 넣어야 노래가 나옴
//  주크박스 화면: 민트 면 오른쪽 위의 동전을 스피커 판의 구멍으로
//  판 고르기 화면: 오른쪽 아래 동전을 '동전 넣는 곳'으로. 넣으면 맨 위 판이 재생됨
//  마우스로 끌어도, 카메라를 켜고 엄지·검지로 집어 옮겨도 됨
// ═══════════════════════════════════════════════════════════
function coinSpot() {
  const T = type(), P = T.P, d = Math.round(T.L * 2.6);
  if (App.page === "pick" && App.zoom > 0.98) {
    const pw = Math.round(T.L * 4), ph = Math.round(T.L * 7.5), plate = { x: width - P - pw, y: height / 2 - ph / 2, w: pw, h: ph };
    const paid = (App.credit || 0) > 0;
    return { d, home: { x: width - P - pw / 2, y: height - P - d / 2 - T.L }, slot: { x: plate.x - 16, y: plate.y - 16, w: pw + 32, h: ph + 32, cx: plate.x + pw / 2, cy: plate.y + ph * 0.18 }, plate, caption: paid ? "" : "동전을 넣어 주세요", hide: paid };
  }
  return null;
}
function drawCoin() {
  const sp = coinSpot(), C = App.coin;
  if (!sp) { C.held = null; C.x = null; return; }
  if (C.x == null) { C.x = sp.home.x; C.y = sp.home.y; }
  if (sp.hide && !C.ins) { C.held = null; return; } // 동전이 들어가 있는 동안엔 새 동전을 숨김
  const live = !C.ins;
  if (C.ins) {
    // 구멍으로 쏙: 내려가며 납작해짐
    const t = constrain((millis() - C.ins.t0) / 420, 0, 1);
    C.x = lerp(C.ins.x, sp.slot.cx, t); C.y = lerp(C.ins.y, sp.slot.cy + sp.d * 0.2, t);
    if (t >= 1 && !C.ins.done) { C.ins.done = true; C.ins.fn(); }
    if (millis() - C.ins.t0 > 900) { C.ins = null; C.x = sp.home.x; C.y = sp.home.y + sp.d; C.pop = millis(); }
  } else if (C.held === "mouse") { C.x = mouseX; C.y = mouseY; }
  else if (C.held === "hand" && Hand.ptr) { C.x = ease(C.x, Hand.ptr.x, 0.4); C.y = ease(C.y, Hand.ptr.y, 0.4); }
  else { C.x = ease(C.x, sp.home.x, 0.2); C.y = ease(C.y, sp.home.y, 0.2); }
  C.over = !!C.held && inR(sp.slot, C.x, C.y);
  // 그리기: 레몬색 동전, 안쪽 테 한 겹, 가운데 'YJ'
  const t = C.ins ? constrain((millis() - C.ins.t0) / 420, 0, 1) : 0, sq = C.ins ? Math.max(0.08, 1 - t) : 1, lift = C.held ? 1.08 : 1;
  const d = sp.d * lift;
  push(); noStroke();
  if (C.held) { fill(0, 0, 0, 30); ellipse(C.x + 4, C.y + 6, d * sq, d); }
  fill("#E8C43A"); ellipse(C.x, C.y, d * sq, d);
  fill(LEMON); ellipse(C.x, C.y, d * 0.8 * sq, d * 0.8);
  pop();
  if (sq > 0.5) txt(App.me, C.x, C.y + 1, { size: Math.round(d * 0.28), // 동전에는 듣는 사람의 이니셜
     w: 600, ls: 0.02, align: CENTER, valign: CENTER, color: "#8A6D12" });
  if (!C.held && !C.ins && sp.caption) txt(sp.caption, sp.home.x - sp.d / 2 - 12, sp.home.y - 12 * 0.8, { size: 12, w: 500, ls: 0.04, lh: 1.6, align: RIGHT, valign: CENTER, color: INK });
  // 손으로 집고 있을 땐 손 위치 표시
  if (Hand.camOn && Hand.ptr && Hand.ptr.on && !C.ins && (App.credit || 0) > 0) { push(); noFill(); stroke(INK); strokeWeight(1.5); circle(Hand.ptr.x, Hand.ptr.y, Hand.pinch ? 14 : 26); pop(); }
  // 마우스로 집기
  if (live && !C.held) addHit({ x: C.x - d / 2, y: C.y - d / 2, w: d, h: d }, () => {}, () => { App.coin.held = "mouse"; });
}
function dropCoin(x, y) {
  const sp = coinSpot(), C = App.coin;
  C.held = null;
  if (!sp || !inR(sp.slot, x, y)) return; // 구멍 밖이면 제자리로 굴러감
  Sfx.coin(); // 놓는 순간 '칭' — 구멍으로 떨어지는 애니메이션과 맞춤
  C.ins = { t0: millis(), x, y, fn: () => { App.credit = (App.credit || 0) + 1; } };
}

// 아래 띠: 오늘 밤 소식이 오른쪽에서 왼쪽으로 천천히 흐름 (주크박스 화면에서만)
function drawTicker() {
  const a = (1 - App.zoom) * (1 - (App.archT || 0)) * (1 - (App.linerT || 0)) * (1 - App.whoT) * (1 - App.chkT) * (1 - App.rcpT) * (1 - App.brkT) * (1 - App.slpT) * (1 - App.phnT);
  if (a < 0.01) return;
  const today = nightKeyOf(), st = Store.status(today), awake = Store.awake(today);
  const t = App.playing && Store.tracks(App.playing.key)[App.playing.idx];
  const bits = awake.map((f) => `${f}  ${st[f] && st[f].memo ? st[f].memo : st[f] ? STATUS[st[f].s] : "작업 중"}`);
  if (t) bits.push(`♪ ${t.title}`);
  if (Cloud.on && !Cloud.connected) bits.unshift("연결 끊김 — 다시 잇는 중");
  if (!bits.length) bits.push("All-Nighter Jukebox");
  const unit = bits.join("     ✦     ") + "     ✦     ";
  const c = drawingContext; c.save(); c.globalAlpha *= a;
  const y = height - TICKER;
  block(0, y, width, TICKER, INK);
  const uw = Math.max(1, tw(unit, 15)), off = ((millis() * 0.05) % uw + uw) % uw;
  c.beginPath(); c.rect(0, y, width, TICKER); c.clip();
  for (let x = -off; x < width; x += uw) txt(unit, x, y + TICKER / 2 + 1, { size: 15, valign: CENTER, color: LEMON });
  c.restore();
}
// 처음 켤 때: 세로 띠 스무 개가 차례로 걷히고 (18ms 간격), 글자가 그 뒤로 서서히 나타남
function drawIntro() {
  const t0 = App.introT0;
  if (t0 == null) return;
  const N = 20, dur = 800, stag = 18, now = millis() - t0, cols = [INK, MAUVE, GREEN, YELLOW, LBLUE, ORANGE];
  if (now > dur + stag * N + 50) { App.introT0 = null; return; }
  const bw = width / N;
  for (let i = 0; i < N; i++) {
    const p = constrain((now - i * stag) / dur, 0, 1), e = easeIO(p);
    if (e >= 1) continue;
    block(i * bw, 0, Math.ceil(bw * (1 - e)) + 1, height, cols[i % cols.length]); // 왼쪽으로 줄어들며 걷힘
  }
}
function introTextAlpha() {
  if (App.introT0 == null) return 1;
  const p = constrain((millis() - App.introT0 - 200) / 850, 0, 1);
  return 1 - Math.pow(1 - p, 4); // 빠르게 나타났다가 천천히 멈추는 곡선
}

function drawToast() {
  if (millis() - App.toastAt > 2400) return;
  const C = App.L.C, T = type(), P = T.P;
  txt(App.toastMsg, C.x + C.w - P, C.y + P, { size: T.S, color: App.zoom > 0.5 ? INK : LEMON, align: RIGHT });
}

function drawJukebox(live) {
  const J = App.J, w = J.w, h = J.h;
  block(J.x + w * 0.06, J.y + h * 0.92, w * 0.88, h * 0.05, INK);        // 받침
  archShape(J.x, J.y, w, h * 0.92, TANG);                                  // 몸통
  const c = drawingContext, wh = J.wb - J.wy;
  c.save();
  c.beginPath(); c.moveTo(J.wx, J.wb); c.lineTo(J.wx, J.wy + J.ww / 2); c.arc(J.wx + J.ww / 2, J.wy + J.ww / 2, J.ww / 2, Math.PI, Math.PI * 2); c.lineTo(J.wx + J.ww, J.wb); c.closePath(); c.clip();
  block(J.wx, J.wy, J.ww, wh, DEEP);                                      // 창: 밤하늘
  push(); noStroke(); fill(255, 255, 255, 140);                             // 작은 별 몇 개
  const sr = rng(11); for (let k = 0; k < 18; k++) circle(J.wx + sr() * J.ww, J.wy + sr() * wh * 0.62, 1 + sr() * 1.6);
  pop();
  // 바닥: 안쪽으로 좁아지는 검정 면 (책 표지의 복도처럼)
  push(); noStroke(); fill("#050505");
  const fy = J.wb - wh * 0.3, cx = J.wx + J.ww / 2;
  quad(J.wx, J.wb, J.wx + J.ww, J.wb, cx + J.ww * 0.2, fy, cx - J.ww * 0.2, fy);
  pop();
  drawWindow(live);
  c.restore();
  drawSpeaker();
}

// 창 안: 판들이 아치를 따라 늘어섬. 안쪽 흰 점은 맨 위 판의 곡, 바닥에 턴테이블
function drawWindow(live) {
  const J = App.J, n = App.count();
  if (!n) return;
  const wh = J.wb - J.wy, cx = J.wx + J.ww / 2, base = J.wy + wh * 0.6;
  const V = Math.min(n % 2 ? n : n - 1, 15), dA = (PI - 0.1) / (V - 1);
  const d0 = Math.min(J.ww * 0.08, wh * 0.07);
  const Rx = J.ww / 2 - d0 * 0.8, Ry = base - J.wy - d0 * 0.8;
  const items = [];
  for (let i = 0; i < n; i++) {
    let rel = i - App.rot; rel = (((rel + n / 2) % n) + n) % n - n / 2;
    if (Math.abs(rel) > (V - 1) / 2 + 0.4) continue;
    const a = -HALF_PI + rel * dA, near = Math.max(0, 1 - Math.abs(rel));
    items.push({ i, key: App.keys[i], x: cx + Rx * Math.cos(a), y: base + Ry * Math.sin(a) + near * d0 * 0.5, d: d0 * (1 + 0.8 * near), near });
  }
  items.sort((a, b) => a.near - b.near);
  for (const it of items) { drawDisc(it.x, it.y, it.d, it.key, -HALF_PI); App.recPos.push(it); }
  // 안쪽: 맨 위 판의 곡 (흰 점, 지금 나오는 곡은 연두, 막힌 곡은 회색)
  const fk = App.frontKey(), tracks = Store.tracks(fk), heard = Store.heardIds();
  const Rx2 = Rx * 0.64, Ry2 = Ry * 0.62, m = tracks.length, span = Math.min(PI - 0.7, m * 0.26), t0 = d0 * 0.55;
  tracks.forEach((t, j) => {
    const a = -HALF_PI + (m > 1 ? -span / 2 + (j * span) / (m - 1) : 0);
    const x = cx + Rx2 * Math.cos(a), y = base + Ry2 * Math.sin(a);
    const now = App.playing && App.playing.key === fk && App.playing.idx === j;
    push(); noStroke(); fill(now ? LEMON : t.blocked ? "#555555" : PAPER); circle(x, y, t0); pop();
    App.trackPos.push({ j, x, y, d: t0, t, known: heard.has(t.id) || now });
  });
  // 턴테이블 + 흰 막대 톤암
  const tx = cx, ty = J.wb - wh * 0.14, D = Math.min(wh * 0.2, J.ww * 0.28);
  push(); noStroke(); fill("#2B2B2B"); ellipse(tx, ty, D * 1.12, D * 1.12); pop();
  if (App.playing) drawDisc(tx, ty, D, App.playing.key, App.discAngle);
  const piv = { x: tx + D * 0.82, y: ty - D * 0.5 }, ang = lerp(HALF_PI * 0.98, HALF_PI + 0.62, App.armT), len = D * 0.9;
  push(); stroke(PAPER); strokeWeight(Math.max(2, D * 0.045)); strokeCap(SQUARE); line(piv.x, piv.y, piv.x + Math.cos(ang) * len, piv.y + Math.sin(ang) * len); pop();
  if (live) addHit({ x: J.wx, y: J.wy, w: J.ww, h: wh }, () => App.go("pick")); // 창을 누르면 확대
}
// 흰 스피커 판: 작은 네모 격자 + 동전(오늘 밤 넣을 수 있는 곡) + 동전 구멍
function drawSpeaker() {
  const J = App.J, today = nightKeyOf(), left = CONFIG.MAX_TRACKS_PER_NIGHT - Store.countBy(today, App.me);
  block(J.px, J.py, J.pw, J.ph, "#FBFAF7");
  const s = J.pw / 13, q = s * 0.26;
  push(); noStroke(); fill(GREY);
  for (let yy = J.py + s * 1.6; yy < J.py + J.ph - s * 0.6; yy += s * 0.7) for (let xx = J.px + s * 0.9; xx < J.px + J.pw - s * 0.6; xx += s * 0.7) rect(xx - q / 2, yy - q / 2, q, q);
  pop();
}
function drawDisc(x, y, d, key, ang) {
  const col = colorsOf(key);
  push(); noStroke();
  fill("#0A0A0A"); circle(x, y, d);
  if (!Store.tracks(key).length) { fill(PAPER); circle(x, y, d * 0.4); pop(); return; }
  fill(col.base); circle(x, y, d * 0.4);
  fill(col.second); arc(x, y, d * 0.4, d * 0.4, ang, ang + PI, PIE);
  fill(BG); circle(x, y, Math.max(2, d * 0.035));
  pop();
}

function drawCamera(x, y, w, h) {
  const c = drawingContext;
  push();
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  // 영상 대신 남색 판 + 옅은 격자 (손이 화면 어디쯤 있는지 가늠할 수 있게)
  if (CONFIG.SHOW_VIDEO && Hand.video) { push(); translate(x + w, y); scale(-1, 1); image(Hand.video, 0, 0, w, h); pop(); }
  else {
    block(x, y, w, h, NIGHT);
    push(); noStroke(); fill(255, 255, 255, 40);
    const g = w / 8;
    for (let gx = x + g / 2; gx < x + w; gx += g) for (let gy = y + g / 2; gy < y + h; gy += g) circle(gx, gy, 1.6);
    pop();
  }
  const hd = Hand.hands[0];
  if (!(hd && hd.keypoints && hd.keypoints.length >= 21) && Hand.video)
    txt("손을 카메라 앞에 보여 주세요", x + w / 2, y + h / 2, { size: 11, w: 500, align: CENTER, valign: CENTER, color: "#A8A39A" });
  if (hd && hd.keypoints && hd.keypoints.length >= 21) {
    const sx = w / VW, sy = h / VH, kp = hd.keypoints;
    stroke(255); strokeWeight(1.6); strokeCap(ROUND);
    for (const chn of [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [0, 17, 18, 19, 20], [5, 9, 13, 17]]) for (let i = 1; i < chn.length; i++) line(x + kp[chn[i - 1]].x * sx, y + kp[chn[i - 1]].y * sy, x + kp[chn[i]].x * sx, y + kp[chn[i]].y * sy);
    noStroke(); fill(255);
    for (const k of kp) circle(x + k.x * sx, y + k.y * sy, 4);
    // 손바닥 가운데 + 주먹(멈추기)을 쥐는 동안 차오르는 고리
    const p = Hand.palmOf(kp), px = x + p.x * sx, py = y + p.y * sy, g = Hand.grabProgress();
    fill(Hand.shape === "open" ? MINT : Hand.shape === "fist" ? TANG : Hand.shape === "thumb" ? LEMON : GREY); circle(px, py, 10);
    const th = Hand.thumbProgress();
    if (th > 0) { noFill(); stroke(LEMON); strokeWeight(3); arc(px, py, 30, 30, -HALF_PI, -HALF_PI + TWO_PI * th); }
    if (g > 0) { noFill(); stroke(TANG); strokeWeight(3); arc(px, py, 30, 30, -HALF_PI, -HALF_PI + TWO_PI * g); }
  }
  c.restore();
  pop();
  const st = Hand.status || (Hand.engine ? Hand.engine : "LOADING");
  txt(st, x + 6, y + 5, { size: 10, mono: true, color: PAPER });
}

// ═══════════════════════════════════════════════════════════
//  기록 — 한 달의 밤
//  한 줄이 하룻밤. 판이 있는 밤은 그 판의 색, 없는 밤은 종이색 두 가지가 번갈아.
//  가운데 이음매에 날짜 숫자를 크게, 바깥쪽에 깨어 있던 사람과 곡 수.
//  맨 아래 줄: 왼쪽 달 이름과 이 달의 요약, 오른쪽 이동.
// ═══════════════════════════════════════════════════════════
const WEEK = ["일", "월", "화", "수", "목", "금", "토"];
function monthOf(key) { const [y, m] = key.split("-").map(Number); return { y, m }; }
function daysIn(y, m) { return new Date(y, m, 0).getDate(); }
function keyOfDay(y, m, d) { return `${y}-${pad2(m)}-${pad2(d)}`; }
function shiftMonth(ym, k) { const t = new Date(ym.y, ym.m - 1 + k, 1); return { y: t.getFullYear(), m: t.getMonth() + 1 }; }

function drawArchive(oy, live) {
  const T = type(), P = T.P, W = width, H = height;
  const ym = App.archMonth || monthOf(nightKeyOf()), n = daysIn(ym.y, ym.m), half = Math.ceil(n / 2);
  const rows = half + 1, rh = H / rows, seam = W / 2, today = nightKeyOf();
  const numS = Math.round(rh * 0.74), small = Math.min(T.L, Math.round(rh * 0.36));
  const c = drawingContext; c.save(); c.translate(0, oy);
  block(0, 0, W, H, PAPER);
  for (let d = 1; d <= n; d++) {
    const col = d <= half ? 0 : 1, r = col ? d - half - 1 : d - 1, x = col ? seam : 0, y = r * rh;
    const key = keyOfDay(ym.y, ym.m, d), tracks = Store.night(key) ? Store.tracks(key) : (key === today ? Store.tracks(key) : []);
    const has = tracks.length > 0, rc = has ? colorsOf(key) : null, isToday = key === today;
    const area = { x, y: y + oy, w: W / 2, h: rh }, ov = live && has && inR(area, mouseX, mouseY);
    block(x, y, W / 2, rh + 0.5, ov ? INK : has ? rc.base : r % 2 ? "#F5EEDA" : PAPER);
    const fg = ov ? PAPER : INK, soft = ov ? "#B9B6AE" : has ? "rgba(29,29,31,0.55)" : "#B5B1A8";
    // 날짜 숫자: 가운데 이음매에 붙여서
    const wd = WEEK[new Date(ym.y, ym.m - 1, d).getDay()];
    if (col === 0) txt(String(d), seam - P * 0.6, y + rh / 2 + numS * 0.04, { size: numS, w: 600, ls: -0.04, align: RIGHT, valign: CENTER, color: has || isToday ? fg : soft });
    else txt(String(d), seam + P * 0.6, y + rh / 2 + numS * 0.04, { size: numS, w: 600, ls: -0.04, valign: CENTER, color: has || isToday ? fg : soft });
    // 바깥쪽: 요일 · 깨어 있던 사람 · 곡 수
    const people = has ? uniq(tracks.filter((t) => !t.again && (t.from === key || !t.from)).map((t) => t.by)) : [];
    const who = people.length ? people.join(", ") : has ? "요즘 곡을 섞은 판" : "";
    const line = has ? `${who}  ·  ${tracks.length}곡` : "";
    const ox = col === 0 ? P : W - P, al = col === 0 ? LEFT : RIGHT;
    txt(wd === "일" || wd === "토" ? `${wd}요일` : wd, ox, y + rh / 2, { size: 12, w: 500, ls: 0.04, valign: CENTER, align: al, color: wd === "일" ? (has ? fg : TANG) : soft });
    const lx = col === 0 ? P + 12 * 4.2 : W - P - 12 * 4.2;
    if (line) txt(fitText(line, W / 2 - P * 2 - 12 * 4.2 - numS * 1.6, small), lx, y + rh / 2, { size: small, valign: CENTER, align: al, color: fg });
    if (isToday) txt("오늘 밤", col === 0 ? seam - P * 0.6 - tw(String(d), numS, false, false, -0.04, 700) - P * 0.6 : seam + P * 0.6 + tw(String(d), numS, false, false, -0.04, 700) + P * 0.6, y + rh / 2, { size: 12, w: 500, ls: 0.04, valign: CENTER, align: col === 0 ? RIGHT : LEFT, color: ov ? LEMON : has ? INK : TANG });
    if (live && has) addHit(area, () => App.openLiner(key, "archive"));
  }
  // 맨 아래 줄 (오른쪽 칸이 비면 그 줄도 이어서 씀)
  const fy = (rows - 1) * rh;
  block(0, fy, W, H - fy, INK);
  const nights = [], counts = {};
  let songs = 0;
  for (let d = 1; d <= n; d++) { const k = keyOfDay(ym.y, ym.m, d), nt = Store.night(k); if (nt && nt.tracks.length) { nights.push(k); songs += nt.tracks.length; nt.tracks.forEach((t) => (counts[t.by] = (counts[t.by] || 0) + 1)); } }
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  txt(`${ym.y}년 ${ym.m}월`, P, fy + rh / 2, { size: Math.min(T.XL, rh * 0.5), w: 500, valign: CENTER, color: PAPER });
  const sumX = P + tw(`${ym.y}년 ${ym.m}월`, Math.min(T.XL, rh * 0.5), false, false, undefined, 500) + P;
  txt(nights.length ? `같이 새운 밤 ${nights.length}  ·  곡 ${songs}${top ? `  ·  가장 많이 넣은 사람 ${top[0]}` : ""}` : "이 달에는 아직 판이 없어요", sumX, fy + rh / 2, { size: small, valign: CENTER, color: "#B9B6AE" });
  const ny = fy + rh / 2 - small * 0.65;
  let rx = W - P;
  const nxt = shiftMonth(ym, 1), nowM = monthOf(nightKeyOf()), canNext = nxt.y * 12 + nxt.m <= nowM.y * 12 + nowM.m;
  if (canNext) rx -= tag(`${nxt.m}월 →`, rx, ny, { size: small, right: true, color: PAPER, hover: LEMON, fn: live ? () => (App.archMonth = nxt) : null }) + P * 0.8;
  const prv = shiftMonth(ym, -1);
  rx -= tag(`← ${prv.m}월`, rx, ny, { size: small, right: true, color: PAPER, hover: LEMON, fn: live ? () => (App.archMonth = prv) : null }) + P * 1.6;
  tag("주크박스로", rx, ny, { size: small, right: true, color: "#B9B6AE", hover: LEMON, fn: live ? () => App.go("home") : null });
  c.restore();
}

// ═══════════════════════════════════════════════════════════
//  판 속지 — 레코드 한 장을 꺼내 본 모습
//  왼쪽: 앞면 커버(글자 없이 색만) + 뒤에서 미끄러져 나오는 색 레코드
//  레코드 라벨: 가장자리를 따라 도는 글자, 아래쪽엔 곡마다 색 점 하나
//  오른쪽: 뒷면(A면/B면 곡 목록 · 작은 글씨 · 바코드)
// ═══════════════════════════════════════════════════════════
const RING = [MAUVE, GREEN, YELLOW, LBLUE, ORANGE];
const KNUM = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열"];
const countWord = (n) => (n <= 10 ? `${KNUM[n]} 곡` : `${n}곡`);
const peopleWord = (n) => (n <= 10 ? `${KNUM[n] === "한" ? "한" : KNUM[n]} 사람` : `${n}명`);

// 한 줄을 정해진 너비에 꽉 차게 (글자 사이를 벌려서)
// 띄어쓰기가 있으면 단어 사이를, 한 단어면 글자 사이를 벌림
function justLine(s, x, y, w, size, o = {}) {
  const words = s.split(" ").filter(Boolean), wt = o.w || 500;
  if (words.length > 1) {
    const ws = words.map((wd) => tw(wd, size, false, false, -0.02, wt)), gap = (w - ws.reduce((a, b) => a + b, 0)) / (words.length - 1);
    let xx = x;
    words.forEach((wd, i) => { txt(wd, xx, y, { size, w: wt, ls: -0.02, color: o.color, lh: 1 }); xx += ws[i] + gap; });
    return;
  }
  const chars = [...s], nat = tw(s, size, false, false, -0.02, wt), extra = chars.length > 1 ? (w - nat) / (chars.length - 1) : 0;
  txt(s, x, y, { size, w: wt, ls: -0.02 + extra / size, color: o.color, lh: 1 });
}
// 원을 따라 도는 글자 (가운데 각도 a0에서 시작해 시계 방향)
function arcText(s, cx, cy, r, a0, size, color) {
  const c = drawingContext;
  let a = a0;
  for (const ch of s) {
    const w = tw(ch, size, false, false, 0, 600) + size * 0.12, da = w / r;
    c.save(); c.translate(cx + Math.cos(a + da / 2) * r, cy + Math.sin(a + da / 2) * r); c.rotate(a + da / 2 + Math.PI / 2);
    txt(ch, 0, 0, { size, w: 600, ls: 0, align: CENTER, valign: CENTER, color });
    c.restore();
    a += da;
  }
  return a - a0;
}
function catalogOf(key) { return `YJK-${pad2(colorsOf(key).vol).padStart(3, "0")}`; }

function drawLiner(ox, live) {
  const key = App.linerKey;
  if (!key) return;
  const T = type(), P = T.P, W = width, H = height, lhL = T.L * T.lhL;
  const tracks = Store.tracks(key), heard = Store.heardIds(), rc = colorsOf(key), n = tracks.length;
  const people = Store.people(key), today = key === nightKeyOf();
  const own = tracks.filter((t) => t.at && (t.from === key || !t.from)).map((t) => t.at).sort((a, b) => a - b);
  const c = drawingContext; c.save(); c.translate(ox, 0);
  block(0, 0, W, H, "#1F1F21");                       // 레코드를 올려 둔 검은 책상
  // 위: 돌아가기 · 듣기
  tag(App.linerFrom === "archive" ? "← 기록" : "← 주크박스", P, P, { size: T.L, color: "#CFCBC2", hover: LEMON, fn: live ? () => App.go(App.linerFrom || "home") : null });
  tag("이 판 듣기 →", W - P, P, { size: T.L, right: true, color: PAPER, hover: LEMON, fn: live ? () => { App.turnTo(App.keys.indexOf(key)); App.loadRecord(key, 0); App.go("home"); } : null });

  // 크기: 앞면 + 반쯤 나온 레코드 + 간격 + 뒷면
  const gap = P * 1.6, top = P * 2 + T.L, S = Math.floor(Math.min((W - P * 2 - gap) / 2.5, H - top - P * 1.5));
  const x0 = (W - (S * 2.5 + gap)) / 2, y0 = top + (H - top - P - S) / 2, bx = x0 + S * 1.5 + gap;
  const slide = easeIO(constrain((millis() - (App.linerAt || 0) - 200) / 1100, 0, 1));
  App.vinylA = (App.vinylA || 0) + (App.playing && App.playing.key === key && App.sounding() ? 0.012 : 0.003);

  // ── 레코드 (앞면 뒤에서 미끄러져 나옴)
  const d = S * 0.96, vx = x0 + S / 2 + S * 0.52 * slide, vy = y0 + S / 2;
  push(); noStroke();
  fill(rc.second); circle(vx, vy, d);
  for (let k = 0; k < 9; k++) { fill(0, 0, 0, k % 2 ? 10 : 18); const rr = d * (0.94 - k * 0.055); circle(vx, vy, rr); fill(rc.second); circle(vx, vy, rr - 2); }
  // 빛 반사 두 줄기
  c.save(); c.translate(vx, vy); c.rotate(-0.6);
  fill(255, 255, 255, 16); arc(0, 0, d * 0.9, d * 0.9, -0.18, 0.18, PIE); arc(0, 0, d * 0.9, d * 0.9, PI - 0.18, PI + 0.18, PIE);
  fill(rc.second); circle(0, 0, d * 0.42);
  c.restore();
  // 라벨: 종이색 원. 가장자리 글자 · 곡마다 색 점 · 가운데 구멍
  const lr = d * 0.2;
  c.save(); c.translate(vx, vy); c.rotate(App.vinylA);
  fill(PAPER); circle(0, 0, lr * 2);
  const ring = `ALL-NIGHTER JUKEBOX  ·  ${today ? "오늘 밤" : keyLabel(key)}  ·  ${catalogOf(key)}`;
  const ls = Math.max(7, lr * 0.11), span = (tw(ring, ls, false, false, 0, 600) + ring.length * ls * 0.12) / (lr * 0.82);
  arcText(ring, 0, 0, lr * 0.82, -HALF_PI - span / 2, ls, INK);
  const pd = lr * 0.17, dotR = lr * 0.62;
  tracks.forEach((t, i) => {
    const a = HALF_PI + (n > 1 ? (i - (n - 1) / 2) * Math.min(0.42, 2.4 / (n - 1)) : 0);
    const now = App.playing && App.playing.key === key && App.playing.idx === i;
    fill(RING[i % RING.length]); circle(Math.cos(a) * dotR, Math.sin(a) * dotR, now ? pd * 1.5 : pd);
  });
  txt(`SIDE A`, 0, -lr * 0.32, { size: Math.max(6, lr * 0.09), w: 600, ls: 0.1, align: CENTER, valign: CENTER, color: INK });
  txt(`${n}곡 · ${people.join(" ")}`, 0, lr * 0.26, { size: Math.max(6, lr * 0.085), w: 500, align: CENTER, valign: CENTER, color: INK });
  fill("#1F1F21"); circle(0, 0, lr * 0.14);
  c.restore();
  pop();

  // ── 앞면 커버: 글자 없이 판의 색만
  block(x0, y0, S, S, rc.base);

  // ── 뒷면: 왼쪽 이야기 · 오른쪽 A면/B면
  block(bx, y0, S, S, rc.base);
  const bp = S * 0.06, colW = S * 0.4, rx = bx + S - bp, fz2 = Math.max(13, Math.round(S * 0.033));
  // 곡 목록 (오른쪽 맞춤)
  const half = Math.ceil(n / 2), rowH = fz2 * 1.55;
  let yy = y0 + bp;
  const rowsOut = [];
  for (let i = 0; i < n; i++) {
    if (i === 0 || i === half) { txt(i === 0 ? "A면" : "B면", rx, yy, { size: 11, w: 600, ls: 0.08, align: RIGHT, color: INK }); yy += rowH; }
    const t = tracks[i], now = App.playing && App.playing.key === key && App.playing.idx === i, known = heard.has(t.id) || now;
    const label = `${known ? fitText(t.title, S * 0.36, fz2) : "· · ·"}  ${t.by}  ${i + 1}.`;
    const lw = tw(label, fz2), r = { x: rx - lw + ox, y: yy - 3, w: lw, h: rowH }, ov = live && inR(r, mouseX, mouseY);
    txt(label, rx, yy, { size: fz2, align: RIGHT, color: ov || now ? (rc.base === TANG ? PAPER : TANG) : known ? INK : "rgba(29,29,31,0.55)" });
    if (now) txt("▶", rx - lw - fz2 * 0.9, yy, { size: fz2 * 0.8, color: INK });
    if ((t.likes || []).length) txt(`♥${t.likes.length}`, rx - lw - fz2 * (now ? 2.4 : 0.9), yy, { size: fz2 * 0.9, align: RIGHT, color: INK });
    if (live) addHit(r, () => { App.turnTo(App.keys.indexOf(key)); App.loadRecord(key, i); App.go("home"); });
    yy += rowH;
    if (i === half - 1) yy += rowH * 0.4;
  }
  // 작은 글씨 · 바코드
  const bw = S * 0.22, bh = S * 0.075, bx0 = bx + bp, by0 = y0 + S - bp - bh - 12;
  block(bx0 - 4, by0 - 4, bw + 8, bh + 18, PAPER);
  let h = hashOf(key) || 7, xx = bx0;
  push(); noStroke(); fill(INK);
  while (xx < bx0 + bw) { h = (h * 1103515245 + 12345) >>> 0; const w = 1 + (h % 3); if ((h >> 4) % 3) rect(xx, by0, w, bh); xx += w + 1 + ((h >> 8) % 2); }
  pop();
  txt(`8 ${String(hashOf(key) % 1e6).padStart(6, "0")} ${pad2(rc.vol)}${String(n).padStart(3, "0")}`, bx0 + bw / 2, by0 + bh + 2, { size: 8, w: 500, ls: 0.1, align: CENTER, color: INK });
  c.restore();
}


// ═══════════════════════════════════════════════════════════
//  화면 전환: 누른 자리에서 동그라미가 커지며 새 화면이 열림
// ═══════════════════════════════════════════════════════════
function wiped(t, fn) {
  const c = drawingContext, w = App.wipe || { x: width / 2, y: height / 2 };
  const R0 = Math.hypot(Math.max(w.x, width - w.x), Math.max(w.y, height - w.y)), r = easeIO(t) * R0;
  if (r < 1) return;
  c.save(); c.beginPath(); c.arc(w.x, w.y, r, 0, Math.PI * 2); c.clip();
  fn();
  c.restore();
}

// ═══════════════════════════════════════════════════════════
//  꽃가루: 좋아요 · 곡 넣기 · 체크인 할 때 터짐
// ═══════════════════════════════════════════════════════════
const Fx = {
  ps: [],
  burst(x, y, n = 30, cols) {
    const pal = cols || [MAUVE, GREEN, YELLOW, LBLUE, ORANGE];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9;
      this.ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, r: 5 + Math.random() * 9, col: pal[i % pal.length], kind: i % 3, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, born: millis() });
    }
  },
  draw() {
    if (!this.ps.length) return;
    const now = millis(), c = drawingContext;
    this.ps = this.ps.filter((q) => now - q.born < 1800 && q.y < height + 40);
    for (const q of this.ps) {
      q.vy += 0.38; q.vx *= 0.985; q.x += q.vx; q.y += q.vy; q.rot += q.vr;
      const life = 1 - (now - q.born) / 1800;
      c.save(); c.globalAlpha *= Math.min(1, life * 2.5); c.translate(q.x, q.y); c.rotate(q.rot);
      if (q.kind === 0) { c.fillStyle = q.col; c.beginPath(); c.arc(0, 0, q.r / 2, 0, Math.PI * 2); c.fill(); }
      else if (q.kind === 1) rblock(-q.r, -q.r * 0.3, q.r * 2, q.r * 0.6, q.col);
      else { c.strokeStyle = q.col; c.lineWidth = q.r * 0.35; c.lineCap = "round"; c.beginPath(); c.moveTo(-q.r, 0); c.quadraticCurveTo(0, -q.r, q.r, 0); c.stroke(); }
      c.restore();
    }
  },
};

// ═══════════════════════════════════════════════════════════
//  체크인 — 들어올 때 오늘 밤 내 상태와 지금 하는 작업 한 줄
//  왼쪽: 물음 · 상태 세 가지 · 메모 · 들어가기 / 오른쪽: 먼저 와 있는 친구들
// ═══════════════════════════════════════════════════════════
function drawCheckin(live) {
  const T = type(), P = T.P, W = width, H = height, today = nightKeyOf(), st = Store.status(today), soft = "#A8A39A";
  block(0, 0, W, H, VIOLET);
  const P2 = Math.round(P * 1.4), colW = Math.min(W * 0.56, 760), rx = Math.max(P2 + colW + P2 * 1.5, W * 0.62);
  btn("← 다른 사람", P2, P2 * 0.8, { size: 14, line: PAPER, color: PAPER, hover: LEMON, fn: live ? () => App.go("who") : null });
  txt(`${keyLabel(today)}  ·  새벽 5시까지 ${closesIn()}`, W - P2, P2 * 0.8 + 15, { size: 14, color: soft, align: RIGHT, valign: CENTER });
  // 물음: 내 이니셜(동글동글) + 오늘 밤은 어때요?
  const e = easeOutT(millis() - (App.chkAt || 0), 700);
  let y = P2 * 0.8 + 30 * 2.2;
  const h1 = Math.min(T.XXL * 0.78, colW / (tw("오늘 밤은 어때요?", 100, false, false, -0.03, 700) / 100), H * 0.105);
  txt(`${App.me},`, P2, y + (1 - e) * 24, { size: h1, w: 600, color: FRIEND_COL[App.me] || PAPER, alpha: e });
  y += h1 * 1.2;
  txt("오늘 밤은 어때요?", P2, y + (1 - e) * 24, { size: h1, w: 600, color: PAPER, alpha: e, lh: 1.15 });
  y += h1 * 1.6;
  // 상태 세 가지 (알약)
  const bs = Math.round(Math.min(T.L * 1.15, H * 0.034)), gap = bs * 0.5;
  let bx = P2;
  for (const k of ["work", "break", "sleep"]) {
    const on = App.chkS === k;
    bx += btn(STATUS[k], bx, y, { size: bs, fill: on ? LEMON : null, line: on ? null : PAPER, color: on ? INK : PAPER, hover: on ? LEMON : PAPER, fn: live ? () => { App.chkS = k; Sfx.flip(); } : null }) + gap;
  }
  y += bs * 2.15 + bs * 1.3;
  // 메모 (진짜 입력칸은 placeMemo가 이 자리에 얹음)
  // 작업 한 줄은 '작업 중'일 때만 (쉬거나 자러 갈 땐 적을 게 없으니 칸을 숨김)
  if (App.chkS === "work") {
    y += lab("지금 하는 작업 한 줄", P2, y, soft);
    const ms = Math.round(Math.min(T.L * 1.35, H * 0.04));
    App.L.memo = { x: P2, y, w: Math.min(colW, 620), h: ms * 1.9, size: ms };
    y += ms * 1.9 + bs * 1.4;
  } else { App.L.memo = null; y += bs * 0.4; }
  const goLabel = App.chkS === "sleep" ? "자러 갈게요 →" : App.chkS === "break" ? "쉬는 시간 시작 →" : "주크박스 켜기 →";
  btn(goLabel, P2, y, { size: Math.round(bs * 1.1), fill: LEMON, color: INK, hover: PAPER, fn: live ? () => App.confirmCheckin() : null });
  // 오른쪽: 먼저 와 있는 친구들
  if (rx < W - 220) {
    let fy = P2 * 0.8 + 30 * 2.2 + h1 * 0.2;
    fy += lab("오늘 밤 다른 사람들", rx, fy, soft) + 6;
    const rw = W - P2 - rx, d = Math.round(T.L * 2.1), rowH = Math.max(d + 18, T.L * 3.6);
    CONFIG.FRIENDS.filter((f) => f !== App.me).forEach((f, i) => {
      const s = st[f], k = easeOutT(millis() - (App.chkAt || 0) - 150 - i * 80, 600), yy = fy + i * rowH + (1 - k) * 24;
      const c = drawingContext; c.save(); c.globalAlpha *= k;
      push(); noStroke(); fill(s && s.s !== "sleep" ? FRIEND_COL[f] : "#3A3A3A"); circle(rx + d / 2, yy + d / 2, d); pop();
      txt(f, rx + d / 2, yy + d / 2 + 1, { size: Math.round(d * 0.4), w: 600, align: CENTER, valign: CENTER, color: s && s.s !== "sleep" ? INK : "#9A968D" });
      const tx = rx + d + T.L * 0.7;
      txt(s ? STATUS[s.s] : "아직 안 왔어요", tx, yy + 2, { size: T.L, w: 600, color: s ? PAPER : soft });
      if (s) txt(timeOf(s.at), W - P2, yy + 2, { size: 13, mono: true, color: soft, align: RIGHT });
      if (s && s.memo) txt(fitText(s.memo, rw - d - T.L, T.L), tx, yy + T.L * 1.45, { size: T.L, color: soft });
      c.restore();
    });
  }
}
const easeOutT = (ms, dur) => 1 - Math.pow(1 - constrain(ms / dur, 0, 1), 3);
// 메모 입력칸을 체크인 화면의 자리에 맞춰 보이게/숨기게
function placeMemo() {
  const el = App.memoEl, r = App.L.memo;
  if (!el) return;
  const on = App.page === "checkin" && App.chkT > 0.97 && r;
  if (!on) { if (el.style.display !== "none") { el.style.display = "none"; el.blur(); } return; }
  if (el.style.display === "none") { el.style.display = "block"; setTimeout(() => el.focus(), 30); }
  el.style.left = `${Math.round(r.x)}px`; el.style.top = `${Math.round(r.y)}px`; el.style.width = `${Math.round(r.w)}px`; el.style.height = `${Math.round(r.h)}px`; el.style.fontSize = `${r.size}px`;
}

// ═══════════════════════════════════════════════════════════
//  아침 영수증 — 새벽 5시에 닫힌 지난밤을 한 장으로
//  왼쪽: 아주 큰 제목 + 버튼 / 오른쪽: 위의 출력구에서 한 줄씩 인쇄되어 내려오는 영수증
// ═══════════════════════════════════════════════════════════
function receiptKey() {
  const today = nightKeyOf(), ks = Object.keys(Store.data.nights).filter((k) => k < today && Store.data.nights[k].tracks.length).sort();
  return ks.length ? ks[ks.length - 1] : null;
}
function receiptOf(k) {
  const tracks = Store.tracks(k), st = Store.status(k), people = uniq([...Object.keys(st), ...tracks.map((t) => t.by)]).filter((f) => CONFIG.FRIENDS.includes(f));
  const span = {};
  for (const f of people) { const e = st[f]; const ts = tracks.filter((t) => t.by === f).map((t) => t.at).filter(Boolean); span[f] = { a: Math.min(e ? e.at : Infinity, ...ts), b: Math.max(e ? e.last : 0, ...ts) }; }
  const byA = people.slice().sort((x, y) => span[x].a - span[y].a), byB = people.slice().sort((x, y) => span[y].b - span[x].b);
  const likes = tracks.reduce((a, t) => a + (t.likes || []).length, 0), top = tracks.slice().sort((a, b) => (b.likes || []).length - (a.likes || []).length)[0];
  return { tracks, st, people, span, first: byA[0], last: byB[0], likes, top: top && (top.likes || []).length ? top : null };
}
function drawReceipt(live) {
  const k = App.rcKey = receiptKey();
  const T = type(), P = T.P, W = width, H = height;
  block(0, 0, W, H, LEMON);
  if (!k) { txt("아직 영수증이 없어요", W / 2, H / 2, { size: T.XL, w: 600, align: CENTER, valign: CENTER }); return; }
  const R = receiptOf(k), yest = k === shiftKey(nightKeyOf(), -1), P2 = Math.round(P * 1.4), heard = Store.heardIds();
  // 왼쪽: 제목
  const lw = W * 0.5 - P2 * 1.5, h1 = Math.min(T.XXL * 1.05, lw / (tw("영수증", 100, false, false, -0.03, 700) / 100) * 0.9, H * 0.16);
  const e = easeOutT(millis() - (App.rcpAt || 0), 800);
  txt(yest ? "어젯밤" : keyLabel(k).replace(" 밤", ""), P2, P2 + (1 - e) * 40, { size: Math.round(h1 * (yest ? 1 : 0.6)), w: 600, lh: 1.15, alpha: e });
  const ty = P2 + h1 * (yest ? 1.02 : 0.66);
  txt("영수증", P2, ty + (1 - e) * 60, { size: Math.round(h1), w: 600, lh: 1.15, alpha: e });
  // 큰 숫자 두 개
  const ny = ty + h1 * 1.25, ns = Math.round(h1 * 0.55);
  const stats = [[`${R.tracks.length}`, "곡이 나왔어요"], [`${R.people.length}`, "명이 같이 깼어요"]];
  let sx = P2;
  stats.forEach(([n, l], i) => {
    const kk = easeOutT(millis() - (App.rcpAt || 0) - 300 - i * 120, 700);
    txt(n, sx, ny + (1 - kk) * 30, { size: ns, w: 600, alpha: kk, color: i ? INK : ORANGE, lh: 1.1 });
    txt(l, sx, ny + ns * 1.05, { size: T.L, alpha: kk });
    sx += Math.max(tw(n, ns, false, false, undefined, 800), tw(l, T.L)) + P2 * 1.2;
  });
  // 버튼
  const by = Math.min(H - P2 - T.L * 2.2, ny + ns * 1.05 + T.L * 3);
  let bx = P2;
  const inTonight = !!Store.status(nightKeyOf())[App.me] && Store.status(nightKeyOf())[App.me].s !== "sleep";
  bx += btn(inTonight ? "주크박스로 →" : "오늘 밤 시작 →", bx, by, { size: Math.round(T.L * 1.05), fill: INK, hover: ORANGE, hoverText: INK, fn: live ? receiptNext : null }) + T.L * 0.5;
  btn("다른 밤 기록", bx, by, { size: Math.round(T.L * 1.05), line: INK, color: INK, hover: PAPER, fn: live ? () => { App.page = "home"; App.go("archive"); } : null });

  // 오른쪽: 영수증 종이
  const fz = Math.round(constrain(W * 0.0105, 12, 15)), lh = fz * 1.75, rw = Math.min(430, W * 0.38), rx = W - P2 * 1.5 - rw, pad = fz * 1.4;
  const slotY = P2 * 0.8, cy0 = slotY + 10;
  // 줄 만들기
  const L = [], sep = () => L.push({ sep: true }), row = (a, b, o = {}) => L.push({ a, b, ...o }), mid = (a, o = {}) => L.push({ a, center: true, ...o });
  mid("ALL-NIGHTER JUKEBOX", { big: true }); mid("야작 주크박스 영수증"); mid(`No.${pad2(Store.keys().indexOf(k) + 1).padStart(4, "0")}  ·  ${keyLabel(k)}`);
  const sp = Object.values(R.span); if (sp.length) mid(`${timeOf(Math.min(...sp.map((x) => x.a)))} – ${timeOf(Math.max(...sp.map((x) => x.b)))}`);
  sep();
  row("같이 깬 사람", `${R.people.length}명`); row("나온 곡", `${R.tracks.length}곡`); row("받은 좋아요", `♥ ${R.likes}`);
  sep();
  R.tracks.forEach((t, i) => row(`${pad2(i + 1)} ${t.by}  ${heard.has(t.id) ? t.title : "· · ·"}`, (t.likes || []).length ? `♥${t.likes.length}` : ""));
  sep();
  if (R.first) row("제일 먼저 온 사람", `${R.first}  ${timeOf(R.span[R.first].a)}`);
  if (R.last) row("제일 늦게 잔 사람", `${R.last}  ${timeOf(R.span[R.last].b)}`, { hi: true });
  if (R.top) row("좋아요 제일 많이", `${R.top.by}의 곡`);
  const memos = R.people.filter((f) => R.st[f] && R.st[f].memo);
  if (memos.length) { sep(); row("어젯밤 작업", ""); memos.forEach((f) => row(`  ${f}  ${R.st[f].memo}`, "")); }
  sep();
  L.push({ bar: true }); mid("수고했어요. 오늘 밤도 여기서.", { gapTop: true });
  const fullH = pad * 2 + L.reduce((a, l) => a + (l.big ? lh * 1.4 : l.bar ? lh * 2.2 : l.sep ? lh * 0.9 : lh), 0);
  // 인쇄: 한 줄씩 내려옴 (줄마다 '틱')
  const pr = constrain((millis() - (App.rcpAt || 0) - 250) / (220 + L.length * 70), 0, 1), shown = Math.floor(pr * L.length);
  if (shown > (App.rcLines || 0)) { App.rcLines = shown; Sfx.tick(); }
  const maxScroll = Math.max(0, fullH - (H - cy0 - P)); App.rcScroll = constrain(App.rcScroll || 0, 0, maxScroll);
  const ph = Math.min(fullH, pad + L.slice(0, shown).reduce((a, l) => a + (l.big ? lh * 1.4 : l.bar ? lh * 2.2 : l.sep ? lh * 0.9 : lh), 0) + (pr >= 1 ? pad : 0));
  const c = drawingContext;
  c.save(); c.beginPath(); c.rect(rx - 30, cy0, rw + 60, H - cy0); c.clip();
  const y0 = cy0 - App.rcScroll;
  c.save(); c.translate(6, 8); c.globalAlpha *= 0.12; block(rx, y0, rw, ph, INK); c.restore(); // 그림자
  block(rx, y0, rw, ph, PAPER);
  if (pr >= 1) { // 아래 톱니
    push(); noStroke(); fill(PAPER); const z = 9; for (let x = rx; x < rx + rw; x += z * 2) triangle(x, y0 + ph - 0.5, x + z * 2, y0 + ph - 0.5, x + z, y0 + ph + z); pop();
  }
  let yy = y0 + pad;
  for (let i = 0; i < shown; i++) {
    const l = L[i], h = l.big ? lh * 1.4 : l.bar ? lh * 2.2 : l.sep ? lh * 0.9 : lh;
    if (l.sep) { const g = drawingContext; g.save(); g.strokeStyle = INK; g.setLineDash([3, 4]); g.lineWidth = 1; g.beginPath(); g.moveTo(rx + pad, yy + h / 2); g.lineTo(rx + rw - pad, yy + h / 2); g.stroke(); g.restore(); }
    else if (l.bar) { let hh = hashOf(k) || 7, xx = rx + pad + rw * 0.18; push(); noStroke(); fill(INK); while (xx < rx + rw - pad - rw * 0.18) { hh = (hh * 1103515245 + 12345) >>> 0; const w = 1 + (hh % 3); if ((hh >> 4) % 3) rect(xx, yy + 4, w, lh * 1.6); xx += w + 1 + ((hh >> 8) % 2); } pop(); }
    else if (l.center) txt(l.a, rx + rw / 2, yy + h / 2, { size: l.big ? Math.round(fz * 1.45) : fz, w: l.big ? 800 : 500, mono: !l.big, align: CENTER, valign: CENTER, color: INK });
    else {
      const bw = l.b ? tw(l.b, fz, false, true) + fz : 0;
      if (l.hi) rblock(rx + pad - 6, yy + 2, rw - pad * 2 + 12, h - 4, LEMON, 6);
      txt(fitText(l.a, rw - pad * 2 - bw, fz, false, true), rx + pad, yy + h / 2, { size: fz, mono: true, valign: CENTER, color: INK });
      if (l.b) txt(l.b, rx + rw - pad, yy + h / 2, { size: fz, mono: true, valign: CENTER, align: RIGHT, color: INK });
    }
    yy += h;
  }
  c.restore();
  // 출력구 (영수증이 나오는 틈)
  rblock(rx - 24, slotY, rw + 48, 16, INK, 8);
  if (maxScroll > 0 && pr >= 1) txt("스크롤해서 더 보기 ↓", rx + rw / 2, H - P * 0.6, { size: 12, align: CENTER, valign: BOTTOM, color: INK, alpha: App.rcScroll < maxScroll - 4 ? 0.7 : 0 });
}


function receiptNext() {
  const e = Store.status(nightKeyOf())[App.me];
  if (e && e.s === "work") App.go("home"); else if (e && e.s === "break" && App.breakEnd) App.go("break"); else App.go("checkin");
}

// ═══════════════════════════════════════════════════════════
//  잠깐 쉬는 중 — 그린 면. 쉬는 시간 타이머 + 지금 나오는 곡 + 같이 쉬는 사람
//  끝나면 '띵' 한 번. 다시 작업하러 가거나, 쉬는 채로 주크박스만 볼 수 있음
// ═══════════════════════════════════════════════════════════
function drawBreak(live) {
  const T = type(), P = T.P, W = width, H = height, P2 = Math.round(P * 1.4), today = nightKeyOf(), st = Store.status(today), dim = "rgba(17,17,17,0.55)";
  block(0, 0, W, H, GREEN);
  txt("잠깐 쉬는 중", P2, P2 * 0.8, { size: T.L, w: 600 });
  txt(`${keyLabel(today)}  ·  새벽 5시까지 ${closesIn()}`, W - P2, P2 * 0.8, { size: 14, align: RIGHT, color: dim });
  const end = App.breakEnd || Date.now(), left = Math.max(0, end - Date.now()), done = left <= 0, total = (App.breakMin || 10) * 60e3;
  if (done && !App.breakRang && App.page === "break") { App.breakRang = true; Sfx.like(); setTimeout(() => Sfx.like(), 260); }
  // 왼쪽: 큰 시계
  const colW = W * 0.52, ts = Math.min(T.XXL * 2.1, colW / 3.2, H * 0.26);
  let y = H * 0.2;
  lab(done ? "쉬는 시간 끝" : "남은 쉬는 시간", P2, y, dim); y += LABH;
  const mm = Math.floor(left / 60e3), ss = Math.floor((left % 60e3) / 1000);
  // 숫자마다 같은 칸 너비에 가운데로 (초가 바뀌어도 글자가 흔들리지 않게)
  const cell = tw("0", ts, false, false, 0, 500) * 1.04, al = done ? 0.35 + 0.65 * Math.abs(Math.sin(millis() * 0.004)) : 1;
  let cx0 = P2 - ts * 0.03;
  for (const ch of `${pad2(mm)}:${pad2(ss)}`) { const cw2 = ch === ":" ? cell * 0.55 : cell; txt(ch, cx0 + cw2 / 2, y + (ch === ":" ? ts * 0.07 : 0), { size: ts, w: 500, ls: 0, align: CENTER, color: INK, alpha: al, lh: 1 }); cx0 += cw2; }
  y += ts * 1.12;
  const bw = Math.min(colW - P2, ts * 3);
  rblock(P2, y, bw, 6, "rgba(17,17,17,0.15)"); rblock(P2, y, Math.max(6, bw * (1 - left / total)), 6, INK);
  y += 6 + T.L * 1.6;
  // 시간 고르기
  lab("얼마나 쉴까요", P2, y, dim); y += LABH;
  let bx = P2;
  for (const m of [5, 10, 15, 20]) {
    const on = App.breakMin === m;
    bx += btn(`${m}분`, bx, y, { size: T.L, fill: on ? INK : null, line: on ? null : INK, color: on ? PAPER : INK, hover: PAPER, fn: live ? () => { App.startBreak(m); Sfx.flip(); } : null }) + T.L * 0.45;
  }
  y += T.L * 2.2 + T.L * 2;
  bx = P2;
  bx += btn("다시 작업하기 →", bx, y, { size: Math.round(T.L * 1.1), fill: done ? YELLOW : INK, color: done ? INK : PAPER, hover: YELLOW, fn: live ? () => App.backToWork() : null }) + T.L * 0.5;
  btn("쉬면서 주크박스 보기", bx, y, { size: Math.round(T.L * 1.1), line: INK, color: INK, hover: PAPER, fn: live ? () => { App.page = "home"; } : null });
  // 오른쪽: 지금 나오는 곡 · 같이 쉬는 사람
  const rx = Math.max(W * 0.6, P2 + colW), rw = W - P2 - rx;
  let ry = H * 0.2;
  const t = App.playing && Store.tracks(App.playing.key)[App.playing.idx];
  lab("지금 나오는 곡", rx, ry, dim); ry += LABH;
  if (t) {
    ry += para(t.title, rx, ry, rw, T.M, { w: 600, maxLines: 2, lh: 1.3 });
    txt(`${t.by}  ·  ${App.playing.idx + 1}/${Store.tracks(App.playing.key).length}`, rx, ry + 4, { size: T.L, color: dim }); ry += T.L * 1.55 + T.L;
    const d = Math.round(T.L * 2.1), cyI = ry + d * 0.55;
    icon("prev", rx + d * 0.4, cyI, d * 0.8, { color: INK, fn: live ? () => App.prevTrack() : null });
    icon(App.sounding() ? "pause" : "play", rx + d * 0.8 + d * 0.55, cyI, d * 1.1, { fill: PAPER, color: INK, fn: live ? () => App.togglePause() : null });
    icon("next", rx + d * 0.8 + d * 1.1 + d * 0.4, cyI, d * 0.8, { color: INK, fn: live ? () => App.nextTrack() : null });
    ry += d * 1.1 + T.L * 1.8;
  } else {
    txt("조용히 쉬는 중", rx, ry, { size: T.M, w: 600, color: dim }); ry += T.M * 1.4;
    btn("오늘 밤 판 틀기", rx, ry, { size: Math.round(T.L * 0.85), fill: PAPER, color: INK, hover: YELLOW, fn: live ? () => App.loadRecord(nightKeyOf(), 0) : null });
    ry += T.L * 0.85 * 2.2 + T.L * 1.8;
  }
  lab("같이 쉬는 사람", rx, ry, dim); ry += LABH;
  const mates = CONFIG.FRIENDS.filter((f) => f !== App.me && st[f] && st[f].s === "break");
  if (!mates.length) txt("다들 작업 중이에요", rx, ry, { size: T.L, color: INK });
  mates.forEach((f, i) => { txt(`${f}  ${st[f].memo || ""}`, rx, ry + i * T.L * 1.55, { size: T.L, color: INK }); });
}

// ═══════════════════════════════════════════════════════════
//  자러 감 — 라이트 블루 면. 음악은 끄고, 오늘 밤 나를 짧게 정리한 뒤 인사
// ═══════════════════════════════════════════════════════════
function drawSleep(live) {
  const T = type(), P = T.P, W = width, H = height, P2 = Math.round(P * 1.4), today = nightKeyOf(), st = Store.status(today), e = st[App.me], dim = "rgba(17,17,17,0.55)";
  block(0, 0, W, H, LBLUE);
  txt("All-Nighter Jukebox", P2, P2 * 0.8, { size: T.L, w: 600 });
  txt(keyLabel(today), W - P2, P2 * 0.8, { size: 14, align: RIGHT, color: dim });
  const k = easeOutT(millis() - (App.pageAt || 0) - 200, 900);
  const h1 = Math.min(T.XXL * 1.1, W * 0.09, H * 0.14);
  let y = H * 0.2;
  txt(`${App.me},`, P2, y + (1 - k) * 20, { size: h1, w: 600, alpha: k, lh: 1.15 });
  txt("잘 자요.", P2, y + h1 * 1.18 + (1 - k) * 20, { size: h1, w: 600, alpha: k, lh: 1.15 });
  y += h1 * 2.6;
  txt("음악은 껐어요.", P2, y, { size: T.L, color: INK, alpha: k });
  y += T.L * 1.55 + T.L * 2;
  let bx = P2;
  bx += btn("아직 안 잘래요 →", bx, y, { size: Math.round(T.L * 1.05), fill: INK, color: PAPER, hover: YELLOW, fn: live ? () => App.go("checkin") : null }) + T.L * 0.5;
  btn("다른 사람으로", bx, y, { size: Math.round(T.L * 1.05), line: INK, color: INK, hover: PAPER, fn: live ? () => App.go("who") : null });
  // 오른쪽: 오늘 밤 나 (라벨 → 내용)
  const rx = Math.max(W * 0.6, P2 + W * 0.45);
  let ry = H * 0.2;
  const start = e ? e.at : Date.now(), dur = Math.max(0, (e ? e.last : Date.now()) - start), hh = Math.floor(dur / 3600e3), mi = Math.floor((dur % 3600e3) / 60e3);
  const [yy, mo, dd] = today.split("-").map(Number), nightStart = new Date(yy, mo - 1, dd, CONFIG.NIGHT_ENDS_AT).getTime();
  const heardN = Store.data.heard.filter((h) => h.at >= nightStart).length, mineN = Store.countBy(today, App.me);
  const likesN = Store.tracks(today).filter((t) => (t.likes || []).includes(App.me)).length;
  const rows = [["깨어 있던 시간", `${timeOf(start)} – ${timeOf(e ? e.last : Date.now())}  (${hh ? `${hh}시간 ` : ""}${mi}분)`], ["한 작업", (e && e.memo) || "—"], ["넣은 곡", `${mineN}곡`], ["들은 곡", `${heardN}곡`], ["보낸 좋아요", `${likesN}`]];
  rows.forEach(([l, v], i) => {
    const kk = easeOutT(millis() - (App.pageAt || 0) - 400 - i * 90, 700);
    const c = drawingContext; c.save(); c.globalAlpha *= kk;
    lab(l, rx, ry, dim); txt(fitText(v, W - P2 - rx, T.M), rx, ry + LABH, { size: T.M, w: 500 });
    c.restore();
    ry += LABH + T.M * 1.35 + T.L * 0.6;
  });
  const still = Store.awake(today).filter((f) => f !== App.me);
  lab("아직 깨어 있는 사람", rx, ry, dim);
  txt(still.length ? still.join(", ") : "모두 잠들었어요", rx, ry + LABH, { size: T.M, w: 500 });
}


// ═══════════════════════════════════════════════════════════
//  실시간 공유 — Firebase Realtime Database
//  firebase-config.js에 설정이 있으면 다섯 명이 같은 데이터를 봐요. 없으면 지금처럼 이 브라우저에만 저장.
//
//  데이터 모양 (JSON 나무 하나)
//   crate/nights/{밤}/tracks/{자동키}   곡 { id, title, by, from, at, likes: { 이름: true } }
//   crate/nights/{밤}/status/{이름}     상태 { s, memo, at, last }
//   remote/{방}/state                  컴퓨터가 지금 무엇을 틀고 있는지 (폰이 읽음)
//   remote/{방}/cmds/{자동키}            폰이 보낸 명령 (컴퓨터가 읽고 지움)
//   remote/{방}/phone                  폰이 살아 있다는 표시 { name, at }
//  내가 들은 곡(heard)은 개인 기록이라 각자 브라우저에만.
// ═══════════════════════════════════════════════════════════
const Cloud = {
  on: false, db: null, room: null, loaded: false, connected: false, lastState: "", lastPush: 0, phone: null,
  init() {
    const cfg = window.FIREBASE_CONFIG;
    this.room = roomCode();
    if (!cfg || !cfg.databaseURL || !window.firebase) return;
    try { firebase.initializeApp(cfg); this.db = firebase.database(); this.on = true; }
    catch (e) { App.err = `Firebase 연결 실패: ${e.message}`; return; }
    this.db.ref(".info/connected").on("value", (snap) => (this.connected = !!snap.val()));
    this.db.ref("crate/nights").on("value", (snap) => {
      const v = snap.val();
      if (!v && window.FIREBASE_SEED_DEMO && !this.seeded) { this.seeded = true; this.uploadDemo(); return; }
      Store.fromCloud(v || {});
    }, (err) => (App.err = `데이터를 읽을 수 없어요 (규칙 확인): ${err.message}`));
    // 폰에서 온 명령: 받는 즉시 실행하고 지움. 1분 넘은 명령은 버림
    this.db.ref(`remote/${this.room}/cmds`).on("child_added", (snap) => {
      const c = snap.val(); snap.ref.remove();
      if (c && Date.now() - (c.at || 0) < 60e3) Remote.run(c);
    });
    this.db.ref(`remote/${this.room}/phone`).on("value", (snap) => (this.phone = snap.val()));
  },
  phoneOn() { return !!(this.phone && Date.now() - (this.phone.at || 0) < 25e3); },
  clean(t) { const o = JSON.parse(JSON.stringify(t)); delete o._k; if (Array.isArray(o.likes)) o.likes = Object.fromEntries(o.likes.map((n) => [n, true])); return o; },
  // 저장이 거절되면(대개 데이터베이스 규칙 문제) 화면에 알려 줌
  fail(e) { const m = "저장이 거절됐어요 · Firebase 규칙을 확인해 주세요"; toast(m); App.err = `${m} (${e && e.code ? e.code : e})`; },
  addTrack(k, t) { if (!this.on) return; const r = this.db.ref(`crate/nights/${k}/tracks`).push(); t._k = r.key; r.set(this.clean(t)).catch((e) => this.fail(e)); },
  patchTrack(k, t, obj) { if (this.on && t && t._k) this.db.ref(`crate/nights/${k}/tracks/${t._k}`).update(obj).catch((e) => this.fail(e)); },
  like(k, t, name) { if (this.on && t && t._k) this.db.ref(`crate/nights/${k}/tracks/${t._k}/likes/${name}`).set(true).catch((e) => this.fail(e)); },
  setStatus(k, name, e) { if (this.on && e) this.db.ref(`crate/nights/${k}/status/${name}`).set(JSON.parse(JSON.stringify(e))).catch((er) => this.fail(er)); },
  // 처음 쓰는 빈 데이터베이스에 보여 주기용 지난 밤들을 한 번 올림
  uploadDemo() {
    const keep = Store.data, tmp = { nights: {}, heard: [] };
    Store.data = tmp; Store.seed(); Store.data = keep;
    const out = {};
    for (const [k, n] of Object.entries(tmp.nights)) { out[k] = { tracks: {} }; n.tracks.forEach((t, i) => (out[k].tracks[`demo${pad2(i)}`] = this.clean(t))); }
    this.db.ref("crate/nights").set(out);
  },
  // 컴퓨터 → 폰: 지금 상태. 바뀌었을 때만, 0.3초에 한 번까지
  pushState() {
    if (!this.on || millis() - this.lastPush < 300) return;
    const p = App.playing, t = p && Store.tracks(p.key)[p.idx], today = nightKeyOf(), mine = Store.status(today)[App.me];
    const all = p ? Store.tracks(p.key) : [], heard = Store.heardIds(), tm = t ? Player.times() : { pos: 0, dur: 0 };
    const queue = p ? all.slice(p.idx + 1, p.idx + 6).map((q) => ({ by: q.by, title: heard.has(q.id) ? q.title : null })) : [];
    const st = { me: App.page === "who" ? null : App.me, page: App.page, id: t ? t.id : null, title: t ? (t.pending ? "제목 불러오는 중" : t.title) : null, by: t ? t.by : null, key: p ? p.key : null, idx: p ? p.idx : null, total: all.length,
      record: p ? (p.key === today ? "오늘 밤 판" : `${keyLabel(p.key)}의 판`) : null, pos: tm.pos, dur: tm.dur, queue,
      sounding: App.sounding(), blocked: !!App.blocked, liked: t ? t.likes || [] : [], vol: App.volume, status: mine ? mine.s : null, memo: mine ? mine.memo || "" : "", breakEnd: App.breakEnd || null, note: App.note || null, ad: !!App.adOn };
    const sig = JSON.stringify(st);
    if (sig === this.lastState) return;
    this.lastState = sig; this.lastPush = millis();
    this.db.ref(`remote/${this.room}/state`).set({ ...st, at: Date.now() });
  },
};
// ───────── 이니셜 바꾸기: 예전 기록의 sm · dw · yn을 새 이니셜로 (hj · jy는 그대로) ─────────
const OLD_NAMES = { sm: "hl", dw: "hy", yn: "sj" };
const renameOld = (n) => OLD_NAMES[n] || n;
function migrateCloud(v) {
  let changed = false;
  for (const [k, n] of Object.entries(v || {})) {
    let dirty = false;
    const fixed = JSON.parse(JSON.stringify(n));
    for (const t of Object.values(fixed.tracks || {})) {
      if (OLD_NAMES[t.by]) { t.by = renameOld(t.by); dirty = true; }
      if (t.likes) for (const old of Object.keys(t.likes)) if (OLD_NAMES[old]) { t.likes[renameOld(old)] = true; delete t.likes[old]; dirty = true; }
    }
    if (fixed.status) for (const old of Object.keys(fixed.status)) if (OLD_NAMES[old]) { fixed.status[renameOld(old)] = fixed.status[old]; delete fixed.status[old]; dirty = true; }
    if (dirty) { Cloud.db.ref(`crate/nights/${k}`).set(fixed); changed = true; }
  }
  if (changed) { delete Store.data.mix; Cloud.loaded = false; } // 오늘 밤 판도 새 이니셜로 다시 섞기
  return changed;
}
// 이 컴퓨터의 방 번호 (헷갈리는 글자 0·O·1·I 없이 네 글자). 한 번 만들면 계속 같음
function roomCode() {
  let r = null; try { r = localStorage.getItem("yajak-room"); } catch (e) {}
  if (!r) { const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; r = Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join(""); try { localStorage.setItem("yajak-room", r); } catch (e) {} }
  return r;
}
// v: 리모컨 화면을 고칠 때마다 올림 → QR 주소가 바뀌어서 폰이 예전 파일(캐시)을 쓰지 않음
const REMOTE_VERSION = 46;
function remoteURL() { return `${new URL("remote.html", location.href).href.split("?")[0]}?room=${Cloud.room}&v=${REMOTE_VERSION}`; }

// 폰에서 온 명령을 컴퓨터에서 실행
const Remote = {
  run(c) {
    const who = CONFIG.FRIENDS.includes(c.from) ? c.from : App.me, tag = `📱 ${who}`;
    if (App.page === "who") { toast(`${tag}: 컴퓨터에서 이름을 먼저 골라 주세요`); return; }
    switch (c.type) {
      case "toggle": if (App.playing) App.togglePause(); else App.loadRecord(App.frontKey(), 0); break;
      case "next": App.nextTrack(); break;
      case "prev": App.prevTrack(); break;
      case "like": App.like(who); break;
      case "vol": App.setVolume(c.v != null ? c.v : App.volume + (c.d || 0)); break;
      case "add": App.addFromLink(c.link || "", who); break;
      case "status":
        if (who === App.me) { // 내 컴퓨터를 내 폰으로: 화면도 같이 바뀜
          Store.setStatus(nightKeyOf(), who, c.s, c.memo);
          if (c.s === "sleep") App.goSleep();
          else if (c.s === "break") { App.startBreak(App.breakMin || 10); App.go("break"); }
          else { App.breakEnd = null; if (["break", "sleep", "checkin"].includes(App.page)) App.page = "home"; }
        } else Store.setStatus(nightKeyOf(), who, c.s, c.memo);
        toast(`${tag}: ${STATUS[c.s] || ""}`);
        return;
    }
    Sfx.flip();
  },
};

// ═══════════════════════════════════════════════════════════
//  폰 리모컨 연결 화면 — 검정 면. 왼쪽 방 번호와 순서, 오른쪽 QR
// ═══════════════════════════════════════════════════════════
function drawPhone(live) {
  const T = type(), P = T.P, W = width, H = height, P2 = Math.round(P * 1.4), soft = "#A8A39A";
  block(0, 0, W, H, INK);
  btn("← 주크박스", P2, P2 * 0.8, { size: 14, line: "rgba(245,242,234,0.5)", color: PAPER, hover: PAPER, hoverText: INK, fn: live ? () => App.go("home") : null });
  const k = easeOutT(millis() - (App.pageAt || 0) - 150, 700);
  if (!Cloud.on) {
    txt("폰 리모컨", W / 2, H * 0.42, { size: T.XL, w: 600, align: CENTER, color: PAPER, alpha: k });
    txt("firebase-config.js에 설정을 넣으면 켜져요", W / 2, H * 0.42 + T.XL * 1.4, { size: T.L, align: CENTER, color: soft, alpha: k });
    return;
  }
  // 카드: 화면 가운데, 비율 16:9 가까이
  const cw = Math.min(W - P2 * 4, 980, (H - P2 * 4) * 1.75), ch = Math.min(H - P2 * 4, cw / 1.75), cx = (W - cw) / 2, cy = (H - ch) / 2 + (1 - k) * 24;
  const c = drawingContext; c.save(); c.globalAlpha *= k;
  rblock(cx, cy, cw, ch, PAPER, 22);
  const pad = Math.round(ch * 0.09), half = cw * 0.52;
  // 왼쪽: 라벨 → 방 번호 → 순서 → 연결 상태
  let y = cy + pad;
  lab("폰 리모컨 · 방 번호", cx + pad, y); y += LABH + 4;
  const cs = Math.min(ch * 0.24, (half - pad * 2) / 3.2);
  txt(Cloud.room, cx + pad - cs * 0.03, y, { size: cs, w: 500, ls: 0.06, color: INK, lh: 1 });
  y += cs * 1.3;
  const steps = [["폰 카메라로 QR 찍기", ""], ["폰에서 내 이름 고르기", ""], ["또는 remote.html에서", "방 번호 직접 넣기"]];
  const sz = Math.round(Math.min(T.L, ch * 0.042)), rowH = sz * 2.3;
  steps.forEach(([a1, a2], i) => {
    block(cx + pad, y, half - pad * 1.5, 1, LINE);
    txt(String(i + 1), cx + pad, y + rowH / 2, { size: sz, color: MUTE, valign: CENTER });
    txt(a2 ? `${a1} ${a2}` : a1, cx + pad + sz * 1.6, y + rowH / 2, { size: sz, color: i === 2 ? MUTE : INK, valign: CENTER });
    y += rowH;
  });
  block(cx + pad, y, half - pad * 1.5, 1, LINE);
  // 아래: 연결 상태
  const on = Cloud.phoneOn(), ph = Cloud.phone, sy = cy + ch - pad - sz;
  push(); noStroke(); fill(on ? GREEN : GREY); circle(cx + pad + 5, sy + sz * 0.55, 10); pop();
  txt(on ? `${ph.name}의 폰과 연결됐어요` : "폰을 기다리는 중", cx + pad + 18, sy, { size: sz, color: on ? INK : MUTE });
  // 오른쪽: QR (카드 안 오른쪽 칸 가운데). 연결되면 옅어짐
  const qs = Math.min(ch - pad * 2 - 30, cw - half - pad * 1.5), qx = cx + half + (cw - half - pad - qs) / 2 + pad * 0.25, qy = cy + (ch - qs) / 2 - 12;
  const url = remoteURL();
  if (window.qrcode) {
    if (App.qrFor !== url) { const q = qrcode(0, "M"); q.addData(url); q.make(); App.qr = q; App.qrFor = url; }
    const n = App.qr.getModuleCount(), m = qs / n;
    c.save(); if (on) c.globalAlpha *= 0.25;
    push(); noStroke(); fill(INK);
    for (let r = 0; r < n; r++) for (let cc = 0; cc < n; cc++) if (App.qr.isDark(r, cc)) rect(qx + cc * m, qy + r * m, m + 0.35, m + 0.35);
    pop(); c.restore();
    if (on) { rblock(qx + qs / 2 - 80, qy + qs / 2 - 22, 160, 44, INK); txt("연결됨", qx + qs / 2, qy + qs / 2 + 1, { size: 16, align: CENTER, valign: CENTER, color: PAPER }); }
  } else txt("QR을 불러오지 못했어요", qx + qs / 2, qy + qs / 2, { size: sz, align: CENTER, valign: CENTER, color: MUTE });
  // QR 아래: 짧은 주소
  let short = url.replace(/^https?:\/\//, "").replace(/\?.*$/, "");
  const parts = short.split("/"); if (parts.length > 3) short = `${parts[0]}/…/${parts[parts.length - 1]}`;
  txt(decodeURIComponent(short), qx + qs / 2, qy + qs + 14, { size: 12, align: CENTER, color: MUTE });
  if (/^(127\.|localhost)/.test(location.hostname)) txt("이 주소는 이 컴퓨터에서만 열려요 · GitHub Pages 주소로 열어 주세요", cx + cw / 2, cy + ch + 18, { size: 12, align: CENTER, color: YELLOW });
  c.restore();
}

// ───────── 마우스 ─────────
function mousePressed() {
  for (let i = hits.length - 1; i >= 0; i--) if (inR(hits[i], mouseX, mouseY)) { const h = hits[i]; if (h.drag) { App.drag = h.drag; h.drag(mouseX); } else h.fn(); return; }
  if (!canPick()) return;
  // 판 고르기: 빈 곳을 좌우로 끌면 판이 돌아감
  const J = App.J, n = App.count(), x0 = mouseX, r0 = App.rot;
  const step = ((J.ww / 2) * (PI - 0.1) * App.view.s) / (Math.min(n % 2 ? n : n - 1, 15) - 1);
  App.drag = (mx) => { App.rot = r0 - (mx - x0) / step; App.target = App.rot; };
  App.spinDrag = true;
}
function mouseDragged() { if (App.drag) App.drag(mouseX); }
function mouseReleased() {
  if (App.coin.held === "mouse") { dropCoin(mouseX, mouseY); App.drag = null; return; }
  if (App.spinDrag) { App.target = Math.round(App.rot); App.spinDrag = false; }
  App.drag = null;
}

function placePlayer() {
  const w = Player.wrap, p = App.L.yt;
  if (!w || !p) return;
  const ad = Player.watchAd() && App.page !== "who" && App.slpT < 0.3;
  App.adOn = ad;
  const st = Player.stateOf(), on = ad || (!!App.playing && (st === 1 || st === 2 || st === 3) && App.page === "home" && App.zoom < 0.3 && App.whoT < 0.3 && App.archT < 0.3 && App.linerT < 0.3 && App.brkT < 0.3 && App.slpT < 0.3 && App.phnT < 0.3 && App.chkT < 0.3 && App.rcpT < 0.3);
  if (on !== Player.shown) { w.classList.toggle("on", on); Player.shown = on; }
  if (ad !== Player.adShown) { w.classList.toggle("ad", ad); document.getElementById("ad-bar").classList.toggle("on", ad); Player.adShown = ad; }
  if (ad) {
    // 화면 가운데에 크게: 유튜브의 '건너뛰기' 버튼을 직접 누를 수 있게
    const aw = Math.round(Math.min(width * 0.62, 760)), ah = Math.round(aw * 9 / 16);
    const ax = Math.round((width - aw) / 2), ay = Math.round((height - ah) / 2 - 18);
    w.style.left = `${ax}px`; w.style.top = `${ay}px`; w.style.width = `${aw}px`; w.style.height = `${ah}px`;
    const b = document.getElementById("ad-bar");
    b.style.left = `${ax}px`; b.style.top = `${ay + ah + 14}px`; b.style.width = `${aw}px`;
    return;
  }
  w.style.left = `${Math.round(p.x)}px`; w.style.top = `${Math.round(p.y)}px`;
  w.style.width = `${Math.round(p.w)}px`; w.style.height = `${Math.round(p.h)}px`;
}
