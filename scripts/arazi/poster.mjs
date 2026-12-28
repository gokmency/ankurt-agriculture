/* eslint-disable @typescript-eslint/no-unused-vars */
import fs from 'node:fs';import{cam,view}from'./routes.mjs';import{render,sharp}from'./lib.mjs';
export const pp={'aperlai-ucagiz':[10,9,3.2],'ucagiz-andriake':[0,8,3],'karaoz-gelidonya-adrasan':[340,10,2.6],'kas-limanagzi':[20,10,4],'delikkemer-kalkan':[30,8,4],'cirali-yanartas-ulupinar':[290,9,3],'cirali-tekirova-sahil':[285,7,2.6],'tekirova-phaselis':[262,8,5],'beycik-ulupinar':[300,8,3.4],'beycik-tahtali':[285,6,4.2],'adrasan-olympos':[340,9,2.8],'gedelme-goynuk':[245,9,2.6],'termessos':[250,9,6],'koprulu-kanyon-selge':[330,9,3.2],'lyrboton-duden':[300,5,5],'faralya-kabak':[95,8,4],'kayakoy-oludeniz':[60,9,5],'ovacik-faralya':[95,8,2.8],'yazili-kanyon':[330,12,7]};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export async function poster(s,{W,H,pal,out,aa=2,LV=6,sun=-75,el=22}){const [az,pitch,dist]=pp[s];const c=cam(s,{margin:.2});const v=view(c,az,{pitch,dist,fov:W>H?46:34,shy:W>H?.16:.17,ex:1.7});
 const f=`/tmp/P-${s}.bin`;const w=W*aa,h=H*aa;render(c.g,{out:f,W:w,H:h,...v,az:(az+sun+360)%360,el,style:2,snow:2150});const b=fs.readFileSync(f);fs.unlinkSync(f);const K=b.subarray(8,8+w*h);const T=new Float32Array(b.buffer.slice(b.byteOffset+8+w*h,b.byteOffset+8+w*h*5));
 const D=c.R*dist+500;const px=Buffer.alloc(w*h*3);const near=hex(pal.near),far=hex(pal.far),lit=hex(pal.lit),litf=hex(pal.litFar),sea=hex(pal.sea),sea2=hex(pal.sea2),sky=pal.sky.map(hex),snow=hex(pal.snow??'#ffffff');
 const cut=[.55,.85,1.15,1.6,2.4,3.8,6].map(x=>x*D);const sunC=pal.sun&&hex(pal.sun),sx=w*pal.sx,sy=h*pal.sy,sr=Math.min(w,h)*pal.sr;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,k=K[i],t=T[i];let o;if(k===0){const q=y/h*sky.length*1.55;o=sky[Math.min(sky.length-1,Math.floor(q))];if(sunC&&(x-sx)**2+(y-sy)**2<sr*sr)o=sunC;}else{let L=cut.findIndex(c=>t<c);if(L<0)L=cut.length;const f=L/cut.length;o=k===1?(L<2?sea:sea2):k===2?lerp(near,far,f):k===3?lerp(lit,litf,f):lerp(snow,litf,f*.6);}
  px[i*3]=o[0];px[i*3+1]=o[1];px[i*3+2]=o[2];}
 await sharp(px,{raw:{width:w,height:h,channels:3}}).resize(W,H,{kernel:'lanczos3'}).png().toFile(out);return{c,v}}
