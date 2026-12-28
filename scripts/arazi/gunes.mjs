/* eslint-disable @typescript-eslint/no-unused-vars */
import fs from 'node:fs';import{grid,sun,sharp}from'./lib.mjs';import{execFileSync,execSync}from'node:child_process';
const g=grid('bey');const cams={d:{W:2000,H:1125,eye:[...g.xy(36.500,30.735),1200],at:[...g.xy(36.525,30.44),1350],fov:41,shy:.19,shx:.08,haze:110000},m:{W:900,H:1440,eye:[...g.xy(36.500,30.735),1200],at:[...g.xy(36.537,30.44),1350],fov:17.5,shy:.145,haze:110000}};
const R=(o,env={})=>execFileSync('./r-nd',[g.file,g.w,g.h,g.mpp,o.out,o.W,o.H,o.aa??2,...o.eye,...o.at,o.fov,o.shx??0,o.shy??0,o.az,o.el,1.4,o.haze,2300,o.style??0].map(String),{env:{...process.env,NODISK:'1',...env},stdio:['ignore','pipe','inherit'],maxBuffer:1e9});
const out={};
for(const k of ['d','m']){const c=cams[k],rad=Math.PI/180;const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)};
 const fw=nm(sub(c.at,c.eye)),rt=nm(cr(fw,[0,0,1])),up=cr(rt,fw),tw=Math.tan(c.fov*rad/2),as=c.H/c.W,W=1600,H=Math.round(1600*c.H/c.W);
 const yol=[];for(let t=1020;t<=1150;t+=5){const s=sun(2,20,t,36.6,30.5),d=[Math.sin(s.az*rad)*Math.cos(s.el*rad),Math.cos(s.az*rad)*Math.cos(s.el*rad),Math.sin(s.el*rad)];const z=dot(d,fw);yol.push([t,Math.round(((dot(d,rt)/z/tw+1)/2+(c.shx??0))*W),Math.round(((1-dot(d,up)/z/tw/as)/2+(c.shy??0))*H)])}
 const r=Math.round(Math.tan(Math.acos(.99997))/tw/2*W);
 R({...c,W:800,H:Math.round(800*as),out:'/tmp/K.bin',style:2,az:260,el:5});const b=fs.readFileSync('/tmp/K.bin'),w=b.readInt32LE(0),h=b.readInt32LE(4);const uf=[];for(let x=0;x<w;x+=5){let y=0;while(y<h&&b[8+y*w+x]===0)y++;uf.push([x*2,y*2])}
 out[k]={r,yol:yol.filter(p=>p[1]>-r&&p[1]<W+r&&p[2]>-r),ufuk:uf};
 console.log(k,r,JSON.stringify(out[k].yol),'ufuk',uf.filter((_,i)=>i%16===0).join(' '));}
fs.writeFileSync('out/gunes.json',JSON.stringify(out));
