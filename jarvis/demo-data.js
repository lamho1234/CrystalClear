/* Fictional examples exclusively for the public UI demo. No live reports or personal data. */
window.JARVIS_DEMO = {
  schemaVersion: 1,
  boards: [
    {id:'triathlon',name:'三鐵訓練',icon:'🏊',description:'訓練分析、比賽策略、裝備與恢復',agent:'Triathlon Coach',schedule:'示範：每日 / 每週',instruction:'分析訓練負荷、恢復及訓練計劃；以可靠資料及運動員回饋為依據。',enabled:true,lastRun:'2026-12-18T07:30:00+08:00'},
    {id:'hk-news',name:'香港新聞',icon:'📰',description:'公共政策、經濟與社會的重要發展',agent:'HK News Analyst',schedule:'示範：每日',instruction:'優先官方及原始資料，分辨已確認事實與分析，避免重複新聞。',enabled:true,lastRun:'2026-12-18T09:00:00+08:00'},
    {id:'stocks',name:'股票市場',icon:'📈',description:'市場動態、公司研究與投資風險',agent:'Stock Analyst',schedule:'示範：交易日',instruction:'追蹤公開財務資料及市場消息；標明資訊日期、風險與不確定性。',enabled:true,lastRun:'2026-12-18T08:00:00+08:00'}
  ],
  threads:[
    {id:'tri-training',boardId:'triathlon',title:'耐力訓練週期｜持續追蹤',type:'tracking',tags:['訓練','恢復'],importance:4,entries:[
      {id:'tri-e1',type:'research',date:'2026-12-18T07:30:00+08:00',title:'本週訓練負荷及恢復分析',summary:'以示範數據呈現有氧課、強度課及恢復安排。',body:'本週示範報告：訓練以穩定有氧為主，安排適度強度及恢復。下列數值完全虛構，只用於展示報告如何呈現。\n\n下週方向：根據真實訓練紀錄及主觀疲勞調整，不應將示範數據作為訓練處方。',metrics:[{label:'總訓練時間',value:'7.5',unit:'小時'},{label:'示範疲勞程度',value:'4',unit:'/10'},{label:'游泳',value:'1.5',unit:'小時'}],chart:{title:'每項運動時間（模擬，小時）',labels:['游泳','單車','跑步','肌力'],values:[1.5,3.5,2,0.5]},table:{columns:['項目','時間','重點'],rows:[['游泳','1.5 h','技術'],['單車','3.5 h','有氧'],['跑步','2 h','輕鬆'],['肌力','0.5 h','穩定性']]},sources:[]},
      {id:'tri-e2',type:'analysis',date:'2026-12-17T18:00:00+08:00',title:'恢復與訓練安排：示範分析',summary:'如何根據疲勞、睡眠及運動時間調整課表。',body:'此為介面示範，並非根據任何真實運動員資料生成。可於頂部提交下一次希望 AI 研究的問題。',sources:[]}]},
    {id:'hk-daily',boardId:'hk-news',title:'香港重要資訊｜每日追蹤',type:'tracking',tags:['政策','經濟'],importance:4,entries:[{id:'hk-e1',type:'research',date:'2026-12-18T09:00:00+08:00',title:'今日政策與公共資訊：展示格式',summary:'展示如何整理重大發展、影響及來源。',body:'此為虛構的報告格式示例，不包含真實新聞。正式 Agent 將先核實政府公告及原始資料，再整理重點、影響與待追蹤事項。',sources:[]},{id:'hk-e2',type:'research',date:'2026-12-17T09:00:00+08:00',title:'昨日摘要（示範）',summary:'較舊更新預設收合。',body:'示範歷史更新。',sources:[]}]},
    {id:'stock-daily',boardId:'stocks',title:'市場觀察｜每日研究',type:'tracking',tags:['市場','風險'],importance:3,entries:[{id:'stock-e1',type:'analysis',date:'2026-12-18T08:00:00+08:00',title:'市場觀察：研究報告示例',summary:'以虛構指數展示變化及風險分析。',body:'這些指數及數字純屬示例，不代表任何真實證券或市場價格。正式研究將標註原始來源、日期及風險。',metrics:[{label:'模擬指數 A',value:'102.8',unit:'點'},{label:'模擬指數 B',value:'98.4',unit:'點'}],chart:{title:'模擬指數 A 五日走勢（點）',labels:['一','二','三','四','五'],values:[99,100,98,101,102.8]},sources:[]}]},
    {id:'tri-swim',boardId:'triathlon',title:'游泳技術｜專題研究',type:'tracking',tags:['游泳','技術'],importance:3,entries:[{id:'sw-e1',type:'analysis',date:'2026-12-17T16:00:00+08:00',title:'技術練習研究方向',summary:'示範如何追蹤換氣、划水及節奏問題。',body:'長期帖將累積各項技術研究和用戶追問。此為模擬內容。',sources:[]}]},
    {id:'hk-event',boardId:'hk-news',title:'獨立事件｜政策比較範例',type:'event',tags:['政策'],importance:3,entries:[{id:'event-e1',type:'news',date:'2026-12-17T12:00:00+08:00',title:'重大事件的獨立發帖示例',summary:'示範如何呈現事件背景及後續追蹤。',body:'模擬獨立事件帖，並非實際政策新聞。',sources:[]}]},
    {id:'stock-company',boardId:'stocks',title:'公司研究｜財報追蹤範例',type:'tracking',tags:['公司','財報'],importance:3,entries:[{id:'company-e1',type:'analysis',date:'2026-12-16T08:00:00+08:00',title:'財報重點及研究清單',summary:'示範企業收入、利潤及現金流追蹤。',body:'正式研究會以企業公布的財報為準。此處沒有真實公司價格或投資建議。',sources:[]}]}
  ],
  questions:[{id:'demo-q1',threadId:'tri-training',entryId:null,text:'下週訓練應該留意哪些恢復指標？（示範）',status:'pending',revision:1,createdAt:'2026-12-18T10:00:00+08:00'}, {id:'demo-q2',threadId:'stock-company',entryId:'company-e1',text:'下次財報應重點追蹤哪些指標？（示範）',status:'pending',revision:1,createdAt:'2026-12-18T09:30:00+08:00'}, {id:'demo-q3',threadId:'hk-event',entryId:null,text:'可以比較事件背景及影響嗎？（示範）',status:'answered',revision:1,createdAt:'2026-12-17T10:00:00+08:00',answer:'示範回覆：正式研究將按時間線、政策範圍、受影響人士及來源逐項比較。'}],
  tags:['訓練','恢復','政策','經濟','市場','風險','游泳','技術','公司','財報'],read:[],bookmarks:[],theme:'system'
};
