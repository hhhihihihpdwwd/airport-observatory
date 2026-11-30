/* Coordinates in metres, x east, z south. Static fictional aerodrome. */
(function(root){
const W={name:'Nordhaven International',timezone:'Europe/Berlin',extent:{x:6500,z:3450},runways:[],taxiways:[],stands:[],buildings:[],roads:[],aprons:[],labels:[]};
const road=(id,points,width=11)=>W.roads.push({id,points,width});
const taxi=(id,points,width=32)=>W.taxiways.push({id,points,width});
const building=(id,x,z,w,d,h,type)=>W.buildings.push({id,x,z,w,d,h,type});
const apron=(id,x,z,w,d)=>W.aprons.push({id,x,z,w,d});
for(const [id,z,west,east] of [['N',-1200,'08L','26R'],['S',1200,'08R','26L']]){
 W.runways.push({id,x:0,z,length:4000,width:60,west,east});
 const sign=Math.sign(z); taxi(id+'A',[[-2260,sign*945],[2260,sign*945]],32);
 for(const [i,x] of [-1930,-1250,-500,500,1250,1930].entries()){
  const end=x<0?x+130:x-130;
  taxi(id+(i+1),[[x,z],[x,sign*1080],[end,sign*945]],30);
 }
}
for(const [id,x] of [['W',-2260],['M',0],['E',2260]]) taxi(id,[[x,-945],[x,945]],36);
for(const [id,z] of [['B',-675],['C',-105],['D',105],['F',675]]) taxi(id,[[-2260,z],[2260,z]],31);
// Links between main taxiway corridors and terminal piers.
for(const [code,cx,cz,terminal] of [['A',-1080,-390,1],['B',-1080,390,1],['C',1080,-390,2],['D',1080,390,2]]){
 apron(code,cx,cz,1820,540);
 building(code+' PIER',cx,cz,1580,66,21,'pier');
 const outer= Math.sign(cx)*1945;
 building('T'+terminal+' '+code+' HEAD',outer,cz,155,122,28,'terminal');
 for(let side of [-1,1]) for(let i=0;i<12;i++){
  const x=cx-715+i*130, z=cz+side*120;
  const n=(side===-1?i+1:i+13);
  W.stands.push({id:code+String(n).padStart(2,'0'),terminal,kind:'contact',x,z,heading:side===1?0:180,size:i%6===0?'wide':'medium',bridges:i%6===0?2:1,pierZ:cz,side,taxiZ:cz+side*285});
 }
 W.labels.push({text:'PIER '+code,x:cx,z:cz,level:0.6});
}
// Apron roadways are separate, narrow service lanes adjacent to concourses.
for(const z of [-390,390]) for(const s of [-1,1]) road('service '+z+' '+s,[[-1830,z+s*43],[-300,z+s*43]],9),road('service east '+z+' '+s,[[300,z+s*43],[1830,z+s*43]],9);
for(const side of [-1,1]){
 const cx=side*2670;
 apron(side<0?'WEST REMOTE':'EAST REMOTE',cx,0,590,540);
 taxi(side<0?'R':'P',[[side*2260,0],[side*2880,0]],28);
 taxi(side<0?'RW':'RE',[[side*2880,-285],[side*2880,285]],26);
 for(let row of [-1,1])for(let i=0;i<4;i++){
  W.stands.push({id:(side<0?'R':'P')+(row===-1?i+1:i+5),kind:'remote',x:cx-195+i*130,z:row*140,heading:row===1?0:180,size:'medium',taxiZ:0});
 }
 apron(side<0?'CARGO WEST':'CARGO EAST',cx,side*680,590,470);
 taxi(side<0?'KW':'KE',[[side*2260,side*680],[side*2880,side*680]],30);
 for(let i=0;i<4;i++) W.stands.push({id:(side<0?'K':'L')+(i+1),kind:'cargo',x:cx-195+i*130,z:side*800,heading:side===1?180:0,size:'wide',taxiZ:side*680});
 building('CARGO '+(side<0?'WEST':'EAST'),cx,side*925,480,88,24,'cargo');
 for(let i=0;i<2;i++)building('HANGAR '+side+' '+i,cx-120+i*240,-side*810,208,160,29,'hangar');
 road('perimeter '+side,[[side*3040,-1150],[side*3040,1150]],13);
 road('cargo service '+side,[[side*2450,side*995],[side*3040,side*995]],12);
}
// Dedicated apron shuttle roads. Main taxiway crossings are controlled by ground scheduling.
for(const side of [-1,1])for(const row of [-1,1]){
 road('shuttle '+side+' '+row,[[side*1970,row*225],[side*2940,row*225]],15);
 for(let i=0;i<4;i++)road('bus staging '+side+' '+row+' '+i,[[side*(1985+i*22),row*225],[side*(1985+i*22),row*285]],6);
}
building('TOWER',-110,0,33,33,76,'tower');
// Tower in a central island; main cross taxiway is x=0.
building('FIRE STATION',135,0,120,54,13,'utility');
building('OPERATIONS',-180,0,85,40,13,'utility');
W.labels.push({text:'T1 · WEST',x:-2050,z:0,level:0},{text:'T2 · EAST',x:2050,z:0,level:0},{text:'ATC',x:-110,z:0,level:0.5},{text:'CARGO WEST',x:-2670,z:-1000,level:0},{text:'CARGO EAST',x:2670,z:1000,level:0},{text:'REMOTE WEST',x:-2670,z:0,level:0.5},{text:'REMOTE EAST',x:2670,z:0,level:0.5});
if(typeof module!=='undefined') module.exports=W;else root.AIRPORT_WORLD=W;
})(typeof globalThis!=='undefined'?globalThis:this);
