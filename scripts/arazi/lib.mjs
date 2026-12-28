 
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
export const sharp = createRequire('/home/claude/ankurt-agriculture/package.json')('sharp');
export const REPO='/home/claude/ankurt-agriculture';
export function grid(name){const m=JSON.parse(fs.readFileSync(`/home/claude/dem/${name}.json`));const n=256*2**m.z;
 const world=(lat,lon)=>{const s=Math.sin(lat*Math.PI/180);return[(lon+180)/360*n,(0.5-Math.log((1+s)/(1-s))/(4*Math.PI))*n]};
 const midLat=Math.atan(Math.sinh(Math.PI*(1-2*(m.y0+m.h/2)/n)));const mpp=40075016.686/n*Math.cos(midLat);
 return{...m,file:`/home/claude/dem/${name}.f32`,mpp,xy:(lat,lon)=>{const[x,y]=world(lat,lon);return[(x-m.x0-.5)*mpp,-(y-m.y0-.5)*mpp]}}}
// güneş: yerel saat UTC+3
export function sun(month,day,min,lat,lon){const rad=Math.PI/180,N=(Date.UTC(2026,month,day)-Date.UTC(2026,0,0))/864e5;const g=2*Math.PI/365*(N-1+(min/60-12)/24);
 const eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));
 const dec=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g);
 const ha=(min+eq+4*lon-180)/4-180;const el=Math.asin(Math.sin(lat*rad)*Math.sin(dec)+Math.cos(lat*rad)*Math.cos(dec)*Math.cos(ha*rad));
 let az=Math.atan2(Math.sin(ha*rad),Math.cos(ha*rad)*Math.sin(lat*rad)-Math.tan(dec)*Math.cos(lat*rad))/rad+180;return{az:(az+360)%360,el:el/rad}}
export function render(g,o){const a=[g.file,g.w,g.h,g.mpp,o.out,o.W??1200,o.H??675,o.aa??1,...o.eye,...o.at,o.fov??45,o.shx??0,o.shy??0,o.az,o.el,o.ex??1.4,o.haze??90000,o.snow??2300,o.style??0];if(o.pts)a.push(o.pts);return execFileSync('/home/claude/relief/r',a.map(String),{encoding:'utf8',maxBuffer:1e9,stdio:['ignore','pipe','inherit']})}
