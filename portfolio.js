'use strict';
const $=q=>document.querySelector(q);
const all=q=>[...document.querySelectorAll(q)];
const root=document.documentElement;
const theme=$('#theme');
function themeLabel(){theme.setAttribute('aria-label',root.dataset.theme==='dark'?'Switch to light mode':'Switch to dark mode')}
themeLabel();
theme.onclick=()=>{
 root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
 try{localStorage.setItem('jithin-theme',root.dataset.theme)}catch{}
 themeLabel();
};
$('#copy').onclick=async function(){
 const email='saijithin10@gmail.com';
 try{await navigator.clipboard.writeText(email);this.textContent='Copied!'}
 catch{const r=document.createRange();r.selectNodeContents($('.email a'));const s=window.getSelection();s.removeAllRanges();s.addRange(r);this.textContent='Email selected'}
 setTimeout(()=>this.textContent='Copy email',2000)
};
const projects=all('.project');
const filters=all('.filters button');
filters.forEach(b=>b.onclick=()=>{
 filters.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 projects.forEach(p=>p.hidden=b.dataset.filter!=='all'&&b.dataset.filter!==p.dataset.group);
});
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const circle=(x,y,r,c='currentColor')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const red='var(--pop)';
const stroke=(d,c='currentColor',w=1.1)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>';
const icons=[
 repeat(9,i=>'<ellipse cx="'+(23+4*i)+'" cy="31" rx="17" ry="23" transform="rotate(32 '+(23+4*i)+' 31)" stroke="'+(i>5?red:'currentColor')+'" stroke-width="1.3" fill="none"/>')+circle(39,31,3,red),
 repeat(19,i=>{let h=[9,14,24,33,26,16,10,6,9,16,23,37,48,53,42,30,18,14,10][i];return stroke('M'+(4+i*4)+' '+(31-h/2)+'v'+h,i===13||i===12?red:'currentColor',2)}),
 repeat(7,i=>stroke('M7 '+(7+i*8)+' C36 '+(7+i*8)+' 46 31 73 '+(i<3?10:i>4?52:31),i===3?red:'currentColor',1.25)+circle(7,7+i*8,2))+circle(73,10,3)+circle(73,31,4,red)+circle(73,52,3),
 repeat(5,i=>'<path d="M'+(9+i*5)+' '+(18-i*3)+'h41v39h-41Z" fill="var(--paper)" stroke="currentColor" stroke-width="1.2"/>')+repeat(5,i=>stroke('M35 '+(13+i*6)+'h'+[24,29,25,19,23][i],i===2?red:'currentColor',i===2?3:1.2)),
 repeat(6,j=>stroke('M3 '+(31+j*4)+'Q12 '+(25+j*4)+' 20 '+(32+j*4)+'T41 '+(22+j*4)+'T63 '+(18+j*4)+'L77 '+(7+j*4),j===0?red:'currentColor',1.35))+circle(63,18,3,red)
];
all('.motif').forEach((el,i)=>el.innerHTML='<svg aria-hidden="true" viewBox="0 0 80 62">'+icons[i]+'</svg>');
const studies={
 'hybrid-search':{
   repo:'retrieval-benchmark',report:['search-report.html','Explore 300 queries'],
   lead:'A keyword search is good at matching exact terms. Embeddings can find similar ideas expressed differently. What happens when both methods vote on the same list?',
   method:'The benchmark runs BM25 and a frozen MiniLM encoder over 5,183 scientific documents. Reciprocal rank fusion combines their top 100 candidates by position. All three methods use the same 300 BEIR SciFact test queries.',
   panel:'<label for="metric">Compare search methods</label><select id="metric"><option value="recall@100">Recall at 100 results</option><option value="recall@10">Recall at 10 results</option><option value="ndcg@10">Ranking quality · nDCG@10</option><option value="mrr@10">First hit · MRR@10</option></select><output></output>',
   update(){const m=$('#metric').value;const recall=m.startsWith('recall');const bars=['bm25','minilm','rrf'].map((k,i)=>{const a=results.search[k][m];return '<div class="bar">'+['BM25','MiniLM','Hybrid'][i]+'<span><i style="width:'+100*a+'%"></i></span><b>'+(recall?(a*100).toFixed(2)+'%':a.toFixed(4))+'</b></div>'}).join('');
   $('output').innerHTML=bars+'<p class="note">'+(recall?'Average share of known relevant documents recovered per query.':m==='ndcg@10'?'Rewards putting relevant papers near the top. Scores range from 0 to 1.':'Mean reciprocal rank of the first relevant paper. A miss in the first ten scores zero.')+'</p>'},
   takeaway:'Fusion retrieved more relevant papers at 100, but the result was mixed on the first page. For query 303, the first relevant paper fell from second to seventeenth. Across all queries the 95% bootstrap interval for the change in nDCG@10 included zero.',
   credit:'Derived from <a href="https://huggingface.co/datasets/BeIR/scifact">BEIR SciFact</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.'
 },
 'grid-monitor':{
   repo:'grid-monitor',report:['grid-report.html','Open dashboard'],
   lead:'A national electricity series has regular morning peaks. An alert should pick out unexpected changes without asking an analyst to review every busy hour.',
   method:'A gradient boosting model learned from 2023 consumption. Errors in 2024 set the alert threshold. Replaying all 8,760 hours of 2025 produced 104 flagged hours, grouped into 65 consecutive periods for review.',
   panel:'<label for="month">Monthly alert counts · 2025</label><select id="month">'+results.grid.map((a,i)=>'<option value="'+i+'">'+new Date(2025,i,1).toLocaleDateString('en-GB',{month:'long'})+'</option>').join('')+'</select><output></output>',
   update(){const [,model,ramp]=results.grid[$('#month').value];$('output').innerHTML='<span class="big">'+model+' flagged '+(model===1?'hour':'hours')+'</span>The weekly change baseline flagged '+ramp+'. Both methods use their own 99th percentile of absolute errors from 2024.'},
   takeaway:'January accounted for 47 of the 104 alerts. The source has no incident labels, so these are leads for investigation. In a separate stress test the model detected 89.04% of simulated 3,000 MWh shifts, compared with 71.55% for the baseline.',
   credit:'Adapted from <a href="https://www.smard.de/en/datennutzung">Bundesnetzagentur | SMARD.de</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.'
 },
 triage:{
   repo:'support-ticket-triage',
   lead:'A customer who asks “Where is my card?” might need delivery help or a replacement. A support desk needs to know when to let a person decide.',
   method:'A calibrated support vector machine predicts 77 banking intents. A Flask application shows similar cases, queues uncertain messages for review and stores versioned decisions in SQLite. Overall accuracy was 88.25% on 3,080 official test queries.',
   panel:'<label for="threshold">Minimum confidence for a suggested route</label><input id="threshold" type="range" min="0" max="14" step="1" value="0"><output></output>',
   update(){const i=+$('#threshold').value;const [a,b]=results.tickets[i];const percent=(57.5+i*2.5).toFixed(1)+'%';$('#threshold').setAttribute('aria-valuetext',percent);$('output').innerHTML='<strong>'+percent+' minimum confidence</strong><span class="big">'+(a/30.8).toFixed(2)+'% coverage</span>'+a.toLocaleString('en-US')+' suggestions · '+(3080-a).toLocaleString('en-US')+' for review · '+(100*b/a).toFixed(2)+'% correct among suggestions<p class="note">Replay of saved test predictions with stricter confidence cutoffs. The other review rules stay fixed.</p>'},
   takeaway:'At the original 57.5% cutoff, 2,299 of 2,411 suggested routes were correct. Raising the cutoff can make the suggestions more reliable while leaving more cases for reviewers.',
   credit:'Derived from <a href="https://github.com/PolyAI-LDN/task-specific-datasets">BANKING77, Casanueva et al., PolyAI</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.'
 },
 evidence:{
   repo:'document-evidence-assistant',
   lead:'A document search can find a passage containing the right words and still miss the answer. The assistant shows where a passage came from and checks for missing evidence before generating text locally.',
   method:'A Flask API retrieves passages from text and PDF files using word and character TF-IDF. A separate command-line tool checks term coverage, then runs a pretrained FLAN-T5 model on the CPU when enough terms match.',
   panel:'<label for="example">Recorded examples from the local model pipeline</label><select id="example">'+results.docs.map((x,i)=>'<option value="'+i+'">'+['Forecasting metric','SQL query','Outside the collection','Misleading keyword match'][i]+'</option>').join('')+'</select><output></output>',
   update(){const eg=results.docs[$('#example').value];$('output').innerHTML='<p><b>'+eg.q+'</b></p>'+eg.a+'<p class="note">'+(eg.s?'Retrieved source · '+eg.s:'The evidence check stopped generation.')+'</p>'},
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
   $('output').innerHTML='<svg class="plot" viewBox="0 0 480 175" role="img" aria-label="Hourly rentals and two forecasts on the selected date">'+stroke('M10 140h460','var(--rule)')+stroke(plot(2),'var(--muted)',1.55).replace('<path','<path stroke-dasharray="5 6"')+stroke(plot(1),'var(--accent)',3)+stroke(plot(0),'var(--ink)',2.5)+'<g fill="currentColor" font-size="17"><text x="10" y="165">00:00</text><text x="222" y="165">12:00</text><text x="427" y="165">23:00</text></g></svg><p class="note">Solid · observed &nbsp; <strong>Red · forecast</strong> &nbsp; Dashed · prior week</p>Mean absolute error for this day was '+err(1)+' rentals per hour for the model and '+err(2)+' for the weekly baseline.'},
   takeaway:'Across 2,543 test hours the average absolute error was 29.14 rentals per hour versus 66.43 for the weekly baseline. This evaluation covers rolling one-hour predictions. Forecasting a whole day ahead would require a different test.',
   credit:'Adapted from <a href="https://archive.ics.uci.edu/dataset/275/bike+sharing+dataset">Fanaee-T, UCI Bike Sharing</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.'
 }
};
const dlg=$('dialog');
let returnLink=null;
function sync(){
 const id=location.hash.slice(1);
 if(!Object.hasOwn(studies,id)){if(dlg.open)dlg.close();return}
 const s=studies[id];
 returnLink=projects.find(p=>p.hash===location.hash);
 const title=returnLink.querySelector('.title').firstChild.textContent;
 $('article').innerHTML='<h2 id="case-name">'+title+'</h2><p>'+s.lead+'</p><div class="actions">'+(s.report?'<a class="primary" href="'+s.report[0]+'">'+s.report[1]+'</a>':'')+'<a href="https://github.com/GubbalaSaiJithin/'+s.repo+'">View on GitHub</a></div><h3>How it works</h3><p>'+s.method+'</p><div class="panel">'+s.panel+'</div><h3>What the results show</h3><p>'+s.takeaway+'</p><p class="credit">'+s.credit+'</p>';
 $('.panel').oninput=s.update;s.update();
 if(!dlg.open) dlg.showModal();dlg.scrollTop=0;
}
function closeStudy(){
 if(history.state?.study) history.back();
 else {history.replaceState(null,'','#work');dlg.close();$('#work').scrollIntoView()}
}
projects.forEach(p=>p.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();history.pushState({study:true},'',p.hash);sync()
}));
dlg.addEventListener('cancel',e=>{e.preventDefault();closeStudy()});
dlg.addEventListener('close',()=>{if(returnLink&&!returnLink.hidden)returnLink.focus({preventScroll:true})});
dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeStudy()}});
$('#close').onclick=closeStudy;
window.addEventListener('hashchange',sync);
sync();
