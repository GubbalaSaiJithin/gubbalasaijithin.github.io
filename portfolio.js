'use strict';
const $=q=>document.querySelector(q);
const all=q=>[...document.querySelectorAll(q)];
const root=document.documentElement;
const theme=$('#theme');
const menu=$('#menu');
const grid=$('.list');
const cards=all('.case');
const projects=all('.project');
const filters=all('.filters button');

function themeLabel(){
 const mode=root.dataset.theme==='dark'?'light':'dark';
 theme.setAttribute('aria-label','Switch to '+mode+' mode');
 document.querySelector('meta[name=theme-color]').content=mode==='light'?'#181a19':'#fcfbf7';
}
themeLabel();
theme.onclick=()=>{
 root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
 try{localStorage.setItem('jithin-theme',root.dataset.theme)}catch{}
 themeLabel();
};
function setMenu(open){
 menu.setAttribute('aria-expanded',String(open));
 $('#navlinks').classList.toggle('open',open);
}
menu.onclick=()=>{
 const open=menu.getAttribute('aria-expanded')==='false';
 setMenu(open);
 if(open) $('#navlinks a').focus();
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){
   setMenu(false);
   menu.focus();
 }
});
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
let copyTimeout;
$('#copy').onclick=async function(){
 const email=$('.email a');
 clearTimeout(copyTimeout);
 try{
  await navigator.clipboard.writeText(email.textContent);
  this.classList.add('done');
  $('#copy-status').textContent='Email copied';
 }catch{
  const r=document.createRange();r.selectNodeContents(email);const s=window.getSelection();
  s.removeAllRanges();s.addRange(r);$('#copy-status').textContent='Email selected for copying';
 }
 copyTimeout=setTimeout(()=>{this.classList.remove('done');$('#copy-status').textContent=''},2600);
};
function filterBy(group){
 filters.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.filter===group)));
 cards.forEach(p=>p.hidden=group!=='all'&&group!==p.dataset.group);
 $('.mini').hidden=group==='time';
 $('#count').textContent=cards.filter(x=>!x.hidden).length+' projects shown';
}
filters.forEach(b=>b.onclick=()=>filterBy(b.dataset.filter));
function setView(view){
 if(view!=='list')view='grid';
 grid.classList.toggle('rows',view==='list');
 all('.views button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.view===view)));
}
all('.views button').forEach(b=>b.onclick=()=>{
 setView(b.dataset.view);try{localStorage.setItem('jithin-view',b.dataset.view)}catch{}
});
try{setView(localStorage.getItem('jithin-view'))}catch{}
const depth=$('#depth');
function showHits(){
 $('#depth-result').innerHTML=hits[depth.value].map((n,i)=>
   '<div class="bar">'+['BM25','MiniLM','Hybrid'][i]+'<span><i style="width:'+n/3+'%"></i></span><b>'+n+' / 300</b></div>'
 ).join('');
}
depth.oninput=showHits;showHits();
const stroke=(d,c='currentColor',w=1.1)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>';
const studies={
 'hybrid-search':{
   repo:'retrieval-benchmark',report:['search-report.html','Explore 300 queries'],
   lead:'A keyword search is good at matching exact terms. Embeddings can find similar ideas expressed differently. What happens when both methods vote on the same list?',
   method:'The benchmark runs BM25 and a frozen MiniLM encoder over 5,183 scientific documents. Reciprocal rank fusion combines their top 100 candidates by position. All three methods use the same 300 BEIR SciFact test queries.',
   panel:'<label for="metric">Compare search methods</label><select id="metric"><option value="recall@100">Recall at 100 results</option><option value="recall@10">Recall at 10 results</option><option value="ndcg@10">Ranking quality · nDCG@10</option><option value="mrr@10">First hit · MRR@10</option></select><output></output>',
   update(){const m=$('#metric').value;const recall=m.startsWith('recall');const bars=['bm25','minilm','rrf'].map((k,i)=>{const a=results.search[k][m];return '<div class="bar">'+['BM25','MiniLM','Hybrid'][i]+'<span><i style="width:'+100*a+'%"></i></span><b>'+(recall?(a*100).toFixed(2)+'%':a.toFixed(4))+'</b></div>'}).join('');
   $('.panel output').innerHTML=bars+'<p class="note">'+(recall?'Average share of known relevant documents recovered per query.':m==='ndcg@10'?'Rewards putting relevant papers near the top. Scores range from 0 to 1.':'Mean reciprocal rank of the first relevant paper. A miss in the first ten scores zero.')+'</p>'},
   takeaway:'Fusion retrieved more relevant papers at 100, but the result was mixed on the first page. For query 303, the first relevant paper fell from second to seventeenth. Across all queries the 95% bootstrap interval for the change in nDCG@10 included zero.',
   credit:'Derived from <a href="https://huggingface.co/datasets/BeIR/scifact">BEIR SciFact</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.'
 },
 'grid-monitor':{
   repo:'grid-monitor',report:['grid-report.html','Open dashboard'],
   lead:'A national electricity series has regular morning peaks. An alert should pick out unexpected changes without asking an analyst to review every busy hour.',
   method:'A gradient boosting model learned from 2023 consumption. Errors in 2024 set the alert threshold. Replaying all 8,760 hours of 2025 produced 104 flagged hours, grouped into 65 consecutive periods for review.',
   panel:'<label for="month">Monthly alert counts · 2025</label><select id="month">'+results.grid.map((a,i)=>'<option value="'+i+'">'+new Date(2025,i,1).toLocaleDateString('en-GB',{month:'long'})+'</option>').join('')+'</select><output></output>',
   update(){const [,model,ramp]=results.grid[$('#month').value];$('.panel output').innerHTML='<span class="big">'+model+' flagged '+(model===1?'hour':'hours')+'</span>The weekly change baseline flagged '+ramp+'. Both methods use their own 99th percentile of absolute errors from 2024.'},
   takeaway:'January accounted for 47 of the 104 alerts. The source has no incident labels, so these are leads for investigation. In a separate stress test the model detected 89.04% of simulated 3,000 MWh shifts, compared with 71.55% for the baseline.',
   credit:'Adapted from <a href="https://www.smard.de/en/datennutzung">Bundesnetzagentur | SMARD.de</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.'
 },
 triage:{
   repo:'support-ticket-triage',
   lead:'A customer who asks “Where is my card?” might need delivery help or a replacement. A support desk needs to know when to let a person decide.',
   method:'A calibrated support vector machine predicts 77 banking intents. A Flask application shows similar cases, queues uncertain messages for review and stores versioned decisions in SQLite. Overall accuracy was 88.25% on 3,080 official test queries.',
   panel:'<label for="threshold">Minimum confidence for a suggested route</label><input id="threshold" type="range" min="0" max="14" step="1" value="0"><output></output>',
   update(){const i=+$('#threshold').value;const [a,b]=results.tickets[i];const percent=(57.5+i*2.5).toFixed(1)+'%';$('#threshold').setAttribute('aria-valuetext',percent);$('.panel output').innerHTML='<strong>'+percent+' minimum confidence</strong><span class="big">'+(a/30.8).toFixed(2)+'% coverage</span>'+a.toLocaleString('en-US')+' suggestions · '+(3080-a).toLocaleString('en-US')+' for review · '+(100*b/a).toFixed(2)+'% correct among suggestions<p class="note">Replay of saved test predictions with stricter confidence cutoffs. The other review rules stay fixed.</p>'},
   takeaway:'At the original 57.5% cutoff, 2,299 of 2,411 suggested routes were correct. Raising the cutoff can make the suggestions more reliable while leaving more cases for reviewers.',
   credit:'Derived from <a href="https://github.com/PolyAI-LDN/task-specific-datasets">BANKING77, Casanueva et al., PolyAI</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.'
 },
 evidence:{
   repo:'document-evidence-assistant',
   lead:'A document search can find a passage containing the right words and still miss the answer. The assistant shows where a passage came from and checks for missing evidence before generating text locally.',
   method:'A Flask API retrieves passages from text and PDF files using word and character TF-IDF. A separate command-line tool checks term coverage, then runs a pretrained FLAN-T5 model on the CPU when enough terms match.',
   panel:'<label for="example">Recorded examples from the local model pipeline</label><select id="example">'+results.docs.map((x,i)=>'<option value="'+i+'">'+['Forecasting metric','SQL query','Outside the collection','Misleading keyword match'][i]+'</option>').join('')+'</select><output></output>',
   update(){const eg=results.docs[$('#example').value];$('.panel output').innerHTML='<p><b>'+eg.q+'</b></p>'+eg.a+'<p class="note">'+(eg.s?'Retrieved source · '+eg.s:'The evidence check stopped generation.')+'</p>'},
   takeaway:'The expected source appeared in the top three for all 12 answerable development questions. Search also returned matches for two of four unanswerable questions. The coverage check helps in the examples above, but can miss paraphrases or allow unsupported answers.',
   credit:'Eight project sample documents · <a href="https://huggingface.co/google/flan-t5-small">Google FLAN-T5 small</a>.'
 },
 forecast:{
   repo:'hourly-demand-forecasting',
   lead:'A bike operator deciding how many rentals to expect next hour has a useful baseline already. How many bikes went out at the same time last week?',
   method:'The model uses gradient boosting with past rental counts and rolling features. The data stays in time order. Each forecast uses the latest observed hour. SQL summaries and an HTML report make errors easy to inspect.',
   panel:'<label for="day">First seven complete test days · Washington, DC</label><select id="day">'+Object.keys(results.bike).map(k=>'<option>'+k+'</option>').join('')+'</select><output></output>',
   update(){const a=results.bike[$('#day').value],mx=Math.max(...a.flat());const err=i=>(a.reduce((n,x)=>n+Math.abs(x[0]-x[i]),0)/24).toFixed(1);
   const plot=i=>a.map((x,j)=>(j?'L':'M')+(10+20*j)+' '+(140-x[i]*130/mx)).join(' ');
   $('.panel output').innerHTML='<svg class="plot" viewBox="0 0 480 175" role="img" aria-label="Hourly rentals and two forecasts on the selected date">'+stroke('M10 140h460','var(--rule)')+stroke(plot(2),'var(--muted)',1.55).replace('<path','<path stroke-dasharray="5 6"')+stroke(plot(1),'var(--accent)',3)+stroke(plot(0),'var(--ink)',2.5)+'<g fill="currentColor" font-size="17"><text x="10" y="165">00:00</text><text x="222" y="165">12:00</text><text x="427" y="165">23:00</text></g></svg><p class="note">Solid · observed &nbsp; <strong>Red · forecast</strong> &nbsp; Dashed · prior week</p>Mean absolute error for this day was '+err(1)+' rentals per hour for the model and '+err(2)+' for the weekly baseline.'},
   takeaway:'Across 2,543 test hours the average absolute error was 29.14 rentals per hour versus 66.43 for the weekly baseline. This evaluation covers rolling one-hour predictions. Forecasting a whole day ahead would require a different test.',
   credit:'Adapted from <a href="https://archive.ics.uci.edu/dataset/275/bike+sharing+dataset">Fanaee-T, UCI Bike Sharing</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.'
 }
};
const dlg=$('dialog');
let returnLink=null;
const originTitle=document.title;
const session=String(Date.now());
function sync(){
 const id=location.hash.slice(1);
 if(!Object.hasOwn(studies,id)){
   if(dlg.open)dlg.close();
   document.title=originTitle;
   return;
 }
 const s=studies[id];
 const card=projects.find(p=>p.hash===location.hash);
 if(card.closest('.case').hidden)filterBy('all');
 if(returnLink?.hash!==location.hash)returnLink=card;
 const title=card.querySelector('.title').textContent;
 document.title=title+' · Sai Jithin Gubbala';
 $('dialog article').innerHTML='<h2 id="case-name">'+title+'</h2><p>'+s.lead+'</p><div class="actions">'+(s.report?'<a class="primary" href="'+s.report[0]+'">'+s.report[1]+'</a>':'')+'<a href="https://github.com/GubbalaSaiJithin/'+s.repo+'">View on GitHub</a></div><h3>How it works</h3><p>'+s.method+'</p><div class="panel">'+s.panel+'</div><h3>What the results show</h3><p>'+s.takeaway+'</p><p class="credit">'+s.credit+'</p>';
 $('.panel').oninput=s.update;s.update();
 if(!dlg.open)dlg.showModal();
 dlg.scrollTop=0;
}
function closeStudy(){
 if(history.state?.study===session) history.back();
 else {history.replaceState(null,'','#work');sync()}
}
all('[data-slug]').forEach(p=>{
 p.href='#'+p.dataset.slug;
 p.setAttribute('aria-haspopup','dialog');
 p.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();returnLink=p;history.pushState({study:session},'',p.hash);sync();
 });
});
dlg.addEventListener('cancel',e=>{e.preventDefault();closeStudy()});
dlg.addEventListener('close',()=>{
 if(!returnLink||returnLink.closest('.case').hidden)return;
 returnLink.focus({preventScroll:true});
 const box=returnLink.getBoundingClientRect();
 if(box.top<0||box.bottom>innerHeight)returnLink.scrollIntoView({block:'center',behavior:'instant'});
});
dlg.addEventListener('click',e=>{if(e.target===dlg){
 const r=dlg.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeStudy();
}});
$('#close').onclick=closeStudy;
window.addEventListener('hashchange',sync);
root.classList.add('js');
sync();
