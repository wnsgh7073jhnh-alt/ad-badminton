// 체험 화면(/demo)에서 A·B팀전 끄기 — PC 배포 폴더에서: node apply.mjs <배포폴더> <새버전 예: v266>
// 1) index.html CLUBS.demo의 teamMode:true → false (체험 화면만, 다른 모임 설정은 안 건드림)
// 2) demo-seed.js 교체 (팀 나누기 없이 다시 만든 예시 데이터)  3) APP_VER·sw VERSION 같이 올리기
import fs from 'fs';import path from 'path';import crypto from 'crypto';
const [dir,ver]=process.argv.slice(2);if(!dir||!/^v\d+$/.test(ver||''))throw new Error('사용: node apply.mjs <폴더> v266');
const P=f=>path.join(dir,f),here=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
const seed=fs.readFileSync(path.join(here,'demo-seed.js'));
if(crypto.createHash('sha256').update(seed).digest('hex')!=='1168998be677eea86782e49130f2b50e9eb6411b3cf19235957484de98582141')throw new Error('demo-seed.js 내려받기가 깨졌어요');
let ix=fs.readFileSync(P('index.html'),'utf8');
const A="arriveApprove:true,teamMode:true,flowPlay:true,attendTools:true,raffle:true,home:true,deuce:true,kakao:true,scoreboard:true,dayPaid:true,mvp:true,push:true},\n  courtAd:'SPONSOR'";
const n=ix.split(A).length-1;if(n!==1)throw new Error('CLUBS.demo 줄을 못 찾음('+n+') — 멈춤');
ix=ix.replace(A,A.replace('teamMode:true','teamMode:false'));
const cur=(ix.match(/const APP_VER='(v\d+)'/)||[])[1];let sw=fs.readFileSync(P('sw.js'),'utf8');const sv=(sw.match(/VERSION='ad-badminton-(v\d+)'/)||[])[1];
if(!cur||cur!==sv)throw new Error('지금 버전이 서로 달라요 '+cur+' '+sv);if(+ver.slice(1)<=+cur.slice(1))throw new Error('새 버전이 지금('+cur+')보다 커야 해요');
ix=ix.replace("const APP_VER='"+cur+"'","const APP_VER='"+ver+"'");sw=sw.replace("VERSION='ad-badminton-"+cur+"'","VERSION='ad-badminton-"+ver+"'");
const sq=ix.includes('/demo-seed.js?v=243');ix=ix.replace('/demo-seed.js?v=243','/demo-seed.js?v='+ver.slice(1));console.log('seed 주소 버전 바꿈:',sq);
fs.writeFileSync(P('index.html'),ix);fs.writeFileSync(P('sw.js'),sw);fs.writeFileSync(P('demo-seed.js'),seed);
console.log('완료',cur,'→',ver,'teamMode:false 1곳, demo-seed.js 교체',seed.length,'바이트');
