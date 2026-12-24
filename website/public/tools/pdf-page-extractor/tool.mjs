import {samplePdf} from '/tools/sample-data.mjs';
import {selectPdfPages} from '/tools/assets/pdf-selection.mjs';
import * as pdfjs from '/tools/assets/pdf/pdf.min.mjs';
pdfjs.GlobalWorkerOptions.workerSrc = '/tools/assets/pdf/pdf.worker.min.mjs';
const $=id=>document.getElementById(id);
let task, pdf, generation=0;
function status(message){$('status').textContent=message;}
function reset(){generation++;const old=task;task=pdf=undefined;void old?.destroy().catch(()=>{});$('pages').value='';$('pages').disabled=true;$('run').disabled=true;$('result').value='';$('download').disabled=true;}
$('clear').onclick=()=>{reset();$('file').value='';status('Choose a file to begin.');};
$('file').onchange=()=>openFile($('file').files[0]);
$('sample').onclick=()=>{$('file').value='';void openFile(samplePdf(),true);};
async function openFile(file,example=false){
 reset();const ticket=generation;if(!file)return;
 if(file.size>20*1024*1024){status('Choose a PDF of 20 MB or less.');return;}
 status('Opening PDF locally…');
 try{
   const data=new Uint8Array(await file.arrayBuffer());if(ticket!==generation)return;
   task=pdfjs.getDocument({data,useWorkerFetch:false,useWasm:false,disableFontFace:true,isEvalSupported:false,stopAtErrors:true,verbosity:0});
   const opened=await task.promise;if(ticket!==generation)return;pdf=opened;
   $('pages').disabled=false;$('pages').value=example?'2, 3':'1';$('run').disabled=false;status(pdf.numPages+' pages. Choose up to 12 pages.');
 }catch{if(ticket===generation){reset();status('Could not open the PDF. Try an unlocked, valid PDF.');}}
}
function parse(text,total){
 const chosen=new Set();
 for(const part of text.split(',')){
   const m=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);if(!m)throw Error('Enter page numbers like 2, 4-6.');
   const start=Number(m[1]),end=Number(m[2]??m[1]);if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<1||end>total||end<start||end-start>=12)throw Error('Choose up to 12 valid page numbers.');
   for(let n=start;n<=end;n++)chosen.add(n);
 }
 return selectPdfPages(total,chosen);
}
$('run').onclick=async()=>{
 if(!pdf)return;const ticket=generation,doc=pdf;$('run').disabled=true;$('result').value='';$('download').disabled=true;
 try{
 const pages=parse($('pages').value,doc.numPages);let result='',by=0;
 for(const n of pages){
   status('Reading page '+n+' locally…');const page=await doc.getPage(n);
   try{
    const reader=page.streamTextContent().getReader();let content='';
    try{for(;;){const {done,value}=await reader.read();if(done)break;for(const item of value.items){if(typeof item.str==='string'){content+=item.str+(item.hasEOL?'\n':' ');if(content.length>256*1024)throw Error('Text limit reached. Choose fewer pages.');}}}}finally{await reader.cancel().catch(()=>{});}
    const block='Page '+n+'\n'+(content.trim()||'[No selectable text]')+'\n\n';by+=new TextEncoder().encode(block).length;if(by>256*1024)throw Error('Text limit reached. Choose fewer pages.');result+=block;
   }finally{page.cleanup();}
   if(ticket!==generation)return;
 }
 if(ticket===generation){$('result').value=result.trim();$('download').disabled=false;status('Extracted '+pages.length+' selected page(s). Review the text before sharing.');}
 }catch(error){if(ticket===generation)status(error instanceof Error?error.message:'Extraction failed.');}
 finally{if(ticket===generation)$('run').disabled=false;}
};
$('download').onclick=()=>{const url=URL.createObjectURL(new Blob([$('result').value],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='selected-pdf-pages.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
