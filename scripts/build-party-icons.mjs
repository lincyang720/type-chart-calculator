// Compile original 32px field-guide icons from species data. No external artwork.
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import sharp from 'sharp';
function csv(file) {
  const data = readFileSync(join(process.argv[2],file+'.csv'),'utf8');
  console.log(file,createHash('sha256').update(data).digest('hex'));
  return data.trim().split(/\r?\n/).slice(1).map(line=>line.split(','));
}
const facts = csv('pokemon_species');
const names = new Map(csv('pokemon_species_names').filter(row=>row[1]==='12').map(row=>[row[0],row[2]]));
const roster = JSON.parse(readFileSync('data/teamRoster.json'));
const max = Math.max(...roster.map(r=>r[0]));
assert.equal(max,1025);
const colors = ['','494266','499de1','bd7b56','94a0bd','66ca89','fe97bc','a571d3','ed6161','e3eaf2','ffcf43'];
const custom = {1:'62c5ae',2:'51bbb2',3:'50ada6',4:'ff9843',5:'ef5d45',6:'fa8a40',7:'68c9ea',8:'8faee7',9:'538fd3',25:'ffd23c',94:'9561ce',149:'ffb246',260:'568cda',448:'409dde',133:'c88b50',143:'398592',150:'d9cff0',151:'ffbdda',282:'63cdaf',445:'536bb1',658:'4973c6',823:'586085'};
const size=32, cols=33, rows=32, width=cols*size;
const pixels=Buffer.alloc(width*rows*size*4);
const ink='191830',black='272443',white='fff9e6',blush='ff8059',gold='ffd665';
function blend(hex,to,t) {
  return hex.match(/../g).map((v,i)=>Math.round(parseInt(v,16)*(1-t)+parseInt(to.slice(2*i,2*i+2),16)*t).toString(16).padStart(2,'0')).join('');
}
const info=[];
const motifs = new Map();
const typeColors={fire:'ff893e',water:'63cfff',electric:'ffdf50',fairy:'ff92bb',grass:'79e792',poison:'c96ce8',ice:'c4faff',bug:'a0d25b',ground:'cc8843',rock:'cdad74',normal:'efe2d5',ghost:'986fe0',dragon:'6f75e1',dark:'4b416b',steel:'a4b4d6',fighting:'da5650',flying:'c1d6ff',psychic:'ff85bc'};
for (let id=1;id<=max;id++){
  const [n,,,,,color,shape]=facts[id-1];
  assert.equal(+n,id);
  assert(names.get(n));
  info.push(names.get(n));
  const grid=Array.from({length:size},()=>Array(size));
  const pixel=(x,y,c)=>{if(x>=0&&x<size&&y>=0&&y<size)grid[y][x]=c};
  const box=(x,y,w,h,c)=>{for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)pixel(i,j,c)};
  const pair=(x,y,w,h,c)=>{box(x,y,w,h,c);box(32-x-w,y,w,h,c)};
  const oval=(cx,cy,rx,ry,c)=>{
    for(let y=Math.ceil(cy-ry);y<=cy+ry;y++)for(let x=Math.ceil(cx-rx);x<=cx+rx;x++)
      if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)pixel(x,y,c);
  };
  const ears=(path,c)=>path.forEach(([x,y,w,h])=>pair(x,y,w,h,c));
  const base=custom[id]||blend(colors[+color],id%2?white:'38428b',(id*7%13)/100);
  const shadow=blend(base,'251648',.38),light=blend(base,white,.42),dark=blend(base,'271242',.65);
  const body=+shape;
  const horn=[6,149,248,445,448,25,26,133,94,150,151,1,2,3,143,658].includes(id);
  if(id===6){
    ears([[4,14,4,8],[2,11,3,9],[5,18,4,4]],shadow);
    ears([[3,14,2,4],[4,17,2,3]],'508091');
  } else if(id===149) {
    ears([[4,14,4,5],[3,12,3,4]],light);
  } else if(horn||body===8||body===12){
    const long=[25,26,133,448].includes(id);
    const start=long?2:6;
    for(let i=0;i<12;i++){
      const x=Math.min(8,3+Math.floor(i/3));
      pair(x,start+i,Math.min(7,2+Math.floor(i/1.5)),1,i<4&&[25,448].includes(id)?black:shadow);
      if(i>1)pair(x+1,start+i,Math.min(5,1+Math.floor(i/1.8)),1,i<4&&[25,448].includes(id)?black:base);
    }
    if([133,448].includes(id))ears([[6,6,2,4],[7,9,3,5]],black);
  } else if(body===9||body===13){
    for(let y=8;y<21;y++)pair(1+Math.floor((y-8)/3),y,Math.min(9,y-6),1,y%4===0?shadow:light);
  } else if(body===3||id===260){
    ears([[1,15,5,3],[2,18,6,3],[3,21,5,2]],id===260?blush:shadow);
  } else if(body===14||body===10||body===11){
    ears([[6,5,3,3],[8,7,3,3],[10,10,3,3]],shadow);
  } else if(body===6||body===7){
    box(12,7,5,5,shadow);box(14,5,4,6,base);box(17,7,3,4,light);
  }
  if(id===260)ears([[7,3,4,12],[8,5,5,9]],black);
  if(id===94)ears([[9,6,3,8],[13,5,2,6]],base);
  if(id===149)ears([[5,4,4,2],[8,6,2,2],[10,8,2,4]],white);
  if(id===6)ears([[7,3,2,4],[8,6,3,7],[10,8,3,6]],base);
  const wide=[260,143,94].includes(id);
  const rx=wide?12.5:10.5;
  oval(15.5,18.5,rx,9.6,shadow);
  oval(15.5,17.5,rx-.4,8.7,base);
  oval(14.5,14,6,3,light);oval(15.5,16,7,4,base);
  if(id===25||id===26){pair(4,20,4,4,'ed4331');pair(5,20,2,1,'ff8a41')}
  if(id===260){oval(15.5,22,9.5,4,white);ears([[3,17,4,2],[2,20,6,2],[4,23,4,2]],'ff8551')}
  if(id===448){pair(5,16,8,5,black);pair(6,15,4,1,black);box(13,20,6,4,black);box(14,10,4,6,black)}
  if(id===143||id===133||id===149||id===9||id===6)oval(15.5,22,8,4,'ffe4a0');
  if([1,2,3].includes(id)){box(12,13,3,2,shadow);box(16,11,2,3,shadow);box(18,13,2,2,shadow)}
  if(id===2||id===3){oval(16,8,6,3,'ef6372');box(14,5,4,3,gold)}
  if(id===658){pair(5,15,8,4,black);oval(15.5,25,9,2,'fd7494')}
  if(id===94){
    for(let i=0;i<7;i++)pair(6+i,14+Math.floor(i/2),1,Math.max(1,5-Math.floor(i/2)), 'ff838a');
    pair(9,16,2,3,ink);
    oval(15.5,22,8,3,white);box(8,19,16,2,base);pair(11,21,1,4,shadow);pair(14,21,1,4,shadow);
  }else{
    const stern=[6,9,150,445,448,823].includes(id);
    if(id===143){pair(9,18,4,1,ink)}
    else{
      pair(9,16,4,5,ink);pair(10,15,2,1,ink);
      pair(10,19,2,1,stern?'fc8542':dark);
      box(9,16,2,2,white);box(19,16,2,2,white);
      if(stern){pair(8,15,3,1,ink);pair(10,16,3,1,ink);pair(12,17,2,1,ink)}
    }
    if([25,26,133,448].includes(id)){box(15,20,2,1,ink);pair(13,23,2,1,ink);box(15,22,2,1,ink)}
    else if(body===9&&!horn){box(13,20,6,2,gold);box(15,22,2,2,'ed8b3a')}
    else{box(14,22,4,1,ink);if(!stern)pair(13,21,1,1,ink)}
  }
  if(id===149){pair(12,9,2,3,'ffda78');box(15,9,2,3,white)}
  if(id===149){oval(15.5,22,5,3,'ffe098');pair(13,21,1,1,shadow);box(14,24,4,1,ink)}
  if(id===6){oval(15.5,22,6,3,'ffa74d');pair(13,21,1,1,shadow);box(11,23,10,1,ink);pair(12,24,2,1,white)}
  if(id===448){pair(5,21,4,2,black);oval(15.5,22,4,3,black);box(14,20,3,1,'526598')}
  if(id===25){pair(4,20,4,3,'ff422c');pair(9,15,4,5,ink);box(9,15,2,2,white);box(19,15,2,2,white)}
  if(id===3){oval(16,6,9,3,'ff7778');oval(16,7,4,3,gold);pair(5,8,5,2,'42b581')}
  if(id===129){box(12,6,8,5,gold);pair(11,4,2,4,gold);box(15,3,2,4,gold);oval(15.5,23,4,3,'ffac88');box(14,22,4,2,ink);pair(3,21,5,1,gold)}
  if(id===119){box(14,5,4,6,white);box(15,3,2,5,white);pair(4,16,3,7,white);pair(7,21,3,4,white)}
  if(id===144){pair(7,8,5,4,'40548c');box(13,6,6,6,'40548c');box(15,3,2,6,'40548c')}
  if(id===334){pair(3,21,6,5,white);pair(6,24,6,4,white);pair(10,26,6,3,white)}
  if(!custom[id]&&id%3===0)pair(7,21,3,1,light);
  if(!custom[id]&&id%3===1)box(15,12,2,2,shadow);
  // Distinguish species that share color and body categories with tiny field marks.
  if(!custom[id] && ![119,129,144,334].includes(id)){
    const [,,primary,secondary]=roster.find(r=>r[0]===id);
    const group=[body,color].join('-');
    const variant=motifs.get(group)??0;
    motifs.set(group,variant+1);
    const mark=blend(typeColors[secondary||primary],white,0.15);
    if(variant%5===1){pair(12,11,2,2,mark);box(15,12,2,2,mark)}
    if(variant%5===2){box(15,10,2,5,mark);box(13,12,6,1,mark)}
    if(variant%5===3){pair(9,12,5,2,mark);box(14,13,4,2,mark)}
    if(variant%5===4){pair(8,12,3,2,mark);pair(11,10,2,2,mark)}
    if(variant%2)pair(7,21,3,2,mark);
    if(variant%3===2)pair(10,24,3,1,light);
    if(variant%4===3)pair(8,14,4,1,dark);
    if(variant>=5)pair(6,19,2,4,shadow);
    if(variant>=10)pair(10,26,4,2,mark);
    if(variant>=15)box(13,7,6,3,light);
    if(variant>=20)pair(11,4,3,6,base);
    if(variant>=25)pair(4,14,2,5,mark);
    if(variant>=30)pair(3,17,3,5,base);
  }
  // Outline and a fine pale rim maintain contrast against all six landscapes.
  for(const rim of [ink,'ffeaca']){
    const copy=grid.map(r=>r.slice());
    for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++)if(copy[y][x]){
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(!grid[y+dy][x+dx])pixel(x+dx,y+dy,rim);
    }
  }
  grid.forEach((row,y)=>row.forEach((c,x)=>{
    const ix=(((Math.floor((id-1)/cols)*size+y)*width)+((id-1)%cols)*size+x)*4;
    pixels.writeUInt32BE(parseInt(c+(c==='ffeaca'?'ce':'ff'),16),ix);
  }));
}
writeFileSync('data/speciesZh.json',JSON.stringify(info)+'\n');
await sharp(pixels,{raw:{width,height:rows*size,channels:4}}).webp({lossless:true}).toFile('public/party-icons.webp');
