/* eslint-disable @typescript-eslint/no-unused-vars */
import fs from 'node:fs';import{grid,sun,render,REPO}from'./lib.mjs';import{execSync,execFileSync}from'node:child_process';
const slugs=fs.readdirSync(REPO+'/public/gpx').map(f=>f.replace('.gpx',''));
export const line=s=>[...fs.readFileSync(`${REPO}/public/gpx/${s}.gpx`,'utf8').matchAll(/<trkpt lat="([\d.]+)" lon="([\d.]+)"><ele>(-?[\d.]+)/g)].map(m=>[+m[1],+m[2],+m[3]]);
export function cam(slug,o={}){const L=line(slug);const la=L.map(p=>p[0]),lo=L.map(p=>p[1]);const c=[(Math.min(...la)+Math.max(...la))/2,(Math.min(...lo)+Math.max(...lo))/2];
 const m=o.margin??.17;const n=`r-${slug}`;if(!fs.existsSync(`/home/claude/dem/${n}.f32`))execFileSync('node',['fetch.mjs',`/home/claude/dem/${n}`,'13',c[0]-m,c[1]-m*1.25,c[0]+m,c[1]+m*1.25].map(String));
 const g=grid(n);const P=L.map(p=>g.xy(p[0],p[1]));const ctr=g.xy(...c);const R=Math.max(...P.map(p=>Math.hypot(p[0]-ctr[0],p[1]-ctr[1])),900);const mz=L.reduce((a,p)=>a+p[2],0)/L.length;
 const pts=`/tmp/p-${slug}.txt`;const every=Math.max(1,Math.ceil(L.length/420));fs.writeFileSync(pts,P.map((p,i)=>[i,p]).filter(([i])=>i%every===0||i===P.length-1).map(([i,p])=>`${i} ${p[0]} ${p[1]} 14`).join('\n')+'\n');
 return{g,R,ctr,mz,pts,L}}
export function view(c,az,o={}){const a=az*Math.PI/180,pitch=(o.pitch??27)*Math.PI/180,d=c.R*(o.dist??3.1)+500;const ex=o.ex??1.35;const z=c.mz*ex;return{eye:[c.ctr[0]-Math.sin(a)*d*Math.cos(pitch),c.ctr[1]-Math.cos(a)*d*Math.cos(pitch),z+d*Math.sin(pitch)],at:[...c.ctr,z],fov:o.fov??46,ex,haze:o.haze??Math.max(34000,c.R*9),snow:o.snow??2150,shy:o.shy??.05}}
export{slugs};
if(process.argv[1].endsWith('routes.mjs')){const k=+process.argv[2],n=+process.argv[3];const res=[];
 for(const s of slugs.filter((_,i)=>i%n===k)){const c=cam(s);let best=[];for(let az=0;az<360;az+=30){const v=view(c,az);const r=render(c.g,{out:'-',W:1200,H:900,...v,az:100,el:20,pts:c.pts}).trim().split('\n').map(l=>l.split(' '));const vis=r.filter(x=>x[3]==='1').length/r.length;best.push([az,+vis.toFixed(2)]);}
  res.push([s,(c.R/1000).toFixed(1),best.map(b=>b.join(':')).join(' ')]);console.log(res.at(-1).join('  '));}}
