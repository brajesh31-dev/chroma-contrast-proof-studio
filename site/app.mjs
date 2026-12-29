import {defaults,presets,proof,x} from "./model.mjs";
const $=id=>document.getElementById(id);
let applied={...defaults},history=[];
function read(){
  return {fg:$("fg").value,bg:$("bg").value,size:Number($("size").value),
    weight:Number($("weight").value)};
}
function draft(){
  const s=read();
  $("draft-size").textContent=s.size+" px";
  $("draft-pair").textContent=s.fg+" / "+s.bg;
  $("draft-status").textContent=JSON.stringify(s)===JSON.stringify(applied)?
    "Applied settings":"Draft not applied";
}
function set(s){
  for(const k of ["fg","bg","size","weight"])$(k).value=s[k];
  draft();
}
function render(){
  const p=proof(applied),s=applied;
  $("specimen").style.color=s.fg;
  $("specimen").style.backgroundColor=s.bg;
  $("specimen").style.fontSize=s.size+"px";
  $("specimen").style.fontWeight=s.weight;
  $("fg-swatch").setAttribute("fill",s.fg);
  $("bg-swatch").setAttribute("fill",s.bg);
  $("ratio").textContent=p.ratio.toFixed(2)+":1";
  $("type").textContent=p.large?"Large text example":"Normal text example";
  $("aa").textContent=(p.aaPass?"Meets":"Below")+" "+p.aa+":1";
  $("aaa").textContent=(p.aaaPass?"Meets":"Below")+" "+p.aaa+":1";
  $("fg-l").textContent=p.fgL.toFixed(6);
  $("bg-l").textContent=p.bgL.toFixed(6);
  $("applied-pair").textContent=s.fg+" / "+s.bg+" / "+s.size+"px / "+s.weight;
  for(const [id,value] of [["aa-tick",p.aa],["aaa-tick",p.aaa]]){
    $(id).setAttribute("x1",x(value));$(id).setAttribute("x2",x(value));
  }
  $("ratio-dot").setAttribute("cx",x(p.ratio));
  $("undo").disabled=history.length===0;
  set(s);
}
for(const k of ["fg","bg","size","weight"])
  $(k).addEventListener("input",draft);
$("swap").addEventListener("click",()=>{
  const s=read();set({...s,fg:s.bg,bg:s.fg});
});
$("apply").addEventListener("click",()=>{
  const next=read();
  if(JSON.stringify(next)!==JSON.stringify(applied)){history.push({...applied});applied=next}
  render();
});
$("undo").addEventListener("click",()=>{if(history.length)applied=history.pop();render()});
$("reset").addEventListener("click",()=>{history=[];applied={...defaults};render()});
const chosen=new URL(location.href).searchParams.get("study");
if(Object.hasOwn(presets,chosen))applied={...presets[chosen]};
render();
