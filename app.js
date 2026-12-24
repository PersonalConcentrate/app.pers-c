'use strict';
window.asset = name => 'assets/' + name;
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const icons = {
 layers:'M12 3 2 8l10 5 10-5zM2 12l10 5 10-5M2 16l10 5 10-5',
 down:'m5 9 7 7 7-7',tick:'M4 13l5 5L20 7',
 send:'M21 3 3 10l7 3 3 7zM10 13 21 3',
 story:'M12 2a10 10 0 0 1 0 20M8 2.8A10 10 0 0 0 4 6M2.3 9.5a10 10 0 0 0 .1 5M4 18a10 10 0 0 0 4 3.2M9.5 8l6.5 4-6.5 4z',
 channel:'M4 8q-2 0-2 2v4q0 2 2 2h5l10 4V4L9 8H4zM6 16l1 5h3l-1-5V8m13 2v4',
 download:'M12 3v12m-5-5 5 5 5-5M3 15v3q0 3 3 3h12q3 0 3-3v-3',
 sliders:'M3 7h4m5 0h9M3 17h9m5 0h4M7 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0m5 10a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
 copy:'M15 9H5a2 2 0 0 0-2 2v9q0 2 2 2h9q2 0 2-2v-9q0-2-2-2zM8 6V4q0-2 2-2h9q2 0 2 2v9q0 2-2 2',
 link:'M10 14 14 10m-2.5-3.2 2.2-2.2a4.2 4.2 0 1 1 6 6l-4 4a4.2 4.2 0 0 1-5.9 0M12.5 17.2l-2.2 2.2a4.2 4.2 0 0 1-6-6l4-4a4.2 4.2 0 0 1 5.9 0',
 out:'M5 19 19 5M6 5h13v13',left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',
 dots:'M5 12h.1M12 12h.1M19 12h.1',
 clip:'M20 10 10 20A5 5 0 0 1 3 13L13 3a3.4 3.4 0 0 1 5 5L8 18a1.75 1.75 0 0 1-2.4-2.4l9-9',
 smile:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M8 15q4 5 8 0M8.7 9.5v.6m6.6-.6v.6',
 mic:'M9 5a3 3 0 1 1 6 0v7a3 3 0 1 1-6 0zM5 11v1a7 7 0 1 0 14 0v-1M12 19v3',
 pause:'M6 4h3v16H6zm9 0h3v16h-3z',play:'M6 4v16l14-8z',expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
 silent:'M3 9v6h4l5 4V5L7 9zM16 10l5 5m0-5-5 5',
 volume:'M3 9v6h4l5 4V5L7 9zM15.5 9q3 3 0 6M18 6q6 6 0 12',
 close:'M5 5l14 14M19 5 5 19',star:'M12 2l3 6 7 1-5 5 1.3 7L12 18l-6.3 3L7 14 2 9l7-1z',
 eye:'M1.5 12Q12-3 22.5 12 12 27 1.5 12zM9 12a3 3 0 1 1 6 0 3 3 0 1 1-6 0'
};
function svg(ic) {
 const filled=['play','pause','star'].includes(ic);
 return '<svg viewBox="0 0 24 24" fill="'+(filled?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(ic==='dots'?3.6:filled?.8:1.8)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[ic]+'"/></svg>';
}
function icon(ic){return '<i data-ic="'+ic+'">'+svg(ic)+'</i>'}
$$('i[data-ic]').forEach(i => i.innerHTML=svg(i.dataset.ic));
const works=[
 [['hero','Герой в очках'],['glass','Стеклянная X'],['lynx','Рысь'],['phone','Телефон и монеты'],['touch','Телефон и терминал']],
 [['coffee','Кофе по пути на работу'],['quick','Кофе за пять секунд'],['flowers','Букет в 3D'],['pizza','Пиццерия'],['film','Две пиццы за биткоины']],
 [['payment','Стекло'],['still','Уведомление на телефоне']]
];
const stills=['flowers','still'];
const ext=id=>stills.includes(id)?'png':'mp4';
const money = n => n.toLocaleString('ru-RU',{maximumFractionDigits:2}).replace(/(\d)(?=(\d{3})+(?!\d))/g,'$1\u00A0');
const emoji=name=>'<img class="emoji" src="'+asset(name+'.png')+'" alt="'+(name==='bolt'?'⚡':'✅')+'">';

const ed=$('#editor'),viewer=$('#viewer'),picker=$('#variants');
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let u=95,g=89,timer,expanded=null,exporting=false;
const changed=()=>u!==95||g!==89;
const tasks=$$('.task').map((el,i)=>({
  i,el,index:0,seq:0,visible:false,playing:false,paused:reduce,ready:false,
  pic:el.querySelector('.picture'),caption:el.querySelector('.caption'),link:el.querySelector('.inline-button'),
  toggle:el.querySelector('.toggle'),sound:el.querySelector('.sound'),download:el.querySelector('.download'),
  frame:null,source:null,custom:false
}));
function notify(message,emojiLink=false,wait=3300){
 const el=$('.toast'); el.textContent=message;
 if(emojiLink)el.insertAdjacentHTML('beforeend',' <a href="https://t.me/addemoji/FlipXpay" target="_blank" rel="noopener noreferrer">Эмодзи FlipX ↗</a>');
 clearTimeout(timer); el.classList.add('on');
 if(wait)timer=setTimeout(()=>el.classList.remove('on'),wait);
}
function caption(task){
 const tab=task.i,link=task.link.href;
 const lines=[
  ['Сколько дадут за 100 USDT?','По новому курсу — '+money(100*u)+' ₽.'],
  ['Сколько выйдет в рублях?','Курсы обновились. Введи свою сумму.'],
  ['А если поменять 100 GRAM?','По новому курсу получишь '+money(100*g)+' ₽.'],
  ['Есть 50 USDT?','По новому курсу это '+money(50*u)+' ₽.'],
  ['Курсы обновились. Меняем?','']
 ][task.index];
 const rates='1 USDT = '+money(u)+' ₽  ·  1 GRAM = '+money(g)+' ₽';
 const p=['Зачем получать рубли по частям?','В FlipX есть режим «Одним платежом». Выбери его при обмене USDT, и компания переведёт всю сумму на карту или по СБП.','Не придётся складывать переводы и гадать, всё ли пришло.'];
 const tag='<span class="stamp">'+(tab===2?icon('eye')+'12:30':'15:56')+'</span>';
 if(tab===0){
   task.caption.innerHTML='<p>'+emoji('bolt')+'<strong>'+lines[0]+'</strong></p>'+(lines[1]?'<p>'+lines[1]+'</p>':'')+'<p class="rates">'+rates+tag+'</p>';
   task.text=['⚡ '+lines[0],lines[1],rates,'Обменять → '+link].filter(Boolean).join('\n\n');
 }else if(tab===2){
   task.caption.innerHTML='<p><strong>'+p[0]+'</strong></p><p>'+emoji('check')+p[1].replace('«Одним платежом»','<strong>«Одним платежом»</strong>')+'</p><p>'+p[2]+tag+'</p>';
   task.text=[p[0],'✅ '+p[1],p[2],'Рассчитать обмен → '+link].join('\n\n');
 }else{task.text=link;}
}
function edit(){
 $('#u').value=String(u).replace('.',',');$('#g').value=String(g).replace('.',',');$('#error').textContent='';
 ed.showModal();$('#u').select();
}
$('#reset').onclick=()=>{$('#u').value='95';$('#g').value='89';$('#error').textContent=''};
$('#rateform').onsubmit=ev=>{
 ev.preventDefault();
 const result=[$('#u'),$('#g')].map(x=>x.value.trim());
 const bad=result.findIndex(x=>!/^\d{1,4}([.,]\d{1,2})?$/.test(x)||Number(x.replace(',','.'))<=0);
 if(bad!==-1){$('#error').textContent='Введите сумму от 0,01 до 9 999,99 ₽.';$(bad?'#g':'#u').select();return}
 [u,g]=result.map(x=>Number(x.replace(',','.')));
 ed.close();setVariant(tasks[0],tasks[0].index);
};
async function copy(task){
 const isPost=task.i!==1,link=task.link.href,value=task.text;
 try{
   if(isPost&&navigator.clipboard?.write&&window.ClipboardItem){
     const fragment=task.caption.cloneNode(true);
     fragment.querySelectorAll('.stamp').forEach(n=>n.remove());
     fragment.querySelectorAll('.emoji').forEach(n=>n.replaceWith(n.alt+' '));
     const html=fragment.innerHTML.replace(/<strong>/g,'<b>').replace(/<\/strong>/g,'</b>')+'<p><a href="'+link+'">'+task.link.textContent.trim()+'</a></p>';
     await navigator.clipboard.write([new ClipboardItem({'text/plain':new Blob([value],{type:'text/plain'}),'text/html':new Blob([html],{type:'text/html'})})])
   }else await navigator.clipboard.writeText(value)
 }
 catch{
   const ta=document.createElement('textarea');ta.value=value;document.body.append(ta);
   ta.select();const ok=document.execCommand('copy');ta.remove();if(!ok){window.prompt('Скопируйте текст',value);return}
 }
 notify(isPost?'Текст скопирован.':'Ссылка на сканер скопирована',isPost,4500);
};

function label(button,title){button.title=title;button.setAttribute('aria-label',title)}
function controls(t){
  const [key]=works[t.i][t.index],isStill=ext(key)==='png';
  t.toggle.hidden=isStill;
  const fmt=!t.i?'GIF':ext(key).toUpperCase();
  label(t.toggle,t.paused?'Воспроизвести':'Пауза');
  const type=t.paused?'play':'pause';
  if(t.i===1){
    t.toggle.innerHTML=icon(type);
    t.sound.hidden=key!=='film';
    const muted=!!t.source?.muted;
    t.sound.innerHTML=icon(muted?'silent':'volume');
    label(t.sound,muted?'Включить звук':'Выключить звук');
    $('.progress div').style.transform='scaleX('+(isStill?1:(t.source?.currentTime/t.source?.duration||0))+')';
  }else{
    t.toggle.innerHTML=(t.i===0?'GIF':Math.ceil(t.source?.duration||7)+' с')+icon(type)
  }
  t.download.querySelector('span').textContent='Скачать '+fmt;
  t.download.disabled=!t.ready||(!t.i&&exporting);
  if(t===expanded){
    const row=$('#controls');row.replaceChildren();
    function add(key,title,func){
      const b=document.createElement('button');label(b,title);b.innerHTML=icon(key);b.onclick=func;row.append(b);
    }
    add('left','Предыдущий вариант',()=>setVariant(t,t.index-1));
    if(!isStill)add(type,t.toggle.title,()=>toggle(t));
    if(key==='film')add(t.source?.muted?'silent':'volume',t.sound.title,()=>sound(t));
    if(t.ready)add('download',t.download.innerText,()=>download(t));
    add('right','Следующий вариант',()=>setVariant(t,t.index+1));
  }
}
function playVisible(t){
 const run=!!(t.ready&&!document.hidden&&!t.paused&&(expanded?expanded===t:t.visible));
 if(t.playing===run)return;
 t.playing=run;
 if(!t.source)return;
 const s=t.source;
 if(!run)s.pause();
 else s.play().catch(()=>{if(t.source===s&&t.playing&&s.paused){t.paused=true;t.playing=false;controls(t)}});
}
function toggle(t){if(!t.ready)return;t.paused=!t.paused;playVisible(t);controls(t)}
function sound(t){if(t.source){t.source.muted=!t.source.muted;if(t.paused)t.paused=false;controls(t);playVisible(t)}}
function mount(t){
 const target=expanded===t?$('#enlarged'):t.pic;
 if(!t.frame||t.frame.parentNode===target)return;
 // Перемещение между лентой и крупным просмотром не должно сбрасывать время.
 const play=t.playing;
 target.replaceChildren(t.frame);
 if(play&&t.source){t.playing=false;playVisible(t)}
}
const durations={hero:6,glass:6,lynx:6,phone:5,touch:5,coffee:12,quick:5,pizza:12,film:20,payment:7};
function makeGallery(t){
 const row=t.el.querySelector('.choices');
 const group=works[t.i];
 row.innerHTML=group.map(([id,name],idx)=>{
   const note=durations[id]?(t.i?'Видео':'GIF')+' · '+durations[id]+' сек':'Изображение · PNG';
   return '<button type="button" class="option" aria-pressed="false" aria-label="'+name+(idx===0?', мой выбор':'')+'">'+
   '<span class="mini"><img src="'+asset(id+'-p.webp')+'" alt=""></span>'+
   '<span class="info"><strong>'+name+'</strong><small>'+(idx===0?'<em>'+icon('star')+'Мой выбор</em>':note)+'</small></span>'+
   '<span class="picked" aria-hidden="true">'+icon('tick')+'</span></button>'
 }).join('');
 t.cards=Array.from(row.children);
 t.cards.forEach((button,j)=>{
    button.onclick=()=>{if(j!==t.index)setVariant(t,j)};
    button.addEventListener('keydown',ev=>{
      if(!['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(ev.key))return;
      ev.preventDefault();
      const n=(j+group.length+(['ArrowUp','ArrowLeft'].includes(ev.key)?-1:1))%group.length;
      t.cards[n].focus({preventScroll:true});setVariant(t,n)
    })
 });
 if(t.i===1){
   t.el.querySelector('.story-prev').onclick=()=>setVariant(t,t.index-1);
   t.el.querySelector('.story-next').onclick=()=>setVariant(t,t.index+1);
 }
}
async function setVariant(t,idx){
 const seq=++t.seq,group=works[t.i];
 t.index=(idx+group.length)%group.length;
 const [key,title]=group[t.index];
 t.cards.forEach((button,n)=>button.setAttribute('aria-pressed',String(n===t.index)));
 if(t.i===1)t.el.querySelector('.story-stage').style.setProperty('--cover','url("'+asset(key+'-p.webp')+'")');
 if(t.source){t.source.pause();t.source.muted=true}
 cancelAnimationFrame(t.raf);t.raf=0;t.source=null;t.paused=reduce;t.playing=false;t.ready=false;
 t.custom=!t.i&&changed();
 caption(t);controls(t);
 t.pic.style.backgroundImage=t.custom?'none':'url("'+asset(key+'-p.webp')+'")';
 const choose=t.el.querySelector('.choose');
 choose.title=title+(t.index?'':' · Мой выбор')+' — выбрать другой вариант';
 choose.querySelector('small').textContent=t.index?(t.index+1)+'/'+group.length:group.length;
 label(t.el.querySelector('.expand'),'На весь экран · '+title);
 if(t.custom){
   const canvas=document.createElement('canvas');canvas.width=960;canvas.height=720;
   t.frame=canvas;mount(t);
   try{
     const art=await rateArt.load(key);
     if(seq!==t.seq)return;
     t.source=art.vid||null;
     if(t.source)t.source.currentTime=0;
     let time=0,prev=performance.now(),last=-100;
     const paint=now=>{
       if(t.seq!==seq)return;
       if(t.playing)time+=Math.max(0,Math.min(100,now-prev))/1000;
       prev=now;
       if(last===-100||(t.playing&&now-last>=33)){
         art.paint(canvas,u,g,t.source?t.source.currentTime:time%6);
         last=now;
       }
       t.raf=requestAnimationFrame(paint)
     };
     paint(prev)
   }catch(e){
     if(seq===t.seq){console.error(e);u=95;g=89;notify('Не удалось обновить анимацию. Восстановлены исходные курсы.');return setVariant(t,t.index)}
     return;
   }
 }else if(ext(key)==='png'){
   t.frame=new Image();t.frame.alt=title;t.frame.src=asset(key+'.png');mount(t);
 }else{
   const vid=document.createElement('video');
   vid.loop=true;vid.muted=true;vid.defaultMuted=true;vid.playsInline=true;
   vid.preload=t.i===0?'auto':'metadata';vid.poster=asset(key+'-p.webp');vid.setAttribute('aria-label',title);
   vid.onloadedmetadata=()=>{if(t.seq===seq)controls(t)};
   vid.onerror=()=>{if(t.seq===seq)notify('Видео недоступно. Проверьте, что папка assets лежит рядом с сайтом.')};
   vid.src=asset(key+'.mp4');t.source=t.frame=vid;mount(t);
 }
 t.ready=true;controls(t);playVisible(t);
}
function view(t){
 if(!t.ready)return;
 expanded=t;viewer.showModal();mount(t);tasks.forEach(playVisible);controls(t);
}
viewer.onclose=()=>{
 const t=expanded;expanded=null;if(t)mount(t);tasks.forEach(playVisible)
};
$('#enlarged').onclick=()=>{if(expanded&&expanded.frame.tagName!=='IMG')toggle(expanded)};
const observer=new IntersectionObserver(entries=>{
 entries.forEach(({target,isIntersecting,intersectionRatio})=>{
   const t=tasks.find(t=>t.pic===target);
   t.visible=isIntersecting&&intersectionRatio>=.38;playVisible(t)
 })
},{threshold:[0,.38,.75]});
document.addEventListener('visibilitychange',()=>tasks.forEach(playVisible));
function variants(t){
 $('#variants p').textContent=t.el.querySelector('h2').textContent;
 const area=$('.options');area.replaceChildren();
 works[t.i].forEach(([id,title],index)=>{
    const b=document.createElement('button');
    b.setAttribute('aria-pressed',t.index===index);
    b.innerHTML='<img src="'+asset(id+'-p.webp')+'" alt=""><span>'+title+(index?'':'<small>'+icon('star')+'Мой выбор</small>')+'</span>'+(index===t.index?icon('tick'):'');
    b.onclick=()=>{picker.close();if(t.index!==index)setVariant(t,index)};
    area.append(b);
 });
 picker.showModal();
}

// file: в Chromium открывает медиа по относительной ссылке в текущей вкладке.
// Для локального просмотра готовим Blob только при скачивании выбранной работы.
window.localMedia={};
async function save(href,name){
 if(location.protocol==='file:'&&href.startsWith('assets/')){
   const key=href.slice(7);
   const s=document.createElement('script');
   try{
     await new Promise((resolve,reject)=>{s.onload=resolve;s.onerror=reject;s.src='offline/'+key+'.js';document.body.append(s)});
     const data=window.localMedia[key],bytes=atob(data);
     const format=key.endsWith('.gif')?'image/gif':key.endsWith('.png')?'image/png':'video/mp4';
     const buffer=new Uint8Array(bytes.length);
     for(let i=0;i<bytes.length;i++)buffer[i]=bytes.charCodeAt(i);
     const blob=new Blob([buffer],{type:format});
     href=URL.createObjectURL(blob);
     setTimeout(()=>URL.revokeObjectURL(href),60000);
   }catch(err){
     window.open(href,'_blank','noopener,noreferrer');
     notify('В открытом файле выберите «Сохранить как».');return
   }finally{delete window.localMedia[key];s.remove()}
 }
 const a=document.createElement('a');a.href=href;a.download=name;
 document.body.append(a);a.click();a.remove();
}
async function download(t){
 if(!t.ready)return;
 const [id]=works[t.i][t.index];
 if(t.i){save(asset(id+'.'+ext(id)),'FlipX-'+id+'.'+ext(id));return}
 if(!t.custom&&t.index===0){save(asset('hero.gif'),'FlipX-Новый-курс.gif');return}
 if(exporting)return;
 if(viewer.open)viewer.close();
 exporting=true;controls(t);
 try{
    const name='FlipX-'+id+'-'+u+'-'+g+'.gif';
    const blob=await rateArt.gif(id,u,g,n=>notify('Сохраняю GIF · '+n+'%',false,0));
    const url=URL.createObjectURL(blob);save(url,name);setTimeout(()=>URL.revokeObjectURL(url),60000);
    notify('GIF готов к скачиванию')
 }catch(e){console.error(e);notify('Не удалось сохранить GIF. Попробуйте ещё раз.')}
 finally{exporting=false;controls(t)}
}
tasks.forEach(t=>{
 const find=k=>t.el.querySelector(k);
 makeGallery(t);setVariant(t,0);observer.observe(t.pic);
 find('.choose').onclick=()=>variants(t);
 find('.expand').onclick=t.pic.onclick=()=>view(t);
 t.toggle.onclick=()=>toggle(t);
 if(t.sound)t.sound.onclick=()=>sound(t);
 find('.copy').onclick=()=>copy(t);
 t.download.onclick=()=>download(t);
});
$('.edit').onclick=edit;
$('#pack').onclick=()=>$('#kit').showModal();
$('#picks').innerHTML=tasks.map(t=>'<div><img alt="" src="'+asset(works[t.i][0][0]+'-p.webp')+'"><div>'+t.el.querySelector('h2').textContent+'<small>'+works[t.i][0][1]+' · '+['GIF','MP4','MP4'][t.i]+'</small></div></div>').join('');
$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$$('dialog').forEach(d=>d.addEventListener('click',ev=>{
 if(ev.target===d){const b=d.getBoundingClientRect();if(d===viewer||ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)d.close()}
}));
document.addEventListener('keydown',e=>{
 if(!expanded||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();setVariant(expanded,expanded.index+(e.key==='ArrowRight'?1:-1));
 }
 if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();toggle(expanded)}
});
const links=$$('nav a');
function syncNav(){
 const pos=window.innerHeight*.36;
 let i=0;for(const task of tasks)if(task.el.getBoundingClientRect().top<=pos)i=task.i;
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)i=2;
 links.forEach((a,k)=>{if(k===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
window.addEventListener('scroll',syncNav,{passive:true});
window.addEventListener('resize',syncNav);
syncNav();
const progress=$('.progress div');
function updateStory(){
 const t=tasks[1],vid=t.source;
 if(vid&&vid.duration)progress.style.transform='scaleX('+vid.currentTime/vid.duration+')';
 requestAnimationFrame(updateStory)
}
updateStory();
