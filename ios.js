if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
function download(name,data,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
const FilesOut={
 backup:s=>download('小夏备份-'+today()+'.json',s,'application/json'),
 async requestPaste(){
 if(confirm('仅本次读取剪贴板文字，填入费用识别框？'))try{insertClipboard(await navigator.clipboard.readText())}catch{alert('请长按输入框选择粘贴')}
 },
 pick(backup){
 let f=document.createElement('input');f.type='file';f.accept=backup?'.json':'.xlsx'
 f.onchange=async()=>{
 let file=f.files[0];if(!file)return
 try{
 if(file.size>12000000)throw Error()
 if(backup)return receive(43,await file.text())
 let o={},size=0
 let z=fflate.unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:e=>{if(!['xl/workbook.xml','xl/sharedStrings.xml','xl/worksheets/sheet1.xml'].includes(e.name))return false;size+=e.originalSize;if(size>12000000)throw Error();return true}})
 for(let k in z)o[k]=fflate.strFromU8(z[k])
 receive(44,o)
 }catch{alert('无法读取文件，请检查格式和大小')}
 };f.click()
 },
 create(json,pdf){
 let list=JSON.parse(json)
 if(pdf){
 let paper=document.getElementById('paper')
 paper.innerHTML=list.map(b=>'<table><caption>'+esc(b.n)+'</caption><thead><tr><th>日期</th><th>费用明细</th><th>金额（元）</th></tr></thead><tbody>'+b.items.map(x=>'<tr><td>'+esc(x.date||'未设置')+'</td><td>'+esc(x.n)+'</td><td>'+money(x.v)+'</td></tr>').join('')+'<tr><td></td><td>合计</td><td>'+sum(b)+'</td></tr></tbody></table>').join('')
 window.print();return
 }
 let z={},rows=[]
 for(let k in parts)z[k]=fflate.strToU8(parts[k])
 const cell=t=>'<c t="inlineStr"><is><t>'+esc(t)+'</t></is></c>',add=s=>rows.push('<row>'+s+'</row>')
 for(let b of list){
 if(rows.length)add('')
 add(cell('账本')+cell(b.n));add(cell('日期')+cell('费用明细')+cell('金额（人民币元）'))
 let first=rows.length+1,total=0
 for(let x of b.items){total+=x.v;add(cell(x.date||'未设置')+cell(x.n)+'<c s="1"><v>'+(x.v/100).toFixed(2)+'</v></c>')}
 add(cell('')+cell('合计')+'<c s="2">'+(b.items.length?'<f>SUM(C'+first+':C'+rows.length+')</f>':'')+'<v>'+(total/100).toFixed(2)+'</v></c>')
 }
 z['xl/worksheets/sheet1.xml']=fflate.strToU8('<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="3" width="26" customWidth="1"/></cols><sheetData>'+rows.join('')+'</sheetData></worksheet>')
 download('小夏账本.xlsx',fflate.zipSync(z),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
 }
}
