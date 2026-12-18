/* Lightweight regression test for render/fetch in environments without Chromium. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const appEl={innerHTML:''},eventHandlers={},windowEvents={},storage=new Map();
const el={dataset:{}};
const ctx={console,structuredClone,URL,Intl,Date,Map,Set,crypto:require('node:crypto').webcrypto,
 localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},location:{hash:'#/board/global-news-live',protocol:'http:'},
 document:{querySelector:s=>s==='#app'?appEl:{className:'',textContent:''},documentElement:el,addEventListener:(k,fn)=>eventHandlers[k]=fn},
 matchMedia:()=>({matches:false,addEventListener(){}}),navigator:{},setTimeout,clearTimeout,
 fetch:async p=>{const file=path.join(root,p);return {ok:fs.existsSync(file),status:404,json:async()=>JSON.parse(fs.readFileSync(file,'utf8'))}},
};
ctx.window=ctx;ctx.addEventListener=(k,fn)=>windowEvents[k]=fn;ctx.scrollTo=()=>{};
vm.createContext(ctx);
for(const f of ['demo-data.js','news-feed.js','app.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{await tick();await tick();
const index=JSON.parse(fs.readFileSync(path.join(root,'news/index.json'),'utf8'));
assert.match(appEl.innerHTML,/全球新聞情報/);
if(index.days.length){
 const d=index.days[0].date;
 assert.ok(appEl.innerHTML.includes('JARVIS Daily Intelligence｜'+d));
 ctx.location.hash='#/thread/news-day-'+d;windowEvents.hashchange();await tick();await tick();
 assert.match(appEl.innerHTML,/本期核心重點/);
 assert.match(appEl.innerHTML,/資料來源/);
 assert.ok(!appEl.innerHTML.includes('id="ask-form"'));
 assert.ok(appEl.innerHTML.includes('複製追問內容'));
}
ctx.location.hash='#/thread/tri-training';windowEvents.hashchange();
assert.match(appEl.innerHTML,/耐力訓練週期/);assert.match(appEl.innerHTML,/id="ask-form"/);
ctx.location.hash='#/home';windowEvents.hashchange();assert.match(appEl.innerHTML,/今日情報/);
console.log('PASS: index + public daily edition render, private question form excluded, original demo thread and homepage intact');
})().catch(err=>{console.error(err);process.exitCode=1});
