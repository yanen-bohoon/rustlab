const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright'); const fs=require('node:fs'); fs.mkdirSync('dist',{recursive:true});
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN || (fs.existsSync(path.join(process.cwd(),'toolchain/browser-direct/chrome-headless-shell-linux64/chrome-headless-shell')) ? path.join(process.cwd(),'toolchain/browser-direct/chrome-headless-shell-linux64/chrome-headless-shell') : undefined),args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:393,height:852},deviceScaleFactor:1,isMobile:true,hasTouch:true});let errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.goto(require('node:url').pathToFileURL(path.join(process.cwd(),'app/assets/index.html')).href);await p.locator('#continueBtn').waitFor();
 const shape=await p.evaluate(()=>({units:COURSE.length,count:FLAT.length,topics:UNITS.flatMap(u=>u.topics).length,ids:new Set(FLAT.map(x=>x.id)).size,embassy:FLAT.find(x=>x.ui===13).n}));
 assert.deepEqual(shape,{units:16,count:640,topics:160,ids:640,embassy:521});
 await p.screenshot({path:'dist/RustLab-v2-home.png'});
 await p.locator('#continueBtn').click();assert.equal(await p.locator('.lesson-title').innerText(),'代码与程序');assert.ok(await p.locator('.line-note').count());
 await p.screenshot({path:'dist/RustLab-v2-lesson.png'});
 // Exercise first four tiny steps by actual clicks, including wrong answer/retry.
 let q=await p.evaluate(()=>currentQ());await p.locator('[data-answer="'+((q.correct+1)%q.a.length)+'"]').click();await p.locator('#checkBtn').click();assert.equal(await p.evaluate(()=>Object.keys(state.wrong).length),1);
 await p.locator('#retry').click();await p.locator('[data-answer="'+q.correct+'"]').click();await p.locator('#checkBtn').click();await p.locator('#checkBtn').click();
 assert.equal(await p.evaluate(()=>lesson.n),2);
 q=await p.evaluate(()=>currentQ());await p.locator('[data-answer="'+q.correct+'"]').click();await p.locator('#checkBtn').click();await p.locator('#checkBtn').click();
 assert.equal(await p.evaluate(()=>lesson.n),3);await p.locator('#recap').click();assert.ok(await p.locator('.line-notes').isVisible());
 q=await p.evaluate(()=>currentQ());await p.locator('#answerInput').fill(q.answers[0]);await p.locator('#checkBtn').click();await p.locator('#checkBtn').click();
 q=await p.evaluate(()=>currentQ());await p.locator('[data-answer="'+q.correct+'"]').click();await p.locator('#checkBtn').click();await p.locator('#checkBtn').click();assert.ok(await p.locator('.result').isVisible());
 assert.equal(await p.locator('#xp').innerText(),'40 XP');assert.equal(await p.evaluate(()=>Object.keys(state.wrong).length),0);
 await p.locator('#next').click();assert.equal(await p.evaluate(()=>lesson.n),5);await p.reload();assert.equal(await p.locator('#xp').innerText(),'40 XP');
 // Actual page DOM and grading code for all 640 sections: simulate all remaining clicks in the browser for speed.
 const checks=await p.evaluate(()=>{let count=0,issues=[];for(const l of FLAT){if(!l.questions||l.questions.length!==1){issues.push(l.id);continue;}let q=l.questions[0];if(q.type==='choice'&&(!(q.correct>=0&&q.correct<q.a.length)||new Set(q.a).size!==q.a.length))issues.push(l.id);if(q.type==='fill'&&(!q.answers.length||!q.answers[0]))issues.push(l.id);startLesson(l.id);if(q.type==='choice'){document.querySelector('[data-answer="'+q.correct+'"]').click();}else{const e=document.querySelector('#answerInput');e.value=q.answers[0];e.dispatchEvent(new Event('input',{bubbles:true}));}
 document.querySelector('#checkBtn').click();if(!correctNow)issues.push('grading '+l.id);document.querySelector('#checkBtn').click();count++;}return{count,issues,finished:Object.keys(state.completed).length};});
 assert.equal(checks.count,640);assert.equal(checks.finished,640);assert.deepEqual(checks.issues,[]);
 // Core lab & progress regression from V1
 await p.locator('[data-tab="labs"]').click();assert.equal(await p.locator('[data-lab]').count(),54);
 await p.locator('[data-lab="adc"]').evaluate(e=>e.closest('details').open=true);await p.locator('[data-lab="adc"]').click();await p.locator('#gt').click();await p.locator('#boundary').click();assert.match(await p.locator('#adcTests').innerText(),/adc=650\s+→ OFF/);await p.locator('#ge').click();await p.locator('#boundary').click();await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:'dist/RustLab-v2-lab.png'});
 await p.locator('#labBack').click();await p.locator('[data-lab="scheduler"]').evaluate(e=>e.closest('details').open=true);await p.locator('[data-lab="scheduler"]').click();await p.locator('#schRun').click();await p.waitForFunction(()=>document.getElementById('timeCnt').textContent==='1000');assert.equal(await p.locator('#sampleCnt').innerText(),'6');await p.locator('#asyncMode').click();await p.locator('#schRun').click();await p.waitForFunction(()=>document.getElementById('timeCnt').textContent==='1000');assert.equal(await p.locator('#sampleCnt').innerText(),'10');
 await p.locator('#labBack').click();await p.locator('[data-lab="queue"]').evaluate(e=>e.closest('details').open=true);await p.locator('[data-lab="queue"]').click();for(let i=0;i<4;i++)await p.locator('#tickQ').click();await p.locator('#pause').click();await p.locator('#tickQ').click();
 await p.locator('#labBack').click();await p.locator('[data-lab="uart"]').evaluate(e=>e.closest('details').open=true);await p.locator('[data-lab="uart"]').click();await p.locator('#decode').click();await p.locator('#badFrame').click();await p.locator('#decode').click();
 await p.locator('#labBack').click();await p.locator('[data-lab="ownership"]').evaluate(e=>e.closest('details').open=true);await p.locator('[data-lab="ownership"]').click();await p.locator('#readBorrow').click();await p.locator('#writeBuf').click();await p.locator('#releaseBorrow').click();await p.locator('#dmaStart').click();await p.locator('#dmaDone').click();
 await p.locator('#labBack').click();await p.locator('[data-lab="network"]').evaluate(e=>e.closest('details').open=true);await p.locator('[data-lab="network"]').click();await p.locator('#netToggle').click();for(let i=0;i<3;i++)await p.locator('#netTick').click();await p.locator('#netToggle').click();for(let i=0;i<5;i++)await p.locator('#netTick').click();assert.equal(await p.evaluate(()=>Object.keys(state.labs).length),6);
 // Each new experiment has a reachable target, wrong outcome, code, and trace.
 await p.locator('#labBack').click();
 const newLabs=await p.evaluate(()=>{let issues=[],checked=0;for(const m of MICRO_LABS){const outcomes=m.values.map(v=>m.model(v));let bad=outcomes.findIndex(o=>o.result!==m.target),good=outcomes.findIndex(o=>o.result===m.target);if(bad<0||good<0||outcomes.some(o=>!o.trace.length)){issues.push(m.id+' outcomes');continue;}openLab(m.id);const sel=document.querySelector('#microChoice');const choose=i=>{sel.value=String(i);sel.dispatchEvent(new Event('change'))};choose(bad);document.querySelector('#microRun').click();if(state.labs[m.id]||!document.querySelector('#microFeedback').classList.contains('bad'))issues.push(m.id+' wrong');choose(good);while(!document.querySelector('#microStep').disabled)document.querySelector('#microStep').click();if(!state.labs[m.id]||document.querySelector('#microOutput').textContent!=='结果：'+m.target)issues.push(m.id+' correct');checked++;}return{checked,issues,voice:PRACTICAL.flat().length,labcount:Object.keys(state.labs).length};});
 assert.deepEqual(newLabs,{checked:48,issues:[],voice:160,labcount:54});
 await p.evaluate(()=>{switchTab('labs');});await p.screenshot({path:'dist/RustLab-v2.1-labs.png'});
 await p.evaluate(()=>openLab('micro-12'));await p.locator('#microChoice').selectOption('1');await p.locator('#microRun').click();await p.screenshot({path:'dist/RustLab-v2.1-lab.png'});
 await p.reload();assert.equal(await p.evaluate(()=>Object.keys(state.completed).length),640);assert.equal(await p.locator('#xp').innerText(),'6940 XP');
 await p.locator('[data-tab="profile"]').click();assert.match(await p.locator('#app').innerText(),/54\/54/);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
 assert.deepEqual(errors,[]);console.log('PASS: 640 single-question micro lessons, 160 unique topics, 16 units, 1st Embassy=521, mobile UI, wrong review, 54 labs, all 48 added wrong/success and single-step, persistence, all answer UI checks');await b.close();
})().catch(e=>{console.error(e);process.exitCode=1;});
