// node frame.js timeline.json t out.png  -> tek kare önizleme
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
(async()=>{const [tp,t,out]=process.argv.slice(2);const tl=JSON.parse(fs.readFileSync(tp,'utf8'));
const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+path.join(__dirname,'engine.html'));await p.evaluate(x=>window.load(x),tl);
await p.evaluate(x=>window.render(x),parseFloat(t));await p.screenshot({path:out});await b.close()})();
