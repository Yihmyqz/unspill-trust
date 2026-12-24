import {readFile,writeFile,mkdir,copyFile,readdir} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';
const root=new URL('../website/public/tools/assets/',import.meta.url);
const modules=new URL('../website/node_modules/',import.meta.url);
const mkdirp=path=>mkdir(new URL(path,root),{recursive:true});
async function copy(from,to){await mkdirp(to.substring(0,to.lastIndexOf('/')+1));await copyFile(new URL(from,modules),new URL(to,root));}
await mkdirp('');
await writeFile(new URL('pdf-selection.mjs',root),stripTypeScriptTypes(await readFile(new URL('../src/open/pdf-selection.ts',import.meta.url),'utf8'),{mode:'strip'}));
await copy('pdfjs-dist/legacy/build/pdf.min.mjs','pdf/pdf.min.mjs');
await copy('pdfjs-dist/legacy/build/pdf.worker.min.mjs','pdf/pdf.worker.min.mjs');
await copy('pdfjs-dist/LICENSE','pdf/LICENSE');
await copy('tesseract.js/dist/tesseract.min.js','ocr/tesseract.min.js');
await copy('tesseract.js/dist/worker.min.js','ocr/worker.min.js');
await copy('tesseract.js/LICENSE.md','ocr/LICENSE-tesseract.md').catch(()=>copy('tesseract.js/LICENSE','ocr/LICENSE-tesseract'));
await copy('tesseract.js-core/LICENSE','ocr/LICENSE-core');
const core=(await readdir(new URL('tesseract.js-core/',modules))).filter(x=>/^tesseract-core.*\.wasm(\.js)?$/.test(x));
if(!core.length)throw Error('Missing OCR WASM core');
for(const file of core)await copy('tesseract.js-core/'+file,'ocr/core/'+file);
await copy('@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz','ocr/lang/eng.traineddata.gz');
await copy('@tesseract.js-data/eng/LICENSE','ocr/lang/LICENSE').catch(async()=>{
 // The npm wrapper may not include a license file. Include the Apache license shipped with the core for the upstream language data.
 await copy('tesseract.js-core/LICENSE','ocr/lang/LICENSE');
});
