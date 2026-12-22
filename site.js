'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const nav = $('#nav'), menu = $('.menu'), langButton = $('.language');
const dialog = $('dialog'), film = $('#film'), copied = $('#copied');
const bilingual = all('[data-zh]').map(node => [node,node.textContent]);
const title = document.title;
let chinese = false;
function language(zh){
  chinese=zh;
  document.documentElement.lang = zh?'zh-CN':'en';
  document.title = zh?'张永哲 · Yongzhe Zhang | 空间智能、计算机视觉与地理空间人工智能':title;
  for (const [node,en] of bilingual) node.textContent=zh?node.dataset.zh:en;
  for(const button of all('.poster')){
    const label=all('#'+button.dataset.clip+'-title span').map(el=>el.textContent).join(' / ');
    button.setAttribute('aria-label',(zh?'播放 ':'Play ')+label+' ('+button.querySelector('.duration').textContent+')');
  }
  $('h1 small').lang=zh?'en':'zh-CN';
  langButton.lang=zh?'en':'zh-CN';
  langButton.querySelector('span').textContent=zh?'English':'中文';
  langButton.setAttribute('aria-label',zh?'Switch to English':'切换到中文');
  nav.setAttribute('aria-label',zh?'页面导航':'Sections');
  menu.setAttribute('aria-label',zh?'菜单':'Menu');
  $('#close').setAttribute('aria-label',zh?'关闭':'Close');
  $('#copyEmail').title=zh?'复制邮箱':'Copy email';
  $('#copyEmail').setAttribute('aria-label',$('#copyEmail').title);
  copied.textContent='';
  highlight();
}
function setMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('shown',open);
}
menu.onclick=()=>setMenu(!nav.classList.contains('shown'));
document.addEventListener('click',event=>{if(!menu.contains(event.target))setMenu(false)});
document.addEventListener('keydown',event=>{if(event.key==='Escape' && nav.classList.contains('shown')){setMenu(false);menu.focus()}});
const sections=all('main section');
function highlight(){
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight-3;
  const here = atBottom ? sections[sections.length-1] : sections.filter(s=>s.getBoundingClientRect().top<=105).pop() || sections[0];
  for(const link of all('nav a')){
    if(link.hash==='#'+here.id)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',highlight,{passive:true});
window.addEventListener('resize',()=>{if(window.innerWidth>800)setMenu(false);highlight()});
langButton.onclick=()=>{
  language(!chinese);
  try{localStorage.setItem('language',chinese?'zh':'en')}catch{}
};
let pref='en';
try{pref=localStorage.getItem('language')||'en'}catch{}
language(pref==='zh');
let timer;
$('#copyEmail').onclick=async()=>{
  const anchor=$('.email a');
  clearTimeout(timer);
  try{
    await navigator.clipboard.writeText(anchor.textContent.trim());
    copied.textContent=chinese?'已复制':'Copied';
  }catch{
    const range=document.createRange(), selection=window.getSelection();
    range.selectNodeContents(anchor);
    selection.removeAllRanges();
    selection.addRange(range);
    const success=document.execCommand && document.execCommand('copy');
    copied.textContent=success?(chinese?'已复制':'Copied'):(chinese?'已选中，请手动复制':'Selected for manual copy');
  }
  timer=setTimeout(()=>copied.textContent='',2100);
};
for(const poster of all('.poster')){
  poster.onclick=()=>{
    const item=poster.closest('article');
    const path=''+poster.dataset.clip+'.mp4';
    $('#currentTitle').textContent=all('#'+poster.dataset.clip+'-title'+' span').map(el=>el.textContent).join(' / ');
    $('.caption').textContent=item.querySelector('p').textContent;
    film.setAttribute('aria-label',$('#currentTitle').textContent);
    film.poster=poster.querySelector('img').src;
    film.src=path;
    $('#direct').href=path;
    dialog.showModal();
    film.play().catch(()=>{ /* Native controls remain available when autoplay is disabled. */ });
  };
}
$('#close').onclick=()=>dialog.close();
dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const box=dialog.getBoundingClientRect();
  if(event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom)dialog.close();
});
dialog.addEventListener('close',()=>{
  film.pause();
  film.removeAttribute('src');
  film.load();
});
