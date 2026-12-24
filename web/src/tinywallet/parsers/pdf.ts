/** Extract text locally. Statement-specific PDF layouts require a verified parser. */
export async function extractPdfText(file:File,password:string):Promise<string> {
  if(file.size>10*1024*1024)throw new Error('PDF too large');
  const pdfjs=await import('pdfjs-dist');
  const worker=await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc=worker.default;
  const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),password:password||undefined,disableFontFace:true,useSystemFonts:true,verbosity:0});
  try {
    const document=await task.promise;
    if(document.numPages>100)throw new Error('PDF has too many pages');
    const pages:string[]=[];let size=0;
    for(let i=1;i<=document.numPages;i++){
      const page=await document.getPage(i);const content=await page.getTextContent();
      const text=content.items.map(item=>'str' in item?item.str:'').join(' ');
      size+=text.length;if(size>1000000)throw new Error('PDF text too large');pages.push(text);page.cleanup();
    }
    return pages.join('\n\n');
  } finally {await task.destroy();}
}

export async function extractTngPages(file:File,password:string){
 if(file.size>10*1024*1024)throw Error('PDF too large');
 const pdfjs=await import('pdfjs-dist');const worker=await import('pdfjs-dist/build/pdf.worker.min.mjs?url');pdfjs.GlobalWorkerOptions.workerSrc=worker.default;
 const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),password,verbosity:0,isEvalSupported:false});
 try{const doc=await task.promise;if(doc.numPages>100)throw Error('Too many pages');const pages:import('./tng').PdfCell[][]=[];
 for(let i=1;i<=doc.numPages;i++){const page=await doc.getPage(i),v=page.getViewport({scale:1}),content=await page.getTextContent();if(Math.abs(v.width/v.height-842/595)>.02)throw Error('Unsupported TNG layout');pages.push(content.items.flatMap(item=>{if(!('str' in item)||!item.str.trim())return [];const [x,y]=v.convertToViewportPoint(item.transform[4],item.transform[5]);return [{text:item.str.trim(),x:x*842/v.width,y:y*595/v.height-9}];}));page.cleanup();}return pages;
 }finally{await task.destroy();}
}
export async function extractPublicBankPages(file:File){
 if(file.size>10*1024*1024)throw Error('PDF too large');const pdfjs=await import('pdfjs-dist');const worker=await import('pdfjs-dist/build/pdf.worker.min.mjs?url');pdfjs.GlobalWorkerOptions.workerSrc=worker.default;const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),verbosity:0,isEvalSupported:false});try{const doc=await task.promise;if(doc.numPages>100)throw Error('Too many pages');const pages:import('./tng').PdfCell[][]=[];for(let i=1;i<=doc.numPages;i++){const p=await doc.getPage(i),v=p.getViewport({scale:1}),c=await p.getTextContent();pages.push(c.items.flatMap(item=>{if(!('str' in item)||!item.str.trim())return [];const [x,y]=v.convertToViewportPoint(item.transform[4],item.transform[5]);return [{text:item.str.trim(),x:x*595/v.width,y:y*842/v.height-9}];}));p.cleanup();}return pages;}finally{await task.destroy();}}
