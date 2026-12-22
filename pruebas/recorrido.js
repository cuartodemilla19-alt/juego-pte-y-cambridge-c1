const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const out=require('path').join(__dirname,'capturas')+'/';
for(const g of ['pte','c1']){const p=await b.newPage({viewport:{width:1100,height:760}});p.on('pageerror',e=>console.log(g,'ERR',e.message,e.stack.split('\n')[1]));
await p.route('**/fonts.g*/**',r=>r.abort());
await p.goto('file://'+require('path').resolve(__dirname,'..')+'/'+g+'/index.html');await p.fill('#qNom','Ana');await p.click('#qF .btn');
await p.screenshot({path:out+g+'-home.png'});
// recorrer todas las tareas y ejercicios
const D=await p.evaluate(()=>Object.fromEntries(Object.keys(TAREAS).map(k=>[k,TAREAS[k].tipo])));
for(const k in D){for(let l=0;l<9;l++){
 const done=await p.locator(`.nodo[data-k="${k}"].hecha`).count(); if(done)break;
 await p.click(`.nodo[data-k="${k}"]`); if(await p.locator('#dlg[open]').count()){await p.click('#dS');continue}
 if(await p.locator('#sGo').count()) await p.click('#sGo');
 let n=0; while(!(await p.locator('#sF').count())&&n++<30){
  if(await p.locator('#dlg[open]').count()){await p.click('#dS');break}
  await p.evaluate(()=>{const c=document.querySelector('#cu');const pick=[...c.querySelectorAll('.preg')];if(pick.length)pick.forEach(d=>d.querySelector('.op').click());else c.querySelector('.op')?.click();
   c.querySelectorAll('select').forEach(s=>{s.selectedIndex=1;s.dispatchEvent(new Event('change',{bubbles:true}))});
   c.querySelectorAll('input,textarea').forEach(s=>{s.value='the test answer';s.dispatchEvent(new Event('input',{bubbles:true}))});
   c.querySelectorAll('.banco .chip').forEach(x=>x.click());c.querySelector('.pals button')?.click();c.querySelector('.ord button:not(:disabled)')?.click()});
  const w=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.querySelector('.cuerpo').scrollWidth>document.querySelector('.cuerpo').clientWidth);if(w)console.log(g,k,'OVERFLOW');
  if(await p.locator('#sC').isDisabled()){console.log(g,k,'boton desactivado');break}
  await p.click('#sC'); if(l==0&&n==1) await p.screenshot({path:out+g+'-'+k+'.png'});
  if(await p.locator('#evYo').count()){await p.check('#cr0');await p.click('#evYo')}
  await p.click('#sN');}
 if(await p.locator('#sF').count()) await p.click('#sF');
}}
for(const h of ['entrenador','repaso','examen','progreso']){await p.goto('file://'+require('path').resolve(__dirname,'..')+'/'+g+'/index.html#'+h);await p.waitForTimeout(200);await p.screenshot({path:out+g+'-'+h+'.png',fullPage:true})}
// simulacro 0 y completo
for(const x of [0,1]){await p.goto('file://'+require('path').resolve(__dirname,'..')+'/'+g+'/index.html#examen');await p.waitForTimeout(100);await p.click(`[data-x="${x}"]`);let n=0;while(!(await p.locator('.fin .rev').count())&&n++<150){if(await p.locator('#sB').count())await p.click('#sB');else if(await p.locator('#evYo').count()){await p.click('#evYo')}else if(await p.locator('#sN:visible').count())await p.click('#sN');else{if(await p.locator('#rTxt').count())await p.fill('#rTxt','hello');await p.click('#sC')}}
console.log(g,'simulacro',x,'pasos',n,await p.locator('.fin .cifras').innerText());await p.screenshot({path:out+g+'-fin.png'});await p.click('#sF')}
await p.setViewportSize({width:390,height:800});await p.goto('file://'+require('path').resolve(__dirname,'..')+'/'+g+'/index.html#camino');await p.waitForTimeout(200);await p.screenshot({path:out+g+'-movil.png'});
for(const h of ['camino','entrenador','repaso','examen','progreso']){await p.goto('file://'+require('path').resolve(__dirname,'..')+'/'+g+'/index.html#'+h);await p.waitForTimeout(100);if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))console.log(g,h,'overflow móvil')}
await p.close()}await b.close()})()
