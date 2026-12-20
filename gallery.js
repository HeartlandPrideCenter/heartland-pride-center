(() => {
  const items=[...document.querySelectorAll('.gallery-item')];
  const dlg=document.querySelector('#gallery-viewer');
  if(!dlg||!items.length)return;
  const photo=dlg.querySelector('img');
  const closeButton=dlg.querySelector('.gallery-close');
  let current=0, origin;
  function show(idx){
    current=(idx+items.length)%items.length;
    const img=items[current].querySelector('img');
    photo.src=img.currentSrc||img.src;
    photo.alt=img.alt;
  }
  items.forEach((item,idx)=>{
    const button=item.querySelector('.gallery-open');
    button.addEventListener('click',()=>{
      if(dlg.open)return;
      origin=button;
      show(idx);
      dlg.showModal();
      document.body.classList.add('gallery-viewing');
      closeButton.focus({preventScroll:true});
    });
  });
  dlg.querySelector('.gallery-prev').addEventListener('click',()=>show(current-1));
  dlg.querySelector('.gallery-next').addEventListener('click',()=>show(current+1));
  closeButton.addEventListener('click',()=>dlg.close());
  dlg.addEventListener('close',()=>{
    document.body.classList.remove('gallery-viewing');
    origin?.focus({preventScroll:true});
  });
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
  dlg.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'){e.preventDefault();show(current-1);}
    if(e.key==='ArrowRight'){e.preventDefault();show(current+1);}
  });
})();
