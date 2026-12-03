(() => {
  'use strict';
  const ORIGIN='https://warehouse.yimmyogya.my.id';
  const BRIDGE='warehouse-dds3.pages.v1';
  const frame=document.getElementById('warehouse-frame');
  const status=document.getElementById('portal-status');
  const loading=document.getElementById('portal-loading');
  const fallback=document.getElementById('portal-fallback');
  const note=document.getElementById('portal-message');
  const direct=document.getElementById('direct-link');
  function showFallback(message,allowDirect){
    loading.hidden=true;
    direct.hidden=!allowDirect;
    fallback.hidden=false;
    note.textContent=message;
  }
  function getDeployment(value){
    try{
      const url=new URL(value);
      const webApp=/^\/(?:macros|a\/macros\/[a-z0-9.-]+)\/s\/[A-Za-z0-9_-]+\/exec\/?$/;
      if(url.origin!=='https://script.google.com'||url.username||url.password||url.search||url.hash||!webApp.test(url.pathname))return null;
      url.pathname=url.pathname.replace(/\/$/,'');return url;
    }catch(e){return null;}
  }
  function belongsToFrame(source){
    // Apps Script may put its HTML Service document in another iframe.
    for(let depth=0,w=source;w&&depth<6;depth++){
      if(w===frame.contentWindow)return true;
      if(w===window)return false;
      try{if(w.parent===w)return false;w=w.parent;}catch(e){return false;}
    }
    return false;
  }
  if(window.top!==window){showFallback('Buka alamat portal Warehouse di tab utama untuk melanjutkan.');return;}
  const url=getDeployment(window.WAREHOUSE_EXEC_URL);
  if(!url){showFallback('Portal sedang disiapkan. Hubungi pengelola Warehouse untuk akses dashboard.');return;}
  direct.href=url.href;
  if(location.origin!==ORIGIN){showFallback('Dashboard tertanam tersedia di warehouse.yimmyogya.my.id. Anda bisa membuka Apps Script dari sini.',true);return;}
  if(!window.crypto||!window.crypto.getRandomValues){showFallback('Koneksi portal belum siap. Buka dashboard langsung di Apps Script.',true);return;}
  const channel=Array.from(crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,'0')).join('');
  const appOrigin=/^https:\/\/(?:script\.google\.com|script\.googleusercontent\.com|[a-z0-9-]+-script\.googleusercontent\.com)$/;
  const granted=new WeakSet();
  let timeout;
  window.addEventListener('message',event=>{
    const data=event.data;
    if(!data||data.bridge!==BRIDGE||data.channel!==channel||!appOrigin.test(event.origin)||!belongsToFrame(event.source))return;
    if(data.type==='hello'){
      granted.add(event.source);
      event.source.postMessage({bridge:BRIDGE,type:'grant',channel},event.origin);
    }else if(data.type==='ready'&&granted.has(event.source)){
      clearTimeout(timeout);status.hidden=true;frame.hidden=false;
      frame.removeAttribute('aria-hidden');frame.removeAttribute('tabindex');
    }
  });
  loading.hidden=false;
  timeout=setTimeout(()=>showFallback('Dashboard belum tampil. Anda bisa melanjutkan lewat Apps Script.',true),12000);
  url.searchParams.set('whPagesChannel',channel);
  frame.src=url.href;
})();
