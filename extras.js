/* extras.js — carregue DEPOIS do script principal: <script src="extras.js"></script> antes de </body> */
(()=>{
const el=(t,c,h,p)=>{const e=document.createElement(t);if(c)e.style.cssText=c;if(h!=null)e.innerHTML=h;if(p)p.append(e);return e},
 mt=(c,o)=>new THREE.MeshLambertMaterial({color:c,...o}),
 sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}},
 lg=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(_){return d}},
 nt=t=>{const n=document.getElementById('shn');if(n)n.textContent=t};
const DEF=['mp5','glock','knife'],FREE=()=>({mp5:1,glock:1,knife:1,kara:1}),
 PR={glock:0,deagle:700,mp5:1100,m4:2900,ak:2700,awp:4500,knife:0,kara:0};
let CR=800,AR=0,AB=0,asN=0,OWN=FREE(),AS=null,tab='GERAL',sub='GERAL',stO=0,fromOv=0,lr=0,fc=0,ft=performance.now();
const CF={mono:0,vol:1,res:'auto',gfx:'alto',fps:0,fp:0,rh:0,rs:5,...lg('trcf',{})};

/* ---------- áudio: mono/estéreo + volume geral ---------- */
const _cn=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(t,...a){const c=this.context;
 if(t&&t===c.destination&&this!==c._mg){if(!c._mg){const g=c.createGain();g.channelCountMode='explicit';g.channelCount=CF.mono?1:2;g.gain.value=CF.vol;_cn.call(g,c.destination);c._mg=g}t=c._mg}
 return _cn.call(this,t,...a)};
const mix=()=>{const g=AC&&AC._mg;if(g){g.channelCount=CF.mono?1:2;g.gain.value=CF.vol}};
function bass(){const a=ac();if(!a)return;const t=a.currentTime,g=a.createGain(),f=a.createBiquadFilter();
 [['sine',95,32,.9],['triangle',170,45,.5]].forEach(([ty,f1,f2,v])=>{const o=a.createOscillator(),k=a.createGain();o.type=ty;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+.7);k.gain.value=v;o.connect(k);k.connect(f);o.start(t);o.stop(t+1)});
 f.type='lowpass';f.frequency.value=240;g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(.001,t+1);f.connect(g);g.connect(a.destination)}

/* ---------- personagens (cabelo branco, colete na cor do time, calça escura, luvas) ---------- */
const gm=(w,h,d)=>new THREE.BoxGeometry(w,h,d),
 GL={leg:gm(.2,.76,.24),tor:gm(.5,.58,.3),arm:gm(.13,.52,.15),glv:gm(.15,.15,.17),bel:gm(.52,.08,.32),pon:gm(.1,.5,.1),bng:gm(.4,.1,.1),gun:gm(.08,.1,.5),hd:new THREE.SphereGeometry(.19,12,10),hr:new THREE.SphereGeometry(.215,12,10)},
 hairM=mt(0xeef2f7),pantsM=mt(0x1d222c),gloveM=mt(0x14171e),skinM=mt(0xf2cfa6),topM=[mt(0x2ec4b6),mt(0xff4655)];
function agent(e){const g=e.m;[...g.children].forEach(c=>{if(c!==e.bx)g.remove(c)});
 const p=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
 p(GL.leg,pantsM,-.13,.38,0);p(GL.leg,pantsM,.13,.38,0);p(GL.bel,pantsM,0,.78,0);p(GL.tor,topM[e.team],0,1.1,0);
 p(GL.arm,skinM,-.33,1.1,0);p(GL.arm,skinM,.33,1.12,-.1);p(GL.glv,gloveM,-.33,.8,0);p(GL.glv,gloveM,.33,.84,-.12);
 p(GL.hd,skinM,0,1.62,0);p(GL.hr,hairM,0,1.68,.03).scale.set(1,.8,1);p(GL.bng,hairM,0,1.74,-.14);p(GL.pon,hairM,0,1.5,.2);e.gun=p(GL.gun,dark,.3,1.05,-.38)}
E.forEach(e=>e.m&&agent(e));

/* ---------- skin azul da AK-47 ---------- */
const bodyM=mt(0xaed0ec,{emissive:0x0b2d55}),accM=mt(0x1f6fe0,{emissive:0x061c40}),glowM=new THREE.MeshBasicMaterial({color:0x4de1ff});
akM.traverse(o=>{if(!o.isMesh)return;if(o.material===steel)o.material=bodyM;else if(o.material===wood)o.material=accM;else if(o.material===gold)o.material=glowM});

/* ---------- último inimigo puxado para o céu ---------- */
const bG=new THREE.CylinderGeometry(.6,.6,70,16,1,true),bM=new THREE.MeshBasicMaterial({color:0x9fe8ff,transparent:true,opacity:.4,side:THREE.DoubleSide,depthWrite:false});
function clr(){if(AS){S.remove(AS.b);AS.e.m&&AS.e.m.scale.set(1,1,1);AS=null}}
function ascend(e){clr();const b=new THREE.Mesh(bG,bM);b.position.set(e.x,35,e.z);S.add(b);AS={e,b,t0:performance.now()};bM.opacity=.4}
function asTick(n){if(!AS)return;const t=(n-AS.t0)/1e3,m=AS.e.m,s=Math.max(0,Math.min(1,(3-t)/1.2));
 if(m){m.rotation.x=0;m.rotation.y+=.2;m.position.y=t*t*4.5;m.scale.set(s,s,s)}else cam.position.y=1.62+t*t*4.5;AS.b.position.set(AS.e.x,35,AS.e.z);bM.opacity=.4*Math.min(1,s+.2)}

/* ---------- economia, escudo, recompensas ---------- */
const _dm=dmg,_er=endRound,_rs=reset;
dmg=function(e,h,by,aw,kd){const was=e.hp;
 if(e===P&&AR>0){const r=kd||(aw?150:h?160:40),ab=Math.min(AR,Math.round(r*.66));AR-=ab;kd=Math.max(1,r-ab)}
 _dm(e,h,by,aw,kd);
 if(by===P&&was>0&&e.hp<=0&&e.team!==0){CR=Math.min(9000,CR+200);if(P.ld[P.w]=='ak'){bass();if(!E.some(x=>x.team!==0&&x.hp>0)){ascend(e);if(MP&&rm){const r=rem.find(x=>x.e===e);rm.presence({an:++asN,av:r?r.id:'',ar:rn})}}}}};
endRound=function(w){const was=ended;_er(w);if(!was)CR=Math.min(9000,CR+(w?1900:2900))};
reset=function(){const fresh=!SC[0]&&!SC[1];if(P.hp<=0||fresh){P.ld=[...DEF];OWN=FREE();AR=0}if(fresh)CR=800;clr();_rs();fz=10;AB=AR;
 setTimeout(()=>{if(play&&!wmO&&!stO&&fz>0)wmOpen()},60)};

/* ---------- menu de compras ---------- */
wmRender=function(){wmn.innerHTML='';
 el('div','display:flex;gap:16px;align-items:baseline',`<h2 style="margin:0">COMPRAR</h2><b style="color:#2ec4b6">$ ${CR}</b><small>${fz>0?'':'fase de compra encerrada'}</small><small id="shn" style="color:#ff9aa2"></small>`,wmn);
 const g=el('div','display:grid;grid-template-columns:1fr 3fr 1fr;gap:10px;width:min(980px,100%);text-align:left',null,wmn),
  col=t=>{const d=el('div','display:flex;flex-direction:column;gap:6px',null,g);el('div','text-align:center;border-bottom:2px solid #2ec4b6;padding:4px;color:#2ec4b6;font-size:13px',t,d);return d},
  sec=(t,c)=>el('div','background:#ffffff1c;padding:3px 8px;font-size:12px;color:#9aa7b4',t,c),
  it=(id,c)=>{const w=WP[id],o=OWN[id]||!PR[id],s=P.ld[w.s]==id,
   b=el('button','padding:14px 10px;border:0;border-radius:4px;font:inherit;color:#fff;text-align:left;background:'+(s?'#2ec4b6':'#3a4a5a')+(o||CR>=PR[id]?'':';opacity:.45'),`${w.n}${id=='ak'?' ❄':''}<br><small>${s?'EQUIPADA':o?(PR[id]?'COMPRADA':'GRÁTIS'):'$ '+PR[id]}</small>`,c);b.onclick=()=>wmPick(id)},
  sh=(t,n,pr,c)=>{const b=el('button','padding:14px 10px;border:0;border-radius:4px;font:inherit;color:#fff;text-align:left;background:'+(AR>=n?'#2ec4b6':'#3a4a5a')+(CR>=pr||AR>=n?'':';opacity:.45'),`${t} (+${n})<br><small>${AR>=n?'EQUIPADO':'$ '+pr}</small>`,c);
   b.onclick=()=>{if(AR>=n)return;if(fz<=0)return nt('Fase de compra encerrada');if(CR<pr)return nt('Créditos insuficientes');CR-=pr;AR=AB=n;wmRender()}};
 const A=col('SIDEARM');it('glock',A);it('deagle',A);sec('CORPO A CORPO',A);it('knife',A);it('kara',A);
 const B=col('PRIMARY'),pg=el('div','display:grid;grid-template-columns:repeat(3,1fr);gap:8px',null,B);
 [['SMGs',['mp5']],['RIFLES',['m4','ak']],['SNIPER',['awp']]].forEach(([t,l])=>{const c=el('div','display:flex;flex-direction:column;gap:6px',null,pg);sec(t,c);l.forEach(id=>it(id,c))});
 const C=col('SHIELDS');sh('Escudo leve',25,400,C);sh('Escudo pesado',50,1000,C);
 el('button','margin-top:12px;padding:10px 22px;border:0;border-radius:8px;font:inherit;background:#555;color:#fff','Fechar',wmn).onclick=wmClose};
wmPick=function(id){const w=WP[id],s=w.s;if(P.ld[s]==id)return wmClose();
 if(!(OWN[id]||!PR[id])){if(fz<=0)return nt('Fase de compra encerrada');if(CR<PR[id])return nt('Créditos insuficientes');CR-=PR[id];OWN[id]=1}
 P.ld[s]=id;P.A[s]=w.mag;if(P.w==s){P.am=P.A[s];P.rl=0;P.zm=0}else sw(s);wmClose()};

/* ---------- configurações ---------- */
const ret=()=>{cx.style.transform=`scale(${CF.rs/5})`;cx.style.filter=`hue-rotate(${CF.rh}deg)`};
function apply(){const g={baixo:[40,.75],'médio':[60,.9],alto:[85,1]}[CF.gfx]||[85,1],d=devicePixelRatio||1;
 let pr=CF.res=='auto'?Math.min(d,1920/innerWidth,2):d*CF.res/100;if(touch)pr=Math.min(pr,1.5);
 R.setPixelRatio(Math.max(.4,Math.min(2,pr*g[1])));S.fog.far=g[0];S.fog.near=g[0]*.3;onresize();ret();fpsE.style.display=CF.fp?'block':'none'}
const save=()=>{sv('trcf',CF);apply();mix()},
 setSn=v=>{sn=+v;$('sn').value=v;$('sv').textContent=(+v).toFixed(2)};
function detect(){const c=navigator.hardwareConcurrency||4,m=navigator.deviceMemory||4;
 CF.gfx=c<=2||m<=2?'baixo':touch||c<=4||m<=4?'médio':'alto';CF.res='auto';CF.sn=touch?1.5:screen.width>=2560?.8:1;setSn(CF.sn);save()}
const hud=el('div','position:fixed;left:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 52px);color:#9fe8ff;font-size:16px;text-shadow:0 1px 3px #000;pointer-events:none',null,document.body),
 fpsE=el('div','position:fixed;top:calc(env(safe-area-inset-top,0px) + 52px);left:10px;font-size:13px;text-shadow:0 1px 3px #000;pointer-events:none;display:none',null,document.body),
 SP=el('div','position:fixed;inset:0;z-index:12;display:none;flex-direction:column;align-items:center;background:#0f1923f5;overflow-y:auto;padding:16px;color:#ece8e1',null,document.body),
 KP=$('kbp'),TB=['GERAL','CONTROLES','RETÍCULA','VÍDEO','ÁUDIO'],SB=['GERAL','QUALIDADE DE GRÁFICOS','ESTATÍSTICAS'],
 fs=v=>{try{v?document.documentElement.requestFullscreen():document.fullscreenElement&&document.exitFullscreen()}catch(_){}};
function bar(list,cur,on){const d=el('div','display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:6px 0',null,SP);
 list.forEach(t=>{const b=el('button','border:0;background:none;font:inherit;padding:6px 14px;color:'+(t==cur?'#fff':'#8a97a5')+';border-bottom:3px solid '+(t==cur?'#ff4655':'transparent'),t,d);b.onclick=()=>on(t)})}
function row(l,c){const r=el('div','display:flex;justify-content:space-between;align-items:center;gap:20px;width:min(640px,100%);padding:8px 12px;background:#ffffff14;margin:2px 0;box-sizing:border-box',null,SP);el('span','',l,r);r.append(c)}
function seg(o,cur,on){const d=el('div','display:flex;gap:2px');o.forEach(([v,l])=>{const b=el('button','border:0;font:inherit;padding:8px 14px;color:#fff;background:'+(v==cur?'#2ec4b6':'#3a4a5a'),l,d);b.onclick=()=>{on(v);save();render()}});return d}
function rng(a,b,s,v,on,f){const d=el('div','display:flex;gap:8px;align-items:center'),i=el('input','width:170px',null,d),t=el('span','min-width:42px',f?f(v):v,d);
 i.type='range';i.min=a;i.max=b;i.step=s;i.value=v;i.oninput=()=>{on(+i.value);t.textContent=f?f(+i.value):i.value};i.onchange=save;return d}
function render(){KP.style.display='none';document.body.append(KP);SP.innerHTML='';
 el('h2','margin:4px 0','CONFIGURAÇÕES',SP);bar(TB,tab,t=>{tab=t;render()});
 if(tab=='GERAL'){row('Sensibilidade',rng(.2,3,.05,sn,v=>{CF.sn=v;setSn(v)},v=>(+v).toFixed(2)));
  const b=el('button','border:0;border-radius:6px;padding:10px 18px;font:inherit;background:#2ec4b6;color:#fff;margin:10px','Detectar automaticamente: sensibilidade, resolução e gráficos',SP);b.onclick=()=>{detect();render()};
  el('small','color:#9aa7b4',`Atual: sensibilidade ${(+sn).toFixed(2)} · gráficos ${CF.gfx} · resolução ${CF.res=='auto'?'automática':CF.res+'%'}`,SP)}
 else if(tab=='CONTROLES'){KP.style.cssText='display:block;width:min(420px,100%)';SP.append(KP);kbRender()}
 else if(tab=='RETÍCULA'){row('Tamanho',rng(1,15,1,CF.rs,v=>{CF.rs=v;ret()}));row('Cor (matiz)',rng(0,360,5,CF.rh,v=>{CF.rh=v;ret()}))}
 else if(tab=='VÍDEO'){bar(SB,sub,t=>{sub=t;render()});
  if(sub=='GERAL'){row('Resolução',seg([['auto','Auto'],['50','50%'],['75','75%'],['100','100%']],CF.res,v=>CF.res=v));
   row('Modo de exibição',seg([[0,'Janela'],[1,'Tela cheia']],+!!document.fullscreenElement,v=>fs(v)));
   row('Limitar FPS sempre',seg([[0,'Desl.'],[30,'30'],[60,'60'],[120,'120']],CF.fps,v=>CF.fps=v))}
  else if(sub=='QUALIDADE DE GRÁFICOS')row('Qualidade',seg([['baixo','Baixo'],['médio','Médio'],['alto','Alto']],CF.gfx,v=>CF.gfx=v));
  else row('Mostrar FPS',seg([[0,'Desl.'],[1,'Lig.']],CF.fp,v=>CF.fp=v))}
 else{row('Saída de áudio',seg([[0,'Estéreo'],[1,'Mono']],CF.mono,v=>CF.mono=v));row('Volume geral',rng(0,1,.05,CF.vol,v=>{CF.vol=v;mix()},v=>Math.round(v*100)+'%'));
  el('button','border:0;border-radius:6px;padding:8px 16px;font:inherit;background:#3a4a5a;color:#fff;margin:8px','Testar som grave da AK',SP).onclick=bass}
 el('button','margin:16px;padding:10px 26px;border:0;border-radius:8px;font:inherit;background:#ff4655;color:#fff','FECHAR CONFIGURAÇÕES',SP).onclick=stClose}
function stOpen(){fromOv=getComputedStyle($('ov')).display!='none';stO=1;
 if(!fromOv){FIRE=0;if(!touch){freeM=1;try{document.exitPointerLock()}catch(_){}}if(!MP)play=0}render();SP.style.display='flex'}
function stClose(){stO=0;SP.style.display='none';KP.style.display='none';document.body.append(KP);
 if(!fromOv){if(!MP)play=1;if(!touch){freeM=0;try{R.domElement.requestPointerLock()}catch(_){}}}}
const g2=el('button','position:fixed;top:calc(env(safe-area-inset-top,0px) + 6px);left:54px;width:38px;height:38px;border-radius:8px;background:#0006;color:#fff;border:0;font-size:20px;z-index:5','⚙',document.body);
g2.onclick=stOpen;g2.addEventListener('touchstart',e=>e.stopPropagation());
const ob=el('button',null,'⚙ Configurações');ob.onclick=stOpen;$('kbt').before(ob);$('kbt').style.display='none';
addEventListener('keydown',e=>{if(stO&&e.code=='Escape')stClose()});
document.querySelectorAll('#ov button[data-l]').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>{if(!MP&&play&&fz>0&&!wmO)wmOpen()},120)));

/* ---------- online: escudo, skin e ascensão visíveis para todos ---------- */
const _mt=mpTick,AN={},HK=new WeakSet();
function hookRm(){if(HK.has(rm))return;HK.add(rm);
 try{const _p=rm.peers.bind(rm);rm.peers=()=>{const L=_p();
  try{if(!mpOn||AB<=0)return L;
   const en=L.filter(p=>p.presence&&p.presence.dd&&p.presence.dr===rn&&rem.some(r=>r.id==p.peer&&!r.ally)),
    tk=en.reduce((s,p)=>s+(p.presence.dd[myId]|0),0),ab=Math.min(AB,Math.round(tk*.66));
   AR=AB-ab;if(!ab)return L;
   return L.map(p=>{if(!en.includes(p))return p;const c=Object.create(p),d=p.presence.dd[myId]|0;
    Object.defineProperty(c,'presence',{value:{...p.presence,dd:{...p.presence.dd,[myId]:d-Math.round(ab*d/tk)}}});return c})
  }catch(_){return L}}}catch(_){}}
mpTick=function(dt){if(rm)hookRm();_mt(dt);
 const L=rm.peers();for(const r of rem){const p=L.find(x=>x.peer==r.id);if(!p)continue;const q=p.presence;
  if(r.e.gun)r.e.gun.material=q.w=='ak'?bodyM:dark;
  if(!(r.id in AN))AN[r.id]=q.an|0;
  if(q.an>AN[r.id]){AN[r.id]=q.an;if(q.ar===rn){bass();if(q.av==myId)ascend(P);else{const v=rem.find(x=>x.id==q.av);if(v)ascend(v.e)}}}}};

/* limitador de FPS, contador, animação de ascensão e HUD (antes de cada desenho) */
const _rn=R.render.bind(R);
R.render=(s,c)=>{const n=performance.now();if(CF.fps&&n-lr<1000/CF.fps-3)return;lr=n;asTick(n);hud.textContent=`ESCUDO ${AR} · $ ${CR}`;_rn(s,c);fc++;
 if(n-ft>500){fpsE.textContent=Math.round(fc*1e3/(n-ft))+' FPS';fc=0;ft=n}};

if(lg('trcf',0)){if(CF.sn)setSn(CF.sn);apply()}else detect();
P.ld=[...DEF];reset();
})();
