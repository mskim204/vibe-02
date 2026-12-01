/* 하루(daily.html) 오프라인 캐시용 서비스 워커
   - daily.html은 인라인(Blob) 서비스 워커를 먼저 시도하고, 브라우저가 Blob 등록을 막으면 이 파일을 사용합니다.
   - daily.html 요청만 처리합니다(네트워크 우선, 실패 시 캐시). 사용자 데이터는 다루지 않습니다. */
const C='haru-v1',P='daily.html';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add(P)).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('haru-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin!==location.origin||!u.pathname.endsWith('/'+P))return;
  e.respondWith(fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(P,cp))}return res}).catch(()=>caches.match(P)))});
