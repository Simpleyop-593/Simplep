
/* Navegación D-pad para Android TV / Google TV */
(() => {
  document.documentElement.classList.add('tv-mode');
  const selector = 'button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])';
  const visible = el => {
    if (!el || !el.isConnected) return false;
    const r=el.getBoundingClientRect(), st=getComputedStyle(el);
    return r.width>0 && r.height>0 && st.display!=='none' && st.visibility!=='hidden' && el.getAttribute('aria-hidden')!=='true';
  };
  const candidates = () => [...document.querySelectorAll(selector)].filter(visible);
  function focusFirst() {
    const list=candidates();
    const preferred=list.find(x=>x.matches('[autofocus]')) || list[0];
    if(preferred) preferred.focus({preventScroll:false});
  }
  function spatialMove(key) {
    const list=candidates(), current=document.activeElement;
    if(!list.length) return;
    if(!list.includes(current)) { focusFirst(); return; }
    const a=current.getBoundingClientRect(), ax=a.left+a.width/2, ay=a.top+a.height/2;
    let best=null, score=Infinity;
    for(const el of list) {
      if(el===current) continue;
      const r=el.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2;
      const dx=x-ax, dy=y-ay;
      let primary, secondary;
      if(key==='ArrowRight'){if(dx<=4)continue;primary=dx;secondary=Math.abs(dy);}
      if(key==='ArrowLeft'){if(dx>=-4)continue;primary=-dx;secondary=Math.abs(dy);}
      if(key==='ArrowDown'){if(dy<=4)continue;primary=dy;secondary=Math.abs(dx);}
      if(key==='ArrowUp'){if(dy>=-4)continue;primary=-dy;secondary=Math.abs(dx);}
      const value=primary + secondary*1.8 + (secondary>primary?secondary*.8:0);
      if(value<score){score=value;best=el;}
    }
    if(best){best.focus({preventScroll:true});best.scrollIntoView({block:'nearest',inline:'nearest'});}
  }
  const originalAndroidBack = window.handleAndroidBack;
  function back() {
    if(typeof originalAndroidBack==='function' && originalAndroidBack()) return true;
    const active=document.activeElement;
    const dialog=[...document.querySelectorAll('dialog[open]')].pop();
    if(dialog){dialog.close();return true;}
    const visibleId=['seriesPlayer','livePlayerScreen','moviePlayerScreen','movieDetail','seriesDetail','favoritesScreen','seriesScreen','liveScreen'];
    for(const id of visibleId){
      const el=document.getElementById(id); if(!el)continue;
      const st=getComputedStyle(el);
      const shown=el.classList.contains('active') || (st.display!=='none' && st.visibility!=='hidden');
      if(!shown)continue;
      const map={
        seriesPlayer:()=>document.getElementById('seriesPlayerClose')?.click(),
        livePlayerScreen:()=>document.getElementById('closeLivePlayer')?.click(),
        moviePlayerScreen:()=>document.getElementById('closeMoviePlayer')?.click(),
        movieDetail:()=>document.getElementById('closeDetail')?.click(),
        seriesDetail:()=>document.getElementById('seriesDetailBack')?.click(),
        favoritesScreen:()=>document.getElementById('favoritesBackButton')?.click(),
        seriesScreen:()=>document.getElementById('seriesBackButton')?.click(),
        liveScreen:()=>document.getElementById('liveBackButton')?.click()
      };
      map[id]?.(); return true;
    }
    return false;
  }
  document.addEventListener('keydown', e=>{
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
      const tag=document.activeElement?.tagName;
      if(tag==='INPUT' || tag==='TEXTAREA' || tag==='SELECT') {
        if(e.key==='ArrowLeft'||e.key==='ArrowRight') return;
      }
      e.preventDefault(); spatialMove(e.key); return;
    }
    if(e.key==='Enter' && document.activeElement && document.activeElement.tagName!=='BUTTON'){
      const el=document.activeElement;
      if(el.getAttribute('role')==='button'){e.preventDefault();el.click();}
    }
    if(e.key==='Escape'||e.key==='Backspace'||e.key==='BrowserBack'){
      if(back()){e.preventDefault();e.stopPropagation();}
    }
  },true);
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(b && !b.disabled && !b.hasAttribute('tabindex')) b.setAttribute('tabindex','0');
  },true);
  const observer=new MutationObserver(()=>{if(!visible(document.activeElement)) focusFirst();});
  observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class','hidden']});
  window.addEventListener('load',()=>setTimeout(focusFirst,250));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(focusFirst,100);});
  // Reemplaza la función Android Back para pantallas y reproductores.
  window.handleAndroidBack=function(){ return back(); };
})();
