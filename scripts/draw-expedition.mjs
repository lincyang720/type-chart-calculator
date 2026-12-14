// Original low-resolution scenery, one atlas for all six roster positions.
import sharp from 'sharp';
let seed = 1457;
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const colors = [
  ['#211f5c','#ca77a3','#ffcb82','#995787','#4f396d','#242348','#ffc657'],
  ['#0f395d','#0caba3','#a8efad','#238d83','#12516a','#092d47','#95fff5'],
  ['#371e51','#ed644e','#ffb35c','#a23a4d','#612743','#321837','#ffbb51'],
  ['#122e70','#538be8','#bafaff','#5265bb','#283b86','#162856','#adebff'],
  ['#0e3164','#5dac65','#ffde7a','#3f8969','#28615b','#163f49','#fcf387'],
  ['#291468','#8f50e6','#ffacd4','#8c47b7','#482788','#241954','#ffa0f9']
];
const w=192, h=60, pixels=Buffer.alloc(w*h*6*4);
let offset=0;
function rgb(c) { return c.slice(1).match(/../g).map(v=>parseInt(v,16)); }
function tint(c,d,t) {
  const a=rgb(c),b=rgb(d);
  return '#' + b.map((v,i)=>Math.round(a[i]+(v-a[i])*Math.max(0,Math.min(t,1))).toString(16).padStart(2,'0')).join('');
}
function rect(x,y,width,height,c) {
  const [r,g,b]=rgb(c);
  for(let i=Math.round(x);i<Math.round(x+width);i++) for(let j=Math.round(y);j<Math.round(y+height);j++) {
    if(i<0||i>=w||j<0||j>=h)continue;
    const k=((j+offset)*w+i)*4; pixels[k]=r;pixels[k+1]=g;pixels[k+2]=b;pixels[k+3]=255;
  }
}
function disk(x,y,r,c){for(let j=-r;j<=r;j++){const a=Math.round(Math.sqrt(r*r-j*j));rect(x-a,y+j,a*2+1,1,c)}}
function tri(x,y,r,height,c){for(let i=0;i<height;i++){const dx=Math.round(r*(i+1)/height);rect(x-dx,y+i,dx*2+1,1,c)}}
function pine(x,y,n,c){rect(x,y-n,1,n,c);for(let i=0;i<3;i++)tri(x,y-n+i*n/4,n*(.12+i*.047),Math.round(n*.4),c)}
function star(x,y,c){rect(x-1,y,3,1,c);rect(x,y-2,1,5,c);rect(x,y,1,1,'#ffffff')}
for(const [i,[sky,mid,low,far,near,ink,glow]] of colors.entries()){
  offset=h*i;
  const sun=[114,151,112,137,123,111][i];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const t=(y+random()*.9)/40, halo=Math.max(0,1-Math.hypot(x-sun,y-23)/36);
    const c=t<.68?tint(sky,mid,t/.68):tint(mid,low,(t-.68)/.32);
    rect(x,y,1,1,tint(c,glow,halo**2*.75));
  }
  for(let j=0;j<70;j++)rect(random()*w,random()**2*26,1,1,tint(sky,'#ffffff',random()*.7+.25));
  for(let j=0;j<4;j++)star(70+random()*116,4+random()*10,glow);
  disk(sun,21,9,tint(glow,'#ffffff',.55));
  if(i===5||i===1)disk(sun+4,17,8,tint(sky,mid,.54));
  for(let j=0;j<24;j++){
    const x=random()*w,y=14+random()*18,base=tint(mid,low,.45);
    rect(x,y,random()*19+4,1,base);rect(x+5,y-1,random()*10,1,base);
  }
  for(let layer=0;layer<2;layer++){
    const wave=random()*8;let noise=0;
    for(let x=0;x<w;x++){
      noise=noise*.86+random()*2.7-1.35;
      const y=32+layer*8+Math.sin(x*.092+wave)*4+Math.sin(x*.18+wave)*3+noise;
      rect(x,y,1,60,layer?near:far);
      if(i===3&&!layer&&y<30)rect(x,y,1,Math.round(31-y),tint(low,'#ffffff',.47));
      if(layer&&random()>.68)pine(x,y+3,4+random()*7,near);
    }
  }
  rect(0,45,w,15,tint(near,mid,.47));
  for(let j=0;j<150;j++){
    const x=random()*w,y=45+random()*15;
    rect(x,y,1+random()*6,1,Math.abs(x-sun)<11?glow:random()>.5?near:mid);
  }
  for(let x=0;x<w;x++){
    const edge=Math.abs(x-120);
    const y=53-Math.min(19,edge*.27)+Math.sin(x*.13)*2+random()*2;
    rect(x,y,1,60,ink);
    if(random()>.72&&(x<82||x>164))pine(x,y+5,6+random()*18,ink);
  }
  function tower(x,y,r) {
    rect(x-r,y,2*r+1,45-y,ink);rect(x-r+1,y+1,1,44-y,near);
    tri(x,y-r*2-2,r+2,r*2+2,ink);
    for(let j=y+2;j<42;j+=5){rect(x-1,j,1,2,glow);rect(x+2,j,1,2,glow)}
  }
  if(i===0) {
    tower(141,26,6);tower(130,34,4);tower(151,32,4);
    rect(141,6,1,12,ink);rect(142,6,9,3,'#ff7964');rect(146,8,7,2,'#ffd16c');
    rect(128,42,29,4,ink);
  } else if(i===1) {
    for(let x=69;x<=128;x++){const y=21+Math.floor((x-69)/8)+Math.round(Math.sin(x*.17)*2);rect(x,y,1,25,near);rect(x,y,1,2,'#61d39c')}
    for(let x=108;x<=120;x++) {rect(x,26,1,20,random()>.45?'#6ef9f1':'#45dbe0');rect(x,27+random()*14,1,3,'#e1fff5')}
    for(let j=0;j<9;j++)pine(80+j*5,26,5+random()*13,ink);
    for(let j=0;j<16;j++)disk(108+random()*13,45,Math.floor(random()*3),'#cafff4');
  } else if(i===2) {
    for(let x=-30;x<=30;x++){
      const y=18+Math.max(0,Math.abs(x)-6)*.94+random()*1.3;
      rect(139+x,y,1,46-y,ink);
      if(Math.abs(x)<10||random()>.8)rect(139+x,y,1,2+random()*2,glow);
    }
    for(let y=20;y<46;y++)rect(138+(y-20)*.49+Math.sin(y*.65)*2,y,3,1,y%3?'#ff6130':glow);
    for(let j=0;j<23;j++)rect(128+random()*22,6+random()*12,1,2,glow);
  } else if(i===3) {
    for(const x of [89,102,161,170,182]){pine(x,44,29-(x%9),ink);for(let j=0;j<3;j++)tri(x,15+(x%9)+j*6,2+j,6,low)}
    rect(109,37,19,9,ink);tri(118,27,13,11,ink);rect(124,25,3,10,ink);
    for(const x of [112,117,122])rect(x,39,3,4,'#ffe383');
    for(let j=0;j<65;j++)rect(66+random()*125,random()*44,1,1,'#ffffff');
  } else if(i===4) {
    for(let j=0;j<3;j++){
      const x=136+j*9;rect(x,27,3,19,ink);
      for(let k=0;k<11;k++)disk(x+random()*14-6,19+random()*10,3+Math.floor(random()*5),k<8?ink:near);
    }
    for(let j=0;j<48;j++)rect(93+random()*68,28+random()*21,1,1,glow);
  } else {
    for(const [x,y,size] of [[145,25,15],[91,28,9],[168,14,6]]){
      for(let j=0;j<size;j++)rect(x-size+j,y+j,(size-j)*2,1,ink);
      rect(x-size,y,size*2,2,glow);rect(x-size/2,y-2,size,2,near);
      if(size===15){rect(x-5,y-13,2,12,ink);rect(x+4,y-13,2,12,ink);rect(x-7,y-13,15,3,ink);rect(x-4,y-11,8,1,glow)}
      star(x,y+size+3,glow);
    }
  }
}
await sharp(pixels,{raw:{width:w,height:h*6,channels:4}}).webp({lossless:true}).toFile('public/expedition.webp');
