 
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const sharp = createRequire('/home/claude/ankurt-agriculture/package.json')('sharp');
const [,, out, z_, la0, lo0, la1, lo1] = process.argv; const z=+z_;
const world=(lat,lon)=>{const n=256*2**z,s=Math.sin(lat*Math.PI/180);return[(lon+180)/360*n,(0.5-Math.log((1+s)/(1-s))/(4*Math.PI))*n]};
const [x0,y0]=world(+la1,+lo0).map(Math.floor),[x1,y1]=world(+la0,+lo1).map(Math.ceil);
const w=x1-x0,h=y1-y0,g=new Float32Array(w*h),jobs=[];
for(let ty=y0>>8;ty<=y1>>8;ty++)for(let tx=x0>>8;tx<=x1>>8;tx++)jobs.push([tx,ty]);
const miss=jobs.map(([x,y])=>`${z}-${x}-${y}`).filter(k=>!fs.existsSync(`/home/claude/dem/tiles/${k}.png`));
if(miss.length){const cfg=miss.map(k=>`url="https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${k.replaceAll('-','/')}.png"\noutput="/home/claude/dem/tiles/${k}.png"`).join('\n');fs.writeFileSync('/tmp/c-'+process.pid+'.txt',cfg);execFileSync('curl',['-sS','--fail','--retry','3','--parallel','--parallel-max','16','-K','/tmp/c-'+process.pid+'.txt'],{stdio:'inherit'});}
for(const [tx,ty] of jobs){const {data,info}=await sharp(`/home/claude/dem/tiles/${z}-${tx}-${ty}.png`).removeAlpha().raw().toBuffer({resolveWithObject:true});
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){const X=tx*256+i-x0,Y=ty*256+j-y0;if(X<0||Y<0||X>=w||Y>=h)continue;const k=(j*256+i)*info.channels;g[Y*w+X]=data[k]*256+data[k+1]+data[k+2]/256-32768;}}
fs.writeFileSync(out+'.f32',Buffer.from(g.buffer));fs.writeFileSync(out+'.json',JSON.stringify({z,x0,y0,w,h}));
let mx=-1e9;for(const v of g)if(v>mx)mx=v;console.log(out,w,h,'tiles',jobs.length,'max',mx);
