// Academic tools are isolated from the original grade and PDF calculations.
const undoStacks=new Map(),simulations=new Map();
const scope=()=>batchKey('academic')+':'+deg;
const escapeHTML=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const readRepeats=()=>{try{return JSON.parse(localStorage.getItem(batchKey('uovt_repeats')))||{};}catch{return {};}};
function moduleRows(){
 return Object.keys(curric[deg]).flatMap(sem=>getAllSubjects(sem).map(s=>({...s,sem,key:sem+':'+s.c,grade:db[deg]?.[sem]?.[s.c]||'',ignored:!!ignoreDB[deg]?.[sem]?.[s.c],category:s.category||legacyCategories[deg]?.[s.c]||'unknown'})));
}
function rememberGrade(sem,code,old,next){
 if(old===next)return;
 const items=undoStacks.get(scope())||[];items.push({sem,code,old,next});undoStacks.set(scope(),items.slice(-30));
}
function refreshUndo(){const b=$('undoGrade');if(b)b.disabled=!(undoStacks.get(scope())||[]).length;}
function undoGrade(){
 const items=undoStacks.get(scope())||[];const item=items.pop(); if(!item)return;
 if(!getAllSubjects(item.sem).some(s=>s.c===item.code)||db[deg][item.sem][item.code]!==item.next){refreshUndo();showToast('Grade has changed; undo skipped');return;}
 if(item.old) db[deg][item.sem][item.code]=item.old;else delete db[deg][item.sem][item.code];
 localStorage.setItem(batchKey('uovt_final_db'),JSON.stringify(db));
 if(rendered.has(item.sem))renderSem(item.sem);updateDash();showToast('Grade change undone');
}
function eligibility(rows){
 const official=rows.filter(r=>!r.isCustom), active=official.filter(r=>!r.ignored);
 const passed=active.filter(r=>Object.hasOwn(pts,r.grade)&&pts[r.grade]>=1);
 const earned=passed.reduce((n,r)=>n+r.cr,0);
 const core=passed.filter(r=>r.category==='C'&&r.t==='GPA').reduce((n,r)=>n+r.cr,0);
 const elective=passed.filter(r=>r.category==='E'&&r.t==='GPA').reduce((n,r)=>n+r.cr,0);
 const ng=passed.filter(r=>r.t==='NG').reduce((n,r)=>n+r.cr,0);
 const graded=active.filter(r=>r.t==='GPA'&&Object.hasOwn(pts,r.grade));
 const cr=graded.reduce((n,r)=>n+r.cr,0), points=graded.reduce((n,r)=>n+pts[r.grade]*r.cr,0);
 const compulsory=official.filter(r=>r.category==='C');
 const done=compulsory.filter(r=>!r.ignored&&Object.hasOwn(pts,r.grade)&&pts[r.grade]>=1).length;
 const checks=[['180 earned credits',earned+'/180',earned>=180],['Minimum GPA 2.00',cr?(points/cr).toFixed(2):'Not graded',cr>0&&points/cr>=2],['Compulsory modules passed',done+'/'+compulsory.length,done===compulsory.length]];
 if(!isJunior())checks.push(['Core GPA credits',core+'/167',core>=167],['Elective GPA credits',elective+'/5',elective>=5],['Non-GPA credits',ng+'/8',ng>=8]);
 return checks;
}
function updateEligibility(rows){
 const checks=eligibility(rows);
 $('eligibilityList').innerHTML=checks.map(([n,v,ok])=>'<li><span>'+escapeHTML(n)+'</span><strong>'+escapeHTML(v)+'</strong><span class="check-status '+(ok?'positive':'pending')+'">'+(ok?'Met':'Pending')+'</span></li>').join('');
 $('eligibilitySummary').textContent=checks.every(x=>x[2])?'Tracked requirements met — confirm with university':'Tracked requirements pending';
}
function gradeOptions(selected='',empty='Not entered'){
 return '<option value="">'+escapeHTML(empty)+'</option>'+Object.keys(pts).map(g=>'<option value="'+g+'" '+(g===selected?'selected':'')+'>'+g+'</option>').join('');
}
function renderSimulator(rows){
 const state=simulations.get(scope())||new Map();simulations.set(scope(),state);
 const candidates=rows.filter(r=>!r.ignored&&r.t==='GPA'&&!r.grade);
 for(const k of state.keys())if(!candidates.some(r=>r.key===k))state.delete(k);
 $('simList').innerHTML=candidates.map(r=>'<label class="tool-module"><span><strong>'+escapeHTML(r.n)+'</strong><small>'+escapeHTML(r.sem.toUpperCase()+' · '+r.cr+' credits')+'</small></span><select aria-label="Expected grade for '+escapeHTML(r.n)+'" data-sim="'+escapeHTML(r.key)+'">'+gradeOptions(state.get(r.key),'Skip')+'</select></label>').join('')||'<p class="tool-note">No ungraded active GPA modules.</p>';
 $('simList').onchange=e=>{const k=e.target.dataset.sim;if(k){if(e.target.value)state.set(k,e.target.value);else state.delete(k);updateSimulation(rows);}};
 updateSimulation(rows);
}
function updateSimulation(rows){
 const state=simulations.get(scope())||new Map();
 let credits=0,points=0,nextCr=0,nextPts=0;
 for(const r of rows){if(r.ignored||r.t!=='GPA')continue;if(Object.hasOwn(pts,r.grade)){credits+=r.cr;points+=pts[r.grade]*r.cr;}else if(state.has(r.key)&&Object.hasOwn(pts,state.get(r.key))){nextCr+=r.cr;nextPts+=pts[state.get(r.key)]*r.cr;}}
 $('simCurrent').textContent=credits?(points/credits).toFixed(2):'—';
 $('simPredicted').textContent=credits+nextCr?((points+nextPts)/(credits+nextCr)).toFixed(2):'—';
 $('simCount').textContent=nextCr+' simulated credits · actual grades unchanged';
}
function clearSimulation(){simulations.delete(scope());renderAcademic();}
function gradeColor(g){return !g?'ungraded':pts[g]===0?'failed':g.startsWith('A')?'excellent':g.startsWith('B')?'good':g.startsWith('C')?'average':'low';}
function renderHeatmap(rows){
 $('heatmap').innerHTML=Object.keys(curric[deg]).map(sem=>'<div class="heat-row"><strong>'+sem.toUpperCase()+'</strong><div class="heat-cells">'+rows.filter(r=>r.sem===sem).map(r=>'<button type="button" class="heat-cell '+gradeColor(r.grade)+(r.ignored?' ignored':'')+'" data-heat="'+escapeHTML(r.key)+'" aria-label="'+escapeHTML(r.n+' '+(r.ignored?'excluded':r.grade||'not graded'))+'">'+escapeHTML(r.ignored?'×':r.grade||'—')+'</button>').join('')+'</div></div>').join('');
 $('heatmap').onclick=e=>{const b=e.target.closest('[data-heat]');if(b){const r=rows.find(x=>x.key===b.dataset.heat);if(r)$('heatDetail').textContent=r.n+' · '+r.c+' · '+r.cr+' credits · '+(r.ignored?'Excluded':r.grade||'Not graded');}};
 $('heatDetail').textContent='Select a module to see its details.';
}
function renderRepeats(rows){
 const all=readRepeats(), records=all[deg]||{};
 const candidates=rows.filter(r=>!r.ignored&&((r.grade&&pts[r.grade]===0)||records[r.key]));
 $('repeatList').innerHTML=candidates.map(r=>{
 const rec=records[r.key]||{original:r.grade,result:''};
 return '<label class="tool-module"><span><strong>'+escapeHTML(r.n)+'</strong><small>Original: '+escapeHTML(rec.original)+' · '+escapeHTML(r.sem.toUpperCase())+'</small></span><select aria-label="Recorded repeat result for '+escapeHTML(r.n)+'" data-repeat="'+escapeHTML(r.key)+'">'+gradeOptions(rec.result,'Pending')+'</select></label>';
 }).join('')||'<p class="tool-note">No failed modules or repeat records.</p>';
 $('repeatList').onchange=e=>{const k=e.target.dataset.repeat;if(!k)return;const r=candidates.find(x=>x.key===k);if(!r)return;const current=readRepeats();current[deg]??={};current[deg][k]={original:current[deg][k]?.original||r.grade,result:e.target.value};localStorage.setItem(batchKey('uovt_repeats'),JSON.stringify(current));showToast('Repeat record saved');};
}
function renderSearch(rows){
 const q=$('moduleSearch').value.trim().toLowerCase(),filter=$('moduleFilter').value;
 const filtered=rows.filter(r=>(!q||[r.n,r.c,r.sem].some(t=>t.toLowerCase().includes(q)))&&(filter==='all'||filter==='GPA'&&r.t==='GPA'||filter==='NG'&&r.t==='NG'||filter==='failed'&&!r.ignored&&r.grade&&pts[r.grade]===0||filter==='ungraded'&&!r.ignored&&!r.grade));
 $('searchResults').innerHTML=filtered.map(r=>'<button class="tool-module search-item" data-jump="'+escapeHTML(r.sem)+'"><span><strong>'+escapeHTML(r.n)+'</strong><small>'+escapeHTML(r.c+' · '+r.sem.toUpperCase()+' · '+r.cr+' credits · '+(r.t==='NG'?'Non-GPA':'GPA'))+'</small></span><span>'+escapeHTML(r.ignored?'Excluded':r.grade||'—')+' <i class="ph ph-arrow-right"></i></span></button>').join('')||'<p class="tool-note">No modules match your search.</p>';
 $('searchCount').textContent=filtered.length+' modules';
 $('searchResults').onclick=e=>{const b=e.target.closest('[data-jump]');if(!b)return;const sem=b.dataset.jump;const id='year'+Math.ceil(Number(sem.slice(-1))/2);nav(id,document.querySelector('[data-nav="'+id+'"]'));if(collapsed.has(sem))toggleSemester(sem);$('cont-'+sem).scrollIntoView({block:'start'});};
}
function renderAcademic(){
 if(activeView!=='academic')return;
 const rows=moduleRows();updateEligibility(rows);renderSimulator(rows);renderHeatmap(rows);renderRepeats(rows);renderSearch(rows);
}
const accents={degree:'',blue:'#2563eb',violet:'#7c3aed',teal:'#0f766e',rose:'#be185d',slate:'#475569'};
const darkAccents={blue:'#60a5fa',violet:'#a78bfa',teal:'#5eead4',rose:'#f9a8d4',slate:'#cbd5e1'};
function setAccent(value,redraw=true){
 const key=Object.hasOwn(accents,value)?value:'degree';localStorage.setItem('uovt_accent',key);
 document.body.style.removeProperty('--primary');if(key!=='degree')document.body.style.setProperty('--primary',document.body.hasAttribute('data-theme')?darkAccents[key]:accents[key]);
 $('accentSelect').value=key;if(redraw)updateDash();
}
function welcome(){
 const name=$('profName').value.trim();$('welcomeTitle').textContent=name&&!/^enter name$/i.test(name)?'Welcome, '+name.split(/\s+/)[0]:'Your academic progress';
}
function showOnboarding(){
 $('onboardBatch').value=batch; syncOnboardDegrees(); $('onboardDegree').value=deg; $('onboard').showModal();
}
function syncOnboardDegrees(){
 const junior=['24/25','25/26'].includes($('onboardBatch').value);const names=junior?['Software and Intelligent Systems','Computer Networks and Cloud Security','Web and Creative Media']:['Software Technology','Network Technology','Multimedia & Web Technology'];
 $('onboardDegree').innerHTML=['software','network','multimedia'].map((k,i)=>'<option value="'+k+'">'+names[i]+'</option>').join('');
}
function finishOnboard(){
 $('batchSelect').value=$('onboardBatch').value;switchBatch();$('degSelect').value=$('onboardDegree').value;switchDegree();
 localStorage.setItem('uovt_onboarded','1');$('onboard').close();
}
function skipOnboard(){localStorage.setItem('uovt_onboarded','1');$('onboard').close();}
