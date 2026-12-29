const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../site'),prefix='/mosaic-relay-puzzle-lab/';
const files=new Set(fs.readdirSync(root));
const mime={'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.txt':'text/plain','.xml':'application/xml'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  let name=url.pathname.startsWith(prefix)?url.pathname.slice(prefix.length):'';
  if(url.pathname===prefix)name='index.html';
  const ok=files.has(name);
  if(!ok)name='404.html';
  res.writeHead(ok?200:404,{'Content-Type':mime[path.extname(name)]||'text/plain'});
  res.end(fs.readFileSync(path.join(root,name)));
});
const answers=[
  ['001100','011110','111111','110011','011110','001100'],
  ['110000','011000','001100','000110','000011','111111'],
  ['000000','001100','011110','111111','011110','001100']
];

const tile=(page,i)=>page.locator('#board button[data-index="'+i+'"]');

async function receipt(page,complete,ink,empty,unknown,conflict,moves) {
  for(const [id,value] of [['complete',complete+'/12'],['filled',ink],['empty',empty],['unknown',unknown],['conflict',conflict],['moves',moves]]) {
    assert.equal(await page.locator('#'+id).textContent(),String(value),id);
  }
  assert.equal(await page.locator('#board button[data-value="1"]').count(),ink);
  assert.equal(await page.locator('#board button[data-value="2"]').count(),empty);
  assert.equal(await page.locator('#board button[data-value="0"]').count(),unknown);
  assert.equal(await page.locator('#board .clue[data-status="complete"]').count(),complete);
  assert.equal(await page.locator('#board .clue[data-status="conflict"]').count(),conflict);
}

async function mark(page,value) {
  await page.locator('input[name="brush"][value="'+value+'"]').check();
}

async function cell(page,i,value) {
  assert.equal(await tile(page,i).getAttribute('data-value'),String(value));
  assert.equal(await tile(page,i).textContent(),value===1?'▪':value===2?'×':'');
  assert.ok((await tile(page,i).getAttribute('aria-label')).includes(['unknown','ink filled','marked empty'][value]));
}

async function solve(page,answer,touch) {
  const values=answer.join('').split('').map(v=>v==='1'?1:2);
  await mark(page,1);
  for(let i=0;i<36;i++)if(values[i]===1) {
    if(touch)await tile(page,i).tap();
    else await tile(page,i).click();
  }
  assert.equal(await page.locator('#win').isVisible(),false);
  assert.equal(await page.locator('#board button[data-value="2"]').count(),0);
  await mark(page,2);
  for(let i=0;i<36;i++)if(values[i]===2)await tile(page,i).click();
  const ink=values.filter(v=>v===1).length;
  await receipt(page,12,ink,36-ink,0,0,36);
  assert.equal(await page.locator('#win').isVisible(),true);
  assert.equal(await page.locator('#board button:disabled').count(),36);
  assert.equal(await page.locator('#undo').evaluate(el=>el===document.activeElement),true);
  await tile(page,0).evaluate(el=>el.click());
  await receipt(page,12,ink,36-ink,0,0,36);
  for(let i=0;i<36;i++)await cell(page,i,values[i]);
  await page.locator('#undo').click();
  assert.equal(await page.locator('#win').isVisible(),false);
  await receipt(page,10,ink,35-ink,1,0,35);
}

async function journey(browser,url,width,motion) {
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:motion,hasTouch:width<=390});
  const page=await context.newPage(),errors=[],outside=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!r.url().startsWith(url))outside.push(r.url())});
  await page.goto(url);
  await page.locator('#workspace').waitFor({state:'visible'});
  assert.equal(await page.locator('#board button').count(),36);
  assert.equal(await page.locator('#board .clue').count(),12);
  assert.equal(await page.locator('#board button[tabindex="0"]').count(),1);
  await receipt(page,0,0,0,36,0,0);
  assert.equal(await page.locator('#board .row[data-index="2"]').getAttribute('aria-label'),'row 3 clue 6, open');
  await tile(page,0).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  assert.equal(await tile(page,2).evaluate(el=>el===document.activeElement),true);
  await page.keyboard.press('Space');
  await cell(page,2,1);
  await receipt(page,0,1,0,35,0,1);
  await page.keyboard.press('Space');
  await receipt(page,0,1,0,35,0,1);
  assert.equal(await page.locator('#status').textContent(),'This tile already has the selected mark; no edit counted.');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await cell(page,3,1);
  await receipt(page,0,2,0,34,0,2);
  await page.keyboard.press('Control+End');
  assert.equal(await tile(page,35).evaluate(el=>el===document.activeElement),true);
  await page.keyboard.press('Control+Home');
  assert.equal(await tile(page,0).evaluate(el=>el===document.activeElement),true);
  await mark(page,2);
  for(const i of [0,1,4,5])await tile(page,i).click();
  await cell(page,0,2);
  await receipt(page,1,2,4,30,0,6);
  assert.equal(await page.locator('#board .row[data-index="0"]').getAttribute('data-status'),'complete');
  await mark(page,1);
  await tile(page,0).click();
  await receipt(page,0,3,3,30,1,7);
  assert.equal(await page.locator('#board .row[data-index="0"]').getAttribute('data-status'),'conflict');
  await page.locator('#undo').click();
  await cell(page,0,2);
  await receipt(page,1,2,4,30,0,6);
  await mark(page,0);
  await tile(page,0).click();
  await cell(page,0,0);
  await receipt(page,0,2,3,31,0,7);
  await page.locator('#undo').click();
  await receipt(page,1,2,4,30,0,6);
  await page.locator('#reset').click();
  await receipt(page,0,0,0,36,0,0);
  assert.equal(await page.locator('#undo').isDisabled(),true);
  await solve(page,answers[0],width<=390);
  await page.locator('#level').selectOption('stair');
  await receipt(page,0,0,0,36,0,0);
  await solve(page,answers[1],false);
  await page.locator('#level').selectOption('kite');
  assert.equal(await page.locator('#board .row[data-index="0"]').getAttribute('aria-label'),'row 1 clue 0, open');
  await tile(page,0).click();
  await receipt(page,0,1,0,35,1,1);
  await page.locator('#undo').click();
  await mark(page,2);
  for(let i=0;i<6;i++)await tile(page,i).click();
  await receipt(page,1,0,6,30,0,6);
  await page.locator('#reset').click();
  await solve(page,answers[2],false);
  await page.locator('#reset').click();
  await receipt(page,0,0,0,36,0,0);
  const dimensions=await page.evaluate(()=>({
    width:document.documentElement.scrollWidth,viewport:innerWidth,
    offenders:[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(el=>el.tagName).slice(0,8)
  }));
  assert.ok(dimensions.width<=dimensions.viewport,JSON.stringify(dimensions));
  assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),motion==='reduce');
  assert.deepEqual(errors,[]);
  assert.deepEqual(outside,[]);
  await context.close();
  console.log('Passed',width,motion);
}

(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+prefix;
  let browser;
  try {
    assert.ok(process.env.CHROMIUM_PATH,'Existing Chrome executable required');
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
    for(const width of [1280,768,390,320]) {
      for(const motion of ['no-preference','reduce'])await journey(browser,url,width,motion);
    }
    const page=await browser.newPage();
    const impossible={id:'bad',name:'Bad',rows:[[6],[],[],[],[],[]],columns:[[6],[],[],[],[],[]]};
    const malformed={kind:'original-fictional-nonograms',plates:[impossible,impossible,impossible]};
    await page.route('**/catalogue.json*',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(malformed)}));
    await page.goto(url);
    await page.locator('#retry').waitFor({state:'visible'});
    assert.equal(await page.locator('#workspace').isVisible(),false);
    assert.equal(await page.locator('#level').isDisabled(),true);
    await page.unroute('**/catalogue.json*');
    await page.locator('#retry').click();
    await page.locator('#workspace').waitFor({state:'visible'});
    await receipt(page,0,0,0,36,0,0);
    const response=await page.goto(url+'unknown');
    assert.equal(response.status(),404);
    assert.equal(await page.locator('h1').textContent(),'Lost tile.');
    await page.close();
  }finally{
    if(browser)await browser.close();
    server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
