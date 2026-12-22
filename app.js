(function(){
 'use strict';
 const E=window.CodeCompanion, $=id=>document.getElementById(id), KEY='lost-teddy-code-companion-basic.mastery.v1';
 let mastery={};try{mastery=E.cleanMastery(JSON.parse(localStorage.getItem(KEY)||'{}'));}catch{}
 let result=null, idx=0, seen=new Map();
 function save(){try{localStorage.setItem(KEY,JSON.stringify(mastery));}catch{}}
 function drawMastery(){
  const box=$('mastery');box.replaceChildren();
  const entries=Object.entries(mastery);if(!entries.length){box.textContent='No completed practice yet.';return;}
  for(const [key,val] of entries){const d=document.createElement('div');d.className='meter';const title=document.createElement('strong');title.textContent=E.known[key].label;const p=document.createElement('progress');p.max=val.attempts||1;p.value=val.correct;p.setAttribute('aria-label',E.known[key].label+' practice score');const sub=document.createElement('small');sub.textContent=val.correct+' / '+val.attempts+' correct';d.append(title,p,sub);box.append(d);}
 }
 function record(kind,correct){mastery[kind]=E.score(mastery[kind],kind,correct);save();drawMastery();}
 function message(id,s,ok){const node=$(id);node.textContent=s;node.className=ok===undefined?'':ok?'correct':'incorrect';}
 function draw(){
  $('lessonContent').hidden=!result||!result.lessons.length;
  if(!result){$('summary').textContent='Analyze a change to get started.';return;}
  $('summary').textContent=result.totalAdded+' added / '+result.totalRemoved+' removed lines · '+result.lessons.length+' supported learning lines · '+result.unmatched+' unmatched C# lines. '+(!result.csharpLines?'No added C# lines found. ':'')+(result.limited?'First 50 lessons shown. ':'')+'This is syntax-pattern teaching, not a full code review.';
  if(!result.lessons.length)return;
  const l=result.lessons[idx],state=seen.get(idx)||{};
  $('position').textContent='Line '+(idx+1)+' / '+result.lessons.length;$('concept').textContent=l.label;$('lineRef').textContent=l.file+' : '+l.line;$('code').textContent=l.code;$('explanation').textContent=l.explain;$('question').textContent=l.q;
  $('answers').replaceChildren();
  l.opts.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s;b.disabled=state.choice!==undefined;b.onclick=()=>{seen.set(idx,{...state,choice:i});record(l.kind,i===l.answer);draw();};if(state.choice===i)b.className=i===l.answer?'correct':'incorrect';$('answers').append(b);});
  if(state.choice!==undefined)message('feedback',state.choice===l.answer?'Correct!':'Not quite. Correct answer: '+l.opts[l.answer],state.choice===l.answer);else message('feedback','');
  $('practice').hidden=state.choice===undefined;$('prompt').textContent=l.task;$('completion').value=state.written||'';$('completion').disabled=state.written!==undefined;$('check').disabled=state.written!==undefined;
  if(state.written!==undefined)message('practiceFeedback',state.done?'Correct!':'Expected '+l.expected+' · '+l.practice,state.done);else message('practiceFeedback','');
  $('previous').disabled=idx===0;$('next').disabled=idx===result.lessons.length-1;
 }
 function analyze(){try{const s=$('source').value;result=E.parseDiff(s);idx=0;seen.clear();message('status','Code processed on this device.',true);draw();}catch(e){result=null;seen.clear();if(/Potential secret detected/.test(e.message)) $('source').value='';message('status',e.message,false);draw();}}
 $('demo').onclick=()=>{$('source').value=E.demo;analyze();};$('analyze').onclick=analyze;
 $('clear').onclick=()=>{$('source').value='';result=null;seen.clear();idx=0;message('status','Code cleared. Mastery retained.');draw();};
 $('upload').onchange=async()=>{const f=$('upload').files[0];if(!f)return;try{if(f.size>300000)throw Error('Choose a file smaller than 300 KB.');$('source').value=await f.text();analyze();}catch(e){message('status',e.message,false);}finally{$('upload').value='';}};
 $('previous').onclick=()=>{if(idx>0){idx--;draw();}};$('next').onclick=()=>{if(result&&idx<result.lessons.length-1){idx++;draw();}};
 $('check').onclick=()=>{const state=seen.get(idx)||{};if(state.choice===undefined||state.written!==undefined)return;const l=result.lessons[idx],written=$('completion').value.trim();if(!written){message('practiceFeedback','Type the missing code.',false);return;}const done=E.checkCompletion(l,written);seen.set(idx,{...state,written,done});record(l.kind,done);draw();};$('completion').addEventListener('keydown',e=>{if(e.key==='Enter')$('check').click();});
 $('reset').onclick=()=>{mastery={};save();drawMastery();message('status','Learning scores reset.');};
 drawMastery();draw();
})();
