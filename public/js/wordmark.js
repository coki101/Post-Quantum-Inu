/* Original, code-drawn display lettering. No font files or mockup pixels.
   Normal accessible heading text remains in the DOM; the SVG is decorative. */
const glyphs={
 A:'M0 64V15L15 0H63L78 15V64H64V40H14V64ZM14 27H64V20L57 13H21L14 20Z',
 B:'M0 0H62L76 13V25L67 31L78 40V51L65 64H0ZM14 13V25H55L62 21V17L56 13ZM14 38V51H58L64 47V43L58 38Z',
 C:'M14 0H77V13H21L14 20V44L21 51H77V64H14L0 50V14Z',
 D:'M0 0H60L78 16V48L60 64H0ZM14 13V51H54L64 42V22L54 13Z',
 E:'M0 0H75V13H14V25H65V38H14V51H75V64H0Z',
 F:'M0 0H75V13H14V25H65V38H14V64H0Z',
 G:'M14 0H76V13H21L14 20V44L21 51H63V38H44V25H77V64H14L0 50V14Z',
 H:'M0 0H14V25H64V0H78V64H64V38H14V64H0Z',
 I:'M0 0H22V13H18V51H22V64H0V51H4V13H0Z',
 J:'M64 0H78V50L64 64H13L0 51V40H14V44L20 51H57L64 44Z',
 K:'M0 0H14V25H27L57 0H77L39 31L79 64H58L27 38H14V64H0Z',
 L:'M0 0H14V51H75V64H0Z',
 M:'M0 64V0H16L43 28L70 0H86V64H72V20L43 49L14 20V64Z',
 N:'M0 64V0H15L64 43V0H78V64H63L14 21V64Z',
 O:'M14 0H64L78 14V50L64 64H14L0 50V14ZM21 13L14 20V44L21 51H57L64 44V20L57 13Z',
 P:'M0 0H64L78 14V28L64 41H14V64H0ZM14 13V28H57L64 23V19L57 13Z',
 Q:'M14 0H64L78 14V49L71 56L82 64H63L58 60L54 64H14L0 50V14ZM21 13L14 20V44L21 51H44L35 43H53L60 48L64 44V20L57 13Z',
 R:'M0 0H64L78 14V28L65 40L80 64H62L47 41H14V64H0ZM14 13V28H57L64 23V19L57 13Z',
 S:'M14 0H76V13H21L14 19V23L20 25H64L78 38V50L64 64H0V51H57L64 44V41L58 38H14L0 25V14Z',
 T:'M0 0H80V13H47V64H33V13H0Z',
 U:'M0 0H14V44L21 51H57L64 44V0H78V50L64 64H14L0 50Z',
 V:'M0 0H16L39 46L62 0H78L47 64H31Z',
 W:'M0 0H15L26 43L44 0H56L74 43L85 0H100L82 64H66L50 24L34 64H18Z',
 X:'M0 0H18L39 22L60 0H78L48 31L79 64H61L39 41L17 64H0L30 31Z',
 Y:'M0 0H18L39 24L60 0H78L46 37V64H32V37Z',
 Z:'M0 0H77V12L22 51H77V64H0V52L55 13H0Z'
};
const widths={I:22,M:86,W:100,Q:82,T:80,R:80,X:79};
const NS='http://www.w3.org/2000/svg';
export function letterGeometry(text){let x=0;const paths=[];for(const c of text.toUpperCase()){if(c===' '){x+=34;continue;}if(!glyphs[c])return null;paths.push({d:glyphs[c],x});x+=(widths[c]||78)+8;}return {paths,width:Math.max(1,x-8)};}
export function drawWordmark(text){const g=letterGeometry(text);if(!g)return null;const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox',`0 0 ${g.width} 64`);svg.setAttribute('width',String(g.width));svg.setAttribute('height','64');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.classList.add('pq-lettering');for(const {d,x} of g.paths){const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('transform',`translate(${x} 0)`);p.setAttribute('fill-rule','evenodd');p.setAttribute('fill','currentColor');svg.append(p);}return svg;}
// Enhance only explicitly authored labels. The original HTML is the fallback.
export function enhanceWordmarks(root=document){for(const node of root.querySelectorAll('[data-wordmark]')){const svg=drawWordmark(node.textContent.trim());if(!svg)continue;const label=document.createElement('span');label.className='pq-accessible-label';label.textContent=node.textContent;node.replaceChildren(label,svg);node.classList.add('pq-enhanced');}}
