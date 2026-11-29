const fs=require('fs');
const ED='/Users/zackbalzer/Documents/Claude - YGO/YGO/learn-edison';
const img=c=>'file://'+encodeURI(ED+'/img/'+c+'.webp');
const page=(w,h,body,bg='transparent')=>`<!doctype html><meta charset="utf-8"><style>*{margin:0;padding:0}html,body{width:${w}px;height:${h}px;overflow:hidden;background:${bg}}</style>${body}`;
const jobs=[];
// logo background: the same gradient as the mark-dark render
jobs.push(['logo-background',1000,1000,page(1000,1000,'',`radial-gradient(700px 520px at 50% 38%,#2a1d15 0%,#16110e 70%)`)]);
// banner background: gradient plus the stripes
const O='#ff5b1f',AM='#f59e0b',CR='#f3ead9';
jobs.push(['banner-background',2560,1440,page(2560,1440,`<div style="position:absolute;left:0;right:0;top:905px;height:34px;background:linear-gradient(${O} 0 38%,transparent 38% 45%,${AM} 45% 72%,transparent 72% 79%,${CR} 79% 100%)"></div>`,`radial-gradient(1280px 864px at 50% 50%,rgba(226,96,42,.28),transparent 70%),radial-gradient(768px 720px at 10% 90%,rgba(245,158,11,.12),transparent 70%),#17120f`)]);
// cards, pre-rotated with their shadow
const W=230,H=Math.round(230*614/421),S=[440,520],pos={};
const fan=(name,cards,x,y)=>cards.forEach((c,i)=>{const left=x+i*W*.62,top=y+Math.abs(i-1)*W*.08,cx=left+W/2,cy=top+H/2;
  const n=`card-${name}-${i+1}`;pos[n]={x:Math.round(cx-S[0]/2),y:Math.round(cy-S[1]/2),w:S[0],h:S[1],front:i===1};
  jobs.push([n,S[0],S[1],page(S[0],S[1],`<img src="${img(c)}" style="position:absolute;left:${(S[0]-W)/2}px;top:${(S[1]-H)/2}px;width:${W}px;height:${H}px;border-radius:9px;transform:rotate(${(i-1)*9}deg);box-shadow:0 30px 60px -20px #000">`)]);});
fan('goat',[72989439,71413901,9596126],250,500);
fan('edison',[44508094,73580471,9748752],1830,500);
fs.writeFileSync('positions.json',JSON.stringify(pos,null,1));
for(const [n,w,h,html] of jobs)fs.writeFileSync(n+'.html',html);
fs.writeFileSync('list.txt',jobs.map(j=>`${j[0]} ${j[1]},${j[2]}`).join('\n')+'\n');
