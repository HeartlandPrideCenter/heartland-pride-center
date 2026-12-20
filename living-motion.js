(() => {
 const init = () => {
  const header = document.querySelector('.site-header');
  if (header) {
   const utilities=document.createElement('div'); utilities.className='site-utilities';
   utilities.innerHTML='<div class="help-shortcuts"><a href="resources.html#resource-finder">Find help</a><a href="crisis.html">Immediate support</a></div>'; header.after(utilities);
   if (!document.body.matches('.page-crisis,.page-privacy')) {
   const button = document.createElement('button');
   button.type = 'button'; button.className = 'motion-toggle';
   let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
   try { const stored=localStorage.getItem('hpc-motion'); if(stored) paused=stored === 'paused'; } catch {}
   const update = () => {
    document.body.classList.toggle('motion-paused',paused);
    button.textContent = paused ? 'Resume motion' : 'Pause motion';
    button.setAttribute('aria-pressed',String(paused));
   };
   button.addEventListener('click', () => {paused = !paused;try{localStorage.setItem('hpc-motion',paused?'paused':'playing')}catch{} update();});
   utilities.append(button);update();
   }
  }

 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
