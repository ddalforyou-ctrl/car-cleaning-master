/* 카크리닝마스터 홈페이지 서비스 워커
 * - 설치형 웹앱(PWA) 등록 요건 충족용 최소 서비스 워커
 * - 캐시는 사용하지 않고 모든 요청을 네트워크로 그대로 통과시킴 (영상·이미지 용량 문제 없음)
 */
self.addEventListener('install', function (event) {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', function (event) {
  // 네트워크 우선 pass-through: respondWith로 가로채지 않아 브라우저 기본 요청 처리를 그대로 사용
  // (동영상 Range 요청·외부 CDN 요청도 영향 없음)
  return;
});
