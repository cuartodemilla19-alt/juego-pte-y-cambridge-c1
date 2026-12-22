const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const o=require('path').join(__dirname,'capturas')+'/';
await Promise.all(['pte','c1'].map(async g=>{const p=await b.newPage({viewport:{width:760,height:900},colorScheme:'dark'});p.on('pageerror',e=>console.log(g,'ERR',e.message));await p.route('**/fonts.g*/**',r=>r.abort());
await p.addInitScript(()=>{window.log=[];const docs={};window.claude={use:async n=>({
 user:{id:async()=>'u1'},
 db:{collection:c=>({doc:k=>({set:async d=>{docs[k]=d;log.push('set')}}),onSnapshot:f=>setTimeout(()=>f({metadata:{fromCache:false},docs:[]}),50)})},
 tts:{speak:async l=>{log.push('tts'+l.length)},stop(){}},
 dictation:(()=>{let F,P,St;return{start:async()=>{setTimeout(()=>{F({text:'Coral reefs cover less than one percent'});},50)},stop:async()=>{St({state:'idle'})},onPartial:f=>(P=f,()=>{}),onFinal:f=>(F=f,()=>{}),onState:f=>(St=f,()=>{})}})(),
 sample:{json:async q=>{if(q.includes('NEW')){const ex=JSON.parse(q.split('Example: ')[1].split('\nReply')[0]);return{items:[ex]}}return{notas:[{c:'Contenido',n:80,m:'<b>bien</b>'},{c:'Gramática',n:70,m:'ok'}],errores:[{mal:'he go',bien:'he goes',por:'tercera persona'}],mejor:'Better <i>text</i>',consejo:'Más ejemplos'}}}
}[n]||null)}});
const u='file://'+require('path').resolve(__dirname,'..')+'/'+g+'/index.html';await p.goto(u);await p.fill('#qNom','Leo');await p.click('#qF .btn');await p.waitForTimeout(200);await p.screenshot({path:o+g+'-osc.png'});
const k=g=='pte'?'we':'w1';await p.click(`.nodo[data-k=${k}]`);await p.click('#sGo');await p.fill('#rTxt','He go to school. '.repeat(55));await p.click('#sC');await p.click('#evIA');await p.waitForSelector('#sN');console.log(g,'nota IA',await p.locator('.tt').innerText());await p.screenshot({path:o+g+'-ia.png'});await p.click('#sN');await p.click('#sF');
if(g=='pte'){await p.click('.nodo[data-k=ra]');await p.click('#sGo');await p.click('.mic');await p.waitForTimeout(150);await p.click('.mic');await p.click('#sC');console.log('voz',(await p.locator('.pie .txt').innerText()).slice(-160));await p.click('#sX');await p.click('#dY');console.log('retomar:',await p.locator('#cGo').innerText());await p.click('#cGo');console.log('sigue',await p.locator('.tar b').innerText());await p.click('#sX');await p.click('#dY')}
await p.goto(u+'#entrenador');await p.waitForTimeout(150);await p.click('[data-m=gen]');await p.selectOption('#genK',g=='pte'?'hiw':'l3');await p.click('#genB');await p.waitForSelector('.audio .pl');await p.click('.audio .pl');await p.waitForTimeout(100);console.log(g,'log',await p.evaluate(()=>log.join()));await p.click('#sX');
await p.reload();console.log('tras recargar',await p.locator('.nota,.tablero p').first().innerText());await p.close()}));await b.close()})()
