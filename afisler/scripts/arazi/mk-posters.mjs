/* Afişler: her bölgenin kendi mürekkepleri var. node mk-posters.mjs k n */
import fs from 'node:fs';import{poster}from'./poster.mjs';import{sharp}from'./lib.mjs';
export const pal={
 'kemer-tahtali':{near:'#1d3b3a',far:'#e6a58c',lit:'#d9643a',litFar:'#f4c9a6',sea:'#2a6f78',sea2:'#3d8a8c',sky:['#f6d9b0','#f4c698','#efae86'],sun:'#fff3d6',sx:.7,sy:.2,sr:.09},
 'kas-kekova':{near:'#14304f',far:'#8fb6cf',lit:'#f0b63c',litFar:'#d7dccb',sea:'#1f7f95',sea2:'#46a5b1',sky:['#cfe6ea','#bfdde5','#acd2de'],sun:'#ffffff',sx:.3,sy:.16,sr:.07},
 'olympos-cirali-adrasan':{near:'#3a2a4d',far:'#c98fa3',lit:'#e8745c',litFar:'#f3b7a0',sea:'#59437a',sea2:'#7a5b92',sky:['#85609a','#b97f9f','#e39a94'],sun:'#ffe2a8',sx:.35,sy:.3,sr:.1},
 'fethiye-oludeniz':{near:'#7a2230',far:'#f2b6a4',lit:'#f58a3c',litFar:'#fbdcae',sea:'#0f7c86',sea2:'#3fa39f',sky:['#fbe3c4','#f9cfae','#f6b79c'],sun:'#e8432f',sx:.66,sy:.22,sr:.1},
 'antalya-kuzeyi':{near:'#1f3d2b',far:'#a9c2a4',lit:'#c9a23a',litFar:'#e6dfae',sea:'#4f8f86',sea2:'#77aba0',sky:['#e9ecc9','#dbe3bd','#c6d5b0'],sun:'#f7a13c',sx:.32,sy:.2,sr:.085}};
export const bolge=Object.fromEntries([...fs.readFileSync('/home/claude/ankurt-agriculture/src/data/routes.ts','utf8').matchAll(/slug: '([^']+)'(?:(?!slug: ')[\s\S])*?region: '([^']+)'/g)].map(m=>[m[1],m[2]]));
const O='/home/claude/w/shared/public/afis';fs.mkdirSync(O,{recursive:true});fs.mkdirSync('out/afis',{recursive:true});
const S=Object.keys(bolge).filter(s=>pal[bolge[s]]);const [k,n]=process.argv.slice(2).map(Number);
if(process.argv[1].endsWith("mk-posters.mjs"))for(const s of S.filter((_,i)=>i%n===k)){const f=`out/afis/${s}.png`;if(fs.existsSync(f))continue;const es=S.filter(x=>bolge[x]===bolge[s]),n=es.length,i=es.indexOf(s);const sy=(n===3?[.27,.14,.23]:[.3,.17,.13,.24])[i],sx=(n===3?[.3,.5,.68]:[.28,.42,.56,.7])[i];/* güneş şerit boyunca doğup alçalır */await poster(s,{W:1080,H:1440,pal:{...pal[bolge[s]],sx,sy},out:f});
 for(const w of [1080,540]){await sharp(f).resize(w).avif({quality:60,effort:4}).toFile(`${O}/${s}-${w}.avif`);if(w===540)await sharp(f).resize(w).webp({quality:78}).toFile(`${O}/${s}-${w}.webp`);}console.log(s);}
if(k===0&&process.argv[1].endsWith("mk-posters.mjs")){const p=pal['kemer-tahtali'];
 const d='out/afis/on-d.png',m='out/afis/on-m.png';
 if(!fs.existsSync(d)){await poster('beycik-tahtali',{W:2240,H:1260,pal:p,out:d,alpha:true});await poster('beycik-tahtali',{W:900,H:1350,pal:p,out:m,alpha:true,shy:.1});}
 await sharp(d).avif({quality:62,effort:4}).toFile(O+'/on-d.avif');await sharp(d).resize(1600).webp({quality:82}).toFile(O+'/on-d.webp');await sharp(m).avif({quality:62,effort:4}).toFile(O+'/on-m.avif');}
