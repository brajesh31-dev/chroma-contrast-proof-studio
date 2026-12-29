const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/chroma-contrast-proof-studio/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const cssRGB=h=>"rgb("+[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(", ")+")";
  const linear=v=>v<=10?v/3294.6:Math.pow((v+14.025)/269.025,2.4);
  const L=h=>[1,3,5].map(i=>linear(parseInt(h.slice(i,i+2),16)))
    .reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
  async function applied(fg,bg,size,weight,large,aaPass,aaaPass){
    const c=await l("specimen").evaluate(e=>{
      const s=getComputedStyle(e);
      return {fg:s.color,bg:s.backgroundColor,size:s.fontSize,weight:s.fontWeight};
    });
    assert.deepEqual(c,{fg:cssRGB(fg),bg:cssRGB(bg),size:size+"px",weight:String(weight)});
    assert.equal(await l("fg-swatch").getAttribute("fill"),fg);
    assert.equal(await l("bg-swatch").getAttribute("fill"),bg);
    for(const id of ["fg-swatch","bg-swatch"]){
      assert.ok(await l(id).evaluate(e=>e.getBBox().width>0&&e.getBBox().height>0));
    }
    const a=L(fg),b=L(bg),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    const aa=large?3:4.5,aaa=large?4.5:7;
    await text("ratio",r.toFixed(2)+":1");
    await text("type",large?"Large text example":"Normal text example");
    await text("aa",(aaPass?"Meets":"Below")+" "+aa+":1");
    await text("aaa",(aaaPass?"Meets":"Below")+" "+aaa+":1");
    await text("fg-l",a.toFixed(6));await text("bg-l",b.toFixed(6));
    const pos=v=>20+(v-1)*18;
    assert.ok(Math.abs(Number(await l("ratio-dot").getAttribute("cx"))-pos(r))<1e-9);
    for(const [id,v] of [["aa-tick",aa],["aaa-tick",aaa]]){
      const q=await l(id).evaluate(e=>({x1:Number(e.getAttribute("x1")),
        x2:Number(e.getAttribute("x2")),len:e.getTotalLength()}));
      assert.ok(Math.abs(q.x1-pos(v))<1e-9&&q.x1===q.x2&&q.len>0);
    }
  }
  async function size(n){
    await l("size").focus();await page.keyboard.press("Home");
    for(let i=14;i<n;i++)await page.keyboard.press("ArrowRight");
    assert.equal(await l("size").inputValue(),String(n));
  }
  for(const [id,name] of [["fg","Foreground color"],["bg","Background color"]]){
    const q=await l(id).evaluate(e=>({type:e.type,name:e.labels[0].textContent.trim()}));
    assert.deepEqual(q,{type:"color",name});
  }
  await applied("#000000","#ffffff",16,400,false,true,true);
  await l("fg").fill("#007eb7");await text("draft-status","Draft not applied");
  await applied("#000000","#ffffff",16,400,false,true,true);
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await applied("#007eb7","#ffffff",16,400,false,false,false);
  await size(24);await l("apply").click();
  await applied("#007eb7","#ffffff",24,400,true,true,false);
  await l("swap").click();await l("apply").click();
  await applied("#ffffff","#007eb7",24,400,true,true,false);
  await l("undo").click();await applied("#007eb7","#ffffff",24,400,true,true,false);
  await l("fg").fill("#ffffff");await l("apply").click();
  await applied("#ffffff","#ffffff",24,400,true,false,false);
  await l("reset").click();await applied("#000000","#ffffff",16,400,false,true,true);
  assert.equal(await l("undo").isDisabled(),true);
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=bold"]').click();
  await applied("#777777","#ffffff",19,700,true,true,false);
  await size(18);await l("apply").click();
  await applied("#777777","#ffffff",18,700,false,false,false);
  await l("weight").selectOption("400");await size(24);await l("apply").click();
  await applied("#777777","#ffffff",24,400,true,true,false);
  await l("fg").fill("#0099ff");await l("apply").click();
  await applied("#0099ff","#ffffff",24,400,true,false,false);
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1280])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted color and type proof journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
