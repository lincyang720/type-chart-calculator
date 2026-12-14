// Original pixel landscape. Run with Node after changing the palette or terrain.
import sharp from 'sharp';
const W=640,H=108;
let seed=9814286;
const rand=()=> (seed=seed*16807%2147483647)/2147483647;
let art=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" shape-rendering="crispEdges">
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#101933"/><stop offset=".26" stop-color="#193962"/><stop offset=".57" stop-color="#347b94"/><stop offset=".78" stop-color="#86d7be"/><stop offset="1" stop-color="#ffd790"/></linearGradient>
<radialGradient id="halo"><stop stop-color="#fffbc1" stop-opacity=".84"/><stop offset=".32" stop-color="#6cf4cb" stop-opacity=".52"/><stop offset="1" stop-color="#60b7fa" stop-opacity="0"/></radialGradient>
</defs><path d="M0 0h640v108H0z" fill="url(#sky)"/><ellipse cx="452" cy="52" rx="149" ry="119" fill="url(#halo)"/>`;
function box(x,y,w,h,c,a=1){art+='<rect x="'+Math.round(x)+'" y="'+Math.round(y)+'" width="'+Math.round(w)+'" height="'+Math.round(h)+'" opacity="'+a+'" fill="'+c+'"/>'}
for(let i=0;i<224;i++){
 const x=rand()*W,y=rand()**1.3*63;
 box(x,y,1,1,'#d2fbff',(.25+rand()*.7).toFixed(2));
 if(i%23===0){box(x-1,y,3,1,'#cdf4ff',.48);box(x,y-2,1,5,'#fffcca',.62)}
}
for(let y=-18;y<=18;y++){
 let r=Math.round(Math.sqrt(18.3**2-y*y));
 box(452-r,42+y,2*r,1,y>10?'#ffecb3':y>4?'#fff8cb':'#fffddf')
}
for(let i=0;i<36;i++){
 let x=rand()*W,y=19+rand()*54,w=rand()*52+8;
 if(y<43 && Math.abs(x-452)<40)continue;
 box(x-w*.52,y,w,1,'#b4f6de',.32);
 for(let j=0;j<8;j++)box(x+(rand()-.6)*w*.68,y-rand()*3,w*rand()*.52,1,'#8fead9',.16);
}
function curve(list,x){
 let i=list.findIndex(([u])=>u>=x);if(i<=0)return list[0][1];
 let [a,b]=list[i-1],[c,d]=list[i];return b+(d-b)*(x-a)/(c-a);
}
function mountain(points,base,lit,snow,rough){
 let line=[],n=0;
 for(let x=0;x<W;x++){
  n=n*.81+(rand()-.5)*rough;
  line.push(Math.round(curve(points,x)+n+Math.sin(x*.44)*.85));
 }
 for(let x=0;x<W;x++){
  const y=line[x],sun=x>452?-1:1;
  box(x,y,1,H-y,base);
  for(let j=0;j<27;j++){
   const k=x+sun*Math.floor(j*.69);
   const side=(line[k+sun*3]-line[k-sun*3])+(rand()-.5)*3;
   if(side>j*.24 && rand()>.03*j)box(x,y+j,1,1,j<3&&side>3?snow:lit);
  }
 }
}
mountain([[0,49],[220,64],[300,33],[337,58],[360,48],[388,70],[424,55],[455,75],[495,55],[523,62],[568,32],[610,56],[640,33]],'#356585','#5698a2','#9ee0cb',2.4);
mountain([[0,54],[180,38],[273,76],[301,65],[328,78],[376,36],[391,53],[398,49],[433,80],[459,85],[470,75],[483,73],[529,25],[548,47],[567,41],[587,68],[640,36]],'#204368','#33758c','#77cfbf',2.6);
mountain([[0,50],[249,58],[310,56],[354,76],[363,73],[402,88],[454,88],[491,72],[519,71],[568,44],[594,52],[640,37]],'#172e51','#275374','#5d999d',1.65);
for(let y=86;y<H;y++){
 box(0,y,W,1,'#307089');
 for(let i=0;i<62;i++){const x=451+(rand()-.5)*183;box(x,y,rand()*10+2,1,Math.abs(452-x)<10+rand()*24?'#abf5ce':'#66cbbf',rand()*.68)}
}
function pine(x,y,h,c,edge){
 box(x,y-h,1,h,c);
 for(let i=3;i<h*.88;i++){
  let r=Math.floor((i*.225+1)*(.36+.64*((i%Math.ceil(h/5))/Math.ceil(h/5)))+rand());
  box(x-r,y-h+i,2*r+1,1,c);
  if(rand()<.58)box(x+(x>452?-r:r),y-h+i,1+Math.floor(r*.45),1,edge);
 }
}
function woods(points,c,edge,s){
 for(let x=0;x<W;x++){
  let y=curve(points,x)+rand()*1.8;
  box(x,y,1,H+1-y,c);
  if(rand()<.47)pine(x,y,Math.floor((.26+rand()*.75)*s*Math.min(1,Math.abs(x-452)/86)),c,edge);
 }
}
woods([[0,69],[265,69],[355,86],[392,88],[439,94],[466,98],[504,85],[555,80],[640,65]],'#102541','#174360',19);
woods([[0,68],[314,88],[365,83],[414,104],[441,109],[485,104],[518,87],[561,81],[640,75]],'#0a192e','#12314a',28);
for (let [x,h] of [[6,68],[36,54],[312,43],[345,34],[373,26],[579,58],[603,47],[626,79],[638,64]])pine(x,99,h,'#081426','#15304b');
for(let i=0;i<5;i++){
 let x=395+i*6,y=[31,29,33,35,32][i];box(x,y,1,1,'#162743');box(x-2,y-1,2,1,'#162743');box(x+1,y-1,2,1,'#162743')
}
// Trail marker on the lookout, with a windswept pennant.
for(let x=498;x<583;x++){
 let y=Math.round(curve([[498,108],[516,82],[525,81],[531,76],[550,75],[567,82],[583,98]],x)+rand()*2);
 box(x,y,1,110-y,'#0b1527');box(x,y,1,rand()*3+1,'#22605e');
 if(rand()<.58) box(x,y-rand()*3,1,3,'#428e74');
 if(rand()<.34)box(x,y+4,1,rand()*8,'#1c344c');
}
box(539,49,2,28,'#101932');box(539,49,1,25,'#9c9491');box(538,48,3,2,'#ffe4a7');
for(let i=0;i<24;i++){
 let y=51+Math.sin(i*.3)*1.6;
 box(541+i,y,1,Math.max(1,10-i*.37),i>7&&i<14?'#b83949':'#fb5c50');
 box(541+i,y,1,1,'#ffad6a');
}
for(let i=0;i<64;i++)box(rand()*W,86+rand()*20,1,1,'#ffe191',.72);
art+='</svg>';
await sharp(Buffer.from(art)).webp({lossless:true}).toFile('public/ridge.webp');
