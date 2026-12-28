 
import{grid,render}from'./lib.mjs';import{execSync}from'node:child_process';const g=grid('reg');
const eye=[...g.xy(37.52,28.95),0],at=[...g.xy(36.08,31.42),0];console.log((at[0]-eye[0])/(eye[1]-at[1]),1600/1164);
process.env.EXPO='1.5';render(g,{out:'/tmp/reg.ppm',W:2400,H:1746,eye,at,az:300,el:26,ex:2.6,haze:9e9,snow:2400,style:3});execSync('ffmpeg -loglevel error -y -i /tmp/reg.ppm out/bolge.png; ffmpeg -loglevel error -y -i out/bolge.png -vf scale=1400:-1 /tmp/m.png');
