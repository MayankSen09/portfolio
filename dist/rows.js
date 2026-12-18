(()=>{
  const row=document.querySelector('.project-grid');
  const prev=document.querySelector('#project-prev'),next=document.querySelector('#project-next');
  function update(){
    prev.disabled=row.scrollLeft<2;
    next.disabled=row.scrollLeft>=row.scrollWidth-row.clientWidth-2;
  }
  function move(d){
    const card=row.querySelector('.project:not([hidden])');
    if(!card)return;
    row.scrollBy({left:d*(card.getBoundingClientRect().width+parseFloat(getComputedStyle(row).columnGap)),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
  row.addEventListener('scroll',update,{passive:true});
  new ResizeObserver(update).observe(row);
  new MutationObserver(()=>{row.scrollLeft=0;update()}).observe(row,{subtree:true,attributes:true,attributeFilter:['hidden']});
  update();
})();
