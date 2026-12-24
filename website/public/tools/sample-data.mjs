// Entirely fictional fixtures, generated on the device. No fetch or upload.
export function samplePdf() {
 const lines=['FICTIONAL BOARD PACKET','Income: 1200 - expenses: 800','Cash flow: 400','PRIVATE APPENDIX - NOT SELECTED'];
 const objs=['<< /Type /Catalog /Pages 2 0 R >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
 const kids=[];
 for(const line of lines){
   const page=objs.length+1, stream=page+1;
   kids.push(page+' 0 R');
   const data='BT /F1 20 Tf 40 720 Td ('+line+') Tj ET\n';
   objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents '+stream+' 0 R >>','<< /Length '+data.length+' >>\nstream\n'+data+'endstream');
 }
 objs[1]='<< /Type /Pages /Kids ['+kids.join(' ')+'] /Count '+kids.length+' >>';
 let body='%PDF-1.4\n',offsets=[0];
 objs.forEach((obj,i)=>{offsets.push(body.length);body+=(i+1)+' 0 obj\n'+obj+'\nendobj\n';});
 const xref=body.length;
 body+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
 return new File([body],'fictional-board-packet.pdf',{type:'application/pdf'});
}
export async function sampleImage() {
 const canvas=document.createElement('canvas');canvas.width=900;canvas.height=250;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,900,250);
 ctx.fillStyle='#111';ctx.font='bold 42px sans-serif';ctx.fillText('FICTIONAL INVOICE',40,68);
 ctx.font='36px sans-serif';ctx.fillText('Reference: SAMPLE 204',40,133);ctx.fillText('Total: 42.00 USD',40,196);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
 if(!blob)throw Error('Could not create sample image');
 return new File([blob],'fictional-invoice.png',{type:'image/png'});
}
