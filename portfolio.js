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
 document.querySelector('meta[name=theme-color]').content=mode==='light'?'#0a0c0c':'#f7f8f3';
}
themeLabel();
theme.onclick=()=>{
 root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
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
 grid.dataset.filter=group;
 $('#count').textContent=cards.filter(x=>!x.hidden).length+' projects shown';
}
filters.forEach(b=>b.onclick=()=>filterBy(b.dataset.filter));
function setView(view){
 if(view!=='list')view='grid';
 grid.classList.toggle('rows',view==='list');
 all('.views button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.view===view)));
}
all('.views button').forEach(b=>b.onclick=()=>{
 setView(b.dataset.view);try{localStorage.setItem('jithin-lab-view',b.dataset.view)}catch{}
});
try{setView(localStorage.getItem('jithin-lab-view'))}catch{}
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
   $('.panel output').innerHTML='<svg class="plot" viewBox="0 0 480 175" role="img" aria-label="Hourly rentals and two forecasts on the selected date">'+stroke('M10 140h460','var(--rule)')+stroke(plot(2),'var(--muted)',1.55).replace('<path','<path stroke-dasharray="5 6"')+stroke(plot(1),'var(--accent)',3)+stroke(plot(0),'var(--ink)',2.5)+'<g fill="currentColor" font-size="17"><text x="10" y="165">00:00</text><text x="222" y="165">12:00</text><text x="427" y="165">23:00</text></g></svg><p class="note">Solid · observed &nbsp; <strong>Green · forecast</strong> &nbsp; Dashed · prior week</p>Mean absolute error for this day was '+err(1)+' rentals per hour for the model and '+err(2)+' for the weekly baseline.'},
   takeaway:'Across 2,543 test hours the average absolute error was 29.14 rentals per hour versus 66.43 for the weekly baseline. This evaluation covers rolling one-hour predictions. Forecasting a whole day ahead would require a different test.',
   credit:'Adapted from <a href="https://archive.ics.uci.edu/dataset/275/bike+sharing+dataset">Fanaee-T, UCI Bike Sharing</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.'
 }
};

const narrative={"hybrid-search": {"question": "Will the right paper make the top three?", "lead": "An AI assistant can miss the answer if it reads only the first three results. I compared keyword search, search by meaning and a combination of both.", "decision": "I combined results by rank because the two search engines score papers on different scales. Then I checked how often each method put a relevant paper within the first three results.", "finding": "Combining both methods helped on balance, with 220 successful searches against 210 for keywords alone. But on query 303, the only relevant paper fell from second to seventeenth.", "limit": "These results cover scientific papers. I’d repeat the test on technical manuals and check whether the assistant actually answers more questions correctly.", "stats": [["5,183", "Scientific papers"], ["300", "Test queries"], ["220", "Top-three hits with hybrid search"]]}, "grid-monitor": {"question": "Do six alerts need six investigations?", "lead": "A busy morning can be perfectly normal for the electricity grid. I replayed a year of German electricity demand to find hours when usage departed from the expected pattern.", "decision": "I used 2024 forecast errors to set the alert threshold before replaying 2025. I grouped consecutive alerts so an analyst could review one stretch of unusual demand together.", "finding": "On 8 January, six consecutive hours triggered alerts. The largest gap of the year came at 05:00 UTC, when demand exceeded the forecast by 5,845 MWh. The dashboard grouped all six into one review.", "limit": "The dataset has no confirmed incident labels. I’d ask grid analysts to review flagged periods and a sample of quiet hours to check for false alarms and missed events.", "stats": [["8,760", "Hours replayed"], ["104", "Flagged hours"], ["65", "Periods to review"]]}, "triage": {"question": "When should a support ticket go to a person?", "lead": "Two customers can describe the same problem in slightly different words. I built a banking support inbox that suggests a route and flags uncertain cases for human review.", "decision": "I tuned the confidence threshold on separate examples to balance accuracy against the number of tickets reviewers would handle. The inbox also shows similar cases so reviewers can check and correct a suggestion.", "finding": "“How do I track my card?” got the correct delivery suggestion. Changing “track” to “locate” led the model to predict a new card request. Its lower confidence sent that ticket to review.", "limit": "The test used English banking questions. I’d check the policy on new, anonymised tickets and measure how often reviewers correct each type of suggestion.", "stats": [["3,080", "Test tickets"], ["2,411", "Suggested routes"], ["95.35%", "Accuracy among suggestions"]]}, "evidence": {"question": "When should a document assistant say “I don’t know”?", "lead": "A passage can share words with a question and still lack the answer. I built a local assistant that shows the source text and checks for missing evidence.", "decision": "I added a check before the model writes an answer. If too many key terms from the question are missing from the retrieved passages, the assistant stops and explains that it lacks evidence.", "finding": "An early version answered a database password question with “JOIN” because it found a page about SQL. The new check stopped that answer and still let the model explain what an INNER JOIN returns.", "limit": "The four examples are development checks. Matching words can miss paraphrases or accept irrelevant passages. I’d test unseen questions and count both unsupported answers and unnecessary refusals.", "stats": [["8", "Sample documents"], ["16", "Search test questions"], ["4", "Recorded answer checks"]]}, "forecast": {"question": "Can last week’s rush hour predict today’s bike rentals?", "lead": "I tested whether recent rental counts could improve an hourly bike forecast for Washington, DC. The simplest comparison was the same hour one week earlier.", "decision": "I kept the data in time order and restored missing hours so that a weekly comparison always looked back exactly seven days. The model used only information available before each forecast.", "finding": "At 5 pm on 18 September 2012, the previous week’s count suggested 970 rentals. The model forecast about 342. The actual count was 338.", "limit": "Each forecast uses the latest observed hour. To test whether this helps plan a full day, I’d forecast all 24 hours using only information available the night before.", "stats": [["2,543", "Test hours"], ["29.14", "Average miss in rentals per hour"], ["56.1%", "Lower error than the weekly baseline"]]}};
const dlg=$('#study'),finder=$('#finder'),field=$('.query input');
let returnLink=null;
const originTitle=document.title;
const session=String(Date.now());
const escapeText=str=>str.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function sync(){
 const id=location.hash.slice(1);
 if(!Object.hasOwn(studies,id)){
   if(dlg.open)dlg.close();
   document.title=originTitle;
   return;
 }
 if(finder.open)finder.close();
 const s=studies[id],n=narrative[id];
 const card=projects.find(p=>p.hash===location.hash);
 if(card.closest('.case').hidden)filterBy('all');
 if(returnLink?.hash!==location.hash)returnLink=card;
 const title=card.querySelector('.title').textContent;
 document.title=title+' · Sai Jithin Gubbala';
 const stats=n.stats.map(([value,label])=>'<div><dt>'+escapeText(label)+'</dt><dd>'+escapeText(value)+'</dd></div>').join('');
 const links='<div class="actions">'+(s.report?'<a class="primary" href="'+s.report[0]+'">'+s.report[1]+'</a>':'')+'<a href="https://github.com/GubbalaSaiJithin/'+s.repo+'">View on GitHub</a></div>';
 $('#study article').innerHTML='<p class="project-label">'+title+'</p><h2 id="case-name">'+escapeText(n.question)+'</h2><p>'+escapeText(n.lead)+'</p>'+links+'<dl class="stats">'+stats+'</dl><h3>How I built it</h3><p>'+escapeText(n.decision)+'</p><details><summary>Technical details</summary><p>'+s.method+'</p></details><div class="panel">'+s.panel+'</div><h3>What I found</h3><p>'+escapeText(n.finding)+'</p><details><summary>More results</summary><p>'+s.takeaway+'</p></details><h3>What I’d test next</h3><p>'+escapeText(n.limit)+'</p><p class="credit">'+s.credit+'</p>';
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
 if(box.top<92||box.bottom>innerHeight-15)returnLink.scrollIntoView({block:'center',behavior:'instant'});
});
for(const el of [finder,dlg])el.addEventListener('click',e=>{
 if(e.target!==el)return;
 const r=el.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)
   el===dlg?closeStudy():el.close();
});
$('#close').onclick=closeStudy;
const matches=all('.matches a');
const visible=()=>matches.filter(a=>!a.hidden);
function narrow(){
 const q=field.value.trim().toLowerCase().split(/\s+/);
 matches.forEach(a=>{
  const text=[a.textContent,a.dataset.search,a.dataset.target].join(' ').toLowerCase();
  a.hidden=!q.every(t=>text.includes(t));
 });
 $('#no-results').hidden=visible().length>0;
}
function openSearch(){
 if(dlg.open)return;
 setMenu(false);field.value='';narrow();finder.showModal();finder.scrollTop=0;field.focus();
}
$('#find').onclick=openSearch;
$('#finish').onclick=()=>finder.close();
field.oninput=narrow;
matches.forEach(a=>a.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
 finder.close();
 if(a.dataset.target){
   e.preventDefault();const p=projects.find(p=>p.hash===a.hash);
   p.click();
 }
}));
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
   e.preventDefault();if(finder.open)finder.close();else openSearch();
 }
 if(!finder.open)return;
 if(e.key==='Escape'){e.preventDefault();finder.close();return}
 const opts=[field,...visible()];
 if(['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();
    const nx=opts.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1);
    opts[(nx+opts.length)%opts.length].focus();
 }
 if(e.key==='Enter'&&e.target===field){e.preventDefault();visible()[0]?.click()}
});
const checkpoints=all('.navlinks a').map(link=>[link,$(link.hash)]);
const dock=$('.dock');
function showPosition(){
 const length=document.documentElement.scrollHeight-innerHeight;
 $('.progress').style.setProperty('--pos',Math.min(1,scrollY/Math.max(1,length)));
 const active=checkpoints.filter(([a,section])=>section.getBoundingClientRect().top<=innerHeight*.42).pop();
 const current=length-scrollY<6?checkpoints.at(-1):active;
 checkpoints.forEach(([a])=>{if(a===current?.[0])a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 dock.classList.toggle('low',dock.getBoundingClientRect().top>innerHeight/2);
}
window.addEventListener('scroll',showPosition,{passive:true});
window.addEventListener('resize',showPosition);
new ResizeObserver(showPosition).observe(document.body);
window.addEventListener('hashchange',sync);
root.classList.add('js');
sync();showPosition();


(() => {
  const demo = document.querySelector('.lab-demo');
  if (!demo) return;
  const find = selector => demo.querySelector(selector);
  const board = find('.lab-grid');
  const cells = Array.from(board.children);
  const queries = cells.map(cell => cell.dataset.ranks.split(' ').map(Number));
  const methods = {
    bm25: [1, 'BM25 matches keywords.'],
    minilm: [2, 'MiniLM compares meaning.'],
    rrf: [3, 'Hybrid combines both rankings.']
  };
  let method, depth, selected = queries.findIndex(row => row[0] === 303);
  const last = queries.length - 1;
  board.tabIndex = 0;
  board.setAttribute('role','slider');
  board.setAttribute('aria-label','Inspect a query. Use the arrow keys to move.');
  board.setAttribute('aria-valuemin','1');
  board.setAttribute('aria-valuemax', String(queries.length));
  function inspect(i) {
    cells[selected].classList.remove('lab-selected');
    selected = Math.max(0, Math.min(last, i));
    cells[selected].classList.add('lab-selected');
    const row = queries[selected];
    const rank = row[method];
    const query = 'Query ' + row[0];
    const result = rank ? 'First match at rank ' + rank : 'No match in the top 100';
    const hit = rank && rank <= depth;
    find('.lab-query').textContent = query;
    find('.lab-rank').textContent = result;
    board.setAttribute('aria-valuenow', String(selected+1));
    board.setAttribute('aria-valuetext', [query, result, hit ? 'hit' : 'miss'].join(', '));
  }
  function update() {
    const key = find('[name="lab-method"]:checked').value;
    method = methods[key][0];
    depth = Number(find('[name="lab-depth"]:checked').value);
    let total = 0;
    cells.forEach((cell, i) => {
      const rank = queries[i][method];
      const hit = rank > 0 && rank <= depth;
      cell.classList.toggle('lab-hit', hit);
      if (hit) total++;
    });
    find('.lab-explain').textContent = methods[key][1];
    find('.lab-count').textContent = total;
    find('.lab-score').textContent = (100*total/queries.length).toFixed(1)+'%';
    inspect(selected);
  }
  demo.addEventListener('change', update);
  board.addEventListener('keydown', event => {
    const columns = Number(getComputedStyle(board).getPropertyValue('--cols'));
    const destinations = {
      ArrowLeft: selected-1, ArrowRight: selected+1,
      ArrowUp: selected-columns, ArrowDown: selected+columns,
      Home: 0, End: last, PageUp: selected-columns, PageDown: selected+columns
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    inspect(destinations[event.key]);
  });
  function point(event) {
    const index = cells.indexOf(event.target);
    if (index >= 0 && index !== selected) inspect(index);
  }
  board.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') point(e); });
  board.addEventListener('click', point);
  find('.lab-nav button:first-child').onclick = () => inspect(selected === 0 ? last : selected-1);
  find('.lab-nav button:last-child').onclick = () => inspect(selected === last ? 0 : selected+1);
  demo.classList.add('lab-mounted');
  update();
})();

// Render a local, luminance-based point portrait only on request.
(()=>{
 const photo=$('#photo'), frame=$('.portrait'), canvas=$('#particles');
 const buttons=all('.switch button'), motion=matchMedia('(prefers-reduced-motion: reduce)');
 const size=196;
 let points,ctx,x=0,y=0,tx=0,ty=0,raf=0;
 function sample(){
   const temp=document.createElement('canvas');
   temp.width=temp.height=size;
   const source=temp.getContext('2d',{willReadFrequently:true});
   source.drawImage(photo,0,0,size,size);
   const p=source.getImageData(0,0,size,size).data;
   ctx=canvas.getContext('2d',{alpha:false});
   points=Array.from({length:48},()=>[]);
   for(let j=0;j<size;j++)for(let i=0;i<size;i++){
     const n=(j*size+i)*4;
     const l=(p[n]*.3+p[n+1]*.6+p[n+2]*.1)/255;
     const a=(i+.5)/size,b=(j+.5)/size;
     const depth=Math.exp(-((a-.5)**2*17+(b-.375)**2*10));
     const z=.76*depth+l*.46-.23;
     points[Math.min(47,Math.floor(l*48))].push([1000*a,1000*b,z]);
   }
 }
 function paint(){
   raf=0;
   x+=(tx-x)*.16;y+=(ty-y)*.16;
   ctx.fillStyle='#050908';ctx.fillRect(0,0,1000,1000);
   points.forEach((pts,k)=>{
     const q=k/47, s=1.35+q**.72*3.86;
     ctx.fillStyle='rgb('+Math.round(20+221*q)+' '+Math.round(37+218*q**.58)+' '+Math.round(19+179*q**1.05)+')';
     for(const [a,b,z] of pts)ctx.fillRect(a+x*z-s/2,b+y*z-s/2,s,s);
   });
   if(Math.abs(x-tx)+Math.abs(y-ty)>.14)raf=requestAnimationFrame(paint);
 }
 function move(u=0,v=0){
   if(motion.matches)return;
   tx=u;ty=v;
   if(!raf)raf=requestAnimationFrame(paint);
 }
 function enable(){
   if(!photo.naturalWidth)return;
   $('.switch').hidden=false;
   for(const btn of buttons)btn.onclick=()=>{
     const view=btn.dataset.render;
     if(view==='cloud'){
       try{if(!points)sample();paint()}catch{$('.switch').hidden=true;return}
     }
     frame.dataset.view=view;
     for(const b of buttons)b.setAttribute('aria-pressed',String(b===btn));
   };
 }
 canvas.addEventListener('pointermove',ev=>{
   const box=canvas.getBoundingClientRect();
   move(((ev.clientX-box.x)/box.width-.5)*68,((ev.clientY-box.y)/box.height-.5)*58);
 });
 canvas.addEventListener('pointerleave',()=>move());
 canvas.addEventListener('pointercancel',()=>move());
 if(location.protocol!=='file:'||photo.src.startsWith('data:')){
   if(photo.complete)enable();else photo.addEventListener('load',enable,{once:true});
 }
})();
