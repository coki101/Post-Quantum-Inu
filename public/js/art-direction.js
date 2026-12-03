import {animateSurvivor} from './survivor-performance.js';

const imagePath = /^\/art\/(?:cinematic\/)?[a-zA-Z0-9_-]+\.(?:webp|png)$/;
const videoPath = /^\/art\/(?:cinematic\/)?[a-zA-Z0-9_-]+\.webm$/;

export function validateArtConfig(input) {
  const h = input?.hero;
  if (!h || !imagePath.test(h.desktop) || !imagePath.test(h.mobile)) return null;
  if (!['live', 'cinematic', 'performance'].includes(input.mode)) return null;
  if (input.mode === 'performance' && !imagePath.test(h.character)) return null;
  if ([h.desktopVideo, h.mobileVideo].some(path => path && !videoPath.test(path))) return null;
  return {mode: input.mode, hero: {
    desktop: h.desktop, mobile: h.mobile, character: h.character,
    desktopVideo: h.desktopVideo || null, mobileVideo: h.mobileVideo || null
  }};
}

export async function initializeArt(canvas, animate) {
  const stage = canvas.parentElement;
  const actor = stage.querySelector('.survivor-actor');
  let config;
  try {
    const response = await fetch('/config/art.json', {signal: AbortSignal.timeout(3500)});
    if (response.ok) config = validateArtConfig(await response.json());
  } catch { /* The HTML declares complete defaults, including the character. */ }

  if (actor && (!config || config.mode === 'performance')) {
    if (config) {
      stage.querySelector('source').srcset = config.hero.mobile;
      stage.querySelector('.lab-plate img').src = config.hero.desktop;
      actor.querySelector('img').src = config.hero.character;
    }
    return animateSurvivor(actor);
  }

  canvas.hidden = false;
  if (actor) actor.hidden = true;
  if (config?.mode !== 'cinematic') return animate(canvas, 'hero');
 const picture=stage.querySelector('.lab-plate'),image=picture.querySelector('img'),source=picture.querySelector('source');
 source.srcset=config.hero.mobile;image.src=config.hero.desktop;
 const small=matchMedia('(max-width:700px)');const reduced=matchMedia('(prefers-reduced-motion: reduce)');let film=null,paused=reduced.matches,fx=null;
 canvas.dataset.renderMode='cinematic';
 function updateFilm(){const path=small.matches?config.hero.mobileVideo:config.hero.desktopVideo;if(film){film.remove();film=null;}if(!path)return;film=document.createElement('video');film.className='hero-film';film.muted=true;film.loop=true;film.playsInline=true;film.preload='metadata';film.setAttribute('aria-hidden','true');film.src=path;const current=film;current.addEventListener('loadeddata',()=>{if(film===current)current.classList.add('ready');},{once:true});current.addEventListener('error',()=>{if(film===current)current.classList.remove('ready');});stage.insertBefore(film,canvas);if(!paused)film.play().catch(()=>{});}
 updateFilm();small.addEventListener('change',updateFilm);try{fx=animate(canvas,'effects');}catch(error){console.warn('Particle fallback:',error.message);}
 return {pause(value){paused=value;fx?.pause(value);if(film){if(value)film.pause();else film.play().catch(()=>{});}},destroy(){small.removeEventListener('change',updateFilm);film?.remove();fx?.destroy();}};
}
