const pm=id=>'https://pubmed.ncbi.nlm.nih.gov/'+id+'/',rs=name=>'https://stat.ethz.ch/R-manual/R-devel/library/stats/html/'+name+'.html'
function cite(id){if(id>=34)return bench[id-30].reference;
let vegan='https://stat.ethz.ch/CRAN/web/packages/vegan/vegan.pdf'
return id===2?['Gurevich et al. (2013) · QUAST', 'https://doi.org/10.1093/bioinformatics/btt086']:id===3?['Ewing & Green (1998) · Phred error probabilities',pm(9521922)]:id<5?['Lander & Waterman (1988) · Coverage model',pm(3294162)]:id===8?['Botstein et al. (1980) · Marker informativeness',pm(6247908)]:id<12||id===30?['Purcell et al. (2007) · PLINK and population genetics',pm(17701901)]:id<18?['Vegan reference manual · '+(id===14?'estimateR':id>15?'vegdist':'diversity'),vegan]:id<22?['Wagner et al. (2012) · Expression normalization','https://doi.org/10.1007/s12064-012-0162-3']:id<24?['R statistics · Multiple testing',rs('p.adjust')]:id===31?['NCBI · Nucleotide FASTA','https://www.ncbi.nlm.nih.gov/genbank/fastaformat/']:id===32?['Danecek et al. (2011) · VCF',pm(21653522)]:id===33?['Patterson et al. (2006) · Population structure and eigenanalysis',pm(17194218)]:id<26?['R statistics · Standard deviation',rs('sd')]:id<28?['R statistics · Correlation',rs('cor')]:['R statistics · Linear models',rs('lm')]}
function ref(id){let [title,url]=cite(id);return '<p class=ref>Background · <a target="_blank" rel="noopener" href="'+url+'">'+title+'</a></p>'}
async function excel(f){
let zip=await JSZip.loadAsync(await f.arrayBuffer()),files=Object.values(zip.files)
check(files.length<500&&sum(files.map(x=>x._data?.uncompressedSize||0))<18000000,'Workbook too large. Export a smaller sheet as CSV.')
async function xml(path){let part=zip.file(path);check(part,'Missing worksheet. Use a standard .xlsx workbook.');let d=new DOMParser().parseFromString(await part.async('string'),'application/xml');check(!d.querySelector('parsererror'),'Invalid Excel XML.');return d}
let book=await xml('xl/workbook.xml'),sheet=book.querySelector('sheet'),rel=await xml('xl/_rels/workbook.xml.rels')
let target=Array.from(rel.querySelectorAll('Relationship')).find(e=>e.getAttribute('Id')===sheet.getAttribute('r:id'))?.getAttribute('Target')
check(target,'No worksheet found.')
let doc=await xml(target.startsWith('/')?target.slice(1):'xl/'+target)
let ss=zip.file('xl/sharedStrings.xml')?Array.from((await xml('xl/sharedStrings.xml')).querySelectorAll('si'),x=>x.textContent):[]
let a=[],max=0
for(let row of doc.querySelectorAll('sheetData row')){
 let cells=[]
 for(let c of row.querySelectorAll('c')){
  let col=c.getAttribute('r').match(/^[A-Z]+/)[0].split('').reduce((n,k)=>n*26+k.charCodeAt(0)-64,0)
  check(col<=200,'Maximum 200 columns.')
  let t=c.getAttribute('t'),v=c.querySelector('v')?.textContent
  check(!c.querySelector('f')&&t!=='e','Excel formulas or errors found. Paste values only.')
  if(t==='s')v=ss[+v];if(t==='inlineStr')v=c.querySelector('is')?.textContent
  if(v==null||!v.trim())continue
  check(!/[\t\n\r]/.test(v),'Remove line breaks and tabs inside cells.')
  cells[col-1]=v.trim()
 }
 if(cells.length){a.push(cells);max=Math.max(max,cells.length)}
}
check(a.length&&a.length<=10000&&max*a.length<=50000,'Use 1–50,000 cells and up to 10,000 rows.')
check(a.every(r=>Array.from({length:max},(_,i)=>r[i]).every(Boolean)),'Empty cell detected. For missing SNPs enter a dot.')
return a.map(r=>r.join('\t')).join('\n')
}
async function wordBlob(r){
let z=new JSZip(),ns='http://schemas.openxmlformats.org/',w=ns+'wordprocessingml/2006/main'
z.file('[Content_Types].xml','<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')
z.file('_rels/.rels','<Relationships xmlns="'+ns+'package/2006/relationships"><Relationship Id="rId1" Type="'+ns+'officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
function para(txt,size=22,color='253C55',bold=false){return '<w:p><w:pPr><w:spacing w:after="110"/></w:pPr><w:r><w:rPr>'+(bold?'<w:b/>':'')+'<w:color w:val="'+color+'"/><w:sz w:val="'+size+'"/></w:rPr><w:t xml:space="preserve">'+esc(txt)+'</w:t></w:r></w:p>'}
const heading=x=>para(x,28,'087D79',true)
let {t,o,source,when}=r
let body=para('GENOMELAB    /    HELIXLAB 1.4.2   ·   CLART  /  CG-SPARK',20,'116BC0',true)+para(t.name,38,'102850',true)+para(source+'  ·  '+when)+heading('Methods')+para(draftText(r)[0])+heading('Interpretation')+para(draftText(r)[1])+heading("Figure legend")+para(draftText(r)[3])+para('Draft for review. Check assumptions and units before publication.',19)+heading('Results')
let table='<w:tbl><w:tblPr><w:tblW w:w="9000" w:type="dxa"/></w:tblPr><w:tblGrid><w:gridCol w:w="6000"/><w:gridCol w:w="3000"/></w:tblGrid>'
body+=table+[['Measure','Value'],...o].map((row,i)=>'<w:tr>'+row.map((v,j)=>'<w:tc><w:tcPr><w:tcW w:w="'+(j?3000:6000)+'" w:type="dxa"/><w:shd w:fill="'+(i%2?'FFFFFF':'EAF2FB')+'"/></w:tcPr>'+para(fmt(v),20,'163F67',!i)+'</w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>'+heading('Method background')+para(draftText(r)[2])+para('GenomeLab developer · Dr Sharadindu Shil · CLART, WBLDCL · Kalyani',19)+para('Input format · '+t.fields.replaceAll('|',' / '))+para('Keep the original input file with this report.')
z.file('word/document.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="'+w+'"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1300" w:left="1400" w:right="1400" w:bottom="1300"/></w:sectPr></w:body></w:document>')
return z.generateAsync({type:'blob',compression:'DEFLATE',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})
}
async function word(i){let r=historyList[i];save('GenomeLab-'+r.t.id+'.docx',await wordBlob(r))}
