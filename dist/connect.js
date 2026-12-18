/* Visitors never have to leave this site to save the contact.
   The only navigation off site happens on deliberate link clicks. */
(()=>{
  'use strict';
  const $=s=>document.querySelector(s);
  const sheet=$('#connect');
  if(typeof sheet.showModal==='function'){
    const qr=$('#scan-view'),links=$('.connect-links'),switcher=$('#toggle-code');
    function showCode(visible){
      qr.hidden=!visible;links.hidden=visible;
      switcher.setAttribute('aria-expanded',String(visible));
      switcher.querySelector('span').textContent=visible?'Back to links':'Scan QR';
      switcher.querySelector('use').setAttribute('href',visible?'#chat':'#qr-icon');
      sheet.scrollTop=0;
    }
    switcher.addEventListener('click',()=>showCode(qr.hidden));
    const openers=document.querySelectorAll('.connect-trigger');
    openers.forEach(el=>{
      el.hidden=false;
      el.addEventListener('click',e=>{
        if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
        e.preventDefault();
        showCode(el.id==='show-contact');
        sheet.showModal();
        sheet.scrollTop=0;
      });
    });
    $('#close-contact').addEventListener('click',()=>sheet.close());
    sheet.addEventListener('click',e=>{
      if(e.target!==sheet)return;
      const rect=sheet.getBoundingClientRect();
      if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)sheet.close();
    });
    let timer;
    const status=$('#copied');
    $('#contact-copy').addEventListener('click',async()=>{
      const address=$('#contact-address');
      clearTimeout(timer);
      try{
        await navigator.clipboard.writeText(address.textContent);
        status.textContent='Email copied';
      }catch{
        const selection=window.getSelection(),range=document.createRange();
        range.selectNodeContents(address);selection.removeAllRanges();selection.addRange(range);
        status.textContent='Email selected. Copy to save.';
      }
      timer=setTimeout(()=>status.textContent='',2500);
    });
    sheet.addEventListener('close',()=>{clearTimeout(timer);status.textContent=''});
  }


  const roll=$('#roll');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const step=()=>roll.querySelector('.moment').getBoundingClientRect().width+parseFloat(getComputedStyle(roll.querySelector('.strip')).columnGap);
  function update(){
    $('#photo-prev').disabled=roll.scrollLeft<2;
    $('#photo-next').disabled=roll.scrollLeft>=roll.scrollWidth-roll.clientWidth-2;
  }
  function move(direction){
    roll.scrollBy({left:direction*step(),behavior:reduced.matches?'instant':'smooth'});
  }
  $('#photo-prev').addEventListener('click',()=>move(-1));
  $('#photo-next').addEventListener('click',()=>move(1));
  roll.addEventListener('scroll',update,{passive:true});
  new ResizeObserver(update).observe(roll);
  update();
  let start=null,drag=false;
  roll.addEventListener('dragstart',e=>e.preventDefault());
  roll.addEventListener('pointerdown',e=>{
    drag=false;
    if(e.pointerType==='mouse'&&e.button===0)start={x:e.clientX,left:roll.scrollLeft};
  });
  roll.addEventListener('pointermove',e=>{
    if(!start||!(e.buttons&1))return;
    const delta=e.clientX-start.x;
    if(!drag&&Math.abs(delta)>6){drag=true;roll.setPointerCapture(e.pointerId)}
    if(drag)roll.scrollLeft=start.left-delta;
  });
  window.addEventListener('pointerup',()=>{start=null});
  window.addEventListener('pointercancel',()=>{start=null;drag=false});
  roll.addEventListener('click',e=>{if(drag&&e.detail){e.preventDefault();drag=false}},true);
})();
