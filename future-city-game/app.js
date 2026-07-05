const BUILDINGS=[
 {id:'reactor',name:'Energiezentrum',icon:'⚡',unlock:1,cost:60,credits:4,energy:8,desc:'Grundversorgung der Stadt.'},
 {id:'habitat',name:'Wohnmodul',icon:'🏙️',unlock:1,cost:80,credits:8,energy:-2,desc:'Bringt Bürger und Steuern.'},
 {id:'lab',name:'Forschungs-Labor',icon:'🧬',unlock:2,cost:180,credits:18,energy:-6,desc:'Schaltet schneller neue Technik frei.'},
 {id:'drone',name:'Drohnen-Hafen',icon:'🛸',unlock:3,cost:320,credits:34,energy:-10,desc:'Automatisierte Logistik.'},
 {id:'tower',name:'Neon-Tower',icon:'🌐',unlock:5,cost:650,credits:75,energy:-18,desc:'Premium-Einnahmen.'},
 {id:'quantum',name:'Quanten-Kern',icon:'💠',unlock:8,cost:1300,credits:120,energy:45,desc:'Hochtechnologie ohne Levelgrenze.'}
];
const storyByLevel=l=>l<2?'Baue dein erstes Energiezentrum und starte die Kolonie.':l<5?'Die Stadt wächst. Erhöhe Produktion und Forschung.':l<10?'Neue Bezirke entstehen. Plane Energie und Credits ausbalanciert.':'Endlosmodus aktiv: Skaliere deine futuristische Metropole weiter.';
let state=load()||{level:1,xp:0,credits:250,energy:0,tiles:Array(20).fill(null),log:['Kolonie gegründet. Startkapital: 250 Credits.'],last:Date.now()};
let selected=null;
function save(){localStorage.setItem('neon-city-save',JSON.stringify(state));}
function load(){try{return JSON.parse(localStorage.getItem('neon-city-save'))}catch{return null}}
function fmt(n){return Math.floor(n).toLocaleString('de-DE')}
function income(){return state.tiles.reduce((a,t)=>{if(!t)return a;let b=BUILDINGS.find(x=>x.id===t.id);let m=t.level||1;a.credits+=b.credits*m;a.energy+=b.energy*m;return a},{credits:0,energy:0})}
function addLog(t){state.log.unshift(new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' · '+t);state.log=state.log.slice(0,40)}
function needXp(){return 100+state.level*45}
function gainXp(x){state.xp+=x;while(state.xp>=needXp()){state.xp-=needXp();state.level++;state.credits+=100+state.level*20;addLog('Level '+state.level+' erreicht. Bonus-Credits erhalten.')}}
function collect(auto=false){let inc=income();state.credits+=Math.max(0,inc.credits);state.energy+=inc.energy;if(inc.credits||inc.energy){gainXp(Math.max(3,Math.floor(inc.credits/3)));if(!auto)addLog('Produktion eingesammelt: '+fmt(inc.credits)+' Credits, '+fmt(inc.energy)+' Energie.')}save();render();}
setInterval(()=>collect(true),5000);
function build(id){if(selected===null){alert('Wähle zuerst ein freies Feld in der Stadt.');return}if(state.tiles[selected]){alert('Dieses Feld ist belegt. Tippe es an, um es später aufzuwerten.');return}let b=BUILDINGS.find(x=>x.id===id);if(state.level<b.unlock)return;if(state.credits<b.cost){alert('Nicht genug Credits.');return}state.credits-=b.cost;state.tiles[selected]={id,level:1};gainXp(25+b.unlock*6);addLog(b.name+' gebaut.');selected=null;save();render();}
function upgradeTile(i){let t=state.tiles[i];if(!t){selected=i;render();return}let b=BUILDINGS.find(x=>x.id===t.id);let cost=Math.floor(b.cost*(t.level+1)*0.8);if(state.credits<cost){alert('Upgrade kostet '+fmt(cost)+' Credits.');return}state.credits-=cost;t.level++;gainXp(35+t.level*10);addLog(b.name+' auf Stufe '+t.level+' verbessert.');save();render();}
function render(){document.getElementById('level').textContent=state.level;document.getElementById('xp').textContent=fmt(state.xp)+' / '+fmt(needXp());document.getElementById('credits').textContent=fmt(state.credits);document.getElementById('energy').textContent=fmt(state.energy);document.getElementById('story').textContent=storyByLevel(state.level);let inc=income();document.getElementById('incomeText').textContent=fmt(inc.credits)+' Credits / '+fmt(inc.energy)+' Energie';
 let grid=document.getElementById('grid');grid.innerHTML='';state.tiles.forEach((t,i)=>{let d=document.createElement('button');d.className='tile'+(selected===i?' selected':'');if(t){let b=BUILDINGS.find(x=>x.id===t.id);d.innerHTML=`<span><span class="icon">${b.icon}</span>${b.name}</span><span class="lvl">S${t.level}</span>`}else d.innerHTML='<span class="small">Freies Feld</span>';d.onclick=()=>upgradeTile(i);grid.appendChild(d)});
 let box=document.getElementById('buildings');box.innerHTML='';BUILDINGS.forEach(b=>{let locked=state.level<b.unlock;let el=document.createElement('div');el.className='card '+(locked?'locked':'');el.innerHTML=`<h3><span>${b.icon} ${b.name}</span><span>Lvl ${b.unlock}</span></h3><p>${b.desc}</p><div class="row"><span class="small">Kosten: ${fmt(b.cost)} Credits</span><button ${locked?'disabled':''}>Bauen</button></div><div class="small">Produktion: ${fmt(b.credits)} Credits, ${fmt(b.energy)} Energie</div>`;el.querySelector('button').onclick=()=>build(b.id);box.appendChild(el)});
 document.getElementById('logList').innerHTML=state.log.map(x=>`<div>${x}</div>`).join('');}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab,.tabPage').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.getElementById(b.dataset.tab).classList.add('active')});
document.getElementById('collectBtn').onclick=()=>collect(false);document.getElementById('saveBtn').onclick=()=>{save();addLog('Spielstand gespeichert.');render()};document.getElementById('resetBtn').onclick=()=>{if(confirm('Spielstand wirklich löschen?')){localStorage.removeItem('neon-city-save');location.reload()}};
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});render();
