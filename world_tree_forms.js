/* Alternative woodland silhouettes. Original sheets stay unchanged. Positions
 * in a crown plan are relative to the physical root, in a 400 × 448 cell.
 * Each fork has a branch end, crown spread and height. */
(function(){
"use strict";
const plans=[
 // Hazel stools, divided crowns, spires and wind-pruned trees.
 [0,0,80,[-96,206,182,153],[63,255,225,206],[8,134,142,103]],
 [4,8,97,[-69,302,217,170],[84,191,200,152],[-69,155,126,82]],
 [2,6,68,[0,307,145,183],[-48,212,164,119],[35,157,164,142],[-24,94,202,99]],
 [1,12,130,[45,291,191,189],[-97,214,164,156],[110,190,131,110]],
 [3,9,52,[-121,149,136,106],[-6,242,215,176],[105,182,137,101]],
 [2,2,98,[-55,304,103,192],[45,208,141,219],[-44,148,108,164]],
 [6,5,107,[-114,246,137,103],[15,260,221,134],[99,193,177,92]],
 [5,5,147,[16,306,227,134],[-80,249,176,110],[103,223,153,95],[-38,173,118,76]],
 [7,13,95,[-60,249,211,157],[111,295,136,100],[-109,166,139,113]],
 [2,7,88,[50,319,156,156],[-33,239,184,149],[83,183,167,130],[5,123,212,94]],
 [5,1,86,[99,223,153,170],[-30,254,259,227]],
 [0,4,109,[-9,319,190,145],[-92,211,181,124],[102,194,142,147],[-36,157,103,87]],
 [2,3,151,[-75,308,172,102],[74,276,170,102],[-52,232,148,83],[21,199,164,72]],
 [6,0,139,[-92,291,178,141],[66,255,232,191],[-96,182,192,102]],
 [7,8,76,[42,238,268,201],[-102,161,156,157],[-21,328,125,109]],
 [4,5,67,[-62,198,231,145],[105,164,158,107],[-6,277,166,109]],
 [2,6,43,[-31,311,172,165],[20,204,165,201],[75,131,126,157],[-71,106,132,121]],
 [0,9,151,[-121,266,128,135],[-15,306,173,129],[98,290,170,127],[117,214,102,91]],
 [3,1,110,[79,313,172,121],[-69,216,216,207],[82,199,180,134]],
 [7,12,68,[-99,269,157,180],[42,182,255,187],[-45,117,127,108]],
 [2,2,82,[70,287,128,203],[-71,222,130,255],[3,113,208,130]],
 [1,0,65,[-121,183,141,135],[6,293,210,139],[91,221,171,98],[48,136,139,114]],
 [5,4,155,[-90,245,192,111],[53,316,196,135],[113,242,143,94]],
 [3,0,60,[-34,247,274,189],[108,142,151,135],[-112,133,127,93]],
 [2,7,80,[0,330,110,141],[-79,221,170,132],[70,248,141,120],[2,140,206,140]],
 [4,13,125,[96,239,170,158],[-66,275,239,158],[1,202,172,103]],
 [6,8,88,[10,318,157,133],[98,251,157,132],[-85,256,165,157],[-42,160,164,124]],
 [5,12,75,[-112,191,131,178],[73,258,213,206],[103,147,129,116]],
 [2,6,106,[34,286,161,186],[-83,276,102,166],[54,187,215,177]],
 [0,1,131,[-54,310,216,121],[102,272,151,137],[-112,224,156,93],[30,196,201,103]],
 [7,5,76,[-129,221,127,109],[-31,284,190,156],[101,246,181,153],[55,153,121,93]],
 [3,9,88,[6,299,187,192],[-91,153,171,143],[84,217,152,131]]
];
const canvas=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
function make(sheets){
 const {hermit,east,south,alder,heath,juniper,highland,meadow,young,wood}=sheets;
 if(![hermit,east,south,alder,heath,juniper,highland,meadow,young,wood].every(Boolean))return null;
 const raw=[];
 function add(image,x,y,w,h,pivot,foot,width,height){
  raw.push({image,sx:x,sy:y,sw:w,sh:h,pivot,foot,width,height,key:raw.length})
 }
 for(const [image,w,h,foot,extents] of [
  [hermit,960,1088,1008,[[872,873],[856,867],[627,973],[715,992]]],
  [east,1024,1120,1040,[[867,857],[841,853],[763,1022],[763,1018]]],
  [south,768,832,708,[[398,472],[535,583],[328,718],[400,659]]]
 ])extents.forEach(([width,height],cell)=>add(image,cell%2*w,(cell>>1)*h,w,h,
  image===south&&cell===0?405:w*.5,foot,width,height));
 for(const [image,extents] of [[alder,[[332,515],[421,590],[481,568]]],[heath,[[556,492],[628,416]]]])
  extents.forEach(([w,h],i)=>add(image,768*i,0,768,832,384,708,w,h));
 add(wood,0,0,184,192,92,187,184,192);
 add(wood,184,0,118,192,56,188,118,192);
 for(let i=0;i<3;i++)add(juniper,i*640,0,640,480,320,414,590,385);
 add(highland,0,0,768,832,384,708,401,496);
 add(highland,1536,0,768,832,384,708,325,485);
 // A branch carries a native crown, with the original trunk faded out at
 // the bottom of the source crop. No complete tree is pasted onto a limb.
 const tips=new Map(),grown=new Map();
 function foliage(key){
  if(tips.has(key))return tips.get(key);
  const a=raw[key],c=canvas(216,210),g=c.getContext("2d");
  const top=Math.max(0,a.foot-a.height-6);
  const h=a.height*([2,6,7,3].includes(key)?.78:.68);
  g.drawImage(a.image,a.sx,a.sy+top,a.sw,h,108-a.pivot*186/a.width,0,a.sw*186/a.width,207);
  const m=g.createLinearGradient(0,104,0,207);
  m.addColorStop(0,"#fff");m.addColorStop(.54,"rgba(255,255,255,.96)");m.addColorStop(1,"rgba(255,255,255,0)");
  g.globalCompositeOperation="destination-in";g.fillStyle=m;g.fillRect(0,0,216,210);
  const sides=g.createLinearGradient(0,0,216,0);
  sides.addColorStop(0,"transparent");sides.addColorStop(.09,"white");
  sides.addColorStop(.91,"white");sides.addColorStop(1,"transparent");
  g.fillStyle=sides;g.fillRect(0,0,216,210);
  tips.set(key,c);return c
 }
 function grow(key){
  const [stem,leaf,fork,...arms]=plans[key-24];
  const c=canvas(350,392),g=c.getContext("2d");g.scale(.875,.875);g.translate(200,408);
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";
  const trunks=[[young,0,0,704,768,352,632],[young,704,0,704,768,352,632],
   [young,0,768,704,768,352,632],[young,704,768,704,768,352,632],
   [meadow,56,6,368,528,161,473],[meadow,6,549,468,521,185,467],
   [highland,768,0,768,832,384,708],[highland,1536,0,768,832,384,708]];
  const [img,sx,sy,sw,sh,px,py]=trunks[stem],length=242+fork*.31;
  const scale=length/py;
  const bend=[16,-21,-3,-10,8,12,-21,0][stem];
  function branch(x,y,w,delta,tone){
   g.strokeStyle=tone;g.lineCap="round";
   let u=delta,v=-5;
   for(let j=1;j<=18;j++){
    const t=j/18,d=(t*y-fork)/(y-fork),r=Math.max(0,d);
    const next=(t*y<fork?bend*Math.sin(t*y/fork*1.9):bend+(x-bend)*r*(1.25-.25*r))+
     delta*(1-r*.8)+Math.sin(j*1.62+stem)*2+3*r*Math.sin(x+j);
    g.beginPath();g.moveTo(u,v);u=next;v=-t*y;g.lineTo(u,v);
    g.lineWidth=w*(1.45-.96*t+.09*Math.sin(j*4));g.stroke()
   }
  }
  for(const [x,y,w] of arms){
   const r=4+w*.026;
   branch(x,y,r+3,1,"#241c1c");branch(x,y,r,-1,"#59433a");branch(x,y,r*.29,-r*.38,"#96765a")
  }
  g.drawImage(img,sx,sy,sw,sh,-px*scale,-py*scale,sw*scale,sh*scale);
  g.globalCompositeOperation="source-atop";
  g.fillStyle="rgba(51,41,24,.34)";g.fillRect(-200,-408,400,448);
  g.globalCompositeOperation="source-over";
  for(const [i,[x,y,w,h]] of arms.entries()){
   // Secondary sprays grow back along the fork to break up its outline.
   g.save();g.translate(x*.56,-y*.75);g.rotate(x*.003);
   g.drawImage(foliage(leaf),-w*.48,-h*.46,w*.94,h*.96);g.restore();
   g.save();g.translate(x,-y);g.scale((key+i)%2?-1:1,1);
   g.drawImage(foliage(leaf),-w*.5,-h*.5,w,h);
   g.restore()
  }
  return {key,image:c,sx:0,sy:0,sw:350,sh:392,pivot:175,foot:357,width:350,height:357}
 }
 function get(key){
  if(key<raw.length)return raw[key];
  if(grown.has(key))return grown.get(key);
  const frame=grow(key);grown.set(key,frame);return frame
 }
 return {get,count:raw.length+plans.length}
}
window.VeilwardTreeForms={make};
})();
