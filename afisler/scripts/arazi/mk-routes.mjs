/* eslint-disable @typescript-eslint/no-unused-vars */
import fs from 'node:fs';import{cam,view}from'./routes.mjs';import{picks}from'./picks.mjs';import{render,sharp}from'./lib.mjs';import{execSync}from'node:child_process';
process.env.EXPO='1.62';const W=1600,H=1000,k=+process.argv[2],n=+process.argv[3];
for(const [i,[s,[az,o={}]]] of Object.entries(picks).entries()){if(i%n!==k)continue;const c=cam(s,{margin:.2});const v=view(c,az,{...o,haze:Math.max(52000,c.R*12)});
 const r=render(c.g,{out:`/tmp/R-${s}.ppm`,W,H,aa:2,...v,az:(az+(o.sun??-70)+360)%360,el:17,pts:c.pts}).trim().split('\n').map(l=>l.split(' ').map(Number));
 const seg=[];let cur=null;for(const p of r){const vis=p[3]===1;if(!cur||cur.vis!==vis){const last=cur?.p.at(-1);cur={vis,p:last?[last]:[]};seg.push(cur)}cur.p.push([+(p[1]*W).toFixed(1),+(p[2]*H).toFixed(1)])}
 const d=x=>x.map(q=>'M'+q.p.map(p=>p.join(' ')).join('L')).join('');
 fs.writeFileSync(`out/rota/${s}.json`,JSON.stringify({w:W,h:H,on:d(seg.filter(x=>x.vis&&x.p.length>1)),off:d(seg.filter(x=>!x.vis&&x.p.length>1)),all:d([{p:r.map(p=>[+(p[1]*W).toFixed(1),+(p[2]*H).toFixed(1)])}])}));
 execSync(`ffmpeg -loglevel error -y -i /tmp/R-${s}.ppm out/rota/${s}.png`);fs.unlinkSync(`/tmp/R-${s}.ppm`);console.log(s);}
