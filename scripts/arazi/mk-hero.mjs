/* eslint-disable @typescript-eslint/no-unused-vars */
import fs from 'node:fs';import{grid,sun,render,sharp}from'./lib.mjs';import{line}from'./routes.mjs';import{execSync}from'node:child_process';
const g=grid('bey');const cams={d:{W:2000,H:1125,eye:[...g.xy(36.500,30.735),1200],at:[...g.xy(36.525,30.44),1350],fov:41,shy:.19,shx:.08,haze:110000},m:{W:900,H:1440,eye:[...g.xy(36.500,30.735),1200],at:[...g.xy(36.537,30.44),1350],fov:17.5,shy:.145,haze:110000}};
export const T=[6*60+45,7*60+5,7*60+20,7*60+45,8*60+30,10*60,12*60+30,15*60+30,17*60,18*60,18*60+35,18*60+55,19*60+10,19*60+30];
const near=['cirali-yanartas-ulupinar','cirali-tekirova-sahil','tekirova-phaselis','karaoz-gelidonya-adrasan','adrasan-olympos','gedelme-goynuk','beycik-tahtali','beycik-ulupinar'];
const only=process.argv[2],q=+(process.argv[3]??1);
for(const k of ['d','m']){if(only&&only!==k&&only!=='test')continue;const c={...cams[k]};if(only==='test'){c.W=Math.round(c.W*.24);c.H=Math.round(c.H*.24)}
 // rotalar
 const pts=[];const L={};for(const s of near){const l=line(s);const e=Math.ceil(l.length/260);L[s]=l.filter((_,i)=>i%e===0||i===l.length-1);L[s].forEach((p,i)=>{const[x,y]=g.xy(p[0],p[1]);pts.push(`${s}:${i} ${x} ${y} 22`)});}
 fs.writeFileSync('/tmp/hp.txt',pts.join('\n')+'\n');const W=1600,H=Math.round(1600*c.H/c.W);
 const r=render(g,{out:'-',...c,az:100,el:20,pts:'/tmp/hp.txt'}).trim().split('\n').map(l=>l.split(' '));const o={w:W,h:H,routes:{}};
 for(const s of near){const p=r.filter(x=>x[0].startsWith(s+':'));let d='',pen=false,n=0,mid=[];for(const x of p){if(x[3]==='1'){const X=+(x[1]*W).toFixed(1),Y=+(x[2]*H).toFixed(1);d+=(pen?'L':'M')+X+' '+Y;pen=true;n++;mid.push([X,Y])}else pen=false}o.routes[s]={d,vis:+(n/p.length).toFixed(2),at:mid[mid.length>>1],end:mid.at(-1)}}
 fs.writeFileSync(`out/hero/${k}.json`,JSON.stringify(o));if(k==='d')console.log(Object.entries(o.routes).map(([s,v])=>s+' '+v.vis+' '+v.at).join('\n'));
 for(const t of T){const s=sun(2,20,t,36.6,30.5);process.env.EXPO=String(s.az>200&&s.el<14&&s.el>-3?.50:s.az>200&&s.el<30&&s.el>=14?.74:s.el<-2?1.0:.80);const f=`out/hero/${only==='test'?'t':''}${k}-${t}`;render(g,{out:f+'.ppm',aa:2,...c,...s});execSync(`ffmpeg -loglevel error -y -i ${f}.ppm ${f}.png`);fs.unlinkSync(f+'.ppm');
  const {data,info}=await sharp(f+'.png').extract({left:Math.round(c.W*.05),top:Math.round(c.H*.16),width:Math.round(c.W*.5),height:Math.round(c.H*.28)}).resize(1,1).removeAlpha().raw().toBuffer({resolveWithObject:true});const l=[...data].map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});const Y=.2126*l[0]+.7152*l[1]+.0722*l[2];console.log(k,t,s.el.toFixed(1),'beyaz kontrast',(1.05/(Y+.05)).toFixed(2));}
}
