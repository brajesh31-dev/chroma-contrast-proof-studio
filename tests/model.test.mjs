import assert from "node:assert/strict";
import test from "node:test";
import {luminance,contrast,proof,defaults,x} from "../site/model.mjs";
const linear=v=>v<=10?v/3294.6:Math.pow((v+14.025)/269.025,2.4);
function oracle(h){
  const n=parseInt(h.slice(1),16);
  return (2126*linear(n>>>16)+7152*linear((n>>>8)&255)+722*linear(n&255))/10000;
}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-12);
test("Independent channel oracle, grayscale monotonicity, symmetry and thresholds",()=>{
  const palette=["#000000","#ffffff","#ff0000","#00ff00","#0000ff","#777777","#767676",
    "#007eb7","#0099ff","#00636c","#0a0a0a","#0b0b0b","#a1cd48","#51406a"];
  let previous=-1;
  for(let i=0;i<256;i++){
    const h="#"+i.toString(16).padStart(2,"0").repeat(3),v=luminance(h);
    close(v,oracle(h));assert.ok(v>previous);previous=v;
  }
  let n=0;
  for(const fg of palette)for(const bg of palette){
    const a=oracle(fg),b=oracle(bg),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    close(contrast(fg,bg),r);close(contrast(fg,bg),contrast(bg,fg));
    for(let size=14;size<=32;size++)for(const weight of [400,700]){
      const p=proof({fg,bg,size,weight});
      const large=size>=(weight===700?19:24);
      assert.equal(p.large,large);
      assert.equal(p.aaPass,r>=(large?3:4.5));
      assert.equal(p.aaaPass,r>=(large?4.5:7));n++;
    }
  }
  assert.equal(n,7448);
});
test("Known endpoints and rounded-up threshold traps",()=>{
  close(contrast("#000000","#ffffff"),21);
  close(contrast("#abcdef","#abcdef"),1);
  const p=proof({...defaults,fg:"#007eb7"});
  assert.equal(p.ratio.toFixed(2),"4.50");assert.equal(p.aaPass,false);
  const q=proof({...defaults,fg:"#0099ff",size:24});
  assert.equal(q.ratio.toFixed(2),"3.00");assert.equal(q.aaPass,false);
  const r=proof({...defaults,fg:"#00636c"});
  assert.equal(r.ratio.toFixed(2),"7.00");assert.equal(r.aaaPass,false);
  assert.equal(proof({...defaults,size:18,weight:700}).large,false);
  assert.equal(proof({...defaults,size:19,weight:700}).large,true);
  assert.equal(x(1),20);assert.equal(x(21),380);
});
