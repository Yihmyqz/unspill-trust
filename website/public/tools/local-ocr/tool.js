'use strict';
const $=id=>document.getElementById(id);
let generation=0,worker,engine;
function loadEngine(){if(window.Tesseract)return Promise.resolve();if(!engine)engine=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='/tools/assets/ocr/tesseract.min.js';script.onload=resolve;script.onerror=()=>{engine=undefined;reject(Error('OCR engine unavailable. Reload this page.'));};document.head.append(script);});return engine;}
function status(message){$('status').textContent=message;}
function reset(){generation++;if(worker){void worker.terminate().catch(()=>{});worker=undefined;}$('result').value='';$('download').disabled=true;$('run').disabled=!$('file').files.length;}
$('file').onchange=()=>{reset();status($('file').files.length?'Ready to recognize the image locally.':'Choose a file to begin.');};
$('clear').onclick=()=>{$('file').value='';reset();status('Choose a file to begin.');};
$('run').onclick=async()=>{
 const file=$('file').files[0];if(!file)return;
 if(file.size>10*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type)){status('Choose a PNG, JPEG or WebP image of 10 MB or less.');return;}
 reset();const ticket=generation;$('run').disabled=true;let current;
 try{
   status('Loading the English OCR model locally…');
   await loadEngine();if(ticket!==generation)return;
   const image=await createImageBitmap(file);
   if(ticket!==generation){image.close();return;}
   const w=image.width,h=image.height;image.close();
   if(w*h>25000000)throw Error('Choose an image under 25 megapixels.');
   current=await Tesseract.createWorker('eng',1,{workerPath:'/tools/assets/ocr/worker.min.js',corePath:'/tools/assets/ocr/core',langPath:'/tools/assets/ocr/lang',cacheMethod:'none',workerBlobURL:false,logger:m=>{if(ticket===generation)status(m.status+' '+Math.round((m.progress||0)*100)+'%');}});
   if(ticket!==generation){await current.terminate();return;}worker=current;
   const {data}=await current.recognize(file);
   if(ticket===generation){$('result').value=data.text.trim();$('download').disabled=!data.text.trim();status(data.text.trim()?'Recognition finished. Check the text against the image.':'No text recognized. Try a clearer image.');}
 }catch(error){if(ticket===generation)status(error instanceof Error?error.message:'Recognition failed.');}
 finally{if(ticket===generation){if(current)await current.terminate().catch(()=>{});worker=undefined;$('run').disabled=false;}}
};
$('download').onclick=()=>{const url=URL.createObjectURL(new Blob([$('result').value],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='recognized-text.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
