/* VEILWARD Phase 9 R23 — independently illustrated Greenwood hearth cottage.
 * Stamps the original Greenwood Hearth cottage and firewood setpieces.
 * Exact geometry and saved adventure data never change. Fallback is original
 * illustrated timber cottage if image decode fails. Not creator approved.
 */
(function(){
"use strict";
const VERSION="1.3.32",SRC="./assets/greenwood_hearth_cottage_r23.webp?v=1";
const ORIGINAL=256;
const WOODPILE="./assets/veilward_greenwood_hearth_woodpile.webp?v=1";
const WOOD_WIDTH=1120,WOOD_HEIGHT=664,WOOD_FOOT=565;
let image=null,woodpile=null,failed=false,promise=null,stamps=0;
function loadArt(url,width,height){
 return new Promise(resolve=>{
  if(typeof Image!=="function"){resolve(null);return}
  const candidate=new Image();
  candidate.decoding="async";
  candidate.onload=()=>resolve(candidate.naturalWidth===width&&candidate.naturalHeight===height?candidate:null);
  candidate.onerror=()=>resolve(null);
  candidate.src=url
 })
}
function load(){
 if(!promise)promise=Promise.all([loadArt(SRC,ORIGINAL,ORIGINAL),
  loadArt(WOODPILE,WOOD_WIDTH,WOOD_HEIGHT)]).then(([cottage,logs])=>{
   image=cottage;woodpile=logs;failed=!image;return !!image
 });
 return promise
}
function stampFirewood(ctx,o){
 if(!woodpile||!ctx?.drawImage||o?.kind!=="woodpile"||o.anchor!=="greenwood_hearth")return false;
 const scale=o.r*2.7/WOOD_WIDTH,width=WOOD_WIDTH*scale,height=WOOD_HEIGHT*scale;
 ctx.save();ctx.imageSmoothingEnabled=true;
 ctx.drawImage(woodpile,o.x-width*.5,o.y-WOOD_FOOT*scale,width,height);
 ctx.restore();return true
}
function stamp(ctx,o){
 if(!image||!ctx?.drawImage||o?.kind!=="forest_cottage"||
    o.anchor!=="greenwood_hearth")return false;
 // The transparent art's foundation sits on the SAME physical original
 // cottage point (x,y); its upper roof is illustration, NOT extra collision.
 const w=350,h=350,x=Math.round(o.x-w*.5),y=Math.round(o.y-h+10);
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
 ctx.drawImage(image,x,y,w,h);
 ctx.restore();stamps++;return true
}
function stats(){
 return{version:VERSION,ready:!!image,failed,stamps,
  sourceSize:ORIGINAL,existingAnchorOnly:true,geometryChanged:false,
  saveKeyChanged:false,creatorApproved:false}
}
window.VeilwardGreenwoodHearth={version:VERSION,load,stamp,stampFirewood,stats,
 get ready(){return !!image},get woodpileReady(){return !!woodpile},get image(){return image}};
})();
