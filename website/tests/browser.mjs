import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const base='http://127.0.0.1:4173';
const server=spawn(process.execPath,['scripts/serve-tools.mjs'],{stdio:'inherit',cwd:new URL('../../',import.meta.url)});
let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext(),blocked=[];
 await context.route('**/*',route=>{
   const r=route.request();
   if(!r.url().startsWith(base+'/')||r.method()!=='GET'){blocked.push(r.method()+' '+new URL(r.url()).origin);return route.abort();}
   return route.continue();
 });
 const page=await context.newPage();
 await page.goto(base+'/tools/pdf-page-extractor/');
 await page.locator('#sample').click();
 await page.locator('#run').waitFor();
 await page.waitForFunction(()=>!document.getElementById('run').disabled);
 await page.locator('#run').click();
 await page.waitForFunction(()=>!document.getElementById('download').disabled);
 const text=await page.locator('#result').inputValue();
 assert.match(text,/Income:/);assert.match(text,/Cash flow:/);assert.doesNotMatch(text,/PRIVATE APPENDIX/);
 await page.locator('#clear').click();assert.equal(await page.locator('#result').inputValue(),'');
 await page.goto(base+'/tools/local-ocr/');
 await page.locator('#sample').click();
 await page.waitForFunction(()=>!document.getElementById('run').disabled);
 await page.locator('#run').click();
 await page.waitForFunction(()=>!document.getElementById('download').disabled,{},{timeout:120000});
 const ocr=await page.locator('#result').inputValue();
 assert.match(ocr,/FICTIONAL INVOICE/i);assert.match(ocr,/42\.00/);
 await page.locator('#clear').click();assert.equal(await page.locator('#result').inputValue(),'');
 assert.deepEqual(blocked,[]);
 console.log('Fictional PDF and OCR processed with only same-origin GET requests.');
}finally{await browser?.close();server.kill();}
