import '@fontsource-variable/nunito'
import './style.css'
import {createIcons,UsersRound,Smile,Settings,ClipboardCheck,ChartNoAxesColumn,Plus,Minus,RotateCw,Scan,MousePointer2,Trash2,Sun,Moon,Pause,Play} from 'lucide'
import {use,tile,car,ship} from './art'
const $=q=>document.querySelector(q), icons=()=>createIcons({icons:{UsersRound,Smile,Settings,ClipboardCheck,ChartNoAxesColumn,Plus,Minus,RotateCw,Scan,MousePointer2,Trash2,Sun,Moon,Pause,Play}})
const world=$('#world'),ctx=world.getContext('2d'),sea=$('#sea'),bg=sea.getContext('2d'),modal=$('dialog'),key='urbania.v1'
const types=['pilih','jalan','rumah','toko','gedung','taman','hapus'],cost=[0,20,90,140,320,65,0],names=['Pilih','Jalan','Rumah','Toko','Gedung','Taman','Hapus']
const labels={rumput:'Lahan kosong',hutan:'Pepohonan',danau:'Kolam teratai',balai:'Balai kota',...Object.fromEntries(types.map((v,i)=>[v,names[i]]))}
const info={rumput:'Pilih bangunan di bawah lalu ketuk petak ini.',hutan:'Pohon membuat warga senang. Kamu bisa langsung membangun di petak ini.',danau:'Kolam alami yang dilindungi. Menambah kebahagiaan warga.',balai:'Pusat pemerintahan pulau. Ketuk ikon grafik untuk mengatur pajak.',jalan:'Hubungkan jalan ke balai kota agar rumah dan tempat usaha aktif.',taman:'Ruang hijau untuk warga. Menambah kebahagiaan dan menarik penduduk.',rumah:'Tempat tinggal untuk 12 warga.',gedung:'Apartemen untuk 36 warga.',toko:'Menghasilkan hingga 24 koin per hari jika ada cukup warga.'}
const fresh=()=>({map:['f.gfrfh.f','fhrg.s.hh','f=======f','h.=p=h=hf','fp=.bs=.w','h.=hfp=.f','f=======h','.hr.f..sf','f..wf...f'].join('').split('').map(ch=>({f:'hutan',g:'gedung',h:'rumah',p:'taman','=':'jalan',r:'rumah',s:'toko',b:'balai','.':'rumput',w:'danau'})[ch]),day:1,hour:8,cash:2500,pop:128,tax:8,won:[],built:0,name:'Urbania',quiet:matchMedia('(prefers-reduced-motion:reduce)').matches})
let s=fresh()
try{s=JSON.parse(localStorage.getItem(key))||s}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{notify('Penyimpanan lokal tidak tersedia')}}
const fmt=n=>n.toLocaleString('id-ID'),dir=[[1,0],[0,1],[-1,0],[0,-1]],idx=(x,z)=>x<0||x>8||z<0||z>8?-1:x+9*z,near=i=>dir.map(([x,z])=>idx(i%9+x,Math.floor(i/9)+z))
let active,cap,happy,net,traffic,taxIncome,shopIncome,fees,shops,road,green
function calculate(){
 const count=t=>s.map.filter(v=>v===t).length
 road=new Set()
 function walk(i){if(s.map[i]!=='jalan'||road.has(i))return;road.add(i);near(i).forEach(walk)}
 near(40).forEach(walk)
 active=i=>near(i).some(j=>road.has(j))
 const on=t=>s.map.filter((v,i)=>v===t&&active(i)).length
 cap=on('rumah')*12+on('gedung')*36;shops=on('toko')
 green=count('taman')*4+count('hutan')*.65+count('danau')*2
 traffic=Math.min(100,Math.round((s.pop+shops*7)*6/Math.max(1,road.size)))
 happy=Math.max(0,Math.min(100,Math.round(75+green+Math.min(8,shops*2)-s.tax*1.75-traffic*.34-(s.pop>cap?20:0))))
 taxIncome=Math.floor(s.pop*s.tax/10);shopIncome=Math.min(shops*24,s.pop)
 fees=count('jalan')+count('taman')*3+count('gedung')*4
 net=taxIncome+shopIncome-fees
 $('#gold').textContent=fmt(s.cash);$('#pop').textContent=fmt(s.pop);$('#joy').textContent=happy+'%'
 $('#goals').classList.toggle('ready',missions().some(([_,ok],i)=>ok&&!s.won.includes(i)))
}
function missions(){return [['Bangun 3 petak',s.built>=3],['Tampung 180 warga',s.pop>=180],['Capai kebahagiaan 90%',happy>=90],['Hubungkan 5 toko',shops>=5]]}
function clock(){
 $('#clock').innerHTML='<i data-lucide="'+(night()?'moon':'sun')+'"></i> Hari '+s.day+' <b>'+String(s.hour).padStart(2,'0')+':00</b>'
 icons()
}
function night(){return s.hour>=19||s.hour<6}
let speed=1,paused=false,tool=0,hover=-1,turn=0,zoom=1,dx=0,dy=0,timer
function notify(str){clearTimeout(timer);$('#tip').hidden=false;$('#tip').textContent=str;timer=setTimeout(hint,2400)}
function hint(){clearTimeout(timer);$('#tip').hidden=!tool;$('#tip').textContent=tool===6?'Ketuk petak untuk membongkar':names[tool]+' · '+cost[tool]+' koin per petak'}
function choose(i){tool=i;document.querySelectorAll('nav button').forEach((el,k)=>{el.classList.toggle('sel',k===i);el.setAttribute('aria-pressed',k===i)});hint();dirty=true}
function thumb(canvas,t,n){
 const a=canvas.getContext('2d');use(a);a.translate(canvas.width/2,canvas.height*.69);a.scale(.95,.95)
 if(t==='jalan'){a.scale(1.14,1.14);a.translate(0,-18)}
 if(t==='gedung'){a.scale(.59,.59);a.translate(0,14)}
 tile(t,n,[[1,0],[-1,0]])
}
types.forEach((t,i)=>{
 const b=document.createElement('button');b.innerHTML=(i&&i!==6?'<canvas width="132" height="122"></canvas>':'<i data-lucide="'+(i?'trash-2':'mouse-pointer-2')+'"></i>')+names[i]
 $('nav').append(b);b.onclick=()=>choose(tool===i?0:i)
 if(b.firstChild.tagName==='CANVAS')thumb(b.firstChild,t,0)
})
thumb($('#badge'),'rumah',0)
const metric=(a,b)=>'<div class="metric"><span>'+a+'</span><b>'+b+'</b></div>'
function show(title,html,actions=[]){
 $('#content').innerHTML='<h2>'+title+'</h2>'+html
 for(const [text,fn,warn] of actions){const b=document.createElement('button');b.textContent=text;b.onclick=fn;if(warn)b.className='warn';$('#content').append(b)}
 if(!modal.open)modal.showModal()
}
$('.close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
function stats(){
 show('Kondisi kota',metric('Warga / kapasitas',s.pop+' / '+cap)+metric('Kebahagiaan',happy+'%')+metric('Kemacetan',traffic+'%')+metric('Toko aktif',shops)+metric('Jalan terhubung',road.size)+metric('Pemasukan bersih',(net>=0?'+':'')+net+' / hari')+'<p>Bangun di samping jalan yang tersambung ke balai kota. Tambah taman, jalan, dan toko agar warga betah. Saat tengah malam, kas dan populasi diperbarui.</p>',[['Atur pajak',report]])
}
function report(){
 show('Keuangan',metric('Kas kota',fmt(s.cash))+metric('Pajak warga','+'+taxIncome)+metric('Pendapatan toko','+'+shopIncome)+metric('Perawatan','−'+fees)+metric('Bersih per hari',net)+'<p>Pajak warga · <b id="pct">'+s.tax+'%</b></p><input type="range" aria-label="Pajak" min="0" max="25" value="'+s.tax+'"><p>Pajak tinggi mengurangi kebahagiaan. Warga mulai pindah jika kebahagiaan di bawah 45%.</p>',[['Simpan pajak',()=>{s.tax=+$('input').value;calculate();save();stats()}]])
 $('input').oninput=e=>$('#pct').textContent=e.target.value+'%'
}
$('#stats').onclick=stats;$('#report').onclick=report
$('#goals').onclick=function goals(){
 show('Misi kota','<p>Selesaikan tiap misi untuk memperoleh 150 koin.</p>'+missions().map(([text,ok],i)=>metric(text,s.won.includes(i)?'Selesai':ok?'Siap!':'Belum')).join(''),missions().flatMap(([text,ok],i)=>ok&&!s.won.includes(i)?[['Klaim · '+text,()=>{s.won.push(i);s.cash+=150;calculate();save();goals()}]]:[]))
}
$('#settings').onclick=function settings(){
 show('Pengaturan','<p>Progres disimpan otomatis di browser ini. Geser peta dengan satu jari dan cubit dengan dua jari untuk mengatur zoom.</p>',[['Animasi ringan · '+(s.quiet?'Aktif':'Nonaktif'),()=>{s.quiet=!s.quiet;save();dirty=true;settings()}],['Panduan membangun',stats],['Mulai ulang kota',()=>show('Mulai ulang?','Progres kota saat ini akan hilang.',[['Batal',settings],['Ya, mulai lagi',()=>{s=fresh();turn=0;zoom=1;dx=dy=0;choose(0);refresh();modal.close()},true]]),true]])
}
function act(i){
 if(i<0)return
 let t=s.map[i]
 const needs=['toko','gedung','rumah'].includes(t)
 if(!tool)return show(labels[t],'<p>'+info[t]+'</p>'+(needs?metric('Status',active(i)?'Terhubung':'Butuh jalan'):''),t==='balai'?[['Statistik kota',stats]]:t==='rumput'||t==='hutan'?[['Bangun rumah · 90',()=>{modal.close();choose(2);act(i);tool=0;document.querySelectorAll("nav button").forEach((el,k)=>{el.classList.toggle("sel",!k);el.setAttribute("aria-pressed",!k)})}]]:[])
 if(t==='balai'||t==='danau')return notify('Petak ini dilindungi')
 if(tool===6){
 if(t==='rumput')return notify('Petak sudah kosong')
 const back=Math.floor((cost[types.indexOf(t)]||0)/2)
 return show('Bongkar '+labels[t].toLowerCase()+'?', '<p>Koin kembali · '+back+'</p>',[['Batal',()=>modal.close()],['Bongkar',()=>{s.cash+=back;s.map[i]='rumput';refresh();modal.close()},true]])
 }
 if(!['rumput','hutan'].includes(t))return notify('Pilih rumput atau pepohonan yang masih kosong')
 if(s.cash<cost[tool])return notify('Koin belum cukup')
 s.cash-=cost[tool];s.built++;s.map[i]=types[tool];refresh()
 notify((tool>=2&&tool<=4&&!active(i))?'Tambahkan jalan yang terhubung ke balai kota':names[tool]+' dibangun!  −'+cost[tool])
}

let stretch=1,W,H,D,k,cx,cy,dirty=true,elapsed=0,shade=0
const PI=Math.PI,rand=i=>(Math.sin(i*78.233)*43758.55%1+1)%1
const land=document.createElement('canvas'),a=land.getContext('2d')
function poly(g,v,f,w=0){g.beginPath();for(const p of v)g.lineTo(...p);g.closePath();if(w){g.strokeStyle=f;g.lineWidth=w;g.stroke()}else{g.fillStyle=f;g.fill()}}
function diamond(x,y,r){return [[x-r,y],[x,y-r*31/60],[x+r,y],[x,y+r*31/60]]}
function logical(x,z){for(let i=0;i<turn;i++)[x,z]=[z,8-x];return idx(x,z)}
function pos(x,z){return [(x-z)*60,(x+z-8)*31]}
function island(){
 const scale=Math.max(1,Math.min(2.2,k*D*1.65))
 land.width=1160*scale;land.height=800*scale
 a.setTransform(scale,0,0,scale,580*scale,435*scale);use(a)
 const shape=diamond(0,0,535)
 for(let [y,f,w] of [[37,'#52b9bb77',56],[34,'#ccfff3',37],[32,'#fbe4a8',31],[25,'#c68150',13],[18,'#e9aa65',13],[10,'#629e4b',12],[3,'#83bd50',12],[0,'#aedc69',10]]){
 let p=shape.map(([x,v])=>[x,v+y]);poly(a,p,f);poly(a,p,f,w)
 }
 for(let j=0;j<17;j++)for(let x=0;x<9;x++){
 const z=j-x;if(z<0||z>8)continue
 const [u,v]=pos(x,z)
 poly(a,diamond(u,v,60),['#afdf6b','#bae574','#b2df65','#b9e472'][Math.floor(rand(j*9+x)*4)])
 poly(a,diamond(u,v,60),'#89bd5266',.95)
 }
 for(let j=0;j<17;j++)for(let x=0;x<9;x++){
 const z=j-x;if(z<0||z>8)continue
 const i=logical(x,z),t=s.map[i]
 a.save();a.translate(...pos(x,z))
 if(['rumah','gedung','toko','balai'].includes(t))poly(a,[[0,25],[54,9],[35,-15],[0,-17],[-33,-1]],'#4665433b')
 tile(t,i,dir.filter(([u,v])=>s.map[logical(x+u,z+v)]==='jalan'),night());a.restore()
 }
 dirty=true
}
function resize(){
 W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio,W<760?2:1.55)
 for(let el of [world,sea]){el.width=W*D;el.height=H*D;el.getContext('2d').setTransform(D,0,0,D,0,0)}
 bg.lineCap='round'
 for(let i=0;i<Math.min(500,W*H/2100);i++){
 const x=W*rand(i),y=H*rand(i+916),w=rand(i+72)*10+2
 bg.beginPath();bg.moveTo(x,y);bg.lineTo(x+w,y);bg.strokeStyle=i%3?'#ffffff66':'#3ebed238';bg.lineWidth=1+w/6;bg.stroke()
 }
 k=Math.min((W-(W<=740?8:126))/1130,(H-(H<551&&W>620?131:W<=740?298:222))/695)
 k=Math.max(.19,k);cx=W/2;cy=H/2+(W<=740&&H>550?12:-4)*k;stretch=W<=740?Math.min(1.29,Math.max(1,(H-290)/(680*k))):1
 island()
}
function render(){
 ctx.clearRect(0,0,W,H)
 let t=s.quiet?0:elapsed
 for(let i=0;i<32;i++){
 let x=rand(i+330)*W,y=rand(i+123)*H,r=2.7+Math.sin(t*2+i)*2
 poly(ctx,[[x-r,y],[x-1,y-1],[x,y-1.6*r],[x+1,y-1],[x+r,y],[x+1,y+1],[x,y+1.6*r],[x-1,y+1]],'#ffffffbf')
 }
 // Small banks of clouds on the outer edges of the bay.
 for(let i=0;i<4;i++){
 const u=(i%2?W*.94:W*.065)+Math.sin(t*.13+i)*12,v=H*[.27,.75,.8,.21][i]
 ctx.save();ctx.translate(u,v);const r=Math.min(W/850,H/600);ctx.scale(r,r)
 for(const [y,color] of [[11,'#4aaebc40'],[4,'#c6f2f7'],[0,'#fffef4']]){
 ctx.fillStyle=color;ctx.beginPath()
 for(const [x,z,w,h] of [[0,0,53,13],[-29,-6,19,13],[-6,-14,24,20],[18,-9,20,14],[38,-3,14,10]]){
 ctx.moveTo(x+w,z+y);ctx.ellipse(x,z+y,w,h,0,0,PI*2)
 }ctx.fill()
 }
 ctx.restore()
 }
 use(ctx);ctx.save();ctx.translate(cx+dx,cy+dy);ctx.scale(k*zoom,k*zoom*stretch)
 for(let [x,y] of [[-426,162],[407,-188]]){
 ctx.save();ctx.translate(x+6*Math.sin(t*.36),y+Math.sin(t+x)*3);if(x>0)ctx.scale(-1,1)
 ctx.fillStyle='#53b9cd';ctx.beginPath();ctx.ellipse(1,4,29,10,.43,0,7);ctx.fill();ship();ctx.restore()
 }
 ctx.drawImage(land,-580,-435,1160,800)
 for(let i=0;i<Math.min(9,3+Math.floor(s.pop/42));i++){
 const f=(t*.53*(1-traffic*.006)+i*2.69)%16,j=Math.floor(f/4),m=f-j*4
 const x=[2+m,6,6-m,2][j],z=[2,2+m,6,6-m][j]
 if(!road.has(logical(Math.round(x),Math.round(z))))continue
 ctx.save();ctx.translate(...pos(x,z));car(['#ff6558','#ffcf48','#edfff7','#57d2ff'][i%4],j%2);ctx.restore()
 }
 if(hover>=0){
 const [x,z]=pos(hover%9,Math.floor(hover/9))
 poly(ctx,diamond(x,z-2,59),'#ffffee55');poly(ctx,diamond(x,z-2,59),'#fffdeb',3)
 }
 ctx.restore()
 if(shade){ctx.fillStyle=night()?'rgba(35,33,108,.37)':'rgba(255,144,61,.20)';ctx.fillRect(0,0,W,H)}
 dirty=false
}
function refresh(){calculate();clock();shade=night()||s.hour===6||s.hour>=17;island();save()}
function pointer(x,y){
 const u=(x-cx-dx)/(60*k*zoom),v=(y-cy-dy)/(31*k*zoom*stretch)
 return [Math.round(4+(u+v)/2),Math.round(4+(v-u)/2)]
}
const fingers=new Map()
let moved=false,pinch=0,origin
const distance=()=>{const [p,q]=[...fingers.values()];return Math.hypot(q[0]-p[0],q[1]-p[1])}
function limits(){dx=Math.min(W*.40*zoom,Math.max(-W*.40*zoom,dx));dy=Math.min(H*.38*zoom,Math.max(-H*.38*zoom,dy));dirty=true}
function magnify(f){zoom=Math.max(.65,Math.min(3.5,zoom*f));limits()}
world.onpointerdown=e=>{
 world.setPointerCapture(e.pointerId);origin=[e.clientX,e.clientY];fingers.set(e.pointerId,origin)
 moved=fingers.size>1;if(moved)pinch=distance()
}
world.onpointermove=e=>{
 const p=fingers.get(e.pointerId),x=e.clientX,y=e.clientY
 if(!p){hover=idx(...pointer(x,y));dirty=true;return}
 fingers.set(e.pointerId,[x,y])
 if(fingers.size===2){let d=distance();if(pinch)magnify(d/pinch);pinch=d;return}
 if(Math.hypot(x-origin[0],y-origin[1])>6)moved=true
 if(moved){dx+=x-p[0];dy+=y-p[1];hover=-1;limits()}
}
world.onpointerup=e=>{fingers.delete(e.pointerId);if(!moved){const q=pointer(e.clientX,e.clientY);hover=idx(...q);dirty=true;if(hover>=0)act(logical(...q))}}
world.onpointercancel=e=>{fingers.delete(e.pointerId);moved=true}
world.onpointerleave=()=>{hover=-1;dirty=true}
world.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0012))}
$('#plus').onclick=()=>magnify(1.24);$('#minus').onclick=()=>magnify(1/1.24)
$('#center').onclick=()=>{dx=dy=0;zoom=1;dirty=true}
$('#rotate').onclick=()=>{turn=(turn+1)%4;hover=-1;island()}
$('#speed').onclick=()=>{speed=speed===4?1:speed*2;$('#speed').textContent=speed+'×'}
function pause(){ $('#pause').innerHTML='<i data-lucide="'+(paused?'play':'pause')+'"></i>';$('#pause').setAttribute('aria-label',paused?'Lanjutkan':'Jeda');icons()}
$('#pause').onclick=()=>{paused=!paused;pause()}
let last=0,paint=0,hours=0
// Optional local rendering diagnostics.
const measure = location.search === '?fps'
let started=0, countFrames=0
function tick(now){
 const dt=Math.min(.1,(now-last)/1000);last=now
 if(!paused&&!modal.open&&!document.hidden){
 elapsed+=dt*speed;hours+=dt*speed
 if(hours>=5){
 hours-=5;s.hour=(s.hour+1)%24
 if(!s.hour){
 s.day++;s.cash=Math.max(0,s.cash+net)
 s.pop=Math.max(0,Math.min(cap,s.pop+Math.round((happy-45)/4)))
 notify('Hari '+s.day+' · '+(net>=0?'+':'')+net+' koin')
 }
 if(!s.hour)calculate()
 clock();save();shade=night()||s.hour===6||s.hour>=17
 if(s.hour===19||s.hour===6)island()
 dirty=true
 }
 }
 if(dirty||(!paused&&!s.quiet&&!modal.open&&now-paint>31)){render();paint=now;if(measure){countFrames++;if(now-started>3000){document.title="Urbania · "+Math.round(countFrames*1000/(now-started))+" fps";started=now;countFrames=0}}}
 requestAnimationFrame(tick)
}
window.onresize=resize;resize();pause();choose(0);refresh();requestAnimationFrame(tick)

