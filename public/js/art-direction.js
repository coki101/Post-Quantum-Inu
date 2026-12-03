/* A separately produced 4K scene/film can be integrated without touching the UI.
   In cinematic mode the WebGL canvas renders transparent particles only; it
   never paints the placeholder model over the approved artwork. */
const imagePath=/^\/art\/[a-zA-Z0-9_-]+\.(?:webp|png)$/;
const videoPath=/^\/art\/[a-zA-Z0-9_-]+\.webm$/;
export function validateArtConfig(input){
 const h=input?.hero;if(!h||!imagePath.test(h.desktop)||!imagePath.test(h.mobile))return null;
 if(input.mode!=='live'&&input.mode!=='cinematic')return null;
 if((h.desktopVideo&&!videoPath.test(h.desktopVideo))||(h.mobileVideo&&!videoPath.test(h.mobileVideo)))return null;
 return {mode:input.mode,hero:{desktop:h.desktop,mobile:h.mobile,desktopVideo:h.desktopVideo||null,mobileVideo:h.mobileVideo||null}};
}
export async function initializeArt(canvas,animate){
 let config=null;try{const r=await fetch('/config/art.json',{signal:AbortSignal.timeout(3500)});if(r.ok)config=validateArtConfig(await r.json());}catch{}
 if(config?.mode!=='cinematic')return animate(canvas,'hero');
 const stage=canvas.parentElement,picture=stage.querySelector('picture'),image=picture.querySelector('img'),source=picture.querySelector('source');
 source.srcset=config.hero.mobile;image.src=config.hero.desktop;
 const small=matchMedia('(max-width:700px)');const reduced=matchMedia('(prefers-reduced-motion: reduce)');let film=null,paused=reduced.matches,fx=null;
 canvas.dataset.renderMode='cinematic';
 function updateFilm(){const path=small.matches?config.hero.mobileVideo:config.hero.desktopVideo;if(film){film.remove();film=null;}if(!path)return;film=document.createElement('video');film.className='hero-film';film.muted=true;film.loop=true;film.playsInline=true;film.preload='metadata';film.setAttribute('aria-hidden','true');film.src=path;const current=film;current.addEventListener('loadeddata',()=>{if(film===current)current.classList.add('ready');},{once:true});current.addEventListener('error',()=>{if(film===current)current.classList.remove('ready');});stage.insertBefore(film,canvas);if(!paused)film.play().catch(()=>{});}
 updateFilm();small.addEventListener('change',updateFilm);try{fx=animate(canvas,'effects');}catch(error){console.warn('Particle fallback:',error.message);}
 return {pause(value){paused=value;fx?.pause(value);if(film){if(value)film.pause();else film.play().catch(()=>{});}},destroy(){small.removeEventListener('change',updateFilm);film?.remove();fx?.destroy();}};
}
