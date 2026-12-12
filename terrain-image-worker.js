/* Decode nearby painted terrain off the frame's rendering thread. */
"use strict";

let pending=Promise.resolve();
self.onmessage=({data})=>{pending=pending.then(()=>decode(data))};

async function decode({id,url,width,height,columns=1,rows,cells}){
 let atlas;
 const bitmaps=[];
 try{
  if(typeof createImageBitmap!=="function")throw Error("Worker image decoding unavailable");
  const response=await fetch(url);
  if(!response.ok)throw Error("Painted terrain unavailable");
  atlas=await createImageBitmap(await response.blob());
  if(atlas.width!==width*columns||atlas.height!==height*rows)throw Error("Invalid painted terrain dimensions");
  for(const cell of cells)bitmaps.push(await createImageBitmap(atlas,(cell%columns)*width,
   Math.floor(cell/columns)*height,width,height));
  self.postMessage({id,bitmaps},bitmaps);
 }catch{
  for(const bitmap of bitmaps)bitmap.close();
  self.postMessage({id,bitmaps:null});
 }finally{atlas?.close()}
}
