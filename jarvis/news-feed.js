/* Public news only. No user data, credentials, or writes from the browser. */
(() => {
'use strict';
const categories=['國際政治及地緣政治','香港及中國','美國及歐洲','全球經濟及金融市場','銀行、金融科技及支付','AI、科技及網絡安全','商業及企業動態','科學、醫療及健康','體育'];
const editions={'08:00':'Morning Brief','12:00':'Midday Update','18:00':'Evening Brief','23:00':'Night Digest'};
const statuses=['突發','持續發展','分析','一般'];
const confidence=['官方確認','多方來源確認','單一來源','未經證實傳聞'];
const BOARD='global-news-live';
const check=(v,msg)=>{if(!v)throw Error('新聞資料格式錯誤：'+msg)};
const isDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(+new Date(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const validTime=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(v)&&!isNaN(Date.parse(v));
const str=(v,max=10000)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const level=v=>Number.isInteger(v)&&v>=1&&v<=5;
const url=v=>{try{return ['https:','http:'].includes(new URL(v).protocol)}catch{return false}};
const list=(v,max=100)=>Array.isArray(v)&&v.length<=max;
const unique=v=>new Set(v).size===v.length;
const localDate=t=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit'}).format(t);
const entryId=(d,s)=>'news-'+d+'-'+s.replace(':','');
const threadId=d=>'news-day-'+d;
function meta(m){check(m&&Object.hasOwn(editions,m.slot)&&validTime(m.publishedAt)&&str(m.summary,500)&&level(m.importance),'版本摘要');return m}
function validateIndex(d){check(d?.schemaVersion===1&&list(d.days,10000),'索引版本');check(unique(d.days.map(x=>x.date)),'重複日期');for(const day of d.days){check(isDate(day.date)&&list(day.editions,4)&&day.editions.length>0,'日期');day.editions.forEach(meta);check(unique(day.editions.map(x=>x.slot)),'重複時段')}return d}
function story(s){check(s&&str(s.id,100)&&/^[a-z0-9][a-z0-9-]*$/.test(s.id)&&categories.includes(s.category)&&level(s.importance)&&statuses.includes(s.status)&&confidence.includes(s.confidence)&&str(s.title,200)&&str(s.summary)&&str(s.analysis)&&str(s.watch)&&list(s.sources,20)&&s.sources.length>0,'新聞項目');for(const src of s.sources)check(str(src.name,200)&&url(src.url)&&(!src.publishedAt||validTime(src.publishedAt)),'資料來源');for(const k of ['background','development'])check(!s[k]||str(s[k]),'新聞內文');return s}
function validateDay(data,d,expected){check(data?.schemaVersion===1&&data.date===d&&list(data.editions,4),'日報');check(unique(data.editions.map(e=>e.slot)),'重複版本');for(const e of data.editions){meta(e);check(list(e.highlights,20)&&e.highlights.every(x=>str(x))&&list(e.stories,100),'新聞清單');e.stories.forEach(story);check(unique(e.stories.map(s=>s.id)),'重複事件');for(const k of ['dailyRecap','tomorrowWatch'])check(!e[k]||(list(e[k],30)&&e[k].every(x=>str(x))),'日結');check(!e.note||str(e.note,500),'備註')}if(expected){check(expected.length===data.editions.length,'索引不同步');for(const m of expected){const actual=data.editions.find(e=>e.slot===m.slot);check(actual&&actual.publishedAt===m.publishedAt&&actual.summary===m.summary&&actual.importance===m.importance,'索引不同步')}}return data}
async function request(path){const res=await fetch('./news/'+path,{cache:'no-store',credentials:'omit'});if(!res.ok)throw Error('HTTP '+res.status);return res.json()}
const loadIndex=async()=>validateIndex(await request('index.json'));
const loadDay=async(d,expected)=>{check(isDate(d),'不合法日期');return validateDay(await request(d+'.json'),d,expected)};
function thread(day,detail){return {id:threadId(day.date),boardId:BOARD,title:'JARVIS Daily Intelligence｜'+day.date,type:'tracking',tags:['公開新聞','每日情報'],importance:Math.max(...day.editions.map(m=>m.importance)),publicNews:true,newsDate:day.date,entries:day.editions.map(m=>{const report=detail?.editions.find(e=>e.slot===m.slot);return {id:entryId(day.date,m.slot),type:'news',date:m.publishedAt,title:m.slot+' '+editions[m.slot],summary:m.summary,body:report?report.stories.map(s=>[s.title,s.summary,s.analysis].join(' ')).join('\n'):'',report}})}}
window.JARVIS_NEWS={BOARD,categories,editions,statuses,confidence,loadIndex,loadDay,thread,threadId,entryId,localDate};
})();
