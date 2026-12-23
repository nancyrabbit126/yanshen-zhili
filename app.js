'use strict'
const $=id=>document.getElementById(id)
const paths={full:'M9 3H3v6M15 3h6v6M3 15v6h6M21 15v6h-6',settings:'M4 6h6m4 0h6M4 12h11m4 0h1M4 18h2m4 0h10M14 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M19 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M10 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',list:'M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1',image:'M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M17 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',home:'M3 10l9-8 9 8v11h-6v-7H9v7H3z',eye:'M2 12Q12-3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',close:'M5 5l14 14M19 5L5 19',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',play:'M6 4L20 12 6 20Z',pause:'M8 5v14M16 5v14'}
const icon=k=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.i)))
const home=$('home'),reader=$('reader'),panel=$('panel'),light=$('light'),inside=$('inside'),pics=Object.keys(gallery)
const save=(k,v)=>{try{localStorage.setItem('ys-zhili-'+k,v)}catch{}}
const get=(k,d)=>{try{return +localStorage.getItem('ys-zhili-'+k)||d}catch{return d}}
const ids=["B1","D2","y1","y2","B2","D6","y3","a2","a1","a3","D1","B6","u3","a4","C4","y4","b2","b1","a5","C2","a6","B3","u1","v1","C1","b3","B4","b4","b5","u2","b6","u5","e3","v2","c1","c2","v3","y5","c3","C3","v4","B5","c4","u4","c5","v5","v6","y6","c6","d1","d2","d3","D3","D4","d4","d5","aa1","aa2","z1","z2","d6","e1","e2","e4","e5","e6","f1","f2","f3","f4","ad4","aa3","f5","f6","g1","m2","ab6","g2","g3","g4","g5","g6","z3","ab5","z4","m1","h1","h2","h3","h4","h5","h6","j1","i4","ab2","j2","j3","j4","j5","j6","k1","ad1","k2","k3","k4","ad2","k5","k6","l1","l2","l3","l4","l5","l6","m3","m4","x1","u6","m5","m6","w1","n1","n2","i3","n3","w2","ac2","w3","n4","n5","n6","w4","o1","i5","ac4","o2","D5","o3","i6","o4","o5","o6","x6","p1","aa4","p2","i1","p3","p4","w5","w6","p5","ad5","p6","C5","q1","aa5","ac3","q2","i2","ad6","q3","q4","q5","q6","r1","ac1","r2","r3","ab1","r4","r5","x2","C6","ab3","r6","ad3","s1","x3","x4","x5","z5","aa6","s2","s3","ac6","s4","s5","s6","ac5","t1","t2","z6","t3","t4","t5","ab4","t6"]
let pos=Math.min(get('page',0),pages.length-1),size=get('size',innerWidth<640?19:22),speed=get('speed',4),timer,playing=false,at=0,cur='',imgToken=0
const font=()=>document.documentElement.style.setProperty('--size',size+'px')
font()
function menu(){
 stop();home.hidden=false;reader.hidden=true
 $('start').innerHTML=icon('book')+(pos?'继续阅读':'开始阅读')
}
function stop(){playing=false;clearTimeout(timer);$('auto').innerHTML=icon('play')+'自动'}
function schedule(){
 clearTimeout(timer)
 if(!playing)return
 if(pos===pages.length-1)return stop()
 timer=setTimeout(()=>go(pos+1),1000*speed*Math.max(1,pages[pos][1].length/22))
}
const cache=new Map(),slow=navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'')
const block=id=>Math.floor(ids.indexOf(id)/3)
let warmTimer,observer,viewToken=0
function load(key,priority='auto'){
 if(cache.has(key)){
  const old=cache.get(key);cache.delete(key);cache.set(key,old);return old
 }
 const im=new Image()
 im.decoding='async';im.fetchPriority=priority
 const p=new Promise((ok,no)=>{
  im.onload=async()=>{try{await im.decode()}catch{}ok(im)}
  im.onerror=()=>{if(cache.get(key)===p)cache.delete(key);no(Error('图片加载失败'))}
  im.src='assets/'+key+'.webp'
 })
 cache.set(key,p)
 if(cache.size>7)cache.delete(cache.keys().next().value)
 return p
}
function paint(canvas,img,offset){
 canvas.getContext('2d',{alpha:false}).drawImage(img,0,offset*328,758,328,0,0,canvas.width,canvas.height)
}
async function art(id){
 if(id===cur)return
 cur=id
 const ticket=++imgToken
 $('stage').removeAttribute('data-error')
 for(let attempt=0;attempt<2;attempt++){
  try{
   const im=await load(block(id),'high')
   if(ticket!==imgToken)return
   const offset=ids.indexOf(id)%3
   paint($('scene'),im,offset);paint($('backdrop'),im,offset)
   return
  }catch{
   if(ticket!==imgToken)return
   if(!attempt)await new Promise(r=>setTimeout(r,450))
  }
 }
 cur='';stop();$('stage').dataset.error='插画未加载，轻触重试'
}
function warm(n){
 clearTimeout(warmTimer)
 if(slow)return
 warmTimer=setTimeout(()=>{
  if(document.hidden||reader.hidden)return
  const seen=new Set([block(pages[n][0])])
  for(let i=n+1;i<pages.length&&seen.size<3;i++){
   const key=block(pages[i][0])
   if(!seen.has(key)){seen.add(key);load(key,'low').catch(()=>{})}
  }
 },180)
}
function thumbs(){
 const draw=async el=>{
  const n=Number(el.parentNode.dataset.pic)
  try{
   const img=await load('g'+Math.floor(n/15))
   if(el.isConnected)el.getContext('2d').drawImage(img,0,n%15*112,256,112,0,0,256,112)
  }catch{el.parentNode?.setAttribute('aria-label','点击重试')}
 }
 observer?.disconnect()
 if(window.IntersectionObserver)observer=new IntersectionObserver(rows=>{
  for(const r of rows)if(r.isIntersecting){observer.unobserve(r.target);draw(r.target)}
 },{root:panel,rootMargin:'300px'})
 inside.querySelectorAll('canvas').forEach((el,i)=>{
  el.parentNode.setAttribute('aria-label',chapters[pages[gallery[pics[i]]][2]][1]+' · '+(i+1))
  if(observer)observer.observe(el);else draw(el)
 })
}
panel.addEventListener('close',()=>observer?.disconnect())
async function large(i){
 const ticket=++viewToken,id=pics[i],canvas=$('still')
 const ctx=canvas.getContext('2d',{alpha:false})
 const thumb=inside.querySelector('[data-pic="'+i+'"] canvas')
 if(thumb)ctx.drawImage(thumb,0,0,758,328)
 try{
  const img=await load(block(id),'high')
  if(ticket===viewToken)paint(canvas,img,ids.indexOf(id)%3)
 }catch{if(ticket===viewToken)$('jump').textContent='图片未加载 · 进入正文重试'}
}
document.addEventListener('pointerdown',e=>document.body.classList.toggle('touch',e.pointerType!=='mouse'),{passive:true})
document.addEventListener('keydown',()=>document.body.classList.remove('touch'))
window.addEventListener('load',()=>{if(!slow&&home.hidden===false)load(block(pages[pos][0]),'low').catch(()=>{})})
function go(n){
 if(n<0)return
 if(n>=pages.length){menu();return}
 if(panel.open)panel.close()
 if(light.open)light.close()
 reader.classList.remove('bare')
 home.hidden=true;reader.hidden=false;pos=n;save('page',n)
 const [id,t,c]=pages[n],[num,title,first]=chapters[c],end=chapters[c+1]?.[2]||pages.length
 $('chapter').textContent=num+' · '+title
 $('prev').disabled=n===0
 $('next').innerHTML=n===pages.length-1?'读毕':'下页'+icon('next')
 $('count').textContent=(n-first+1)+' / '+(end-first)
 $('label').textContent=n===pages.length-1?'全书完':id[0]===id[0].toUpperCase()?(t.includes('“')?'故事':'旁白'):'沈知礼  ·  傅宴深'
 $('words').textContent=t;$('words').scrollTop=0
 $('line').style.width=(n+1)/pages.length*100+'%'
 art(id)
 warm(n)
 schedule()
}
function modal(title,html,wide=false){
 stop();panel.classList.toggle('wide',wide);panel.querySelector('h2').textContent=title
 inside.innerHTML=html;panel.showModal();panel.scrollTop=0
}
function toc(){
 const c=pages[pos][2]
 modal('章节目录',chapters.map(([num,title,idx],i)=>'<button class="row '+(c===i?'active':'')+'" data-page="'+idx+'"><span>'+num+'</span><strong>'+title+'</strong><span>'+(c===i&&pos?'在读':((chapters[i+1]?.[2]||pages.length)-idx)+' 页')+'</span></button>').join(''))
 if(pos)inside.querySelector('.active').scrollIntoView({block:'center'})
}
function showGallery(){
 modal('光影画廊',chapters.map(([num,title],c)=>'<h3>'+num+' · '+title+'</h3><div class="tiles">'+pics.map((id,i)=>pages[gallery[id]][2]===c?'<button data-pic="'+i+'"><canvas width="256" height="112" aria-label="插画" role="img"></canvas></button>':'').join('')+'</div>').join(''),true)
 thumbs()
}
function view(i){
 at=(i+pics.length)%pics.length
 large(at)
 $('jump').textContent=chapters[pages[gallery[pics[at]]][2]][1]+' · 从此处阅读'
 if(!light.open)light.showModal()
}
function settings(){
 modal('阅读设置','<label class="row">正文字号 <output>'+size+' px</output><input type="range" min="16" max="28" value="'+size+'"></label><label class="row">自动翻页 <output>'+speed+' 秒起</output><input type="range" min="2" max="10" value="'+speed+'"></label><button class="row" id="reset">从第一章开始</button>')
 const [a,b]=inside.querySelectorAll('input')
 a.oninput=()=>{size=+a.value;a.previousSibling.textContent=size+' px';save('size',size);font()}
 b.oninput=()=>{speed=+b.value;b.previousSibling.textContent=speed+' 秒起';save('speed',speed)}
 $('reset').onclick=()=>go(0)
}
function seek(){
 const c=pages[pos][2],start=chapters[c][2],len=(chapters[c+1]?.[2]||pages.length)-start
 modal('跳转本章','<label class="row">页码 <output>'+(pos-start+1)+' / '+len+'</output><input type="range" min="1" max="'+len+'" value="'+(pos-start+1)+'"></label><button id="read" class="row">前往该页</button>')
 const x=inside.querySelector('input')
 x.oninput=()=>x.previousSibling.textContent=x.value+' / '+len
 $('read').onclick=()=>go(start+Number(x.value)-1)
}
inside.onclick=e=>{
 const d=e.target.closest('button')?.dataset
 if(d?.page!=null)go(+d.page)
 if(d?.pic!=null)view(+d.pic)
}
const on=(cls,fn)=>document.querySelectorAll('.'+cls).forEach(el=>el.onclick=fn)
on('gallery',showGallery);on('toc',toc);on('settings',settings)
if(!document.fullscreenEnabled)document.querySelector('.full').hidden=true
on('full',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())
$('close').onclick=()=>panel.close();$('exit').onclick=()=>light.close()
$('earlier').onclick=()=>view(at-1);$('later').onclick=()=>view(at+1)
$('still').onclick=()=>view(at+1);$('jump').onclick=()=>go(gallery[pics[at]])
$('start').onclick=()=>go(pos);$('return').onclick=menu
$('prev').onclick=()=>go(pos-1);$('next').onclick=()=>go(pos+1)
$('count').onclick=seek
$('auto').onclick=()=>{if(playing)return stop();playing=true;$('auto').innerHTML=icon('pause')+'暂停';schedule()}
$('clean').onclick=()=>{stop();reader.classList.add('bare')}
reader.onclick=e=>{
 if(e.target.closest('button,footer,header'))return
 if($('stage').hasAttribute('data-error')){art(pages[pos][0]);return}
 if(reader.classList.contains('bare'))return reader.classList.remove('bare')
 if(playing)return stop()
 go(pos+1)
}
document.onkeydown=e=>{
 if(light.open){if(e.key==='ArrowLeft')view(at-1);if(e.key==='ArrowRight')view(at+1);return}
 if(panel.open||reader.hidden)return
 if(e.key==='ArrowLeft')go(pos-1)
 if(['ArrowRight',' '].includes(e.key)){e.preventDefault();go(pos+1)}
 if(e.key==='Escape'){if(reader.classList.contains('bare'))reader.classList.remove('bare');else menu()}
}
document.onvisibilitychange=()=>{if(document.hidden)stop()}
menu()
