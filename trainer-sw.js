/* 기초 역량 트레이너(trainer.html) 오프라인 캐시용 보조 서비스 워커
   - trainer.html은 인라인(Blob) 서비스 워커를 먼저 시도하고, 브라우저가 Blob 등록을 막으면 이 파일을 사용합니다.
   - 등록 범위(scope)를 trainer.html 페이지 하나로 한정하므로 같은 폴더의 다른 앱에는 영향을 주지 않습니다.
   - 페이지 · 매니페스트 · 아이콘만 캐시합니다(네트워크 우선, 실패 시 캐시). 사용자 훈련 데이터는 다루지 않습니다. */
const C='daily-basics-trainer-v2';
const EXTRA=['trainer.webmanifest','trainer-icon-180.png','trainer-icon-192.png','trainer-icon-512.png','trainer-icon-maskable-512.png'];
const dir=()=>new URL('./',self.registration.scope).href;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all([c.add(self.registration.scope)].concat(EXTRA.map(x=>c.add(dir()+x)))).catch(()=>{})))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.indexOf('daily-basics-trainer-')===0&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);const sc=new URL(self.registration.scope);if(u.origin!==sc.origin)return;
const page=u.pathname===sc.pathname;const extra=EXTRA.some(x=>u.href.split('?')[0]===dir()+x);if(!page&&!extra)return;const key=page?sc.href:u.href.split('?')[0];
e.respondWith(fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(key,cp))}return res}).catch(()=>caches.match(key).then(m=>m||caches.match(r))))});
