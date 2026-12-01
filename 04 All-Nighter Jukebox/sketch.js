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
//   · 엄지와 검지로 집기 → 맨 위 판 고르기 (동전을 씀)
//   · 엄지 척 (곡이 나오는 동안, 어느 화면에서나) → 그 곡을 넣은 친구에게 좋아요
//  소리: 동전 · 판 넘김 · 판 고르기 · 좋아요 · 곡 실림 (CONFIG.SFX_VOLUME)
//  마우스
//   · 휠·끌기·방향키로 판 돌리기, 판·곡 누르기, 재생/다음/볼륨, ⌘V로 유튜브 링크 넣기
// ═══════════════════════════════════════════════════════════

const CONFIG = {
  ME: "jy",
  FRIENDS: ["jy", "hj", "sm", "dw", "yn"], // 모두 두 글자 이니셜 (jy가 나)
  MAX_TRACKS_PER_NIGHT: 5, // 한 사람이 하룻밤에 넣을 수 있는 곡 (= 동전 5개)
  NIGHT_ENDS_AT: 5, // 새벽 5시에 오늘 밤 판이 닫힘
  MIX_DAYS: 7,
  MIX_SIZE: 8, // 오늘 밤 판: 최근 7일 동안 친구들이 넣은 곡에서 8곡
  HEARD_DAYS: 14,
  HEARD_PICK: 2, //  + 최근 14일 동안 내가 들은 곡 중 2곡

  // 손 인식 (거리는 손바닥 크기 기준)
  SWIPE_DIST: 1.5, // 0.25초 안에 편 손바닥이 옆으로 이만큼 움직이면 쓸기
  GRAB_HOLD: 350, // 주먹을 이만큼(ms) 쥐고 있어야 재생
  GRAB_FROM_OPEN: 1200, // 주먹 쥐기 직전 이 시간(ms) 안에 손을 펴고 있었어야 함
  THUMB_HOLD: 600,
  PAPER: 1,
  SFX_VOLUME: 0.5, // 효과음 크기 (0이면 끔)
  SHOW_VIDEO: false, // false면 카메라 영상은 숨기고 손의 점과 선만 보여줘요 (true면 영상도)                              // 종이 질감 세기 (0이면 없음, 1.5면 진하게)                       // 엄지 척을 이만큼(ms) 들고 있으면 좋아요

  SEED_DAYS: 40,
  // 유튜브 밖(이 페이지)에서도 재생되는 영상만 골랐어요 (2026.11.30 확인)
  // 음반사·VEVO·'- Topic' 채널 영상은 대부분 막혀 있어서 라이브·가사 영상으로 바꿨어요
  SEED_SONGS: [
    ["cSg5WvzChb4", "betcover!! – 異星人 (live)"],
    ["uE2Aun3fN6E", "betcover!! – 幽霊"],
    ["jXcmbbyv5FY", "Khaki – 自由"],
    ["QsbUAY3D38c", "파란노을 – 아날로그 센티멘탈리즘"],
    ["DFHhQ55gxSc", "공중도둑 – 감은 듯"],
    ["cRmx14ZSz9E", "공중도둑 – 곡선과 투과광"],
    ["e1pZIfretEs", "toe – グッドバイ"],
    ["TR_GMdQZzsg", "toe – 孤独の発明"],
    ["Q3rwHIC5No8", "잠비나이 – 그대가 잃어버린 그 모든 것들을 위해서 (live)"],
    ["qknDI1k39Ic", "羊文学 – 光るとき"],
    ["MXUKC6_Hg6w", "쏜애플 – 시퍼런 봄"],
    ["JaIMSzE5yLA", "실리카겔 – NO PAIN"],
    ["m6eGamcDaF8", "mass of the fermenting dregs – ハイライト (live)"],
    ["_NfnXdXpjL0", "American Football – Never Meant"],
    ["O5iK_mqtJ04", "Slowdive – When the Sun Hits (live)"],
    ["ArYTlxNyarE", "Have a Nice Life – Bloodhail"],
    ["TU8k3GGWaKM", "MONO – Ashes in the Snow"],
    ["4jqcVdEJkFM", "Explosions in the Sky – Your Hand in Mine"],
  ],
};

// ───────── 색과 글자 ─────────
// 포스터처럼: 흰 바탕, 검정 띠, 납작한 원색 면. 둥근 모서리·그라디언트·그림자 없음
// 다섯 면의 색: 종이 흰색 · 민트 · 남색 밤 · 레몬 + 귤색 주크박스. 글자는 거의 검정
const BG = "#F4F2ED",
  PAPER = "#F4F2ED",
  INK = "#1D1D1F",
  GREY = "#D8D4CB",
  MUTE = "#7D7B75",
  LINE = "#C9C5BC";
const TANG = "#FF6F3C",
  NIGHT = "#2A3489",
  DEEP = "#161C4E",
  MINT = "#8FD9BC",
  LEMON = "#F6E05E",
  CORAL = "#F49AAE",
  SKY = "#93C5F5",
  LILAC = "#B4A3F2";
const PAIRS = [
  [TANG, LEMON],
  [MINT, CORAL],
  [LEMON, SKY],
  [CORAL, MINT],
  [SKY, TANG],
  [LILAC, LEMON],
  [LEMON, LILAC],
];
const FRIEND_COL = { jy: CORAL, hj: MINT, sm: SKY, dw: LEMON, yn: LILAC };
const FONT = "Pretendard",
  MONO = "IBM Plex Mono",
  M = 32;
const VW = 640,
  VH = 480;
function isDark(hex) {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) < 150;
}

// ───────── 유틸 ─────────
const pad2 = (n) => String(n).padStart(2, "0");
const uniq = (a) => [...new Set(a)];
const ease = (a, b, k = 0.16) => a + (b - a) * k;
function nightKeyOf(date = new Date()) {
  const d = new Date(date.getTime() - CONFIG.NIGHT_ENDS_AT * 3600e3);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
function shiftKey(k, days) {
  const [y, m, d] = k.split("-").map(Number);
  const t = new Date(y, m - 1, d + days);
  return `${t.getFullYear()}-${pad2(t.getMonth() + 1)}-${pad2(t.getDate())}`;
}
const keyLabel = (k) => {
  const [, m, d] = k.split("-").map(Number);
  return `${m}월 ${d}일 밤`;
};
const keyShort = (k) => {
  const [, m, d] = k.split("-");
  return `${m}.${d}`;
};
const timeOf = (ts) => {
  const d = new Date(ts);
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};
function hashOf(s) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}
function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function parseYouTubeId(t) {
  const m = (t || "")
    .trim()
    .match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|music\.youtube\.com\/watch\?(?:.*&)?v=)([A-Za-z0-9_-]{11})/,
    );
  return m ? m[1] : null;
}

// ───────── 저장 (이 브라우저에만) ─────────
const STORE_KEY = "yajak-crate-v7"; // 이름을 이니셜로 바꿔서 새로 채움
const Store = {
  data: null,
  load() {
    try {
      this.data = JSON.parse(localStorage.getItem(STORE_KEY));
    } catch (e) {
      this.data = null;
    }
    if (!this.data || !this.data.nights) {
      this.data = { nights: {}, heard: [] };
      this.seed();
      this.save();
    }
    if (!this.data.heard) this.data.heard = [];
  },
  save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(this.data));
    } catch (e) {}
  },
  night(k, create) {
    let n = this.data.nights[k];
    if (!n && create) n = this.data.nights[k] = { tracks: [] };
    return n || null;
  },
  keys() {
    const t = nightKeyOf();
    return uniq([
      ...Object.keys(this.data.nights).filter(
        (k) => k < t && this.data.nights[k].tracks.length,
      ),
      t,
    ]).sort();
  },
  // 판에 실린 곡: 지난 밤은 그날 넣은 곡, 오늘 밤은 섞은 곡 + 오늘 넣은 곡(맨 뒤에 쌓임)
  tracks(k) {
    if (k !== nightKeyOf()) {
      const n = this.night(k);
      return n ? n.tracks : [];
    }
    if (!this.data.mix || this.data.mix.key !== k) this.buildMix(k);
    const mine = (this.night(k) || { tracks: [] }).tracks,
      ids = new Set(mine.map((t) => t.id));
    return [...this.data.mix.picks.filter((t) => !ids.has(t.id)), ...mine];
  },
  // 오늘 밤 판 섞기: 하룻밤 동안은 그대로
  buildMix(today) {
    const r = rng(hashOf(today)),
      now = Date.now(),
      picks = [],
      ids = new Set();
    const heard = this.data.heard.filter(
      (h) => now - h.at < CONFIG.HEARD_DAYS * 864e5,
    );
    const liked = {};
    heard.forEach((h) => (liked[h.by] = (liked[h.by] || 0) + 1));
    // 최근에 들은 곡 몇 개를 다시
    const again = uniq(heard.map((h) => h.id)).map((id) =>
      heard.find((h) => h.id === id),
    );
    for (let i = 0; i < CONFIG.HEARD_PICK && again.length; i++) {
      const h = again.splice(Math.floor(r() * again.length), 1)[0];
      picks.push({
        id: h.id,
        title: h.title,
        by: h.by,
        from: h.from,
        again: true,
      });
      ids.add(h.id);
    }
    // 친구들이 최근 넣은 곡: 내가 자주 들은 친구 곡일수록 잘 뽑힘
    const pool = [];
    for (let d = 1; d <= CONFIG.MIX_DAYS; d++) {
      const k = shiftKey(today, -d),
        n = this.night(k);
      if (n)
        n.tracks.forEach((t) =>
          pool.push({ ...t, from: k, w: 1 + (liked[t.by] || 0) }),
        );
    }
    while (picks.length < CONFIG.MIX_SIZE && pool.length) {
      let sum = pool.reduce((a, t) => a + t.w, 0),
        x = r() * sum,
        i = 0;
      while (x > pool[i].w) {
        x -= pool[i].w;
        i++;
      }
      const t = pool.splice(i, 1)[0];
      if (!ids.has(t.id)) {
        delete t.w;
        picks.push(t);
        ids.add(t.id);
      }
    }
    for (let i = picks.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [picks[i], picks[j]] = [picks[j], picks[i]];
    }
    this.data.mix = { key: today, picks };
    this.save();
  },
  addTrack(k, t) {
    this.night(k, true).tracks.push(t);
    this.save();
  },
  markHeard(t) {
    this.data.heard.push({
      id: t.id,
      title: t.title,
      by: t.by,
      from: t.from,
      at: Date.now(),
    });
    this.data.heard = this.data.heard.slice(-300);
    this.save();
  },
  heardIds() {
    return new Set(this.data.heard.map((h) => h.id));
  },
  countBy(k, n) {
    const x = this.night(k);
    return x ? x.tracks.filter((t) => t.by === n).length : 0;
  },
  people(k) {
    return uniq(this.tracks(k).map((t) => t.by));
  },
  seed() {
    const today = nightKeyOf(),
      r = rng(7),
      U = CONFIG.FRIENDS,
      S = CONFIG.SEED_SONGS;
    for (let d = CONFIG.SEED_DAYS; d >= 1; d--) {
      if (r() < 0.45) continue;
      const k = shiftKey(today, -d);
      const [y, m, dd] = k.split("-").map(Number);
      const base = new Date(y, m - 1, dd, 22, 40).getTime();
      const n = 1 + Math.floor(r() * r() * 6);
      const tracks = [];
      for (let i = 0; i < n; i++) {
        const s = S[Math.floor(r() * S.length)];
        tracks.push({
          id: s[0],
          title: s[1],
          by: U[Math.floor(r() * U.length)],
          from: k,
          at: base + (i * 37 + Math.floor(r() * 30)) * 60e3,
        });
      }
      this.data.nights[k] = { tracks };
    }
  },
};
function colorsOf(key) {
  const i = Math.max(0, Store.keys().indexOf(key));
  const p = PAIRS[(i * 3) % PAIRS.length];
  return { base: p[0], second: p[1], vol: i + 1 };
}

// ───────── 손 (MediaPipe Hand Landmarker) ─────────
// 쓸기: 손바닥을 '편' 채로 옆으로 빠르게. 집기: 편 손 → 주먹을 잠깐 쥐고 있기.
// 손이 막 들어오거나 반쯤 오므린 상태에선 아무것도 하지 않음 (잘못 재생되는 것 방지)
const Hand = {
  mp: null,
  model: null,
  video: null,
  hands: [],
  status: "",
  engine: "",
  camOn: false,
  loading: false,
  listeners: {},
  hist: [],
  seenSince: 0,
  openAt: -1e9,
  fistSince: 0,
  grabbed: false,
  lastSwipe: 0,
  lastGrab: 0,
  shape: "",
  flash: { type: "", at: -1e9, dir: 0 },
  on(e, f) {
    (this.listeners[e] = this.listeners[e] || []).push(f);
  },
  emit(e, a) {
    this.flash = { type: e, at: millis(), dir: a || 0 };
    (this.listeners[e] || []).forEach((f) => f(a));
  },
  async start() {
    if (this.video) return;
    this.camOn = true;
    this.video = createCapture(VIDEO); // 거울 뒤집기는 직접 함
    this.video.size(VW, VH);
    this.video.hide();
    this.seenSince = 0;
    if (!this.mp && !this.model && !this.loading) {
      this.loading = true;
      await this.loadModel();
      this.loading = false;
    }
    if (this.model && this.video && !this.mp)
      this.model.detectStart(this.video, (r) => (this.hands = mirrorHands(r)));
  },
  stop() {
    this.camOn = false;
    if (this.model && this.model.detectStop) {
      try {
        this.model.detectStop();
      } catch (e) {}
    }
    if (this.video) {
      const st = this.video.elt.srcObject;
      if (st) st.getTracks().forEach((t) => t.stop());
      this.video.remove();
      this.video = null;
    }
    this.hands = [];
    this.hist = [];
    this.fistSince = 0;
    this.shape = "";
  },
  async loadModel() {
    const MP = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
    try {
      const vision = await import(`${MP}/vision_bundle.mjs`);
      const files = await vision.FilesetResolver.forVisionTasks(`${MP}/wasm`);
      const opts = (delegate) => ({
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
          delegate,
        },
        runningMode: "VIDEO",
        numHands: 1,
        minHandDetectionConfidence: 0.6,
        minHandPresenceConfidence: 0.6,
        minTrackingConfidence: 0.6,
      });
      try {
        this.mp = await vision.HandLandmarker.createFromOptions(
          files,
          opts("GPU"),
        );
      } catch (e) {
        this.mp = await vision.HandLandmarker.createFromOptions(
          files,
          opts("CPU"),
        );
      }
      this.engine = "MEDIAPIPE";
      return;
    } catch (e) {
      console.warn("MediaPipe를 못 불러와서 ml5로 바꿈", e);
    }
    if (!window.ml5) {
      this.status = "NO MODEL";
      return;
    }
    try {
      this.model = await waitReady(ml5.handPose({ maxHands: 1 }));
      this.engine = "ML5";
    } catch (e) {
      console.error(e);
      this.status = "NO MODEL";
    }
  },
  detect() {
    if (!this.mp || !this.video) return;
    const v = this.video.elt;
    if (v.readyState < 2 || v.currentTime === this.lastT) return;
    this.lastT = v.currentTime;
    try {
      const r = this.mp.detectForVideo(v, performance.now());
      this.hands = (r.landmarks || []).map((lm) => ({
        keypoints: lm.map((p) => ({ x: VW - p.x * VW, y: p.y * VH })),
      }));
    } catch (e) {}
  },
  palmOf(kp) {
    const ids = [0, 5, 9, 13, 17];
    return {
      x: ids.reduce((a, i) => a + kp[i].x, 0) / 5,
      y: ids.reduce((a, i) => a + kp[i].y, 0) / 5,
      s: dist(kp[0].x, kp[0].y, kp[9].x, kp[9].y) || 1,
    };
  },
  // 손가락 네 개(검지~새끼)가 펴졌는지: 손끝이 가운데 마디보다 손목에서 충분히 멀면 편 것
  openCount(kp) {
    const w = kp[0];
    let n = 0;
    for (const [tip, pip] of [
      [8, 6],
      [12, 10],
      [16, 14],
      [20, 18],
    ])
      if (
        dist(w.x, w.y, kp[tip].x, kp[tip].y) >
        dist(w.x, w.y, kp[pip].x, kp[pip].y) * 1.12
      )
        n++;
    return n;
  },
  // 엄지 척: 네 손가락은 접고, 엄지만 위로 (엄지 끝이 엄지 뿌리·검지 뿌리보다 충분히 위)
  thumbUp(kp, palm) {
    return (
      this.openCount(kp) === 0 &&
      kp[4].y < kp[2].y - palm * 0.55 &&
      kp[4].y < kp[5].y - palm * 0.25 &&
      kp[4].y < kp[8].y - palm * 0.2
    );
  },
  thumbProgress() {
    return this.thumbSince && !this.thumbDone
      ? constrain((millis() - this.thumbSince) / CONFIG.THUMB_HOLD, 0, 1)
      : 0;
  },
  grabProgress() {
    return this.fistSince &&
      !this.grabbed &&
      millis() - this.openAt < CONFIG.GRAB_FROM_OPEN + CONFIG.GRAB_HOLD
      ? constrain((millis() - this.fistSince) / CONFIG.GRAB_HOLD, 0, 1)
      : 0;
  },
  update(now) {
    if (!this.video) return;
    this.detect();
    const kp = this.hands[0] && this.hands[0].keypoints;
    if (!(kp && kp.length >= 21)) {
      if (this.pinch) {
        this.pinch = false;
        this.emit("pinchEnd");
      }
      this.hist = [];
      this.seenSince = 0;
      this.fistSince = 0;
      this.grabbed = false;
      this.shape = "";
      if (this.ptr) this.ptr.on = false;
      return;
    }
    if (!this.seenSince) this.seenSince = now;
    const settled = now - this.seenSince > 400; // 손이 막 들어온 0.4초는 무시
    const p = this.palmOf(kp),
      open = this.openCount(kp);
    // 집기: 엄지 끝과 검지 끝이 붙으면 (켜고 끄는 기준을 달리해서 떨림 방지). 손 위치는 두 손끝의 가운데
    const pd = dist(kp[4].x, kp[4].y, kp[8].x, kp[8].y) / p.s;
    const mx = (kp[4].x + kp[8].x) / 2,
      my = (kp[4].y + kp[8].y) / 2;
    this.ptr = {
      x: map(mx / VW, 0.15, 0.85, 0, width, true),
      y: map(my / VH, 0.15, 0.85, 0, height, true),
      on: true,
    };
    if (!this.pinch && pd < 0.32 && settled) {
      this.pinch = true;
      this.emit("pinchStart");
    } else if (this.pinch && pd > 0.5) {
      this.pinch = false;
      this.emit("pinchEnd");
    }
    this.shape =
      open >= 4
        ? "open"
        : this.thumbUp(kp, p.s)
          ? "thumb"
          : open === 0
            ? "fist"
            : "half";
    // 엄지 척을 잠깐 유지하면 좋아요 (한 번 하면 손을 바꿔야 다시)
    if (this.shape === "thumb") {
      this.lastThumb = now;
      if (!this.thumbSince) this.thumbSince = now;
      if (
        !this.thumbDone &&
        settled &&
        now - this.thumbSince > CONFIG.THUMB_HOLD
      ) {
        this.thumbDone = true;
        this.emit("like");
      }
    } else if (now - (this.lastThumb || 0) > 200) {
      this.thumbSince = 0;
      this.thumbDone = false;
    }
    if (this.shape === "open") this.openAt = now;
    this.hist.push({ t: now, ...p, open: this.shape === "open" });
    this.hist = this.hist.filter((q) => now - q.t <= 250);
    if (!settled) return;
    // 쓸기: 0.25초 동안 계속 편 손바닥이 옆으로 크게
    if (
      this.shape === "open" &&
      now - this.lastSwipe > 450 &&
      now - this.lastGrab > 800 &&
      this.hist.length > 3 &&
      this.hist.every((q) => q.open)
    ) {
      const a = this.hist[0],
        dx = (p.x - a.x) / p.s,
        dy = (p.y - a.y) / p.s;
      if (Math.abs(dx) > CONFIG.SWIPE_DIST && Math.abs(dx) > Math.abs(dy) * 2) {
        this.lastSwipe = now;
        this.hist = [];
        this.emit("swipe", dx > 0 ? 1 : -1);
      }
    }
    // 집기: 펴져 있던 손이 주먹이 되고, 그대로 잠깐 유지
    if (this.shape === "fist") {
      this.lastFist = now;
      if (!this.fistSince) this.fistSince = now;
      if (
        !this.grabbed &&
        now - this.fistSince > CONFIG.GRAB_HOLD &&
        this.fistSince - this.openAt < CONFIG.GRAB_FROM_OPEN &&
        now - this.lastSwipe > 300
      ) {
        this.grabbed = true;
        this.lastGrab = now;
        this.emit("grab");
      }
    } else {
      if (now - (this.lastFist || 0) > 150) this.fistSince = 0; // 잠깐 흔들린 건 봐줌
      if (this.shape === "open") this.grabbed = false; // 다시 펴야 다음 집기
    }
  },
};

async function waitReady(m) {
  if (m && typeof m.then === "function") m = await m;
  if (m && m.ready && typeof m.ready.then === "function") await m.ready;
  return m;
}
function mirrorHands(results) {
  return (results || []).map((r) => ({
    ...r,
    keypoints: (r.keypoints || []).map((k) => ({ ...k, x: VW - k.x })),
  }));
}

// ───────── 유튜브 ─────────
const Player = {
  yt: null,
  ready: false,
  pending: null,
  wrap: null,
  started: false,
  shown: false,
  // 유튜브 API와 페이지 중 늦게 준비된 쪽에서 한 번만 플레이어를 만듦
  init() {
    if (
      this.started ||
      !(window.YT && YT.Player) ||
      !document.getElementById("yt")
    )
      return;
    this.started = true;
    this.wrap = document.getElementById("yt-wrap");
    this.yt = new YT.Player("yt", {
      width: 160,
      height: 90,
      playerVars: {
        playsinline: 1,
        rel: 0,
        modestbranding: 1,
        origin: location.origin,
      },
      events: {
        onReady: () => {
          this.ready = true;
          this.yt.setVolume(App.volume);
          if (this.pending) {
            this.yt.loadVideoById(this.pending);
            this.pending = null;
          }
        },
        onStateChange: (e) => App.onPlayerState(e.data),
        onError: (e) => App.onPlayerError(e.data),
      },
    });
  },
  load(id) {
    if (!this.ready) {
      this.pending = id;
      return;
    }
    this.yt.loadVideoById(id);
  },
  pause() {
    if (this.ready) this.yt.pauseVideo();
  },
  resume() {
    if (this.ready) this.yt.playVideo();
  },
  stopIt() {
    if (this.ready) this.yt.stopVideo();
  },
  setVolume(v) {
    if (this.ready) this.yt.setVolume(v);
  },
  stateOf() {
    return this.ready ? this.yt.getPlayerState() : -2;
  },
  progress() {
    try {
      const d = this.yt.getDuration();
      return d ? constrain(this.yt.getCurrentTime() / d, 0, 1) : 0;
    } catch (e) {
      return 0;
    }
  },
  title() {
    try {
      return this.yt.getVideoData().title;
    } catch (e) {
      return "";
    }
  },
  // 넣기 전에 확인: 이 페이지 안에서 재생되는 영상인지 (안 보이는 작은 플레이어로 잠깐 틀어 봄)
  probe(id) {
    return new Promise((resolve) => {
      if (!(window.YT && YT.Player)) return resolve("ok");
      const d = document.createElement("div");
      d.id = "probe-" + Date.now();
      d.style.cssText =
        "position:fixed;left:-999px;top:0;width:200px;height:120px;";
      document.body.appendChild(d);
      let p = null,
        done = false;
      const finish = (r) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        try {
          p && p.destroy();
        } catch (e) {}
        const el = document.getElementById(d.id);
        if (el) el.remove();
        resolve(r);
      };
      const timer = setTimeout(() => finish("ok"), 7000);
      p = new YT.Player(d.id, {
        videoId: id,
        playerVars: {
          origin: location.origin,
          mute: 1,
          autoplay: 1,
          playsinline: 1,
        },
        events: {
          onReady: () => {
            try {
              p.mute();
              p.playVideo();
            } catch (e) {}
          },
          onStateChange: (e) => {
            if (e.data === 1 || e.data === 3) finish("ok");
          },
          onError: (e) =>
            finish(
              e.data === 101 || e.data === 150
                ? "blocked"
                : e.data === 153
                  ? "ok"
                  : "gone",
            ),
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
function fontStr(size, w, mono) {
  return `${w} ${size}px ${mono ? '"IBM Plex Mono", monospace' : '"Pretendard", "Apple SD Gothic Neo", sans-serif'}`;
}
// 자간: 큰 글씨는 조금 좁게, 작은 글씨는 조금 넓게
function trackOf(size, mono) {
  return mono ? 0 : size >= 30 ? -0.025 : size >= 16 ? -0.012 : 0.01;
}
function txt(s, x, y, o = {}) {
  const c = drawingContext,
    size = o.size || 14,
    w = o.w || (o.bold ? 700 : 400);
  c.save();
  c.font = fontStr(size, w, o.mono);
  c.letterSpacing = `${size * (o.ls ?? trackOf(size, o.mono))}px`;
  c.fillStyle = o.color || INK;
  if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
  c.textAlign =
    o.align === CENTER ? "center" : o.align === RIGHT ? "right" : "left";
  c.textBaseline =
    o.valign === CENTER ? "middle" : o.valign === BOTTOM ? "bottom" : "top";
  String(s)
    .split("\n")
    .forEach((ln, i) => c.fillText(ln, x, y + i * size * (o.lh || 1.3)));
  c.restore();
}
function tw(s, size, bold, mono, ls, w) {
  const c = drawingContext;
  c.save();
  c.font = fontStr(size, w || (bold ? 700 : 400), mono);
  c.letterSpacing = `${size * (ls ?? trackOf(size, mono))}px`;
  const r = c.measureText(String(s)).width;
  c.restore();
  return r;
}
function vtxt(s, x, y, o = {}) {
  const size = o.size || 14,
    gap = size * (o.lh || 1.12),
    units = s.match(/\d+|./gu) || [];
  units.forEach((u, i) => {
    if (u !== " ") txt(u, x, y + i * gap, { ...o, align: CENTER });
  });
  return units.length * gap;
}
function fitText(s, maxW, size, bold, mono) {
  s = String(s);
  if (tw(s, size, bold, mono) <= maxW) return s;
  while (s.length > 1 && tw(s + "…", size, bold, mono) > maxW)
    s = s.slice(0, -1);
  return s + "…";
}
let hits = [];
const addHit = (r, fn, drag) => hits.push({ ...r, fn, drag });
const inR = (r, x, y) =>
  x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
const lerpR = (a, b, t) => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  w: lerp(a.w, b.w, t),
  h: lerp(a.h, b.h, t),
});
const easeIO = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
function block(x, y, w, h, c) {
  push();
  noStroke();
  fill(c);
  rect(x, y, w, h);
  pop();
}
// 글자 링크: 마우스를 올리면 밑줄. 반환값은 너비
function tag(s, x, y, o = {}) {
  const size = o.size || 12,
    w = tw(s, size, false, false, o.ls, o.w),
    h = size * 1.3;
  const r = { x: o.right ? x - w : x, y, w, h },
    ov = o.fn && inR(r, mouseX, mouseY);
  if (o.bg)
    block(r.x - size * 0.5, y - size * 0.35, w + size, h + size * 0.5, o.bg);
  txt(s, r.x, y, {
    size,
    w: o.w,
    ls: o.ls,
    color: ov ? o.hover || TANG : o.color || INK,
  });
  if (ov || o.underline)
    block(
      r.x,
      y + size * 1.2,
      w,
      Math.max(1, size * 0.06),
      ov ? o.hover || TANG : o.color || INK,
    );
  if (o.fn) addHit({ x: r.x - 4, y: y - 4, w: w + 8, h: h + 8 }, o.fn);
  return w;
}

// ═══════════════════════════════════════════════════════════
//  앱
// ═══════════════════════════════════════════════════════════
const App = {
  me: CONFIG.ME,
  keys: [],
  L: {},
  J: {},
  view: { s: 1, cx: 0, cy: 0, tx: 0, ty: 0 },
  coin: { x: null, y: null, held: null, ins: null },
  page: "who",
  zoom: 0,
  whoT: 1,
  wantCam: false,
  rot: 0,
  target: 0, // 판 돌리기: rot(지금) → target(멈출 자리)
  pendingPlay: null,
  playing: null,
  paused: false,
  volume: 80,
  discAngle: 0,
  armT: 0,
  recPos: [],
  trackPos: [],
  toastMsg: "",
  toastAt: -1e9,
  err: "",
  drag: null,

  refresh() {
    this.keys = Store.keys();
  },
  count() {
    return this.keys.length;
  },
  wrapIdx(i) {
    const n = this.count();
    return ((Math.round(i) % n) + n) % n;
  },
  frontKey() {
    return this.keys[this.wrapIdx(this.target)];
  },
  turn(step) {
    this.target += step;
  },
  turnTo(i) {
    const n = this.count();
    let d = i - this.wrapIdx(this.target);
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    this.target += d;
  },
  go(p) {
    if (p === "archive" && this.page !== "liner")
      this.archMonth = monthOf(nightKeyOf());
    this.page = p;
  },
  openLiner(key, from) {
    this.linerKey = key;
    this.linerFrom = from || "home";
    this.page = "liner";
    this.linerAt = millis();
  },
  // 좋아요: 지금 나오는 곡을 넣은 친구에게. 곡에 이름이 남아서 목록에 보임
  like() {
    const t = this.playing && Store.tracks(this.playing.key)[this.playing.idx];
    if (!t) return;
    if (t.by === this.me) {
      toast("내가 넣은 곡이에요");
      return;
    }
    t.likes = uniq([...(t.likes || []), this.me]);
    Store.save();
    this.likeAt = millis();
    Sfx.like();
    toast(`${t.by}에게 좋아요를 보냈어요`);
  },
  toggleCam() {
    this.wantCam = !Hand.camOn;
    if (Hand.camOn) Hand.stop();
    else Hand.start();
  },
  setMe(name) {
    this.me = name;
    this.go("home");
  },

  loadRecord(key, idx = 0) {
    const tracks = Store.tracks(key);
    if (!tracks.length) {
      toast("빈 판");
      return;
    }
    if (this.playing && this.playing.key === key) {
      this.playTrack(key, idx);
      return;
    }
    if (this.playing) Player.stopIt();
    this.playing = null;
    this.pendingPlay = { key, idx, at: millis() + 500 };
  },
  playTrack(key, idx) {
    const t = Store.tracks(key)[idx];
    if (!t) return;
    this.playing = { key, idx, heard: false };
    this.paused = false;
    this.blocked = null;
    Player.load(t.id);
  },
  nextTrack() {
    if (!this.playing) return;
    const n = Store.tracks(this.playing.key).length,
      i = this.playing.idx + 1;
    if (i >= n) {
      Player.stopIt();
      this.playing = null;
      return;
    }
    this.playTrack(this.playing.key, i);
  },
  onPlayerState(st) {
    if (st === 0) this.nextTrack();
    if (st === 2) this.paused = true;
    if (st === 1 && this.playing) {
      this.paused = false;
      const t = Store.tracks(this.playing.key)[this.playing.idx],
        title = Player.title();
      if (t && t.pending && title) {
        t.title = title;
        delete t.pending;
        Store.save();
      }
      if (t && !this.playing.heard) {
        this.playing.heard = true;
        Store.markHeard(t);
      } // 들은 곡 → 다음 밤 판 섞을 때 반영
    }
  },
  // 101·150: 올린 사람(주로 음반사)이 유튜브 밖 재생을 막은 영상. 건너뛰지 않고 멈춰서 유튜브에서 들을 수 있게
  onPlayerError(code) {
    if (code === 153) {
      toast("Live Server(http://)로 열어 주세요");
      return;
    }
    const p = this.playing,
      t = p && Store.tracks(p.key)[p.idx];
    if ((code === 101 || code === 150) && t) {
      t.blocked = true;
      Store.save();
      this.blocked = { id: t.id };
      this.paused = true;
      return;
    }
    toast("없어진 영상이라 넘겼어요");
    setTimeout(() => this.nextTrack(), 1200);
  },
  openOnYouTube() {
    if (this.blocked)
      window.open(
        `https://www.youtube.com/watch?v=${this.blocked.id}`,
        "yajak-youtube",
        "width=560,height=360",
      );
  },
  sounding() {
    const st = Player.stateOf();
    return st === 1 || st === 3;
  },
  togglePause() {
    if (!this.playing) return;
    const st = Player.stateOf();
    if (this.blocked) {
      this.openOnYouTube();
      return;
    }
    if (st !== 1 && st !== 3) {
      if (st === -2 || st === -1 || st === 5)
        Player.load(Store.tracks(this.playing.key)[this.playing.idx].id);
      else Player.resume();
      this.paused = false;
      return;
    }
    Player.pause();
    this.paused = true;
  },
  setVolume(v) {
    this.volume = Math.round(constrain(v, 0, 100));
    Player.setVolume(this.volume);
    try {
      localStorage.setItem("yajak-vol", this.volume);
    } catch (e) {}
  },
  // 링크를 붙여 넣으면: 확인 중 → 실렸어요(썸네일·제목) 또는 안 되는 이유. 주크박스 면 아래에 카드로 떠요
  async addFromLink(text) {
    const no = (msg, sub) => popup({ kind: "no", msg, sub });
    const id = parseYouTubeId(text);
    if (!id) {
      no(
        "유튜브 링크가 아니에요",
        "youtube.com 이나 youtu.be 주소를 붙여 넣어 주세요",
      );
      return;
    }
    const today = nightKeyOf();
    if (Store.countBy(today, this.me) >= CONFIG.MAX_TRACKS_PER_NIGHT) {
      no(
        "오늘 넣을 수 있는 곡을 다 넣었어요",
        `한 사람이 하룻밤에 ${CONFIG.MAX_TRACKS_PER_NIGHT}곡까지 넣을 수 있어요`,
      );
      return;
    }
    if (
      (Store.night(today) || { tracks: [] }).tracks.some((t) => t.id === id)
    ) {
      no("이미 오늘 밤 판에 있는 곡이에요");
      return;
    }
    if (this.checking) return;
    const img = new Image();
    img.src = `https://img.youtube.com/vi/${id}/mqdefault.jpg`;
    this.checking = true;
    popup({
      kind: "wait",
      msg: "재생되는 영상인지 보고 있어요",
      img,
      stay: true,
    });
    const r = await Player.probe(id);
    this.checking = false;
    if (r === "blocked") {
      no(
        "유튜브 밖에서 재생이 막힌 영상이에요",
        "같은 곡의 라이브나 가사 영상 링크로 넣어 주세요",
      );
      return;
    }
    if (r === "gone") {
      no("재생할 수 없는 영상이에요");
      return;
    }
    const track = {
      id,
      title: "제목 불러오는 중",
      by: this.me,
      from: today,
      at: Date.now(),
      pending: true,
    };
    Store.addTrack(today, track);
    this.refresh();
    this.turnTo(this.keys.indexOf(today));
    popup({ kind: "ok", msg: "오늘 밤 판에 실었어요", track, img });
    Sfx.add();
    try {
      const res = await fetch(
        `https://noembed.com/embed?url=${encodeURIComponent("https://www.youtube.com/watch?v=" + id)}`,
      );
      const j = await res.json();
      if (j.title) {
        track.title = j.title;
        delete track.pending;
        Store.save();
      }
    } catch (e) {}
  },
};
function toast(msg) {
  App.toastMsg = msg;
  App.toastAt = millis();
}
function popup(o) {
  App.pop = { ...o, at: millis() };
}
// 곡 넣기 카드: 아래에서 올라왔다가 몇 초 뒤 내려감
//  [썸네일 | 라벨(작게)        ]
//  [       | 제목(본문, 두 줄까지)]
//  [       | 넣은 사람 · 남은 곡(작게)]
function drawPopup() {
  const p = App.pop;
  if (!p || App.page === "who") return;
  const life = p.stay ? 1e9 : p.kind === "ok" ? 3800 : 3200,
    age = millis() - p.at;
  if (age > life + 400) {
    App.pop = null;
    return;
  }
  const e =
    easeIO(constrain(age / 260, 0, 1)) *
    (1 - easeIO(constrain((age - life) / 400, 0, 1)));
  const T = type(),
    P = T.P,
    B = App.L.B,
    lhL = T.L * 1.28,
    pad = Math.round(T.L * 0.85);
  const no = p.kind === "no",
    bg = no ? INK : PAPER,
    fg = no ? PAPER : INK,
    sub = no ? "#A9A6A0" : MUTE;
  const cw = Math.min(B.w - P * 2, 500),
    x = B.x + (B.w - cw) / 2;
  // 내용
  const left =
    CONFIG.MAX_TRACKS_PER_NIGHT - Store.countBy(nightKeyOf(), App.me);
  const label =
    p.kind === "ok"
      ? "오늘 밤 판에 실렸어요"
      : p.kind === "wait"
        ? "링크 확인 중"
        : "넣지 못했어요";
  const main = p.kind === "ok" ? p.track.title : p.msg;
  const small =
    p.kind === "ok"
      ? `${p.track.by}  ·  오늘 남은 곡 ${left}`
      : p.kind === "wait"
        ? "·".repeat((Math.floor(age / 300) % 3) + 1)
        : p.sub || "";
  // 크기: 썸네일은 카드 왼쪽에 위아래로 꽉 차게 (16:9)
  const thW = p.img && !no ? Math.round(cw * 0.34) : 0;
  const tx = x + thW + pad,
    tw2 = x + cw - pad - tx;
  const mainLines = Math.min(2, linesOf(main, tw2, T.L));
  const textH = 12 * 1.75 + mainLines * lhL + (small ? 13 * 1.5 : 0);
  const ch = Math.max(Math.round((thW * 9) / 16), Math.round(textH + pad * 2));
  const y = height - P - ch + (1 - e) * (ch + P * 2);
  const c = drawingContext;
  c.save();
  c.globalAlpha *= e;
  block(x, y, cw, ch, bg);
  if (thW) {
    block(x, y, thW, ch, "#E6E3DC");
    if (p.img.complete && p.img.naturalWidth) {
      // 칸 비율에 맞게 가운데를 잘라서
      const iw = p.img.naturalWidth,
        ih = p.img.naturalHeight,
        r = Math.max(thW / iw, ch / ih),
        sw = thW / r,
        sh = ch / r;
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
  const words = String(s).split(/(\s+)/);
  let n = 1,
    cur = "";
  for (const wd of words) {
    const t = cur + wd;
    if (tw(t.trim(), size) > w && cur.trim()) {
      n++;
      cur = wd.trimStart();
    } else cur = t;
  }
  return n;
}
// 판 고르기 화면에서 판을 고르면 동전 하나를 씀
function playFront(idx = 0) {
  Sfx.select();
  if (App.page === "pick") App.credit = Math.max(0, (App.credit || 0) - 1);
  App.loadRecord(App.frontKey(), idx);
  App.go("home");
}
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
  ctx: null,
  out: null,
  init() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.out = this.ctx.createGain();
    this.out.gain.value = CONFIG.SFX_VOLUME;
    this.out.connect(this.ctx.destination);
  },
  ok() {
    return this.ctx && this.ctx.state === "running" && CONFIG.SFX_VOLUME > 0;
  },
  // 짧은 금속음: 주파수 몇 개를 겹쳐 빠르게 사라지게
  ping(t, freqs, dur, gain) {
    const c = this.ctx;
    for (const f of freqs) {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(this.out);
      o.start(t);
      o.stop(t + dur + 0.02);
    }
  },
  // 짧은 잡음 (나무·플라스틱이 부딪히는 소리)
  knock(t, freq, dur, gain, q = 2) {
    const c = this.ctx,
      n = Math.floor(c.sampleRate * dur),
      buf = c.createBuffer(1, n, c.sampleRate),
      d = buf.getChannelData(0);
    for (let i = 0; i < n; i++)
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = buf;
    f.type = "bandpass";
    f.frequency.value = freq;
    f.Q.value = q;
    g.gain.value = gain;
    s.connect(f);
    f.connect(g);
    g.connect(this.out);
    s.start(t);
  },
  coin() {
    if (!this.ok()) return;
    const t = this.ctx.currentTime;
    this.ping(t, [2350, 3520, 5100], 0.35, 0.18); // 구멍에 닿는 '칭'
    [0.16, 0.27, 0.35, 0.41].forEach((dt, i) => {
      // 안에서 떨어지며 구르는 소리
      this.ping(t + dt, [1700 - i * 180, 2600 - i * 200], 0.08, 0.07 / (i + 1));
      this.knock(t + dt, 2400, 0.04, 0.25 / (i + 1), 4);
    });
    this.knock(t + 0.5, 180, 0.12, 0.5, 1); // 바닥에 '툭'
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
    this.knock(t, 260, 0.14, 0.7, 1.5); // 기계가 '철'
    this.knock(t + 0.09, 900, 0.07, 0.45, 3); //        '컥'
    this.knock(t + 0.75, 3000, 0.02, 0.2, 2); // 바늘이 판에 닿는 '틱'
    const c = this.ctx; // 판 위 잡음 '지직' 1초
    for (let k = 0; k < 14; k++)
      this.knock(
        t + 0.8 + Math.random() * 1.0,
        3500 + Math.random() * 2500,
        0.006,
        0.12 * Math.random(),
        6,
      );
  },
  like() {
    if (this.ok()) this.ping(this.ctx.currentTime, [1568, 2352], 0.6, 0.12);
  },
  add() {
    if (!this.ok()) return;
    const t = this.ctx.currentTime;
    this.ping(t, [1318], 0.25, 0.1);
    this.ping(t + 0.11, [1975], 0.4, 0.1);
  },
};

// ═══════════════════════════════════════════════════════════
//  p5
// ═══════════════════════════════════════════════════════════
function setup() {
  ["pointerdown", "keydown"].forEach((ev) =>
    window.addEventListener(ev, () => Sfx.init(), { capture: true }),
  );
  createCanvas(windowWidth, windowHeight);
  pixelDensity(Math.min(2, displayDensity()));
  window.addEventListener("error", (e) => (App.err = e.message));
  window.addEventListener(
    "unhandledrejection",
    (e) => (App.err = String((e.reason && e.reason.message) || e.reason)),
  );
  let vol = null;
  try {
    vol = localStorage.getItem("yajak-vol");
  } catch (e) {}
  if (vol !== null) App.volume = Number(vol);
  Store.load();
  App.refresh();
  App.rot = App.target = App.count() - 1; // 오늘 밤 판이 맨 위
  // 처음엔 누구인지부터. 주소에 ?me=K가 있으면 바로 주크박스로
  const q = new URLSearchParams(location.search).get("me");
  if (q && CONFIG.FRIENDS.includes(q)) {
    App.me = q;
    App.page = "home";
    App.whoT = 0;
  }

  Player.init();
  makePaper();
  if (location.protocol === "file:")
    App.err = "http:// 주소(Live Server)로 열어야 유튜브가 재생돼요";

  // 손은 판 고르는 화면에서만
  Hand.on("swipe", (dir) => {
    if (canPick()) App.turn(-dir);
  }); // 손을 오른쪽으로 쓸면 판도 오른쪽으로
  Hand.on("pinchStart", () => {
    if (canPick() && App.zoom > 0.9) playFront();
  }); // 엄지·검지로 집기 = 맨 위 판 고르기
  Hand.on("like", () => {
    if (App.page !== "who") App.like();
  });
  window.addEventListener(
    "wheel",
    (e) => {
      if (App.page !== "home" && !canPick()) return;
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(d) > 6 && millis() - (App.lastWheel || 0) > 110) {
        App.lastWheel = millis();
        App.turn(d > 0 ? 1 : -1);
      }
    },
    { passive: true },
  );
  window.addEventListener("keydown", (e) => {
    if (App.page === "who") return;
    if (App.page === "archive" || App.page === "liner") {
      if (e.key === "Escape")
        App.go(App.page === "liner" ? App.linerFrom || "home" : "home");
      return;
    }
    const turnOk = App.page === "home" || canPick();
    if (e.key === "ArrowLeft" && turnOk) App.turn(-1);
    if (e.key === "ArrowRight" && turnOk) App.turn(1);
    if (e.key === "Enter") {
      if (App.page === "pick") {
        if (canPick()) playFront();
      } else App.go("pick");
    }
    if (e.key === "Escape") App.go("home");
    if (e.key === " ") {
      App.togglePause();
      e.preventDefault();
    }
  });
  document.addEventListener("paste", (e) => {
    if (App.page !== "who")
      App.addFromLink(
        (e.clipboardData || window.clipboardData).getData("text"),
      );
  });
  if (document.fonts)
    [
      "700 16px Pretendard",
      "500 16px Pretendard",
      "400 16px Pretendard",
      "300 16px Pretendard",
      "400 12px 'IBM Plex Mono'",
    ].forEach((f) => document.fonts.load(f));
}
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  makePaper();
}

// ───────── 종이에 인쇄한 질감 ─────────
// 세 겹: 고운 입자(잉크가 종이에 스민 느낌) + 큰 얼룩(종이의 고르지 않은 결) + 하얀 점(잉크가 덜 묻은 곳)
// 한 번만 만들어서 화면 위에 얹고, 마우스는 그대로 아래로 지나감. 세기는 CONFIG.PAPER 로 조절
function makePaper() {
  const W = window.innerWidth,
    H = window.innerHeight,
    dpr = Math.min(2, window.devicePixelRatio || 1);
  const layer = (id, blend, opacity) => {
    let cv = document.getElementById(id);
    if (!cv) {
      cv = document.createElement("canvas");
      cv.id = id;
      cv.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:10;mix-blend-mode:${blend};opacity:${opacity};`;
      document.body.appendChild(cv);
    }
    cv.width = W * dpr;
    cv.height = H * dpr;
    cv.style.width = W + "px";
    cv.style.height = H + "px";
    return cv.getContext("2d");
  };
  const k = CONFIG.PAPER;
  // 고운 입자 + 큰 얼룩 → 곱하기(어둡게)
  const g = layer("paper-grain", "multiply", 1);
  const small = document.createElement("canvas");
  small.width = Math.ceil(W / 60);
  small.height = Math.ceil(H / 60);
  const sc = small.getContext("2d"),
    sd = sc.createImageData(small.width, small.height);
  for (let i = 0; i < sd.data.length; i += 4) {
    const v = 255 - Math.random() * 7 * k;
    sd.data[i] = v;
    sd.data[i + 1] = v - 2 * k;
    sd.data[i + 2] = v - 6 * k;
    sd.data[i + 3] = 255;
  }
  sc.putImageData(sd, 0, 0);
  g.imageSmoothingEnabled = true;
  g.drawImage(small, 0, 0, W * dpr, H * dpr);
  const fine = g.getImageData(0, 0, W * dpr, H * dpr),
    fd = fine.data;
  for (let i = 0; i < fd.length; i += 4) {
    const n = (Math.random() - 0.5) * 18 * k;
    fd[i] = Math.min(255, fd[i] + n);
    fd[i + 1] = Math.min(255, fd[i + 1] + n);
    fd[i + 2] = Math.min(255, fd[i + 2] + n);
  }
  g.putImageData(fine, 0, 0);
  // 하얀 점 → 밝게
  const w = layer("paper-specks", "screen", 1);
  w.clearRect(0, 0, W * dpr, H * dpr);
  const count = Math.round(W * H * 0.00035 * k);
  for (let i = 0; i < count; i++) {
    w.fillStyle = `rgba(255,255,255,${0.2 + Math.random() * 0.35})`;
    const r = (Math.random() < 0.9 ? 1 : 1.8) * dpr * 0.6;
    w.fillRect(Math.random() * W * dpr, Math.random() * H * dpr, r, r);
  }
}

function draw() {
  hits = [];
  App.recPos = [];
  App.trackPos = [];
  Hand.update(millis());
  stepMotion();
  layout();
  computeView();
  const V = App.view,
    homeLive =
      App.page === "home" &&
      App.zoom < 0.01 &&
      App.whoT < 0.15 &&
      (App.archT || 0) < 0.15 &&
      (App.linerT || 0) < 0.15;
  drawPanels(homeLive);
  // 판 고르기: 민트 면이 화면 전체로 넓어지고, 주크박스 창이 확대됨
  if (App.zoom > 0) {
    const r = lerpR(
      App.L.B,
      { x: 0, y: 0, w: width, h: height },
      easeIO(App.zoom),
    );
    block(r.x, r.y, r.w, r.h, MINT);
  }
  push();
  translate(V.tx, V.ty);
  scale(V.s);
  translate(-V.cx, -V.cy);
  drawJukebox(homeLive);
  pop();
  if (App.zoom > 0.6 && App.page === "pick" && !(App.credit > 0)) {
    push();
    noStroke();
    fill(29, 29, 31, 46 * Math.min(1, (App.zoom - 0.6) / 0.4));
    rect(0, 0, width, height);
    pop();
  } // 동전 전: 불이 꺼진 주크박스
  if (App.zoom > 0.6) drawPickOverlay(App.page === "pick");
  if (App.archT > 0)
    drawArchive(
      (1 - easeIO(App.archT)) * height,
      App.page === "archive" && App.archT === 1,
    );
  if (App.linerT > 0)
    drawLiner(
      (1 - easeIO(App.linerT)) * width,
      App.page === "liner" && App.linerT === 1,
    );
  if (App.whoT > 0.01) drawWho();
  drawCoin();
  drawToast();
  drawPopup();
  if (App.err)
    tag(App.err, width - 20, height - 40, { right: true, bg: PAPER });
  placePlayer();
  const J = App.J,
    [lx, ly] = toLocal(mouseX, mouseY);
  const overWin =
    App.page === "home" &&
    lx > J.wx &&
    lx < J.wx + J.ww &&
    ly > J.wy &&
    ly < J.wb;
  cursor(
    App.drag
      ? "grabbing"
      : hits.some((b) => inR(b, mouseX, mouseY)) || overWin
        ? HAND
        : ARROW,
  );
}

function stepMotion() {
  const n = App.count();
  App.zoom = ease(App.zoom, App.page === "pick" ? 1 : 0, 0.1);
  if (Math.abs(App.zoom - (App.page === "pick" ? 1 : 0)) < 0.002)
    App.zoom = App.page === "pick" ? 1 : 0;
  App.whoT = ease(App.whoT, App.page === "who" ? 1 : 0, 0.16);
  // 기록은 아래에서 올라오고, 속지는 오른쪽에서 들어옴
  App.archT = ease(
    App.archT || 0,
    App.page === "archive" ||
      (App.page === "liner" && App.linerFrom === "archive")
      ? 1
      : 0,
    0.14,
  );
  App.linerT = ease(App.linerT || 0, App.page === "liner" ? 1 : 0, 0.14);
  for (const k of ["archT", "linerT"]) {
    if (App[k] < 0.002) App[k] = 0;
    if (App[k] > 0.998) App[k] = 1;
  }
  if (App.whoT < 0.002) App.whoT = 0;
  if (!App.drag) App.rot = ease(App.rot, App.target, 0.15);
  // 판이 한 장 지나갈 때마다 '탁'
  const ri = Math.round(App.rot);
  if (
    App.lastRi !== undefined &&
    ri !== App.lastRi &&
    (App.page === "pick" || App.page === "home")
  )
    Sfx.flip();
  App.lastRi = ri;
  if (App.pendingPlay && millis() >= App.pendingPlay.at) {
    const p = App.pendingPlay;
    App.pendingPlay = null;
    App.playTrack(p.key, p.idx);
  }
  if (App.sounding()) App.discAngle += 0.04;
  App.armT = ease(App.armT, App.playing && !App.paused ? 1 : 0, 0.08);
  if (Math.abs(App.target) > n * 4) {
    const k = Math.floor(App.target / n) * n;
    App.target -= k;
    App.rot -= k;
  }
}

// ───────── 배치: 스위스 포스터처럼 화면 전체를 다섯 면으로 나눔 ─────────
//  ┌─────────┬───────────────┬────────────┐
//  │ A 이름   │               │ C 지금      │
//  ├─────────┤  B 주크박스    ├────────────┤
//  │ D 판 목록 │               │ E 영상·음량  │
//  └─────────┴───────────────┴────────────┘
function layout() {
  const L = App.L,
    J = App.J,
    W = width,
    H = height;
  const c0 = Math.round(W * 0.27),
    c1 = Math.round(W * 0.67),
    r0 = Math.round(H * 0.44);
  L.A = { x: 0, y: 0, w: c0, h: r0, bg: PAPER };
  L.D = { x: 0, y: r0, w: c0, h: H - r0, bg: LEMON };
  L.B = { x: c0, y: 0, w: c1 - c0, h: H, bg: MINT };
  L.C = { x: c1, y: 0, w: W - c1, h: r0, bg: NIGHT };
  L.E = { x: c1, y: r0, w: W - c1, h: H - r0, bg: PAPER };
  L.pad = type().P;
  // 주크박스는 B 안에
  const B = L.B,
    ph = B.h - L.pad * 4,
    pw = B.w - L.pad * 2;
  let h = ph,
    w = h * 0.6;
  if (w > pw) {
    w = pw;
    h = w / 0.6;
  }
  J.x = B.x + B.w / 2 - w / 2;
  J.y = B.y + (B.h - h) / 2 + L.pad * 0.5;
  J.w = w;
  J.h = h;
  J.wx = J.x + w * 0.13;
  J.ww = w * 0.74;
  J.wy = J.y + w * 0.13;
  J.wb = J.y + h * 0.64;
  J.px = J.wx;
  J.pw = J.ww;
  J.py = J.y + h * 0.68;
  J.ph = h * 0.24;
}
function computeView() {
  const J = App.J,
    e = easeIO(App.zoom),
    wh = J.wb - J.wy;
  const cx = J.wx + J.ww / 2,
    cy = J.wy + wh / 2;
  const s1 = Math.min((height * 0.94) / wh, (width * 0.5) / J.ww);
  App.view = {
    s: lerp(1, s1, e),
    cx,
    cy,
    tx: lerp(cx, width / 2, e),
    ty: lerp(cy, height / 2, e),
  };
}
function toLocal(x, y) {
  const V = App.view;
  return [(x - V.tx) / V.s + V.cx, (y - V.ty) / V.s + V.cy];
}
function toScreen(x, y) {
  const V = App.view;
  return [(x - V.cx) * V.s + V.tx, (y - V.cy) * V.s + V.ty];
}
function archShape(x, y, w, h, col) {
  const c = drawingContext,
    r = w / 2;
  c.save();
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(x, y + h);
  c.lineTo(x, y + r);
  c.arc(x + r, y + r, r, Math.PI, Math.PI * 2);
  c.lineTo(x + w, y + h);
  c.closePath();
  c.fill();
  c.restore();
}
// 글자 체계: 세 크기만. 제목(XL)은 앱 이름과 지금 나오는 곡에만, 나머지는 모두 본문(L), 잠깐 뜨는 알림·카메라 설명만 작게(S)
function type() {
  const L = constrain(Math.round(width * 0.0146), 16, 22);
  return {
    XL: Math.round(L * 1.7),
    L,
    S: 12,
    lhXL: 1.12,
    lhL: 1.34,
    P: Math.round(L * 1.15),
  };
}
// 단어 단위로 줄바꿈해서 쓰고, 쓴 높이를 돌려줌
function para(s, x, y, w, size, o = {}) {
  const lh = size * (o.lh || 1.3),
    words = String(s).split(/(\s+)/),
    lines = [];
  let cur = "";
  for (const wd of words) {
    const t = cur + wd;
    if (tw(t.trim(), size) > w && cur.trim()) {
      lines.push(cur.trim());
      cur = wd.trimStart();
    } else cur = t;
  }
  if (cur.trim()) lines.push(cur.trim());
  const out = [];
  for (const ln of lines) {
    let rest = ln;
    while (tw(rest, size) > w) {
      let i = rest.length;
      while (i > 1 && tw(rest.slice(0, i), size) > w) i--;
      out.push(rest.slice(0, i));
      rest = rest.slice(i);
    }
    out.push(rest);
  }
  const max = o.maxLines || 99,
    show = out.slice(0, max);
  if (out.length > max) show[max - 1] = fitText(show[max - 1] + "…", w, size);
  show.forEach((ln, i) => txt(ln, x, y + i * lh, { size, color: o.color }));
  return show.length * lh;
}
// 라벨: 작고 흐리게. '라벨 → 본문' 한 쌍이 정보의 기본 단위. 반환값은 라벨이 차지한 높이
function lab(s, x, y, color) {
  txt(s, x, y, { size: 12, w: 500, ls: 0.04, color: color || MUTE });
  return 12 * 1.75;
}
// 한글 이름이면 받침에 따라 '으로', 영문 이니셜이면 '로'
function euro(n) {
  const c = n.charCodeAt(n.length - 1);
  return c >= 0xac00 &&
    c <= 0xd7a3 &&
    (c - 0xac00) % 28 &&
    (c - 0xac00) % 28 !== 8
    ? `${n}으로`
    : `${n}로`;
}
function closesIn() {
  const close = new Date();
  close.setHours(CONFIG.NIGHT_ENDS_AT, 0, 0, 0);
  if (close <= new Date()) close.setDate(close.getDate() + 1);
  const left = Math.max(0, close - new Date()),
    h = Math.floor(left / 3600e3),
    m = Math.floor((left % 3600e3) / 60e3);
  return h ? `${h}시간 ${m}분` : `${m}분`;
}

function drawPanels(live) {
  const L = App.L,
    T = type(),
    P = T.P,
    today = nightKeyOf();
  L.pad = P;
  for (const k of ["A", "D", "C", "E", "B"])
    block(L[k].x, L[k].y, L[k].w, L[k].h, L[k].bg);
  const lhL = T.L * T.lhL;

  // A — 이름 / (아래) 오늘 밤 · 깨어 있는 사람 · 듣는 사람
  const A = L.A;
  tag("기록 보기 →", A.x + A.w - P, A.y + P, {
    size: 12,
    w: 500,
    ls: 0.04,
    right: true,
    fn: live ? () => App.go("archive") : null,
  });
  txt("All-Nighter\nJukebox", A.x + P, A.y + P, {
    size: T.XL,
    lh: T.lhXL,
    ls: -0.02,
  });
  const awake = uniq(
    (Store.night(today) || { tracks: [] }).tracks.map((x) => x.by),
  );
  const grp = 12 * 1.75 + lhL,
    gap = T.L * 0.7;
  let ay = A.y + A.h - P - (grp * 3 + gap * 2) + (lhL - T.L);
  ay += lab("오늘 밤", A.x + P, ay);
  txt(
    `${keyLabel(today).replace(" 밤", "")}, 새벽 5시까지 ${closesIn()}`,
    A.x + P,
    ay,
    { size: T.L },
  );
  ay += lhL + gap;
  ay += lab("깨어 있는 사람", A.x + P, ay);
  txt(awake.length ? awake.join(", ") : "아직 없어요", A.x + P, ay, {
    size: T.L,
    color: awake.length ? INK : MUTE,
  });
  ay += lhL + gap;
  ay += lab("듣는 사람", A.x + P, ay);
  txt(App.me, A.x + P, ay, { size: T.L });
  tag("바꾸기", A.x + P + tw(App.me, T.L) + T.L * 0.8, ay, {
    size: T.L,
    color: MUTE,
    fn: live ? () => App.go("who") : null,
  });

  // D — 맨 위 판: 날짜 / 넣은 사람 / 곡 목록 (번호 · 사람 · 제목, 들은 곡만 제목)
  const D = L.D,
    fk = App.frontKey(),
    tracks = fk ? Store.tracks(fk) : [],
    heard = Store.heardIds(),
    dim = "#7A7340";
  const dy = D.y + P + lab("맨 위에 있는 판", D.x + P, D.y + P, dim);
  if (fk && tracks.length)
    tag("속지 보기 →", D.x + D.w - P, D.y + P, {
      size: 12,
      w: 500,
      ls: 0.04,
      right: true,
      fn: live ? () => App.openLiner(fk, "home") : null,
    });
  txt(
    fk === today ? "오늘 밤 판" : `${keyLabel(fk || today)}의 판`,
    D.x + P,
    dy,
    { size: T.L },
  );
  txt(
    `${Store.people(fk || today).join(", ")}  ·  ${tracks.length}곡`,
    D.x + P,
    dy + lhL,
    { size: T.L, color: dim },
  );
  const ly0 = dy + lhL * 2 + T.L * 0.9,
    rows = Math.max(0, Math.floor((D.y + D.h - P - ly0) / lhL));
  const c1 = D.x + P + tw("00", T.L) + T.L * 0.9,
    c2 = c1 + Math.max(...CONFIG.FRIENDS.map((f) => tw(f, T.L))) + T.L * 0.9;
  tracks.slice(0, rows).forEach((t, i) => {
    const y = ly0 + i * lhL,
      now = App.playing && App.playing.key === fk && App.playing.idx === i,
      known = heard.has(t.id) || now;
    txt(now ? "▶" : pad2(i + 1), D.x + P, y, {
      size: T.L,
      color: now ? INK : dim,
    }); // 지금 나오는 곡은 번호 대신 ▶
    txt(t.by, c1, y, { size: T.L });
    const like = (t.likes || []).length ? `  ♥${t.likes.length}` : "";
    txt(
      fitText((known ? t.title : "· · ·") + like, D.x + D.w - P - c2, T.L),
      c2,
      y,
      { size: T.L, color: known ? INK : dim },
    );
  });
  if (tracks.length > rows && rows > 0)
    txt(`외 ${tracks.length - rows}곡`, D.x + P, ly0 + rows * lhL, {
      size: T.S,
      color: dim,
    });

  // C — 지금 나오는 곡 (남색 면, 흰 글씨)
  const C = L.C,
    cw = C.w - P * 2,
    t = App.playing && Store.tracks(App.playing.key)[App.playing.idx],
    soft = "#A9B0E6";
  const cy0 = C.y + P + lab("지금 나오는 곡", C.x + P, C.y + P, soft);
  if (t) {
    const th = para(t.title, C.x + P, cy0, cw, T.XL, {
      color: PAPER,
      maxLines: 3,
      lh: T.lhXL,
    });
    txt(
      `${t.by}  ·  ${keyLabel(t.from || App.playing.key)}  ·  ${App.playing.idx + 1}/${Store.tracks(App.playing.key).length}`,
      C.x + P,
      cy0 + th + T.L * 0.3,
      { size: T.L, color: soft },
    );
  } else txt("—", C.x + P, cy0, { size: T.XL, color: soft });
  const by = C.y + C.h - P - T.L;
  if (t) {
    let bx = C.x + P;
    const gap = T.L * 1.2,
      o = { size: T.L, color: PAPER, hover: LEMON };
    if (App.blocked)
      bx +=
        tag("유튜브에서 듣기 ↗", bx, by, {
          ...o,
          color: LEMON,
          fn: live ? () => App.openOnYouTube() : null,
        }) + gap;
    else {
      bx +=
        tag(App.sounding() ? "일시정지" : "재생", bx, by, {
          ...o,
          fn: live ? () => App.togglePause() : null,
        }) + gap;
      bx +=
        tag("다음 곡", bx, by, {
          ...o,
          fn: live ? () => App.nextTrack() : null,
        }) + gap;
    }
    const liked = (t.likes || []).includes(App.me),
      lk = (t.likes || []).length;
    if (t.by !== App.me)
      tag(liked ? `좋아요 ♥${lk}` : "좋아요", bx, by, {
        ...o,
        color: liked ? LEMON : PAPER,
        fn: live && !liked ? () => App.like() : null,
      });
    else if (lk)
      txt(`♥ ${t.likes.join(", ")}`, bx, by, { size: T.L, color: LEMON });
    if (
      !App.sounding() &&
      !App.paused &&
      !App.blocked &&
      navigator.userActivation &&
      !navigator.userActivation.hasBeenActive
    )
      txt("소리를 내려면 ‘재생’을 한 번 눌러 주세요", C.x + P, by - lhL, {
        size: T.S,
        color: LEMON,
      });
  }

  // E — 영상 / 아래 두 칸: 왼쪽 음량 · 남은 곡 · 곡 넣기, 오른쪽 카메라
  const E = L.E,
    ew = E.w - P * 2,
    colGap = T.L,
    colW = (ew - colGap) / 2;
  const grpE = 12 * 1.75 + lhL,
    below = grpE * 3 + T.L * 0.6 * 2; // 아래 칸 높이
  let vh = Math.round((ew * 9) / 16);
  vh = Math.min(vh, E.h - P * 2 - T.L - below);
  const vw = Math.round((vh * 16) / 9);
  block(E.x + P, E.y + P, vw, vh, "#E6E3DC");
  App.L.yt = { x: E.x + P, y: E.y + P, w: vw, h: vh };
  const top2 = E.y + P + vh + T.L,
    lx = E.x + P,
    rx = lx + colW + colGap;
  // 왼쪽: 음량
  let ey = top2 + lab("음량", lx, top2);
  const vl = colW - T.L * 2.4,
    k = lx + (App.volume / 100) * vl,
    vy = ey + T.L * 0.55;
  block(lx, vy, vl, 1, LINE);
  block(lx, vy, k - lx, 1, INK);
  block(k - 4, vy - 4, 8, 9, INK);
  txt(String(App.volume), lx + vl + T.L * 0.6, ey, { size: T.L, color: MUTE });
  if (live)
    addHit(
      { x: lx - 8, y: vy - 12, w: vl + 16, h: 24 },
      () => {},
      (mx) => App.setVolume(((mx - lx) / vl) * 100),
    );
  ey += lhL + T.L * 0.6;
  // 왼쪽: 남은 곡 (동전)
  const cl = CONFIG.MAX_TRACKS_PER_NIGHT - Store.countBy(today, App.me),
    dot = T.L * 0.55;
  ey += lab("오늘 넣을 수 있는 곡", lx, ey);
  for (let i = 0; i < CONFIG.MAX_TRACKS_PER_NIGHT; i++) {
    push();
    noStroke();
    fill(i < cl ? TANG : "#D8D4CB");
    circle(lx + dot / 2 + i * dot * 1.7, ey + T.L * 0.55, dot);
    pop();
  }
  txt(`${cl}곡`, lx + CONFIG.MAX_TRACKS_PER_NIGHT * dot * 1.7 + T.L * 0.3, ey, {
    size: T.L,
  });
  ey += lhL + T.L * 0.6;
  // 왼쪽: 곡 넣기
  ey += lab("곡 넣기", lx, ey);
  txt("유튜브 링크를 ⌘V", lx, ey, { size: T.L });
  // 오른쪽: 카메라 (자기 칸 안에서만)
  const camY = top2 + lab("카메라", rx, top2),
    camH = Math.min(below - 12 * 1.75, colW * 0.75),
    camW = camH / 0.75;
  if (Hand.camOn) {
    block(rx, camY, camW, camH, INK);
    drawCamera(rx, camY, camW, camH);
    const offX = rx + tw("카메라", 12, false, false, 0.04, 500) + 12;
    const offW = tag("끄기", offX, top2, {
      size: 12,
      w: 500,
      ls: 0.04,
      color: INK,
      fn: live ? () => App.toggleCam() : null,
    });
    const hot = Hand.flash.type === "like" && millis() - Hand.flash.at < 900;
    if (
      E.x + E.w - P - tw("엄지 척 = 좋아요", 12, false, false, 0.04, 500) >
      offX + offW + 16
    )
      // 자리가 있을 때만
      txt("엄지 척 = 좋아요", E.x + E.w - P, top2, {
        size: 12,
        w: 500,
        ls: 0.04,
        align: RIGHT,
        color: hot ? TANG : MUTE,
      });
  } else {
    block(rx, camY, camW, camH, "#E6E3DC");
    const r = { x: rx, y: camY, w: camW, h: camH },
      ov = live && inR(r, mouseX, mouseY);
    txt("켜기", rx + camW / 2, camY + camH / 2, {
      size: T.L,
      align: CENTER,
      valign: CENTER,
      color: ov ? TANG : INK,
    });
    if (live) addHit(r, () => App.toggleCam());
  }

  // B — 판 고르기
  if (live)
    tag("판 고르기 →", L.B.x + P, L.B.y + P, {
      size: T.L,
      fn: () => App.go("pick"),
    });
}

// 누구: 다섯 사람이 다섯 개의 색 기둥. 이름은 위에서 같은 높이에
function drawWho() {
  const y0 = -(1 - easeIO(App.whoT)) * height,
    n = CONFIG.FRIENDS.length,
    cw = width / n,
    T = type(),
    P = T.P;
  CONFIG.FRIENDS.forEach((name, i) => {
    const r = { x: i * cw, y: y0, w: cw + 1, h: height },
      ov = App.page === "who" && inR(r, mouseX, mouseY);
    block(r.x, r.y, r.w, r.h, ov ? INK : FRIEND_COL[name]);
    txt(name, r.x + P, y0 + P, {
      size: T.XL * 1.6,
      color: ov ? PAPER : INK,
      lh: 1,
    });
    if (i === 0)
      txt("누가 듣나요?", r.x + P, y0 + height - P - T.L, {
        size: T.L,
        color: ov ? PAPER : INK,
      });
    if (App.page === "who") addHit(r, () => App.setMe(name));
  });
}

// 판 고르기 화면 위: 돌아가기 · 맨 위 판 · 카메라 · 손동작 · 곡 제목
function drawPickOverlay(live) {
  const T = type(),
    P = T.P,
    lhL = T.L * T.lhL,
    fk = App.frontKey(),
    soft = "#3E6F5C";
  tag("← 돌아가기", P, P, {
    size: T.L,
    fn: live ? () => App.go("home") : null,
  });
  if (fk) {
    txt(
      fk === nightKeyOf() ? "오늘 밤 판" : `${keyLabel(fk)}의 판`,
      P,
      P + lhL * 2,
      { size: T.L },
    );
    txt(
      `${Store.people(fk).join(", ")}  ·  ${Store.tracks(fk).length}곡`,
      P,
      P + lhL * 3,
      { size: T.L, color: soft },
    );
  }
  // 왼쪽 아래: 안내 두 줄 / '카메라 · 끄기' 라벨 줄 / 카메라 칸
  const cw = Math.min(220, width * 0.17),
    ch = cw * 0.75,
    cx = P,
    cy = height - P - ch,
    ly = cy - 12 * 1.75;
  const paid = (App.credit || 0) > 0,
    camOk = paid || Hand.camOn;
  lab("카메라", cx, ly, INK);
  tag(
    Hand.camOn ? "끄기" : "켜기",
    cx + tw("카메라", 12, false, false, 0.04, 500) + 12,
    ly,
    {
      size: 12,
      w: 500,
      ls: 0.04,
      color: camOk ? INK : "#7FB8A2",
      fn: live && camOk ? () => App.toggleCam() : null,
    },
  );
  block(cx, cy, cw, ch, Hand.camOn ? INK : "#E6E3DC");
  if (Hand.camOn) drawCamera(cx, cy, cw, ch);
  else {
    const r = { x: cx, y: cy, w: cw, h: ch };
    if (paid) {
      txt("켜기", cx + cw / 2, cy + ch / 2, {
        size: T.L,
        align: CENTER,
        valign: CENTER,
        color: live && inR(r, mouseX, mouseY) ? TANG : INK,
      });
      if (live) addHit(r, () => App.toggleCam());
    } else
      txt("동전을 넣으면\n켤 수 있어요", cx + cw / 2, cy + ch / 2 - 10, {
        size: 12,
        w: 500,
        ls: 0.04,
        lh: 1.6,
        align: CENTER,
        valign: CENTER,
        color: MUTE,
      });
  }
  const F2 = Hand.flash,
    hot = (t) => F2.type === t && millis() - F2.at < 700,
    sl = T.S * 1.6,
    hc = paid && Hand.camOn ? INK : soft;
  // 손동작 두 가지 (카메라 칸 너비 안에서)
  txt("펴서 쓸기 — 판 돌리기", cx, ly - sl * 2 - 4, {
    size: T.S,
    color: hot("swipe") ? TANG : hc,
  });
  txt("집기 — 맨 위 판 듣기", cx, ly - sl - 4, { size: T.S, color: hc });
  // 오른쪽: 동전 넣는 곳 (넣으면 구멍에 불이 들어오고 남은 동전 수가 보임)
  const sp = coinSpot();
  if (sp) {
    const pl = sp.plate;
    block(pl.x, pl.y, pl.w, pl.h, PAPER);
    block(
      pl.x + pl.w / 2 - pl.w * 0.08,
      pl.y + pl.h * 0.18,
      pl.w * 0.16,
      pl.h * 0.42,
      App.coin.held && App.coin.over ? TANG : paid ? LEMON : INK,
    );
    txt(
      paid ? `동전 ${App.credit}` : "동전 넣는 곳",
      pl.x + pl.w / 2,
      pl.y + pl.h * 0.74,
      { size: 12, w: 500, ls: 0.04, align: CENTER, color: INK },
    );
    if (paid)
      txt("판을 골라요", pl.x + pl.w / 2, pl.y + pl.h * 0.74 + 12 * 1.6, {
        size: 12,
        w: 500,
        ls: 0.04,
        align: CENTER,
        color: MUTE,
      });
  }
  if (!live || !paid) return; // 동전을 넣기 전엔 판·곡을 누를 수 없음
  const s = App.view.s;
  for (const p of App.trackPos) {
    const [x, y] = toScreen(p.x, p.y),
      d = p.d * s,
      r = { x: x - d / 2, y: y - d / 2, w: d, h: d };
    if (inR(r, mouseX, mouseY))
      tag(
        `${p.t.by}  ${p.known ? fitText(p.t.title, 280, T.L) : "· · ·"}`,
        x - d / 2,
        y - d / 2 - T.L * 1.9,
        { size: T.L, bg: PAPER },
      );
    addHit(r, () => playFront(p.j));
  }
  for (const it of App.recPos) {
    const [x, y] = toScreen(it.x, it.y),
      d = it.d * s;
    addHit({ x: x - d / 2, y: y - d / 2, w: d, h: d }, () =>
      it.key === App.frontKey() ? playFront() : App.turnTo(it.i),
    );
  }
}
// ═══════════════════════════════════════════════════════════
//  동전 — 주크박스는 동전을 넣어야 노래가 나옴
//  주크박스 화면: 민트 면 오른쪽 위의 동전을 스피커 판의 구멍으로
//  판 고르기 화면: 오른쪽 아래 동전을 '동전 넣는 곳'으로. 넣으면 맨 위 판이 재생됨
//  마우스로 끌어도, 카메라를 켜고 엄지·검지로 집어 옮겨도 됨
// ═══════════════════════════════════════════════════════════
function coinSpot() {
  const T = type(),
    P = T.P,
    d = Math.round(T.L * 2.6);
  if (App.page === "pick" && App.zoom > 0.98) {
    const pw = Math.round(T.L * 4),
      ph = Math.round(T.L * 7.5),
      plate = { x: width - P - pw, y: height / 2 - ph / 2, w: pw, h: ph };
    const paid = (App.credit || 0) > 0;
    return {
      d,
      home: { x: width - P - pw / 2, y: height - P - d / 2 - T.L },
      slot: {
        x: plate.x - 16,
        y: plate.y - 16,
        w: pw + 32,
        h: ph + 32,
        cx: plate.x + pw / 2,
        cy: plate.y + ph * 0.18,
      },
      plate,
      caption: paid ? "" : "동전을 넣으면\n판을 돌리고 고를 수 있어요",
      hide: paid,
    };
  }
  return null;
}
function drawCoin() {
  const sp = coinSpot(),
    C = App.coin;
  if (!sp) {
    C.held = null;
    C.x = null;
    return;
  }
  if (C.x == null) {
    C.x = sp.home.x;
    C.y = sp.home.y;
  }
  if (sp.hide && !C.ins) {
    C.held = null;
    return;
  } // 동전이 들어가 있는 동안엔 새 동전을 숨김
  const live = !C.ins;
  if (C.ins) {
    // 구멍으로 쏙: 내려가며 납작해짐
    const t = constrain((millis() - C.ins.t0) / 420, 0, 1);
    C.x = lerp(C.ins.x, sp.slot.cx, t);
    C.y = lerp(C.ins.y, sp.slot.cy + sp.d * 0.2, t);
    if (t >= 1 && !C.ins.done) {
      C.ins.done = true;
      C.ins.fn();
    }
    if (millis() - C.ins.t0 > 900) {
      C.ins = null;
      C.x = sp.home.x;
      C.y = sp.home.y + sp.d;
      C.pop = millis();
    }
  } else if (C.held === "mouse") {
    C.x = mouseX;
    C.y = mouseY;
  } else if (C.held === "hand" && Hand.ptr) {
    C.x = ease(C.x, Hand.ptr.x, 0.4);
    C.y = ease(C.y, Hand.ptr.y, 0.4);
  } else {
    C.x = ease(C.x, sp.home.x, 0.2);
    C.y = ease(C.y, sp.home.y, 0.2);
  }
  C.over = !!C.held && inR(sp.slot, C.x, C.y);
  // 그리기: 레몬색 동전, 안쪽 테 한 겹, 가운데 'YJ'
  const t = C.ins ? constrain((millis() - C.ins.t0) / 420, 0, 1) : 0,
    sq = C.ins ? Math.max(0.08, 1 - t) : 1,
    lift = C.held ? 1.08 : 1;
  const d = sp.d * lift;
  push();
  noStroke();
  if (C.held) {
    fill(0, 0, 0, 30);
    ellipse(C.x + 4, C.y + 6, d * sq, d);
  }
  fill("#E8C43A");
  ellipse(C.x, C.y, d * sq, d);
  fill(LEMON);
  ellipse(C.x, C.y, d * 0.8 * sq, d * 0.8);
  pop();
  if (sq > 0.5)
    txt(App.me, C.x, C.y + 1, {
      size: Math.round(d * 0.28), // 동전에는 듣는 사람의 이니셜
      w: 700,
      ls: 0.02,
      align: CENTER,
      valign: CENTER,
      color: "#8A6D12",
    });
  if (!C.held && !C.ins && sp.caption)
    txt(sp.caption, sp.home.x - sp.d / 2 - 12, sp.home.y - 12 * 0.8, {
      size: 12,
      w: 500,
      ls: 0.04,
      lh: 1.6,
      align: RIGHT,
      valign: CENTER,
      color: INK,
    });
  // 손으로 집고 있을 땐 손 위치 표시
  if (
    Hand.camOn &&
    Hand.ptr &&
    Hand.ptr.on &&
    !C.ins &&
    (App.credit || 0) > 0
  ) {
    push();
    noFill();
    stroke(INK);
    strokeWeight(1.5);
    circle(Hand.ptr.x, Hand.ptr.y, Hand.pinch ? 14 : 26);
    pop();
  }
  // 마우스로 집기
  if (live && !C.held)
    addHit(
      { x: C.x - d / 2, y: C.y - d / 2, w: d, h: d },
      () => {},
      () => {
        App.coin.held = "mouse";
      },
    );
}
function dropCoin(x, y) {
  const sp = coinSpot(),
    C = App.coin;
  C.held = null;
  if (!sp || !inR(sp.slot, x, y)) return; // 구멍 밖이면 제자리로 굴러감
  Sfx.coin(); // 놓는 순간 '칭' — 구멍으로 떨어지는 애니메이션과 맞춤
  C.ins = {
    t0: millis(),
    x,
    y,
    fn: () => {
      App.credit = (App.credit || 0) + 1;
    },
  };
}

function drawToast() {
  if (millis() - App.toastAt > 2400) return;
  const C = App.L.C,
    T = type(),
    P = T.P;
  txt(App.toastMsg, C.x + C.w - P, C.y + P, {
    size: T.S,
    color: App.zoom > 0.5 ? INK : LEMON,
    align: RIGHT,
  });
}

function drawJukebox(live) {
  const J = App.J,
    w = J.w,
    h = J.h;
  block(J.x + w * 0.06, J.y + h * 0.92, w * 0.88, h * 0.05, INK); // 받침
  archShape(J.x, J.y, w, h * 0.92, TANG); // 몸통
  const c = drawingContext,
    wh = J.wb - J.wy;
  c.save();
  c.beginPath();
  c.moveTo(J.wx, J.wb);
  c.lineTo(J.wx, J.wy + J.ww / 2);
  c.arc(J.wx + J.ww / 2, J.wy + J.ww / 2, J.ww / 2, Math.PI, Math.PI * 2);
  c.lineTo(J.wx + J.ww, J.wb);
  c.closePath();
  c.clip();
  block(J.wx, J.wy, J.ww, wh, NIGHT); // 창: 밤하늘
  push();
  noStroke();
  fill(255, 255, 255, 140); // 작은 별 몇 개
  const sr = rng(11);
  for (let k = 0; k < 18; k++)
    circle(J.wx + sr() * J.ww, J.wy + sr() * wh * 0.62, 1 + sr() * 1.6);
  pop();
  // 바닥: 안쪽으로 좁아지는 검정 면 (책 표지의 복도처럼)
  push();
  noStroke();
  fill(DEEP);
  const fy = J.wb - wh * 0.3,
    cx = J.wx + J.ww / 2;
  quad(J.wx, J.wb, J.wx + J.ww, J.wb, cx + J.ww * 0.2, fy, cx - J.ww * 0.2, fy);
  pop();
  drawWindow(live);
  c.restore();
  drawSpeaker();
}

// 창 안: 판들이 아치를 따라 늘어섬. 안쪽 흰 점은 맨 위 판의 곡, 바닥에 턴테이블
function drawWindow(live) {
  const J = App.J,
    n = App.count();
  if (!n) return;
  const wh = J.wb - J.wy,
    cx = J.wx + J.ww / 2,
    base = J.wy + wh * 0.6;
  const V = Math.min(n % 2 ? n : n - 1, 15),
    dA = (PI - 0.1) / (V - 1);
  const d0 = Math.min(J.ww * 0.08, wh * 0.07);
  const Rx = J.ww / 2 - d0 * 0.8,
    Ry = base - J.wy - d0 * 0.8;
  const items = [];
  for (let i = 0; i < n; i++) {
    let rel = i - App.rot;
    rel = ((((rel + n / 2) % n) + n) % n) - n / 2;
    if (Math.abs(rel) > (V - 1) / 2 + 0.4) continue;
    const a = -HALF_PI + rel * dA,
      near = Math.max(0, 1 - Math.abs(rel));
    items.push({
      i,
      key: App.keys[i],
      x: cx + Rx * Math.cos(a),
      y: base + Ry * Math.sin(a) + near * d0 * 0.5,
      d: d0 * (1 + 0.8 * near),
      near,
    });
  }
  items.sort((a, b) => a.near - b.near);
  for (const it of items) {
    drawDisc(it.x, it.y, it.d, it.key, -HALF_PI);
    App.recPos.push(it);
  }
  // 안쪽: 맨 위 판의 곡 (흰 점, 지금 나오는 곡은 연두, 막힌 곡은 회색)
  const fk = App.frontKey(),
    tracks = Store.tracks(fk),
    heard = Store.heardIds();
  const Rx2 = Rx * 0.64,
    Ry2 = Ry * 0.62,
    m = tracks.length,
    span = Math.min(PI - 0.7, m * 0.26),
    t0 = d0 * 0.55;
  tracks.forEach((t, j) => {
    const a = -HALF_PI + (m > 1 ? -span / 2 + (j * span) / (m - 1) : 0);
    const x = cx + Rx2 * Math.cos(a),
      y = base + Ry2 * Math.sin(a);
    const now = App.playing && App.playing.key === fk && App.playing.idx === j;
    push();
    noStroke();
    fill(now ? LEMON : t.blocked ? "#5A63A8" : PAPER);
    circle(x, y, t0);
    pop();
    App.trackPos.push({ j, x, y, d: t0, t, known: heard.has(t.id) || now });
  });
  // 턴테이블 + 흰 막대 톤암
  const tx = cx,
    ty = J.wb - wh * 0.14,
    D = Math.min(wh * 0.2, J.ww * 0.28);
  push();
  noStroke();
  fill("#2E3570");
  ellipse(tx, ty, D * 1.12, D * 1.12);
  pop();
  if (App.playing) drawDisc(tx, ty, D, App.playing.key, App.discAngle);
  const piv = { x: tx + D * 0.82, y: ty - D * 0.5 },
    ang = lerp(HALF_PI * 0.98, HALF_PI + 0.62, App.armT),
    len = D * 0.9;
  push();
  stroke(PAPER);
  strokeWeight(Math.max(2, D * 0.045));
  strokeCap(SQUARE);
  line(piv.x, piv.y, piv.x + Math.cos(ang) * len, piv.y + Math.sin(ang) * len);
  pop();
  if (live) addHit({ x: J.wx, y: J.wy, w: J.ww, h: wh }, () => App.go("pick")); // 창을 누르면 확대
}
// 흰 스피커 판: 작은 네모 격자 + 동전(오늘 밤 넣을 수 있는 곡) + 동전 구멍
function drawSpeaker() {
  const J = App.J,
    today = nightKeyOf(),
    left = CONFIG.MAX_TRACKS_PER_NIGHT - Store.countBy(today, App.me);
  block(J.px, J.py, J.pw, J.ph, "#FBFAF7");
  const s = J.pw / 13,
    q = s * 0.26;
  push();
  noStroke();
  fill(GREY);
  for (let yy = J.py + s * 1.6; yy < J.py + J.ph - s * 0.6; yy += s * 0.7)
    for (let xx = J.px + s * 0.9; xx < J.px + J.pw - s * 0.6; xx += s * 0.7)
      rect(xx - q / 2, yy - q / 2, q, q);
  pop();
}
function drawDisc(x, y, d, key, ang) {
  const col = colorsOf(key);
  push();
  noStroke();
  fill("#0A0C22");
  circle(x, y, d);
  if (!Store.tracks(key).length) {
    fill(PAPER);
    circle(x, y, d * 0.4);
    pop();
    return;
  }
  fill(col.base);
  circle(x, y, d * 0.4);
  fill(col.second);
  arc(x, y, d * 0.4, d * 0.4, ang, ang + PI, PIE);
  fill(BG);
  circle(x, y, Math.max(2, d * 0.035));
  pop();
}

function drawCamera(x, y, w, h) {
  const c = drawingContext;
  push();
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  // 영상 대신 남색 판 + 옅은 격자 (손이 화면 어디쯤 있는지 가늠할 수 있게)
  if (CONFIG.SHOW_VIDEO && Hand.video) {
    push();
    translate(x + w, y);
    scale(-1, 1);
    image(Hand.video, 0, 0, w, h);
    pop();
  } else {
    block(x, y, w, h, NIGHT);
    push();
    noStroke();
    fill(255, 255, 255, 40);
    const g = w / 8;
    for (let gx = x + g / 2; gx < x + w; gx += g)
      for (let gy = y + g / 2; gy < y + h; gy += g) circle(gx, gy, 1.6);
    pop();
  }
  const hd = Hand.hands[0];
  if (!(hd && hd.keypoints && hd.keypoints.length >= 21) && Hand.video)
    txt("손을 카메라 앞에 보여 주세요", x + w / 2, y + h / 2, {
      size: 11,
      w: 500,
      align: CENTER,
      valign: CENTER,
      color: "#A9B0E6",
    });
  if (hd && hd.keypoints && hd.keypoints.length >= 21) {
    const sx = w / VW,
      sy = h / VH,
      kp = hd.keypoints;
    stroke(255);
    strokeWeight(1.6);
    strokeCap(ROUND);
    for (const chn of [
      [0, 1, 2, 3, 4],
      [0, 5, 6, 7, 8],
      [9, 10, 11, 12],
      [13, 14, 15, 16],
      [0, 17, 18, 19, 20],
      [5, 9, 13, 17],
    ])
      for (let i = 1; i < chn.length; i++)
        line(
          x + kp[chn[i - 1]].x * sx,
          y + kp[chn[i - 1]].y * sy,
          x + kp[chn[i]].x * sx,
          y + kp[chn[i]].y * sy,
        );
    noStroke();
    fill(255);
    for (const k of kp) circle(x + k.x * sx, y + k.y * sy, 4);
    // 손바닥 가운데 + 주먹을 쥐는 동안 차오르는 고리
    const p = Hand.palmOf(kp),
      px = x + p.x * sx,
      py = y + p.y * sy,
      g = Hand.grabProgress();
    fill(
      Hand.shape === "open"
        ? MINT
        : Hand.shape === "fist"
          ? TANG
          : Hand.shape === "thumb"
            ? LEMON
            : GREY,
    );
    circle(px, py, 10);
    const th = Hand.thumbProgress();
    if (th > 0) {
      noFill();
      stroke(LEMON);
      strokeWeight(3);
      arc(px, py, 30, 30, -HALF_PI, -HALF_PI + TWO_PI * th);
    }
    if (g > 0) {
      noFill();
      stroke(TANG);
      strokeWeight(3);
      arc(px, py, 30, 30, -HALF_PI, -HALF_PI + TWO_PI * g);
    }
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
function monthOf(key) {
  const [y, m] = key.split("-").map(Number);
  return { y, m };
}
function daysIn(y, m) {
  return new Date(y, m, 0).getDate();
}
function keyOfDay(y, m, d) {
  return `${y}-${pad2(m)}-${pad2(d)}`;
}
function shiftMonth(ym, k) {
  const t = new Date(ym.y, ym.m - 1 + k, 1);
  return { y: t.getFullYear(), m: t.getMonth() + 1 };
}

function drawArchive(oy, live) {
  const T = type(),
    P = T.P,
    W = width,
    H = height;
  const ym = App.archMonth || monthOf(nightKeyOf()),
    n = daysIn(ym.y, ym.m),
    half = Math.ceil(n / 2);
  const rows = half + 1,
    rh = H / rows,
    seam = W / 2,
    today = nightKeyOf();
  const numS = Math.round(rh * 0.74),
    small = Math.min(T.L, Math.round(rh * 0.36));
  const c = drawingContext;
  c.save();
  c.translate(0, oy);
  block(0, 0, W, H, PAPER);
  for (let d = 1; d <= n; d++) {
    const col = d <= half ? 0 : 1,
      r = col ? d - half - 1 : d - 1,
      x = col ? seam : 0,
      y = r * rh;
    const key = keyOfDay(ym.y, ym.m, d),
      tracks = Store.night(key)
        ? Store.tracks(key)
        : key === today
          ? Store.tracks(key)
          : [];
    const has = tracks.length > 0,
      rc = has ? colorsOf(key) : null,
      isToday = key === today;
    const area = { x, y: y + oy, w: W / 2, h: rh },
      ov = live && has && inR(area, mouseX, mouseY);
    block(
      x,
      y,
      W / 2,
      rh + 0.5,
      ov ? INK : has ? rc.base : r % 2 ? "#EBE8E1" : PAPER,
    );
    const fg = ov ? PAPER : INK,
      soft = ov ? "#B9B6AE" : has ? "rgba(29,29,31,0.55)" : "#B5B1A8";
    // 날짜 숫자: 가운데 이음매에 붙여서
    const wd = WEEK[new Date(ym.y, ym.m - 1, d).getDay()];
    if (col === 0)
      txt(String(d), seam - P * 0.6, y + rh / 2 + numS * 0.04, {
        size: numS,
        w: 300,
        ls: -0.04,
        align: RIGHT,
        valign: CENTER,
        color: has || isToday ? fg : soft,
      });
    else
      txt(String(d), seam + P * 0.6, y + rh / 2 + numS * 0.04, {
        size: numS,
        w: 300,
        ls: -0.04,
        valign: CENTER,
        color: has || isToday ? fg : soft,
      });
    // 바깥쪽: 요일 · 깨어 있던 사람 · 곡 수
    const people = has
      ? uniq(
          tracks
            .filter((t) => !t.again && (t.from === key || !t.from))
            .map((t) => t.by),
        )
      : [];
    const who = people.length
      ? people.join(", ")
      : has
        ? "요즘 곡을 섞은 판"
        : "";
    const line = has ? `${who}  ·  ${tracks.length}곡` : "";
    const ox = col === 0 ? P : W - P,
      al = col === 0 ? LEFT : RIGHT;
    txt(wd === "일" || wd === "토" ? `${wd}요일` : wd, ox, y + rh / 2, {
      size: 12,
      w: 500,
      ls: 0.04,
      valign: CENTER,
      align: al,
      color: wd === "일" ? (has ? fg : TANG) : soft,
    });
    const lx = col === 0 ? P + 12 * 4.2 : W - P - 12 * 4.2;
    if (line)
      txt(
        fitText(line, W / 2 - P * 2 - 12 * 4.2 - numS * 1.6, small),
        lx,
        y + rh / 2,
        { size: small, valign: CENTER, align: al, color: fg },
      );
    if (isToday)
      txt(
        "오늘 밤",
        col === 0
          ? seam -
              P * 0.6 -
              tw(String(d), numS, false, false, -0.04, 300) -
              P * 0.6
          : seam +
              P * 0.6 +
              tw(String(d), numS, false, false, -0.04, 300) +
              P * 0.6,
        y + rh / 2,
        {
          size: 12,
          w: 500,
          ls: 0.04,
          valign: CENTER,
          align: col === 0 ? RIGHT : LEFT,
          color: ov ? LEMON : has ? INK : TANG,
        },
      );
    if (live && has) addHit(area, () => App.openLiner(key, "archive"));
  }
  // 맨 아래 줄 (오른쪽 칸이 비면 그 줄도 이어서 씀)
  const fy = (rows - 1) * rh;
  block(0, fy, W, H - fy, INK);
  const nights = [],
    counts = {};
  let songs = 0;
  for (let d = 1; d <= n; d++) {
    const k = keyOfDay(ym.y, ym.m, d),
      nt = Store.night(k);
    if (nt && nt.tracks.length) {
      nights.push(k);
      songs += nt.tracks.length;
      nt.tracks.forEach((t) => (counts[t.by] = (counts[t.by] || 0) + 1));
    }
  }
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  txt(`${ym.y}년 ${ym.m}월`, P, fy + rh / 2, {
    size: Math.min(T.XL, rh * 0.5),
    w: 500,
    valign: CENTER,
    color: PAPER,
  });
  const sumX =
    P +
    tw(
      `${ym.y}년 ${ym.m}월`,
      Math.min(T.XL, rh * 0.5),
      false,
      false,
      undefined,
      500,
    ) +
    P;
  txt(
    nights.length
      ? `같이 새운 밤 ${nights.length}  ·  곡 ${songs}${top ? `  ·  가장 많이 넣은 사람 ${top[0]}` : ""}`
      : "이 달에는 아직 판이 없어요",
    sumX,
    fy + rh / 2,
    { size: small, valign: CENTER, color: "#B9B6AE" },
  );
  const ny = fy + rh / 2 - small * 0.65;
  let rx = W - P;
  const nxt = shiftMonth(ym, 1),
    nowM = monthOf(nightKeyOf()),
    canNext = nxt.y * 12 + nxt.m <= nowM.y * 12 + nowM.m;
  if (canNext)
    rx -=
      tag(`${nxt.m}월 →`, rx, ny, {
        size: small,
        right: true,
        color: PAPER,
        hover: LEMON,
        fn: live ? () => (App.archMonth = nxt) : null,
      }) +
      P * 0.8;
  const prv = shiftMonth(ym, -1);
  rx -=
    tag(`← ${prv.m}월`, rx, ny, {
      size: small,
      right: true,
      color: PAPER,
      hover: LEMON,
      fn: live ? () => (App.archMonth = prv) : null,
    }) +
    P * 1.6;
  tag("주크박스로", rx, ny, {
    size: small,
    right: true,
    color: "#B9B6AE",
    hover: LEMON,
    fn: live ? () => App.go("home") : null,
  });
  c.restore();
}

// ═══════════════════════════════════════════════════════════
//  판 속지 — 레코드 한 장을 꺼내 본 모습
//  왼쪽: 앞면 커버(글자 없이 색만) + 뒤에서 미끄러져 나오는 색 레코드
//  레코드 라벨: 가장자리를 따라 도는 글자, 아래쪽엔 곡마다 색 점 하나
//  오른쪽: 뒷면(A면/B면 곡 목록 · 작은 글씨 · 바코드)
// ═══════════════════════════════════════════════════════════
const RING = [TANG, MINT, CORAL, LEMON, SKY, LILAC, NIGHT];
const KNUM = [
  "",
  "한",
  "두",
  "세",
  "네",
  "다섯",
  "여섯",
  "일곱",
  "여덟",
  "아홉",
  "열",
];
const countWord = (n) => (n <= 10 ? `${KNUM[n]} 곡` : `${n}곡`);
const peopleWord = (n) =>
  n <= 10 ? `${KNUM[n] === "한" ? "한" : KNUM[n]} 사람` : `${n}명`;

// 한 줄을 정해진 너비에 꽉 차게 (글자 사이를 벌려서)
// 띄어쓰기가 있으면 단어 사이를, 한 단어면 글자 사이를 벌림
function justLine(s, x, y, w, size, o = {}) {
  const words = s.split(" ").filter(Boolean),
    wt = o.w || 500;
  if (words.length > 1) {
    const ws = words.map((wd) => tw(wd, size, false, false, -0.02, wt)),
      gap = (w - ws.reduce((a, b) => a + b, 0)) / (words.length - 1);
    let xx = x;
    words.forEach((wd, i) => {
      txt(wd, xx, y, { size, w: wt, ls: -0.02, color: o.color, lh: 1 });
      xx += ws[i] + gap;
    });
    return;
  }
  const chars = [...s],
    nat = tw(s, size, false, false, -0.02, wt),
    extra = chars.length > 1 ? (w - nat) / (chars.length - 1) : 0;
  txt(s, x, y, {
    size,
    w: wt,
    ls: -0.02 + extra / size,
    color: o.color,
    lh: 1,
  });
}
// 원을 따라 도는 글자 (가운데 각도 a0에서 시작해 시계 방향)
function arcText(s, cx, cy, r, a0, size, color) {
  const c = drawingContext;
  let a = a0;
  for (const ch of s) {
    const w = tw(ch, size, false, false, 0, 600) + size * 0.12,
      da = w / r;
    c.save();
    c.translate(cx + Math.cos(a + da / 2) * r, cy + Math.sin(a + da / 2) * r);
    c.rotate(a + da / 2 + Math.PI / 2);
    txt(ch, 0, 0, {
      size,
      w: 600,
      ls: 0,
      align: CENTER,
      valign: CENTER,
      color,
    });
    c.restore();
    a += da;
  }
  return a - a0;
}
function catalogOf(key) {
  return `YJK-${pad2(colorsOf(key).vol).padStart(3, "0")}`;
}

function drawLiner(ox, live) {
  const key = App.linerKey;
  if (!key) return;
  const T = type(),
    P = T.P,
    W = width,
    H = height,
    lhL = T.L * T.lhL;
  const tracks = Store.tracks(key),
    heard = Store.heardIds(),
    rc = colorsOf(key),
    n = tracks.length;
  const people = Store.people(key),
    today = key === nightKeyOf();
  const own = tracks
    .filter((t) => t.at && (t.from === key || !t.from))
    .map((t) => t.at)
    .sort((a, b) => a - b);
  const c = drawingContext;
  c.save();
  c.translate(ox, 0);
  block(0, 0, W, H, "#1F1F21"); // 레코드를 올려 둔 검은 책상
  // 위: 돌아가기 · 듣기
  tag(App.linerFrom === "archive" ? "← 기록" : "← 주크박스", P, P, {
    size: T.L,
    color: "#CFCBC2",
    hover: LEMON,
    fn: live ? () => App.go(App.linerFrom || "home") : null,
  });
  tag("이 판 듣기 →", W - P, P, {
    size: T.L,
    right: true,
    color: PAPER,
    hover: LEMON,
    fn: live
      ? () => {
          App.turnTo(App.keys.indexOf(key));
          App.loadRecord(key, 0);
          App.go("home");
        }
      : null,
  });

  // 크기: 앞면 + 반쯤 나온 레코드 + 간격 + 뒷면
  const gap = P * 1.6,
    top = P * 2 + T.L,
    S = Math.floor(Math.min((W - P * 2 - gap) / 2.5, H - top - P * 1.5));
  const x0 = (W - (S * 2.5 + gap)) / 2,
    y0 = top + (H - top - P - S) / 2,
    bx = x0 + S * 1.5 + gap;
  const slide = easeIO(
    constrain((millis() - (App.linerAt || 0) - 200) / 1100, 0, 1),
  );
  App.vinylA =
    (App.vinylA || 0) +
    (App.playing && App.playing.key === key && App.sounding() ? 0.012 : 0.003);

  // ── 레코드 (앞면 뒤에서 미끄러져 나옴)
  const d = S * 0.96,
    vx = x0 + S / 2 + S * 0.52 * slide,
    vy = y0 + S / 2;
  push();
  noStroke();
  fill(rc.second);
  circle(vx, vy, d);
  for (let k = 0; k < 9; k++) {
    fill(0, 0, 0, k % 2 ? 10 : 18);
    const rr = d * (0.94 - k * 0.055);
    circle(vx, vy, rr);
    fill(rc.second);
    circle(vx, vy, rr - 2);
  }
  // 빛 반사 두 줄기
  c.save();
  c.translate(vx, vy);
  c.rotate(-0.6);
  fill(255, 255, 255, 16);
  arc(0, 0, d * 0.9, d * 0.9, -0.18, 0.18, PIE);
  arc(0, 0, d * 0.9, d * 0.9, PI - 0.18, PI + 0.18, PIE);
  fill(rc.second);
  circle(0, 0, d * 0.42);
  c.restore();
  // 라벨: 종이색 원. 가장자리 글자 · 곡마다 색 점 · 가운데 구멍
  const lr = d * 0.2;
  c.save();
  c.translate(vx, vy);
  c.rotate(App.vinylA);
  fill(PAPER);
  circle(0, 0, lr * 2);
  const ring = `ALL-NIGHTER JUKEBOX  ·  ${today ? "오늘 밤" : keyLabel(key)}  ·  ${catalogOf(key)}`;
  const ls = Math.max(7, lr * 0.11),
    span =
      (tw(ring, ls, false, false, 0, 600) + ring.length * ls * 0.12) /
      (lr * 0.82);
  arcText(ring, 0, 0, lr * 0.82, -HALF_PI - span / 2, ls, INK);
  const pd = lr * 0.17,
    dotR = lr * 0.62;
  tracks.forEach((t, i) => {
    const a =
      HALF_PI + (n > 1 ? (i - (n - 1) / 2) * Math.min(0.42, 2.4 / (n - 1)) : 0);
    const now = App.playing && App.playing.key === key && App.playing.idx === i;
    fill(RING[i % RING.length]);
    circle(Math.cos(a) * dotR, Math.sin(a) * dotR, now ? pd * 1.5 : pd);
  });
  txt(`SIDE A`, 0, -lr * 0.32, {
    size: Math.max(6, lr * 0.09),
    w: 600,
    ls: 0.1,
    align: CENTER,
    valign: CENTER,
    color: INK,
  });
  txt(`${n}곡 · ${people.join(" ")}`, 0, lr * 0.26, {
    size: Math.max(6, lr * 0.085),
    w: 500,
    align: CENTER,
    valign: CENTER,
    color: INK,
  });
  fill("#1F1F21");
  circle(0, 0, lr * 0.14);
  c.restore();
  pop();

  // ── 앞면 커버: 글자 없이 판의 색만
  block(x0, y0, S, S, rc.base);

  // ── 뒷면: 왼쪽 이야기 · 오른쪽 A면/B면
  block(bx, y0, S, S, rc.base);
  const bp = S * 0.06,
    colW = S * 0.4,
    rx = bx + S - bp,
    fz2 = Math.max(13, Math.round(S * 0.033));
  // 곡 목록 (오른쪽 맞춤)
  const half = Math.ceil(n / 2),
    rowH = fz2 * 1.55;
  let yy = y0 + bp;
  const rowsOut = [];
  for (let i = 0; i < n; i++) {
    if (i === 0 || i === half) {
      txt(i === 0 ? "A면" : "B면", rx, yy, {
        size: 11,
        w: 600,
        ls: 0.08,
        align: RIGHT,
        color: INK,
      });
      yy += rowH;
    }
    const t = tracks[i],
      now = App.playing && App.playing.key === key && App.playing.idx === i,
      known = heard.has(t.id) || now;
    const label = `${known ? fitText(t.title, S * 0.36, fz2) : "· · ·"}  ${t.by}  ${i + 1}.`;
    const lw = tw(label, fz2),
      r = { x: rx - lw + ox, y: yy - 3, w: lw, h: rowH },
      ov = live && inR(r, mouseX, mouseY);
    txt(label, rx, yy, {
      size: fz2,
      align: RIGHT,
      color:
        ov || now
          ? rc.base === TANG
            ? PAPER
            : TANG
          : known
            ? INK
            : "rgba(29,29,31,0.55)",
    });
    if (now) txt("▶", rx - lw - fz2 * 0.9, yy, { size: fz2 * 0.8, color: INK });
    if ((t.likes || []).length)
      txt(`♥${t.likes.length}`, rx - lw - fz2 * (now ? 2.4 : 0.9), yy, {
        size: fz2 * 0.9,
        align: RIGHT,
        color: INK,
      });
    if (live)
      addHit(r, () => {
        App.turnTo(App.keys.indexOf(key));
        App.loadRecord(key, i);
        App.go("home");
      });
    yy += rowH;
    if (i === half - 1) yy += rowH * 0.4;
  }
  // 작은 글씨 · 바코드
  const fine = `넣은 사람: ${people.join(", ")}\n섞은 곳: All-Nighter Jukebox\n들어 본 곡만 제목이 보여요\n${catalogOf(key)}  ·  ${keyLabel(key)}`;
  txt(fine, rx, y0 + S - bp - 9 * 1.5 * 4 + 9 * 0.5, {
    size: 9,
    w: 500,
    ls: 0.03,
    lh: 1.5,
    align: RIGHT,
    color: INK,
  });
  const bw = S * 0.22,
    bh = S * 0.075,
    bx0 = bx + bp,
    by0 = y0 + S - bp - bh - 12;
  block(bx0 - 4, by0 - 4, bw + 8, bh + 18, PAPER);
  let h = hashOf(key) || 7,
    xx = bx0;
  push();
  noStroke();
  fill(INK);
  while (xx < bx0 + bw) {
    h = (h * 1103515245 + 12345) >>> 0;
    const w = 1 + (h % 3);
    if ((h >> 4) % 3) rect(xx, by0, w, bh);
    xx += w + 1 + ((h >> 8) % 2);
  }
  pop();
  txt(
    `8 ${String(hashOf(key) % 1e6).padStart(6, "0")} ${pad2(rc.vol)}${String(n).padStart(3, "0")}`,
    bx0 + bw / 2,
    by0 + bh + 2,
    { size: 8, w: 500, ls: 0.1, align: CENTER, color: INK },
  );
  c.restore();
}

// ───────── 마우스 ─────────
function mousePressed() {
  for (let i = hits.length - 1; i >= 0; i--)
    if (inR(hits[i], mouseX, mouseY)) {
      const h = hits[i];
      if (h.drag) {
        App.drag = h.drag;
        h.drag(mouseX);
      } else h.fn();
      return;
    }
  if (!canPick()) return;
  // 판 고르기: 빈 곳을 좌우로 끌면 판이 돌아감
  const J = App.J,
    n = App.count(),
    x0 = mouseX,
    r0 = App.rot;
  const step =
    ((J.ww / 2) * (PI - 0.1) * App.view.s) /
    (Math.min(n % 2 ? n : n - 1, 15) - 1);
  App.drag = (mx) => {
    App.rot = r0 - (mx - x0) / step;
    App.target = App.rot;
  };
  App.spinDrag = true;
}
function mouseDragged() {
  if (App.drag) App.drag(mouseX);
}
function mouseReleased() {
  if (App.coin.held === "mouse") {
    dropCoin(mouseX, mouseY);
    App.drag = null;
    return;
  }
  if (App.spinDrag) {
    App.target = Math.round(App.rot);
    App.spinDrag = false;
  }
  App.drag = null;
}

function placePlayer() {
  const w = Player.wrap,
    p = App.L.yt;
  if (!w || !p) return;
  const st = Player.stateOf(),
    on =
      !!App.playing &&
      (st === 1 || st === 2 || st === 3) &&
      App.page === "home" &&
      App.zoom < 0.3 &&
      App.whoT < 0.3 &&
      App.archT < 0.3 &&
      App.linerT < 0.3;
  if (on !== Player.shown) {
    w.classList.toggle("on", on);
    Player.shown = on;
  }
  w.style.left = `${Math.round(p.x)}px`;
  w.style.top = `${Math.round(p.y)}px`;
  w.style.width = `${Math.round(p.w)}px`;
  w.style.height = `${Math.round(p.h)}px`;
}
