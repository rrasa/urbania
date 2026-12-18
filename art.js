// Orthographic projection. One plot is a unit square in X/Z.
let c
const sin=Math.sin,cos=Math.cos,P=Math.PI*2
export function use(ctx){c=ctx;c.lineJoin=c.lineCap='round'}
function xy(x,z,h=0){return [(x-z)*60,(x+z)*31-h*73]}
function tint(s,m){return '#'+s.slice(1).match(/../g).map(v=>Math.min(255,Math.round(parseInt(v,16)*m)).toString(16).padStart(2,'0')).join('')}
function path(a,f,w=0){c.beginPath();for(const p of a)c.lineTo(...p);if(w){c.lineWidth=w;c.strokeStyle=f;c.stroke()}else{c.closePath();c.fillStyle=f;c.fill()}}
const face=(pts,f)=>path(pts.map(p=>xy(...p)),f)
const line=(pts,f,w)=>path(pts.map(p=>xy(...p)),f,w)
function oval(X,Y,r,s,f){c.beginPath();c.ellipse(X,Y,r,s,0,0,P);c.fillStyle=f;c.fill()}
function dot(x,z,h,r,f,aspect=.52){oval(...xy(x,z,h),r,r*aspect,f)}
function box(x,z,h,w,d,a,f,l=tint(f,.92),r=tint(f,.77)){
 const X=x+w/2,Z=z+d/2,A=x-w/2,B=z-d/2,H=h+a
 face([[A,Z,h],[X,Z,h],[X,Z,H],[A,Z,H]],l)
 face([[X,Z,h],[X,B,h],[X,B,H],[X,Z,H]],r)
 face([[A,B,H],[X,B,H],[X,Z,H],[A,Z,H]],f)
}
function ball(x,z,h,r,f,k=1){
 const [u,v]=xy(x,z,h),g=c.createRadialGradient(u-r*.34,v-r*k*.49,0,u,v,r*k)
 g.addColorStop(0,tint(f,1.13));g.addColorStop(.62,f);g.addColorStop(1,tint(f,.78));oval(u,v,r,r*k,g)
}
const shadow=(x,z,r)=>dot(x+.045,z,0,r,'#285f452e')
function tree(x,z,s=1,n=0){
 shadow(x,z,16*s);box(x,z,0,.067*s,.067*s,.34*s,'#a2613c')
 let f=['#62b85b','#9dce49','#3eaa79','#f69792','#50b973'][n%5]
 if(n===2){
 for(let j=0;j<3;j++){let y=.14+j*.145,r=.21-j*.036
 for(let i=0;i<4;i++){let a=i*P/8-P/8,b=a+P/8
 face([[x+r*s*cos(a),z+r*s*sin(a),y*s],[x+r*s*cos(b),z+r*s*sin(b),y*s],[x,z,(y+.36)*s]],tint(f,[.79,.92,1.11,1.02][i]+j*.05))}}
 }else{
 ball(x,z,.39*s,14*s,f,1.22);ball(x-.085*s,z+.055*s,.345*s,9*s,tint(f,1.05));ball(x+.1*s,z+.02*s,.32*s,9*s,f)
 ball(x,z,.505*s,10*s,tint(f,1.05))
 }
}
function bush(x,z,n=0){shadow(x,z,9);ball(x,z,.068,7,n%2?'#83c841':'#4cb963');ball(x-.085,z,.05,5,'#91d649')}
function lawn(n){
 for(let i=1;i<18;i++){
 let x=sin(i*97+n)*.42,z=cos(i*11+n*7)*.43
 if(i%5===0){dot(x,z,.02,2.2,i===10?'#fffdf3':'#ffdf55',1);dot(x+.045,z,.018,1.6,'#fff8e6',1)}
 else line([[x,z,0],[x+.008,z,.03],[x+.023,z,.01]],i%2?'#99cc5b':'#d2eb82',1.6)
 }
}
function win(u,h,b,side=false,lit=false){
 const slab=(u0,v,y,w,d,a,f)=>side?box(v,u0,y,d,w,a,f):box(u0,v,y,w,d,a,f)
 slab(u,b,h,.145,.022,.175,'#ffffed')
 slab(u,b+.013,h+.024,.106,.02,.13,lit?'#ffd679':'#48738b')
 slab(u,b+.032,h,.17,.05,.025,'#ffedbd')
 slab(u,b+.024,h+.03,.012,.01,.13,'#faedd3')
 if(lit){c.save();c.globalCompositeOperation='screen';dot(...(side?[b,u]:[u,b]),h+.09,9,'#ffd25859',1);c.restore()}
}
function roof(w,d,h,f){
 const x=w/2,z=d/2,H=h+.29
 face([[-x,z,h],[x,z,h],[0,z,H]],'#ffedc8')
 face([[-x,-z,h],[0,-z,H],[0,z,H],[-x,z,h]],tint(f,1.09))
 face([[0,-z,H],[x,-z,h],[x,z,h],[0,z,H]],tint(f,.91))
 for(let i=1;i<5;i++)line([[i*x/5,-z,H-i*.058],[i*x/5,z,H-i*.058]],tint(f,.82),1.4)
 line([[-x,z,h],[0,z,H],[x,z,h]],tint(f,.77),5)
 line([[-x,z,h+.02],[0,z,H+.02],[x,z,h+.02]],f,4)
 line([[0,-z,H],[0,z,H]],tint(f,1.09),4)
 dot(0,z+.01,h+.105,3.1,'#566d7b',1)
}
function building(type,n,night){
 const tall=type==='gedung',shop=type==='toko',hall=type==='balai'
 const levels=tall?3+n%3:hall?2:1
 const h=levels*.34+.08,w=tall?.58:.66,b=w/2
 const f=hall?'#e16444':shop?(n%2?'#f58258':'#45b6b1'):['#f47248','#58b6c7','#f59c40','#ed6651','#738dd6'][n%5]
 box(.035,0,.002,.79,.78,.025,'#ece1b8')
 
 for(let j=0;j<levels;j++){
 box(0,0,j*.34+.02,w,w,j===levels-1?.42:.35,'#fff1cc')
 if(j){
 const band=tall?'#69aeca':'#ffcb84'
 line([[-b,b,j*.34+.043],[b,b,j*.34+.043],[b,-b,j*.34+.043]],band,3)
 }
 for(let k of [-.19,.19]){if(!shop)win(k,.12+j*.34,b,false,night);win(k,.12+j*.34,b,true,night)}
 }
 box(0,b,.035,.14,.036,.24,'#965237');dot(.04,b+.032,.145,1.25,'#ffde6e',1)
 box(0,b+.048,0,.23,.13,.05,'#fffbda')
 if(tall||shop){
 box(0,0,h,w+.08,w+.08,.08,f);box(0,0,h+.08,w-.04,w-.04,.026,'#fff3da')
 box(-.085,-.06,h+.106,.25,.21,.11,'#a1b9c1')
 if(shop){
 box(0,b,.07,.58,.032,.22,'#437585')
 for(let i=-3;i<=3;i++){
 let a=(i-.5)*.104,g=i%2?f:'#fff8df'
 face([[a,b,.4],[a+.105,b,.4],[a+.105,.49,.32],[a,.49,.32]],g)
 box(a+.052,.49,.27,.104,.016,.054,g)}
 box(0,b+.03,.064,.034,.04,.21,'#fff5d6')
 }
 }else{
 box(-.16,-.15,h,.106,.105,.325,'#b96142');box(-.16,-.15,h+.32,.14,.13,.042,'#fff2da')
 roof(.79,.78,h+.03,f)
 if(hall){
 box(0,0,h+.18,.33,.33,.42,'#fff6dd')
 dot(0,.174,h+.425,9,'#925537',1);dot(0,.18,h+.425,7,'#fffada',1)
 line([[0,.19,h+.49],[0,.19,h+.425],[.055,.19,h+.42]],'#475563',1.8)
 roof(.43,.42,h+.59,'#3b98aa')
 line([[0,0,h+.87],[0,0,h+1.15]],'#795043',2)
 face([[0,0,h+1.15],[.23,0,h+1.105],[0,0,h+1.01]],'#ff5955')
 }}
 bush(-.29,.399);bush(.325,.38);if(!shop)tree(.374,-.27,.74,n%3)
}
function park(n){
 box(0,0,0,.19,1,.01,'#f4d791');box(0,0,0,1,.18,.011,'#f7dfa0')
 tree(-.27,-.28,1.12,3);tree(.31,-.28,.86,2)
 dot(0,0,.023,21,'#c09d74');dot(0,0,.073,21,'#fff6da');dot(0,0,.08,17,'#44cbde')
 box(0,0,.08,.085,.085,.15,'#f6f7d9');dot(0,0,.23,10,'#fffbea');dot(0,0,.24,8,'#4cd6ec')
 for(let i=-1;i<=1;i+=2)line([[0,0,.24],[.074*i,0,.36],[.13*i,0,.32],[.18*i,0,.12]],'#eaffff',2)
 bush(.31,.26);bush(-.36,.28)
}
function street(a){
 box(0,0,0,1.001,1.001,.012,'#d9d9c8')
 const f='#788894'
 box(0,0,.012,.73,.73,.003,f)
 for(let [x,z] of a){
 box(x*.25,z*.25,.012,x?.51:.73,z?.51:.73,.003,f)
 box(x*.31,z*.31,.015,x?.205:.028,z?.205:.028,.001,'#fff6c9')
 if(a.length>2)for(let i=-2;i<=2;i++)box(x*.42+i*z*.13,z*.42+i*x*.13,.017,x?.113:.063,z?.113:.063,.002,'#fffef1')
 }
}
export function tile(type,n,roads=[],night=false){
 if(type==='jalan'){street(roads);return}
 lawn(n)
 if(type==='rumput')return
 if(type==='hutan'){tree(-.21,-.2,1.12,n%3);tree(.2,-.12,.9,2);bush(.15,.28);if(n%2)tree(-.16,.23,.72,1)}
 else if(type==='taman')park(n)
 else if(type==='danau'){
 dot(0,0,.01,40,'#92bc58');dot(0,0,.024,38,'#fff0af');dot(0,0,.03,35,'#42cbd4')
 for(let i=0;i<4;i++)dot(sin(i*3)*.21,cos(i*4)*.2,.042,6,'#74b94b')
 ball(.17,-.12,.066,3,'#ffabc3');tree(-.28,-.27,.94,2);bush(.31,.27)
 }else building(type,n,night)
}
export function car(f,side){
 c.save();if(side)c.scale(-1,1)
 shadow(0,0,14)
 for(let x of [-.095,.095])dot(x,.092,.055,3,'#333e48',1)
 box(0,0,.065,.32,.17,.088,f);box(0,0,.15,.185,.16,.067,'#34576a');box(0,0,.217,.189,.17,.018,f)
 box(0,.084,.15,.02,.01,.068,f);c.restore()
}
export function ship(){
 box(0,0,0,.6,.24,.09,'#d58851');box(0,0,.09,.62,.26,.05,'#fff5cf')
 line([[0,0,.13],[0,0,.86]],'#9b6240',2.2)
 face([[-.03,0,.82],[-.03,0,.21],[-.36,0,.21]],'#fffdf1')
 face([[.03,0,.68],[.29,0,.2],[.03,0,.2]],'#ff8063')
}

