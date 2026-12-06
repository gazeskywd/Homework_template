// ─────────────────────────────────────────────────────────────
//  Firebase 설정
//  Firebase 콘솔 → ⚙ 프로젝트 설정 → '내 앱'의 웹 앱 → 'SDK 설정 및 구성' → '구성(Config)'
//  에 나오는 값을 아래 { } 안에 그대로 붙여 넣어요.
//
//  null 그대로 두면 지금처럼 이 브라우저에만 저장돼요 (Firebase 없이도 앱은 돌아가요).
//  apiKey는 비밀번호가 아니라 '이 프로젝트 주소'예요. 공개돼도 괜찮고, 막는 건 데이터베이스 규칙이 해요.
// ─────────────────────────────────────────────────────────────
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyDZJDbNiyrACXv9CSfqCZ8Xn0uB2S5pQw4",
  authDomain: "all-nighter-jukebox-19049.firebaseapp.com",
  databaseURL: "https://all-nighter-jukebox-19049-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "all-nighter-jukebox-19049",
  storageBucket: "all-nighter-jukebox-19049.firebasestorage.app",
  messagingSenderId: "1087447085157",
  appId: "1:1087447085157:web:9d2d657a88a423eebad68c"
};

/* 붙여 넣은 모양 예시 (값은 사람마다 달라요)
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSy...",
  authDomain: "all-nighter-jukebox.firebaseapp.com",
  databaseURL: "https://all-nighter-jukebox-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "all-nighter-jukebox",
  storageBucket: "all-nighter-jukebox.firebasestorage.app",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abc123def456",
};
*/

// 데이터베이스가 완전히 비어 있을 때, 보여 주기용 지난 밤들(가짜 기록)을 한 번 채울까요?
// 발표용이면 true, 친구들과 진짜로 쓸 거면 false
window.FIREBASE_SEED_DEMO = true;
