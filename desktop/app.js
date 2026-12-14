(()=>{
const TJ=window.TJ;
const grid=document.querySelector('#grid'),dock=document.querySelector('footer')
const clock=document.querySelector('time')
function tick(){
const now=new Date(),zone={timeZone:'Asia/Colombo'}
const date=now.toLocaleDateString('en-GB',{...zone,weekday:'short',day:'numeric',month:'short'}).replace(',','')
document.querySelector('.calendar b').textContent=now.toLocaleDateString('en-GB',{...zone,weekday:'short'})
document.querySelector('.calendar em').textContent=now.toLocaleDateString('en-GB',{...zone,day:'numeric'})
clock.innerHTML='<span>'+date+' &nbsp;</span>'+now.toLocaleTimeString('en-GB',{...zone,hour:'2-digit',minute:'2-digit'})
}
tick();setInterval(tick,10000)
const names=['Buildings & Spaces','Landscaping','Graphic Design','Brand Design','Typography',,'Movies','Experimental','Furniture','Social Media Design','Gallery','About Me.txt']
let z=1
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
function drag(el,target,folder){
let start,skip=false
el.onpointerdown=e=>{
skip=false
if(e.button||e.target.closest('nav,button.tools')||target.classList.contains('big')||folder&&grid.classList.contains('list'))return
const r=target.getBoundingClientRect()
start={x:e.clientX,y:e.clientY,r,ox:parseFloat(target.style.getPropertyValue('--x'))||0,oy:parseFloat(target.style.getPropertyValue('--y'))||0,bounds:grid.getBoundingClientRect()};el.setPointerCapture(e.pointerId)
}
el.onpointermove=e=>{
if(!start)return
let dx=e.clientX-start.x,dy=e.clientY-start.y,r=start.r
if(!skip&&Math.hypot(dx,dy)<5)return
skip=true
if(folder){
if(!target.classList.contains('dragged')){target.classList.add('dragged');target.style.zIndex=++z} if(target!==bin)bin.classList.toggle("hot",over(e))
target.style.setProperty('--x',start.ox+clamp(r.left+dx,2,innerWidth-r.width-2)-r.left+'px')
target.style.setProperty('--y',start.oy+clamp(r.top+dy,0,innerHeight-r.height)-r.top+'px')
}else{
 if(!target.classList.contains('dragged')){
 target.classList.add('dragged')
 Object.assign(target.style,{left:r.left+'px',top:r.top+'px'})
 }
 const x=clamp(r.left+dx,0,innerWidth-r.width)-r.left
 const y=clamp(r.top+dy,start.bounds.top,start.bounds.bottom-48)-r.top
 target.style.transform='translate3d('+x+'px,'+y+'px,0)'
}
}
el.onpointercancel=el.onpointerup=e=>{
if(start&&skip&&!folder){
 const rect=target.getBoundingClientRect()
 Object.assign(target.style,{transform:'none',left:rect.x+'px',top:rect.y+'px'})
}
if(start&&skip&&folder&&target!==bin&&e.type==='pointerup'&&over(e)){
 target.style.setProperty('--x',start.ox+'px');target.style.setProperty('--y',start.oy+'px');discard(target)
}
if(start&&folder&&!target.hidden&&skip){
const pos=target.getBoundingClientRect(),bounds=grid.getBoundingClientRect()
target.style.setProperty('--y',(parseFloat(target.style.getPropertyValue('--y'))||0)+clamp(pos.top,bounds.top,bounds.bottom-pos.height)-pos.top+'px')
}
target.classList.remove('dragged');if(folder&&skip){savePositions(target);selectItem(null)}bin.classList.remove('hot');start=null
}
el.addEventListener('click',e=>{if(skip&&e.detail){e.stopImmediatePropagation();skip=false}},true)
}
const groups=[[0,1,8],[2,3,4,9],[6,7],Array.from({length:11},(_,i)=>i)]
names.push('spaces','design','other','Portfolio','Trash','Weather','Search','System Settings','Calendar','Notes','Text Files','Cascade')
const folderMap=new Map(),folderItems=new Map(),works=new Map()
function safeText(value){const d=document.createElement('span');d.textContent=value;return d.innerHTML}
for(const f of TJ.folders){
 const n=f.slot&&f.slot!==6?f.slot-1:names.length
 names[n]=f.label
 folderMap.set(f.id,n);folderItems.set(n,[])
 if(!f.slot||f.slot===6){groups[2].push(n);groups[3].push(n)}
}
for(const n of groups[3].slice()){
 if(!folderItems.has(n)&&n!==10)for(const g of groups){const idx=g.indexOf(n);if(idx>=0)g.splice(idx,1)}
}
for(const p of TJ.projects){
 const n=names.push(p.title)-1;works.set(n,p)
 const ids=p.terms.map(t=>folderMap.get(t)).filter(t=>t!==undefined)
 if(!ids.length){groups[2].push(n);groups[3].push(n)}
 for(const t of ids)folderItems.get(t).push(n)
}
const gallery=document.createElement('button')
gallery.className='item'
gallery.style.setProperty('--position',3)
gallery.innerHTML='<img class="native" src="'+TJ.base+'icons/photos.png" alt=""><span>gallery</span>'
grid.append(gallery);drag(gallery,gallery,true);wireItem(gallery,10)
;[0,1,2].forEach(i=>{
let el=document.createElement('button');el.className='item'
el.style.setProperty('--position',i)
el.innerHTML=icon(i)+'<span>'+names[12+i]+'</span>'
grid.append(el);drag(el,el,true);wireItem(el,12+i)
})
grid.append(gallery)
const documents=new Map()
function paper(n,index,key){
 const el=document.createElement('button'),label=document.createElement('span'),img=document.createElement('img')
 el.className='item paper';el.style.setProperty('--position',index)
 img.className='native';img.src=TJ.base+'icons/'+(n===22?'folder':'text')+'.svg';img.alt=''
 label.textContent=names[n];el.append(img,label);grid.append(el)
 drag(el,el,true);wireItem(el,n);el.dataset.id=key
}
paper(11,0,'11')
TJ.files.forEach((file,index)=>{
 const n=names.push(file.title.replace(/\.txt$/i,'')+'.txt')-1
 documents.set(n,file)
 if(index<2||TJ.files.length===3)paper(n,index+1,'file-'+file.id)
})
if(TJ.files.length>3)paper(22,3,'documents')
for(const [id,n] of Object.entries({about:11,info:21,indexBtn:15,search:18})){
const el=document.getElementById(id);el.onclick=()=>show(n,el)
}
const removed=new Set(),bin=document.createElement('button')
bin.id='trash';bin.dataset.open=16
bin.innerHTML='<img alt="" src="'+TJ.base+'icons/bin-old.png"><span>Trash</span>'
dock.append(bin)
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>show(+b.dataset.open,b))
const over=e=>{const r=bin.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom}
function alignVisible(){
 for(const el of grid.querySelectorAll('.item:not([hidden])')){
  for(const prop of ['--x','--y','z-index'])el.style.removeProperty(prop)
 }
 personal=Object.fromEntries([...grid.querySelectorAll('.item')].map(el=>[el.dataset.id,false]))
 writePref('desktop-layout',personal)
 alignItems()
}
function reset(){
 for(const el of removed)el.hidden=false
 removed.clear();updateBin();personal={}
 writePref('desktop-layout',{});writePref('chosen-wall',null)
 changeTheme(TJ.wall,false);alignItems()
 if(TJ.editing)window.tjEditor.onWall?.(TJ.wall)
}
document.querySelector('#reset').onclick=reset
function discard(el){
 if(TJ.editing)return
 if(el.hidden)return
 removed.add(el);el.hidden=true;selectItem(null);updateBin()
}
function putBack(items){
 for(const el of items){removed.delete(el);el.hidden=false}
 updateBin();alignItems()
}
function updateBin(){
 const ids=set=>Array.from(set,el=>el.dataset.id)
 writePref('trash-v1',{items:ids(removed)})
 bin.classList.toggle('filled',!!removed.size)
 bin.dataset.tip=bin.lastChild.textContent='Trash'+(removed.size?' ('+removed.size+')':'')
 bin.setAttribute('aria-label',bin.dataset.tip)
 document.getElementById('win16')?.render()
}
function loadTrash(){
 const saved=readPref('trash-v1',{})
 const icons=new Map(Array.from(grid.querySelectorAll('.item'),el=>[el.dataset.id,el]))
 for(const id of new Set([saved.items,saved.cleared].filter(Array.isArray).flat())){
  const el=icons.get(id)
  if(el){el.hidden=true;removed.add(el)}
 }
 updateBin()
}
loadTrash()
let weatherData,loading=false
const weatherBtn=document.getElementById('weather')
weatherBtn.onclick=()=>show(17,weatherBtn)
async function refresh(){
if(loading)return
loading=true
document.getElementById('win17')?.render()
try{
const res=await fetch('https://api.open-meteo.com/v1/forecast?latitude=6.9271&longitude=79.8612&current=temperature_2m,relative_humidity_2m,weather_code,is_day&timezone=Asia%2FColombo',{signal:AbortSignal.timeout(8000)})
const {current:c}=await res.json()
if(!Number.isFinite(c.temperature_2m))throw Error()
const code=c.weather_code,t=Math.round(c.temperature_2m)+'°C'
weatherData={t,details:code===0?'Clear':code<=2?'Partly cloudy':code===3?'Overcast':code<=48?'Fog':code<=57?'Drizzle':code>=95?'Thunderstorms':'Rain',humidity:c.relative_humidity_2m,time:c.time.slice(11)}
weatherBtn.lastChild.textContent='Colombo '+t;weatherBtn.lastChild.dataset.temp=t
weatherBtn.setAttribute('aria-label','Colombo '+t+' '+weatherData.details)
const orb=c.is_day?'<circle cx="14" cy="12" r="6"/><path stroke="currentColor" stroke-width="2" d="M14 1v2m0 18v2M3 12h2m18 0h2M6 4l1.6 1.6M20.4 18.4 22 20M6 20l1.6-1.6M20.4 5.6 22 4"/>':'<path d="M16 2a10 10 0 1 0 8 15A10.8 10.8 0 0 1 16 2Z"/>'
const cloud='<path d="M7 16a5 5 0 0 1-.3-10 7.4 7.4 0 0 1 14.2 1.1A4.5 4.5 0 0 1 21 16Z"/>'
const marks=code>=95?'<path d="M14 13h4l-3 4h3l-8 7 2.6-5H10Z"/>':code>48?'<path stroke="currentColor" stroke-width="2" d="M9 19l-1 3m7-3-1 3m7-3-1 3"/>':code>3?'<path stroke="currentColor" stroke-width="1.8" d="M4 19h20M8 22h12"/>':''
weatherBtn.firstChild.innerHTML=code===0?orb:code<3?'<g transform="translate(8 -1) scale(.69)">'+orb+'</g><g transform="translate(0 7) scale(.87)" stroke="white" stroke-width="1.2">'+cloud+'</g>':'<g transform="translate(0 '+(code===3?3:1)+')">'+cloud+marks+'</g>'
}catch{if(!weatherData)weatherBtn.lastChild.textContent='weather'}
finally{loading=false;document.getElementById('win17')?.render()}
}
refresh();setInterval(refresh,900000)
function show(root,el){
selectItem(null)
let w=document.getElementById('win'+root)
if(w){w.restore();return}
w=document.createElement('article');w.id='win'+root;w.dataset.root=root;w.setAttribute('role','dialog')
w.innerHTML='<div class="bar"><nav><button aria-label="Close" title="Close"><b>×</b></button><button aria-label="Minimize" title="Minimize"><b>−</b></button><button aria-label="Zoom" title="Zoom"><b>+</b></button><button class="back" aria-label="Back" title="Back"><svg viewBox="0 0 20 20"><path d="M12 3L5 10L12 17"/></svg></button></nav><strong></strong></div><section></section>'
const [close,min,zoom,back]=w.querySelectorAll('button'),body=w.querySelector('section')
let galleryMode='Photos',photoBack=null;let i=root,query='',history=[root],pos=0
const browser=!!groups[root-12]||root===10
const bar=w.firstChild
let forward,layout,sidebar
if(browser){
w.classList.add('browser')
forward=back.cloneNode(true);forward.className='back forward';forward.setAttribute('aria-label','Forward');forward.title='Forward';back.after(forward)
layout=document.createElement('button');layout.className='tools';bar.append(layout)
layout.onclick=()=>{w.classList.toggle('rows');w.render()}
sidebar=document.createElement('aside');w.append(sidebar)
sidebar.innerHTML='<small>Favourites</small>'+[15,12,13,14,10,11].map(n=>'<button data-jump="'+n+'">'+(n===15?'▦':n===10?'▧':n===11?'◎':'<svg viewBox="0 0 20 18"><path d="M2 3H8L10 5H18V15H2Z M2 7H18"/></svg>')+'<span>'+safeText(names[n].replace('About Me.txt','About me'))+'</span></button>').join('')
sidebar.querySelectorAll('button').forEach(b=>b.onclick=()=>go(+b.dataset.jump))
forward.onclick=()=>{if(pos<history.length-1){i=history[++pos];w.render()}}
}
function go(n){if(n===i)return;history.splice(++pos);history.push(n);i=n;w.render();back.focus({preventScroll:true})}
let month=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Colombo'}));month.setDate(1)

const offset=Math.min(3,document.querySelectorAll('article:not([hidden])').length)*18
if(innerWidth>750&&innerHeight>730){w.style.left='calc(50% + '+offset+'px)';w.style.top='calc(47% + '+offset+'px)'}
document.body.append(w)
const front=()=>{
if(!w.classList.contains('active')){
getWindows().forEach(v=>{v.gamePause?.();v.classList.remove('active')});w.classList.add('active');w.style.zIndex=100000+(++z)
}
}
w.onpointerdown=front;w.onfocusin=front
drag(bar,w,false)
const launcher=dock.querySelector('[data-open="'+root+'"]')
launcher?.classList.add('open')
let mini,busy=false,fresh=true
w.restore=()=>{
if(busy)return
const hidden=w.hidden,origin=mini||launcher||el
const rect=origin.getBoundingClientRect()
w.hidden=false;mini?.remove();sizeDock();front()
if(hidden)fly(w,rect,false)
else if(fresh){
motion(w,[{opacity:0,scale:'.9'},{opacity:1,scale:'1.012',offset:.78},{opacity:1,scale:'1'}],230)
if(launcher)motion(launcher.firstElementChild,[{translate:'0'},{translate:'0 -22px',offset:.35},{translate:'0',offset:.69},{translate:'0 -5px',offset:.84},{translate:'0'}],460)
}
fresh=false
;(w.querySelector('input,.cascade[data-state=ready] .launchKey,.cascade:not([data-state=ready]) .startGame')||back).focus({preventScroll:true})
}
min.onclick=w.minimize=async()=>{
if(w.hidden||busy)return
w.gamePause?.();busy=true
if(!launcher){
mini=document.createElement('button')
mini.setAttribute('aria-label','Restore '+names[i]);mini.dataset.tip=names[i]
mini.innerHTML='<img src="'+TJ.base+'icons/'+(browser||root===22?'folder.svg':root===11||documents.has(root)?'text.svg':'notes.png')+'" alt="">'
mini.onclick=w.restore;dock.insertBefore(mini,bin)
}
sizeDock()
await fly(w,(mini||launcher).getBoundingClientRect(),true)
w.hidden=true;busy=false;w.classList.remove('active');activateNext()
}
zoom.onclick=()=>{
if(busy)return
const from=w.getBoundingClientRect()
w.classList.toggle('big')
const to=w.getBoundingClientRect()
motion(w,[{translate:(from.x+from.width/2-to.x-to.width/2)+'px '+(from.y+from.height/2-to.y-to.height/2)+'px',scale:from.width/to.width+' '+from.height/to.height},{translate:'0 0',scale:'1'}],290)
}
bar.ondblclick=e=>{if(!e.target.closest('button,nav'))zoom.click()}
close.onclick=async()=>{
if(busy)return
w.stopGame?.();busy=true;launcher?.classList.remove('open');mini?.remove()
await motion(w,[{opacity:1,scale:'1'},{opacity:0,scale:'.95'}],130)
w.remove();sizeDock();activateNext();if(!getWindows().some(v=>!v.hidden))el.focus({preventScroll:true})
}
back.onclick=()=>{if(photoBack){photoBack();return}if(!pos)return close.click();i=history[--pos];w.render()}
resizeWindow(w)
w.render=()=>{
w.stopGame?.();w.classList.toggle('playingGame',i===23)
photoBack=w.slide=null
w.classList.toggle('writing',i===21||i===22)
w.classList.toggle('immersive',i===10||works.has(i))
w.classList.toggle('showcase',i===10||works.has(i)||folderItems.has(i))
const group=groups[i-12]||folderItems.get(i)||(i===10?[]:null)
if(browser){
forward.disabled=pos===history.length-1
layout.hidden=!group||i===10
layout.title=w.classList.contains('rows')?'Icon view':'List view'
layout.setAttribute('aria-label',layout.title)
layout.innerHTML=w.classList.contains('rows')?'▦':'☷'
sidebar.querySelectorAll('button').forEach(b=>b.classList.toggle('chosen',+b.dataset.jump===i))
}

w.setAttribute('aria-label',names[i])
w.querySelector('strong').textContent=names[i]
body.className=group?(group.length===4?'files four':'files'):''
if(i===10){
 showLibrary()
}else if(group){
body.replaceChildren()
if(group.some(n=>works.has(n)))body.classList.add('projects')
if(!group.length){body.className='empty';body.textContent='No projects here yet.'}
for(const n of group){
 const p=works.get(n)
 const b=document.createElement('button');b.className='entry'
 if(p){
 b.classList.add('card')
 if(p.cover){const img=pic(p.cover,'');img.className='project-cover';img.loading='eager';b.append(img)}
 else b.append(node('div','monogram',p.title.slice(0,1).toUpperCase()||'T'))
 }else b.innerHTML=icon(n===10?-1:Math.max(0,groups.slice(0,3).findIndex(g=>g.includes(n))))
 const title=document.createElement('span');title.textContent=names[n];b.append(title)
 if(p?.facts)b.append(node('small','meta',p.facts));b.onclick=()=>go(n);body.append(b)
}
}else if(works.has(i)){
 const p=works.get(i)
 if(p.images.length)viewer(p.images.map(im=>({...im,n:i})),0,false)
 else details(p)
}else if(i===23){
cascade(w,body)
}else if(i===19){
settings(body)
}else if(i===20){
calendar(body,month,w)
}else if(i===18){
body.innerHTML='<input type="search" placeholder="Search the portfolio" aria-label="Search the portfolio"><div></div>'
const input=body.firstChild,list=body.lastChild
input.oninput=()=>{
query=input.value;list.replaceChildren()
names.forEach((label,n)=>{
if(n>=12&&n<=20||n===22&&!TJ.files.length)return
if(!label.toLowerCase().includes(input.value.trim().toLowerCase()))return
const b=document.createElement('button');b.className='result';b.textContent=label
b.onclick=()=>go(n);list.append(b)
})
if(!list.children.length)list.textContent='No matches'
}
input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();list.querySelector('button')?.click()}}
input.value=query;input.oninput();input.focus();input.select()
}else if(i===16){
body.className='trashView'
body.replaceChildren()
if(!removed.size){
 const empty=node('div','binEmpty')
 empty.append(pic(TJ.base+'icons/bin-old.png',''),node('b','','Trash is empty'),node('small','','Drag a desktop item to the Trash in the Dock.'))
 body.append(empty)
}else{
 const top=node('div','binTools')
 top.append(node('b','',removed.size+(removed.size===1?' item':' items')),ctrl('Put Back All',()=>putBack([...removed])))
 body.append(top)
 for(const f of Array.from(removed).reverse()){
  const row=node('div','binRow'),name=node('div','')
  name.append(node('b','',f.textContent),node('small','','Desktop'))
  const restore=ctrl('Put Back',()=>putBack([f]))
  restore.setAttribute('aria-label','Put Back '+f.textContent)
  row.append(pic(f.querySelector('img').src,''),name,restore)
  row.ondblclick=e=>{if(!e.target.closest('button'))f.open()}
  row.oncontextmenu=e=>trashPopup(e,[['Put Back',restore.onclick],['Open',()=>f.open()]])
  row.draggable=true
  row.ondragstart=e=>{e.dataTransfer.setData('text/plain',f.textContent);draggedBack=f}
  row.ondragend=()=>{draggedBack=null}
  body.append(row)
 }
}
}else if(i===17){
let d=weatherData
body.innerHTML='<h2>Colombo, Sri Lanka</h2>'+(d?'<h2>'+d.t+' · '+d.details+'</h2><p>Humidity '+d.humidity+'% · '+d.time+' local time</p>':loading?'<p>Checking weather…</p>':'<p>Weather unavailable. Check your connection or try again later.</p>')+'<button class="action">Refresh</button><p><a href="https://open-meteo.com/" target="_blank" rel="noopener">Weather by Open-Meteo</a></p>'
body.querySelector('button').onclick=refresh
}else if(i===22||i===21){
 const notes=i===21,entries=notes?TJ.notes:Array.from(documents.values())
 body.className='notebook'
 const side=node('div','noteSide'),filter=node('input',''),list=node('div','noteList'),page=node('div','reading')
 page.tabIndex=0;page.setAttribute('role','region');page.setAttribute('aria-label',notes?'Note content':'File content')
 filter.type='search';filter.placeholder=notes?'Search notes':'Search files';filter.setAttribute('aria-label',filter.placeholder)
 side.append(filter,list);body.replaceChildren(side,page)
 function choose(entry,btn,expand){
  list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(btn===b)))
  const content=node('div','prose')
  content.innerHTML=entry.html
  page.replaceChildren(node('small','',entry.date),node('h2','',entry.title),content)
  page.scrollTop=0
  if(expand&&body.clientWidth<540){
   body.classList.add('readingOnly')
   photoBack=()=>{body.classList.remove('readingOnly');photoBack=null;btn.focus()}
   back.focus()
  }
 }
 filter.oninput=()=>{
  list.replaceChildren();page.replaceChildren()
  const term=filter.value.trim().toLowerCase()
  for(const entry of entries){
   if(term){
    const tmp=node('template','');tmp.innerHTML=entry.html
    if(!(entry.title+' '+tmp.content.textContent).toLowerCase().includes(term))continue
   }
   const btn=ctrl('',()=>choose(entry,btn,true))
   btn.append(node('b','',entry.title),node('small','',entry.date),node('span','',entry.excerpt))
   list.append(btn)
   if(list.children.length===1)choose(entry,btn,false)
  }
  if(!list.children.length)list.append(node('p','',term?'No matches':notes?'No notes yet':'No files yet'))
 }
 filter.oninput()
}else if(documents.has(i)){
 body.className='prose';body.innerHTML=documents.get(i).html
}else if(i===11){
body.replaceChildren(document.getElementById('tj-about').content.cloneNode(true))
}
requestAnimationFrame(()=>{
 if(!w.isConnected||w.hidden||w.classList.contains('big'))return
 const r=w.getBoundingClientRect(),bounds=grid.getBoundingClientRect()
 if(r.top<bounds.top||r.bottom>bounds.bottom||r.right>innerWidth||r.left<0){
 Object.assign(w.style,{transform:'none',left:clamp(r.left,0,Math.max(0,innerWidth-r.width))+'px',top:Math.max(bounds.top+4,Math.min(r.top,bounds.bottom-r.height-4))+'px'})
 }
})
body.scrollTop=0;motion(body,[{opacity:.42,translate:'0 3px'},{opacity:1,translate:'0 0'}],150)
}
function node(tag,cls,label){
 const el=document.createElement(tag);el.className=cls
 if(label!==undefined)el.textContent=label
 return el
}
function pic(src,alt){
 const img=node('img','');img.alt=alt;img.loading='lazy';img.src=src;return img
}
function ctrl(label,action,cls=''){
 const b=node('button',cls,label);b.onclick=action;return b
}
function details(p){
 w.slide=null;body.className='project-frame'
 const link=node('a','permalink','Open in new tab ↗');link.href=p.url;link.target='_blank';link.rel='noopener'
 const frame=node('iframe','');frame.title=p.title;frame.src=p.url
 frame.onload=()=>{try{frame.contentDocument.body.classList.add('embedded')}catch{}}
 body.replaceChildren(link,frame)
}
function showLibrary(){
 const albums=folderItems.get(10)||[]
 const photos=albums.flatMap(n=>works.get(n).images.map(im=>({...im,n})))
 const tabs=node('div','segments')
 for(const tab of ['Photos','Albums'])tabs.append(ctrl(tab,()=>{galleryMode=tab;w.render()},tab===galleryMode?'chosen':''))
 const heading=node('div','library-head')
 const library=node('div','tiles')
 heading.append(node('b','','Library'),tabs,node('span','',photos.length+' photo'+(photos.length===1?'':'s')))
 body.className='library';body.replaceChildren(heading,library)
 if(galleryMode==='Albums'){
 library.classList.add('albums')
 albums.forEach(n=>{
 const p=works.get(n),b=ctrl('',()=>go(n))
 b.append(p.cover?pic(p.cover,''):node('div','monogram',p.title[0]),node('b','',p.title),node('small','',String(p.images.length)))
 library.append(b)
 })
 }else photos.forEach((im,k)=>{
 const b=ctrl('',()=>{const y=body.scrollTop;viewer(photos,k,true);photoBack=()=>{w.render();body.scrollTop=y}})
 b.setAttribute('aria-label',names[im.n]+' · '+(k+1));b.append(pic(im.thumb,im.alt));library.append(b)
 })
 if(!library.children.length)body.append(node('p','empty',albums.length?'No photos yet. Open Albums to view projects.':'No photos yet.'))
}
function viewer(images,k,library){
 const stage=node('div','stage'),image=node('img','hero'),strip=node('div','film')
 const caption=node('div','caption'),info=node('div','ident'),title=node('b',''),meta=node('small','')
 const count=node('span','counter')
 info.append(title,meta);caption.append(info,count,ctrl(library?'View project':'Details',()=>{
 if(library){go(images[k].n);return}
 const current=k;details(works.get(i));photoBack=()=>{photoBack=null;viewer(images,current,false)}
 },'more'))
 const set=n=>{
 k=(n+images.length)%images.length
 const im=images[k],p=works.get(im.n)
 image.src=im.src;image.alt=im.alt||p.title
 title.textContent=p.title;meta.textContent=p.facts;count.textContent=(k+1)+' / '+images.length
 strip.querySelector('.current')?.classList.remove('current')
 const selected=strip.children[k];selected.classList.add('current')
 strip.scrollLeft=selected.offsetLeft-strip.clientWidth/2+selected.offsetWidth/2
 motion(image,[{opacity:.45},{opacity:1}],175)
 }
 w.slide=delta=>set(k+delta)
 stage.append(image)
 for(const d of [-1,1]){
 const b=ctrl(d<0?'‹':'›',()=>w.slide(d),'step')
 b.setAttribute('aria-label',d<0?'Previous photo':'Next photo');b.hidden=images.length<2;stage.append(b)
 }
 images.forEach((im,n)=>{
 const b=ctrl('',()=>set(n));b.setAttribute('aria-label','Photo '+(n+1));b.append(pic(im.thumb,''));strip.append(b)
 })
 let start
 stage.onpointerdown=e=>start=e.clientX
 stage.onpointerup=e=>{if(start!=null&&Math.abs(e.clientX-start)>48)w.slide(e.clientX<start?1:-1);start=null}
 strip.hidden=images.length<2
 body.className='viewer';body.replaceChildren(stage,caption,strip);set(k)
 if(images.length>1){
  const observer=new ResizeObserver(()=>{
   const chosen=strip.children[k]
   if(strip.clientWidth)strip.scrollLeft=chosen.offsetLeft+(chosen.offsetWidth-strip.clientWidth)/2
  })
  observer.observe(strip)
 }
}

w.render();w.restore()
}
function cascade(w,body){
 body.className='cascade'
 const glyph=d=>'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="'+d+'"/></svg>'
 const colors=['','#e62d32','#f17b27','#f5cf16','#32ad57','#3ac0dc','#286ec2','#9151a5']
 // The cover uses a separate set of silhouettes from the live puzzle.
 const motifs=[['001','111'],['011','110'],['11','11'],['1111'],['010','111'],['100','111'],['110','011']]
 const stack=motifs.map((rows,i)=>{
  const tiles=rows.flatMap((line,j)=>[...line].map((on,k)=>on==='1'?'<rect x="'+k*12+'" y="'+j*12+'" width="10.6" height="10.6"/>':'')).join('')
  return '<g transform="translate(0 '+(i*36-(i>3?12:0))+')" fill="'+colors[i+1]+'"><g class="motif" style="--n:'+i+'">'+tiles+'</g></g>'
 }).join('')
 const rainbow=colors.slice(1).map(c=>'<i style="background:'+c+'"></i>').join('')
 body.innerHTML=`<div class="consoleShell">
 <div class="poster">
  <div class="frontTools"><button class="instructions" aria-expanded="false">How to play ${glyph('M5 12h14M12 5v14')}</button></div>
  <div class="brief" hidden>
   <div class="ruleArt"><span></span><span></span></div>
   <p>Fill a row or build a 2 × 2 square of one color. Tiles fall into the gaps for extra combos.</p>
   <p class="keyHint">Use the arrow keys to move and turn. Press Space to drop.</p>
   <p class="touchHint">Slide to move, tap to turn and swipe down to drop.</p>
  </div>
  <svg class="coverArt" aria-hidden="true" viewBox="0 0 46.6 226.6">${stack}</svg>
  <strong class="wordmark">Cascade</strong>
  <div class="launchLine"><button class="launchKey">Play ${glyph('M3 12h18m-7-7 7 7-7 7')}</button><div>Best <b>0</b></div></div>
 </div>
 <div class="playArea"><canvas width="768" height="1152" aria-label="Eight columns, twelve rows"></canvas>
 <div class="gameTitle"><div class="banner"><div class="spectrum">${rainbow}</div><strong></strong><div class="result"></div></div></div><output aria-live="polite"></output></div>
 <div class="scoreBoard">
 <div class="gameBrand">Cascade<button class="audioKey"></button></div>
 <div class="spectrum">${rainbow}</div><div class="totals"><div>Score<b>0</b></div><div>Best<b>0</b></div></div>
 <div class="instruments"><div>Next<canvas width="180" height="120"></canvas></div><div>Level<b>01</b></div></div>
 <div class="moves">${['Move left','Rotate','Move right','Drop'].map((label,i)=>'<button aria-label="'+label+'" title="'+label+'">'+glyph(['M20 12H4m7-7-7 7 7 7','M20 10a8 8 0 1 0-1 7M20 4v6h-6','M4 12h16m-7-7 7 7-7 7','M12 3v13m-6-6 6 6 6-6M5 21h14'][i])+'</button>').join('')}</div>
 <button class="startGame"></button>
 <small><span>Move <kbd>← →</kbd></span><span>Rotate <kbd>↑</kbd></span><span>Drop <kbd>Space</kbd></span><span>Pause <kbd>P</kbd></span></small>
 </div></div>`
 const $=s=>body.querySelector(s),canvas=$('.playArea canvas'),ctx=canvas.getContext('2d'),nextCtx=$('.instruments canvas').getContext('2d')
 ctx.scale(1.5,1.5)
 const totals=$('.totals'),scoreEl=$('.totals b'),bestEl=$('.totals div:last-child b'),start=$('.startGame'),moves=[...body.querySelectorAll('.moves button')]
 const shapes=[[[0,0],[1,0]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[2,0]],[[0,0],[1,0],[1,1]],[[0,0]],[[0,0],[1,0],[2,0],[1,1]],[[0,1],[1,1],[1,0],[2,0]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[1,1],[2,1]]]
 const row=()=>Array(8).fill(0)
 let board=Array.from({length:12},row),piece,x,y,color,score=0,best=Number(readPref('cascade-best',0))||0
 let mode='ready',palette=[],bag=[],next,frame,bursts=[],audio,sound=readPref('cascade-audio',false)
 const level=()=>1+Math.min(14,Math.floor(score/120))
 const fits=(a,b,shape=piece)=>shape.every(([i,j])=>a+i>=0&&a+i<8&&b+j>=0&&b+j<12&&!board[b+j][a+i])
 function tone(hz,length=.08){
  if(!sound||!window.AudioContext)return
  audio??=new AudioContext()
  const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime
  osc.frequency.value=hz;gain.gain.setValueAtTime(.045,now);gain.gain.exponentialRampToValueAtTime(.0001,now+length)
  osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(now+length)
 }
 const soundBtn=$('.audioKey')
 function speaker(){
  soundBtn.innerHTML=glyph('M3 9h4l5-4v14l-5-4H3Z '+(sound?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 10l5 5m0-5-5 5'))
  soundBtn.title=sound?'Mute':'Enable sound';soundBtn.setAttribute('aria-label',soundBtn.title)
 }
 speaker();soundBtn.onclick=()=>{sound=!sound;writePref('cascade-audio',sound);speaker();tone(580)}
 function pick(){
  if(!bag.length)bag=[0,1,2,3,4,0,1,3,5,6,7,8]
  const shape=shapes[bag.splice(Math.floor(Math.random()*bag.length),1)[0]]
  if(!palette.length)palette=[1,2,3,4,5,6,7]
  // Two color pairs per cycle make square clears worth planning for.
  const tint=(bag.length===9||bag.length===4)?color:palette.splice(Math.floor(Math.random()*palette.length),1)[0]
  return [shape,tint]
 }
 function spawn(){
  ;[piece,color]=next;next=pick()
  const width=Math.max(...piece.map(p=>p[0]))+1
  visualX=x=Math.floor((8-width)/2);y=0;fall=0;grounded=0;grace=0
  if(!fits(x,y)){mode='over';tone(110,.4)}
  nextCtx.clearRect(0,0,180,120)
  const sx=Math.max(...next[0].map(p=>p[0])),sy=Math.max(...next[0].map(p=>p[1]))
  const unit=Math.min(180/(sx+1),120/(sy+1))
  nextCtx.save();nextCtx.translate(0,(120-(sy+1)*unit)/2);nextCtx.scale(unit/64,unit/64)
  next[0].forEach(([a,b])=>tile(a,b,next[1],false,nextCtx));nextCtx.restore()
 }
 function tile(a,b,c,ghost=false,g=ctx){
  const left=Math.round(a*96)/1.5,top=Math.round(b*96)/1.5
  g.fillStyle=colors[c]
  if(ghost){
   g.globalAlpha=.1;g.fillRect(left+3,top+3,58,58)
   g.globalAlpha=.75;g.lineWidth=2;g.strokeStyle=colors[c];g.strokeRect(left+4,top+4,56,56)
  }else g.fillRect(left+3,top+3,58,58)
  g.globalAlpha=1
 }
 let visualX=3,fall=0,grounded=0,grace=0,last=0,slides=null,slideTime=0
 function paint(){
  ctx.clearRect(0,0,512,768)
  if(mode==='ready')return
  const now=performance.now()
  const t=Math.min(1,(now-slideTime)/205)
  if(t>=1||mode!=='playing'||reduce.matches)slides=null
  board.forEach((r,b)=>r.forEach((c,a)=>{
   if(c)tile(a,b-(slides?slides[b][a]*(1-t*t*(3-2*t)):0),c)
  }))
  if(mode==='playing'||mode==='paused'){
   let drop=y
   while(fits(x,drop+1))drop++
   const progress=reduce.matches||drop===y?0:fall
   if(drop>y)piece.forEach(([i,j])=>tile(x+i,drop+j,color,true))
   piece.forEach(([i,j])=>tile(visualX+i,y+j+progress,color))
   bursts=bursts.filter(b=>now-b.time<260)
   for(const b of bursts){
    const f=(now-b.time)/260,sz=58*(1-f*f)
    ctx.globalAlpha=1-f;ctx.fillStyle=colors[b.c]
    ctx.fillRect(b.x+6-sz/2,b.y+6-sz/2,sz,sz)
   }
   ctx.globalAlpha=1
  }
 }
 function tick(now){
  if(mode!=='playing')return
  const dt=Math.max(0,Math.min(80,now-last));last=now
  visualX=reduce.matches||Math.abs(x-visualX)<.01?x:visualX+(x-visualX)*(1-Math.exp(-dt/34))
  if(fits(x,y+1)){
   grounded=0;fall+=dt/(720-(level()-1)*36)
   if(fall>=1){y++;fall--}
  }else{
   fall=0;grounded+=dt
   if(grounded>=420){settle();draw()}
  }
  paint()
  if(mode==='playing')frame=requestAnimationFrame(tick)
 }
 function draw(){
  paint()
  body.dataset.state=mode
  scoreEl.textContent=score;bestEl.textContent=best;$('.instruments b').textContent=String(level()).padStart(2,'0')
  totals.style.setProperty('--digits',Math.max(3,String(best).length,String(score).length))
  $('.gameTitle strong').textContent=mode==='over'?'Game over':'Paused'
  $('.result').textContent=mode==='over'?score+' points':''
  start.textContent=({ready:'Play',playing:'Pause',paused:'Resume',over:'Play again'})[mode]
  moves.forEach(b=>b.disabled=mode!=='playing')
 }
 function settle(){
  piece.forEach(([i,j])=>board[y+j][x+i]=color)
  const before=score;let chain=0;slides=null
  while(true){
   const hits=new Set()
   board.forEach((r,b)=>{
    if(r.every(Boolean))r.forEach((_,a)=>hits.add(b*8+a))
    if(b===11)return
    for(let a=0;a<7;a++){
     const c=r[a],n=8*b+a
     if(c&&c===r[a+1]&&c===board[b+1][a]&&c===board[b+1][a+1]){
      for(const k of [n,n+1,n+8,n+9])hits.add(k)
     }
    }
   })
   if(!hits.size)break
   score+=hits.size*10*(++chain)
   if(!reduce.matches)for(const n of hits)bursts.push({time:performance.now(),x:(n%8)*64+26,y:Math.floor(n/8)*64+26,c:board[Math.floor(n/8)][n%8]})
   slides??=Array.from({length:12},row);slideTime=performance.now()
   for(const n of hits)board[Math.floor(n/8)][n%8]=0
   for(let a=0;a<8;a++){
    let b=11
    for(let j=11;j>=0;j--)if(board[j][a]){
     slides[b][a]=slides[j][a]+b-j
     board[b--][a]=board[j][a]
    }
    while(b>=0)board[b--][a]=0
   }
  }
  if(chain){
   const popup=$('output')
   popup.textContent=(chain>1?'×'+chain+' combo  ':'')+'+'+(score-before)
   popup.getAnimations().forEach(a=>a.cancel())
   popup.animate([{opacity:1,transform:'translateY(0)'},{opacity:1,offset:.55},{opacity:0,transform:reduce.matches?'none':'translateY(-18px)'}],850)
  }
  tone(chain?610+chain*100:230,chain ? .25 : .06)
  score+=piece.length
  if(score>best){best=score;writePref('cascade-best',best)}
  spawn()
 }
 function pause(){
  if(mode!=='playing')return
  mode='paused';cancelAnimationFrame(frame);dragPoint=null;$('output').getAnimations().forEach(a=>a.cancel());draw()
 }
 function toggle(){
  if(mode==='playing')return pause()
  if(mode==='ready'||mode==='over'){
   board=Array.from({length:12},row)
   board[11]=[6,6,4,0,0,3,2,2];board[10]=[5,0,0,0,0,0,0,7]
   board[9]=[5,0,0,0,0,0,0,0]
   score=0;bursts=[];bag=[];palette=[]
   next=[shapes[0],1];spawn()
  }
  $('output').getAnimations().forEach(a=>a.cancel())
  mode='playing';tone(480);last=performance.now();draw()
  cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)
 }
 function act(action){
  if(mode!=='playing')return
  let changed=false
  if(action==='rotate'){
   const bottom=Math.max(...piece.map(p=>p[1])),rot=piece.map(([a,b])=>[bottom-b,a])
   for(const [dx,dy] of [[0,0],[-1,0],[1,0],[-2,0],[2,0],[0,-1],[0,-2],[0,-3]]){
    if(!fits(x+dx,y+dy,rot))continue
    piece=rot;x+=dx;y+=dy;visualX=x;tone(350);changed=true;break
   }
  }else if(action==='down'||action==='drop'){
   if(action==='drop')while(fits(x,y+1))y++
   if(fits(x,y+1)){y++;fall=0}else settle()
  }else if(fits(x+action,y)){
   x+=action;changed=true
   if(reduce.matches||Math.abs(x-visualX)>1.1)visualX=x
  }
  if(changed&&grounded&&grace++<5)grounded=0
  draw()
 }
 let dragPoint=null
 canvas.onpointerdown=e=>{
  if(mode!=='playing')return
  canvas.setPointerCapture(e.pointerId)
  dragPoint={x:e.clientX,y:e.clientY,moved:false}
 }
 canvas.onpointermove=e=>{
  if(!dragPoint)return
  const step=canvas.clientWidth/8
  while(Math.abs(e.clientX-dragPoint.x)>step*.8){
   const delta=Math.sign(e.clientX-dragPoint.x)
   act(delta);dragPoint.x+=delta*step;dragPoint.moved=true
  }
 }
 canvas.onpointerup=e=>{
  if(!dragPoint)return
  if(e.clientY-dragPoint.y>32)act('drop')
  else if(!dragPoint.moved)act('rotate')
  dragPoint=null
 }
 canvas.onpointercancel=()=>dragPoint=null

 moves.forEach((btn,n)=>btn.onclick=()=>act([-1,'rotate',1,'drop'][n]))
 start.onclick=toggle
 $('.gameTitle').onclick=toggle
 $('.coverArt').onclick=toggle
 w.gameKey=e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return false
  const key=e.code,actions={ArrowLeft:-1,ArrowRight:1,ArrowUp:'rotate',ArrowDown:'down',Space:'drop'}
  if(key==='Escape'&&mode==='playing'){pause();e.preventDefault();return true}
  if(key==='Escape'&&mode==='ready'&&!$('.brief').hidden){$('.instructions').click();e.preventDefault();return true}
  if((key==='Enter'&&!e.target.closest('button'))||key==='KeyP'||(key==='Space'&&mode!=='playing'&&!e.target.closest('.instructions,.audioKey'))){
   if(key==='Enter'&&mode==='playing')return false
   if(!e.repeat)toggle()
  }else if(Object.hasOwn(actions,key)){
   if(!e.repeat||key!=='Space')act(actions[key])
  }else return false
  e.preventDefault();return true
 }
 window.addEventListener('blur',pause)
 document.addEventListener('visibilitychange',pause)
 w.gamePause=pause
 w.stopGame=()=>{
  cancelAnimationFrame(frame);audio?.close();window.removeEventListener('blur',pause);document.removeEventListener('visibilitychange',pause)
  delete w.gamePause;delete w.gameKey;delete w.stopGame
 }
 $('.launchLine b').textContent=best
 $('.launchKey').onclick=toggle
 $('.instructions').onclick=()=>{
  const guide=$('.brief')
  guide.hidden=!guide.hidden
  $('.instructions').setAttribute('aria-expanded',String(!guide.hidden))
 }
 draw()
}

function sizeDock(){
const count=dock.children.length-1
dock.style.setProperty('--app','min('+Math.floor((innerWidth-32)/count-8)+'px,clamp(38px,5.3vw,54px))')
if(innerHeight<495)dock.style.setProperty('--app','min(36px,'+Math.floor((innerWidth-32)/count-8)+'px)')
follow(null)
}
const menus=[...document.querySelectorAll('.menu')]
const getWindows=()=>[...document.querySelectorAll('article')].sort((a,b)=>b.style.zIndex-a.style.zIndex)
function hideMenus(){
document.getElementById('context').hidden=true
menus.forEach(m=>{m.lastElementChild.hidden=true;m.firstElementChild.setAttribute('aria-expanded','false')})
}
function showDesktop(){getWindows().forEach(w=>w.minimize())}
function windowMenu(){
const panel=document.querySelector('#windows')
panel.innerHTML='<button>Show desktop</button><hr>'
panel.firstChild.onclick=showDesktop
const all=getWindows()
if(!all.length)panel.insertAdjacentHTML('beforeend','<small>No open windows</small>')
all.forEach(w=>{
const b=document.createElement('button');b.textContent=(w.hidden?'− ':'')+w.getAttribute('aria-label');b.onclick=w.restore;panel.append(b)
})
}
menus.forEach(m=>{
const toggle=m.firstElementChild,panel=m.lastElementChild
toggle.setAttribute('aria-expanded','false')
toggle.onclick=e=>{
e.stopPropagation()
const open=panel.hidden
hideMenus()
if(open){if(panel.id==='windows')windowMenu();panel.hidden=false;toggle.setAttribute('aria-expanded','true')}

}
})
document.addEventListener('click',hideMenus)
document.querySelector('#clear').onclick=showDesktop
document.querySelector('#arrange').onclick=alignVisible
if(TJ.customWall){
 const btn=document.createElement('button');btn.dataset.theme='custom';btn.textContent='My image'
 document.querySelector('[data-theme=white]').after(btn)
}
const themes=[...document.querySelectorAll('[data-theme]')]
function background(t){
 if(t==='white')return 'none'
 const src=t==='custom'?TJ.customWall:TJ.base+(t==='coast'?'wallpaper.svg':(t==='night'?'midnight':t)+'.jpg')
 return 'url('+JSON.stringify(src)+')'
}
function changeTheme(t,save=true){
 if(t==='custom'?!TJ.customWall:!themes.some(b=>b.dataset.theme===t))t='bigsur'
 document.querySelector('#wall').style.backgroundImage=background(t)
 document.querySelectorAll('.swatch').forEach(b=>b.classList.toggle('selected',b.dataset.wall===t))
 document.body.dataset.skin=t
 themes.forEach(b=>b.setAttribute('aria-pressed',b.dataset.theme===t))
 if(save){
  writePref('chosen-wall',t)
  window.tjEditor?.onWall?.(t)
 }
}
themes.forEach(b=>b.onclick=()=>changeTheme(b.dataset.theme))
changeTheme(readPref('chosen-wall',null)||TJ.wall,false)
document.onkeydown=e=>{
if(!e.target.closest('input,textarea,[contenteditable]')&&(e.metaKey||e.ctrlKey)){
 if(e.key==='Backspace'&&!e.shiftKey&&selected){e.preventDefault();discard(selected);return}
 if(e.key.toLowerCase()==='z'&&removed.size){e.preventDefault();putBack([Array.from(removed).pop()]);return}
}
const topWin=getWindows().find(v=>!v.hidden)
if(!selected&&e.target.tagName!=='INPUT'&&topWin?.gameKey?.(e))return
if(topWin?.slide&&['ArrowLeft','ArrowRight'].includes(e.key)&&e.target.tagName!=='INPUT'){e.preventDefault();topWin.slide(e.key==='ArrowLeft'?-1:1);return}
if(selected&&e.target.tagName!=='INPUT'&&e.key==='Enter'){e.preventDefault();selected.open();return}
if(selected&&e.target.tagName!=='INPUT'&&e.key==='Delete'){discard(selected);selectItem(null);return}

if(e.key==='Escape'){
if(!document.getElementById('context').hidden){hideMenus();return}
if(selected){selectItem(null);return}

if(menus.some(m=>!m.lastElementChild.hidden)){hideMenus();return}
getWindows().find(w=>!w.hidden)?.querySelector('.back').click()
}
if(e.key==='/'&&e.target.tagName!=='INPUT'){e.preventDefault();document.getElementById('search').click()}
}
// Desktop preferences and window transitions
function readPref(k,d){if(TJ.preview)return d;try{return JSON.parse(localStorage.getItem('thejan-'+k))??d}catch{return d}}
function writePref(k,v){if(TJ.preview)return;try{localStorage.setItem('thejan-'+k,JSON.stringify(v))}catch{}}
let selected=null
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
function motion(el,steps,duration){
 if(reduce.matches||!el.animate)return Promise.resolve()
 return el.animate(steps,{duration,easing:'cubic-bezier(.22,.72,.22,1)'}).finished.catch(()=>{})
}
function fly(w,dest,out){
 const r=w.getBoundingClientRect(),x=dest.left+dest.width/2-r.left-r.width/2,y=dest.top+dest.height/2-r.top-r.height/2
 const path=[{translate:'0 0',scale:'1',opacity:1},{translate:x*.6+'px '+y*.36+'px',scale:'.36 .78',opacity:.92},{translate:x+'px '+y+'px',scale:'.07 .1',opacity:0}]
 return motion(w,out?path:path.reverse(),out?330:280)
}
function activateNext(){
 const top=getWindows().find(w=>!w.hidden)
 if(top)top.classList.add('active')
}
function resizeWindow(w){
 const grip=document.createElement('div');grip.className='resize';w.append(grip)
 grip.onpointerdown=e=>{
 if(w.classList.contains('big'))return
 const r=w.getBoundingClientRect()
 grip.setPointerCapture(e.pointerId)
 Object.assign(w.style,{transform:'none',left:r.x+'px',top:r.y+'px'})
 grip.onpointermove=p=>{
 w.style.width=clamp(r.width+p.clientX-e.clientX,Math.min(400,innerWidth-15),innerWidth-r.x-4)+'px'
 w.style.height=clamp(r.height+p.clientY-e.clientY,185,innerHeight-r.y-8)+'px'
 }
 grip.onlostpointercapture=()=>grip.onpointermove=null
 }
}
function icon(n){return '<img class="native" draggable="false" alt="" src="'+TJ.base+'icons/'+(n===-1?'photos.png':'folder.svg')+'">'}
function selectItem(el){
 selected?.classList.remove('picked');selected=el;el?.classList.add('picked')
}
function wireItem(el,n){
 el.dataset.id=n
 el.title='Double-click to open'
 el.open=()=>{selectItem(null);show(n,el)}
 el.onclick=e=>{
 if(readPref('click',false)||e.pointerType==='touch'||e.pointerType==='pen'||e.detail===0||e.detail>=2){el.open();return}
 selectItem(el)
 }
}
const defaultLayout=TJ.layout||{}
let personal=readPref('desktop-layout',{})
function savePositions(item){
 if(!item||item.hidden)return
 const g=grid.getBoundingClientRect(),r=item.getBoundingClientRect()
 personal[item.dataset.id]=[clamp((r.left-g.left)/Math.max(1,g.width-r.width),0,1),clamp((r.top-g.top)/Math.max(1,g.height-r.height),0,1)]
 writePref('desktop-layout',personal)
}
function alignItems(){
 const g=grid.getBoundingClientRect(),used=[]
 const items=[...grid.querySelectorAll('.item:not([hidden])')]
 for(const el of items){
  el.style.removeProperty('--x');el.style.removeProperty('--y')
 }
 const rows=items.map(el=>{
  const key=el.dataset.id,r=el.getBoundingClientRect(),pt=personal[key]??defaultLayout[key]
  const dx=Math.max(0,g.width-r.width),dy=Math.max(0,g.height-r.height)
  const x=pt?pt[0]*dx:r.left-g.left,y=pt?pt[1]*dy:r.top-g.top
  return {el,r,x:clamp(x,0,dx),y:clamp(y,0,dy),dx,dy,rank:personal[key]?2:pt?1:0}
 })
 for(const {el,r,x,y,dx,dy} of rows.sort((a,b)=>b.rank-a.rank)){
  const clear=(a,b)=>used.every(([u,v])=>Math.abs(a-u)>=r.width*.82||Math.abs(b-v)>=r.height*.88)
  let left=x,top=y,best=Infinity
  if(!clear(x,y)){
   const nx=Math.max(1,Math.floor(dx/r.width)),ny=Math.max(1,Math.floor(dy/r.height))
   for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
    const a=i*dx/nx,b=j*dy/ny,d=(a-x)**2+(b-y)**2
    if(d<best&&clear(a,b)){left=a;top=b;best=d}
   }
  }
  used.push([left,top])
  el.style.setProperty('--x',left+g.left-r.left+'px')
  el.style.setProperty('--y',top+g.top-r.top+'px')
 }
}
if(TJ.editing){
 window.tjEditor={
  wall(k,url){if(url)TJ.customWall=url;changeTheme(k,false)},
  layout(){return {...defaultLayout,...personal}},
  align:alignVisible,
  revert(){personal={};alignItems()},
  about(name,bio){
   const template=document.getElementById('tj-about').content
   template.querySelector('h2').textContent=name
   const p=template.querySelector('p');p.textContent=bio;p.style.whiteSpace='pre-line'
   show(11,document.getElementById('about'));document.getElementById('win11')?.render()
  }
 }
}
function settings(body){
 body.innerHTML='<div class="prefs"><strong>Wallpaper</strong><div class="swatches"></div></div>'
 const tray=body.querySelector('.swatches')
 themes.forEach(t=>{
 const b=document.createElement('button');b.className='swatch';const k=b.dataset.wall=t.dataset.theme

 b.innerHTML='<span></span>'+t.textContent
 if(k!=='white')b.firstChild.style.backgroundImage=background(k)
 b.classList.toggle('selected',document.body.dataset.skin===k)
 b.onclick=()=>changeTheme(k);tray.append(b)
 })
 for(const [key,title] of [['magnify','Dock magnification'],['click','Single-click to open']]){
 const row=document.createElement('label')
 row.innerHTML=title+'<input type="checkbox" role="switch">'
 row.lastChild.checked=readPref(key,key==='magnify')
 row.lastChild.onchange=()=>{writePref(key,row.lastChild.checked);applyPrefs()}
 body.append(row)
 }
}
function applyPrefs(){
 document.querySelectorAll('#grid .item').forEach(el=>el.title=readPref('click',false)?'Open':'Double-click to open')
 magnify=readPref('magnify',true)
}
function calendar(body,date,w){
 const now=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Colombo'}))
 const count=new Date(date.getFullYear(),date.getMonth()+1,0).getDate()
 body.innerHTML='<div class="calNav"><button aria-label="Previous month">‹</button><strong>'+date.toLocaleDateString('en-US',{month:'long',year:'numeric'})+'</strong><button aria-label="Next month">›</button></div><div class="days"></div><button class="today">Today</button>'
 const days=body.querySelector('.days')
 for(const day of ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'])days.insertAdjacentHTML('beforeend','<small>'+day+'</small>')
 for(let i=0;i<date.getDay();i++)days.append(document.createElement('span'))
 for(let i=1;i<=count;i++){
 const d=document.createElement('span');d.textContent=i
 if(i===now.getDate()&&date.getMonth()===now.getMonth()&&date.getFullYear()===now.getFullYear())d.className='current'
 days.append(d)
 }
 const [prev,next,today]=body.querySelectorAll('button')
 prev.onclick=()=>{date.setMonth(date.getMonth()-1);w.render()}
 next.onclick=()=>{date.setMonth(date.getMonth()+1);w.render()}
 today.onclick=()=>{date.setFullYear(now.getFullYear(),now.getMonth(),1);w.render()}
}
const popup=document.querySelector('#context')
let draggedBack=null
grid.ondragover=e=>{if(draggedBack)e.preventDefault()}
grid.ondrop=e=>{
 if(!draggedBack)return
 e.preventDefault()
 const f=draggedBack;draggedBack=null;putBack([f])
 const r=f.getBoundingClientRect(),g=grid.getBoundingClientRect()
 const x=clamp(e.clientX-r.width/2,0,innerWidth-r.width)
 const y=clamp(e.clientY-r.height/2,g.top,g.bottom-r.height)
 f.style.setProperty('--x',((parseFloat(f.style.getPropertyValue('--x'))||0)+x-r.left)+'px')
 f.style.setProperty('--y',((parseFloat(f.style.getPropertyValue('--y'))||0)+y-r.top)+'px')
 savePositions(f)
}
function trashPopup(e,commands){
 e.preventDefault();hideMenus();popup.replaceChildren()
 for(const [label,action] of commands){
  const b=document.createElement('button');b.textContent=label;b.onclick=action;popup.append(b)
 }
 popup.hidden=false
 popup.style.left=clamp(e.clientX,6,innerWidth-popup.offsetWidth-6)+'px'
 popup.style.top=clamp(e.clientY,38,innerHeight-popup.offsetHeight-6)+'px'
}
bin.oncontextmenu=e=>trashPopup(e,[['Open Trash',()=>bin.click()]])
grid.oncontextmenu=e=>{
 e.preventDefault();hideMenus()
 const target=e.target.closest('.item')
 selectItem(target)
 popup.replaceChildren()
 const command=(label,handler)=>{
 const b=document.createElement('button');b.textContent=label;b.onclick=handler;popup.append(b)
 }
 if(target){
 command('Open',()=>target.open())
 command('Move to Trash',()=>{discard(target);selectItem(null)})
 }else{
 command('Open Finder',()=>show(15,dock.firstElementChild))
 command('Clean Up',alignVisible)
 command('Change Wallpaper…',()=>show(19,dock.querySelector('[data-open="19"]')))
 command('Show Desktop',showDesktop)
 }
 popup.hidden=false
 popup.style.left=clamp(e.clientX,6,innerWidth-popup.offsetWidth-6)+'px'
 popup.style.top=clamp(e.clientY,38,innerHeight-popup.offsetHeight-6)+'px'
}
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('.item,#context'))selectItem(null)
 if(!e.target.closest('.menu,#context'))hideMenus()
})
menus.forEach(m=>m.firstElementChild.onpointerenter=e=>{
 if(e.pointerType==='mouse'&&m.lastElementChild.hidden&&menus.some(other=>!other.lastElementChild.hidden))m.firstElementChild.click()
})
document.querySelector('#hide').onclick=showDesktop
const full=document.querySelector('#full')
full.hidden=!document.fullscreenEnabled
full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{full.hidden=true}}
document.addEventListener('fullscreenchange',()=>full.textContent=document.fullscreenElement?'Exit Full Screen':'Enter Full Screen')
// A single animation loop adjusts all Dock neighbours, including the separator.
let pointer=null,animating=false,magnify=true,levels=new Map()
function dockFrame(){
 const items=[...dock.children],centres=items.map(b=>b.offsetLeft+b.offsetWidth/2)
 const width=dock.offsetWidth,left=(innerWidth-width)/2
 const unit=items[0].offsetWidth
 const k=Math.min(.72,Math.max(0,(innerWidth-width-12)/(unit*3.5)))
 let settled=true
 const extras=items.map((b,i)=>{
 const prev=levels.get(b)||0
 const distance=pointer===null?10:Math.abs(pointer-left-centres[i])/(unit*2.45)
 const desired=distance<1&&b.tagName!=='I'?k*(1+Math.cos(distance*Math.PI))*.5:0
 const l=prev+.3*(desired-prev)
 const value=Math.abs(l-desired)<.001?desired:l
 if(value!==desired)settled=false
 levels.set(b,value)
 return value*unit
 })
 const extra=extras.reduce((a,b)=>a+b,0)
 let shift=-extra/2
 items.forEach((b,i)=>{
 const scale=1+extras[i]/unit
 b.style.setProperty('--hint-scale',1/scale)
 b.style.transform='translate3d('+(shift+extras[i]/2)+'px,0,0) scale('+scale+')'
 shift+=extras[i]
 })
 dock.style.setProperty('--spread',-extra/2+'px')
 animating=!settled
 if(animating)requestAnimationFrame(dockFrame)
}
function follow(p){
 pointer=p
 if(!animating){animating=true;requestAnimationFrame(dockFrame)}
}
dock.onpointermove=e=>{if(magnify&&!reduce.matches&&e.pointerType==='mouse')follow(e.clientX)}
dock.onpointerleave=()=>follow(null)
window.addEventListener('blur',()=>follow(null))
window.onresize=()=>{
 sizeDock();alignItems();hideMenus();follow(null)
 getWindows().forEach(w=>{w.style.left=w.style.top=w.style.transform=w.style.width=w.style.height=''})
}
sizeDock();alignItems();applyPrefs()

})();