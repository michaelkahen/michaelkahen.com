// Inline, decorative vector studies. All coordinates are local to each drawing.
const svg = (view, art, cls = '') => `<svg class="${cls}" aria-hidden="true" viewBox="${view}" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">${art}</svg>`;
const repeat = (count, draw) => Array.from({length:count}, (_, i) => draw(i)).join('');
const path = (d, attrs='') => `<path d="${d}" ${attrs}/>`;
const dot = (x, y, r, color='currentColor') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="none"/>`;
const cross = (x,y,s=5) => path(`M${x-s} ${y}h${s*2}m-${s} -${s}v${s*2}`);
function mark(style) {
  const mk = path('M3 26V6l10 12L23 6v20M25 17 37 6M26 16l12 10','stroke-width="4.4" stroke-linejoin="miter" stroke-linecap="square"');
  if(style === 'field') return svg('0 0 48 48',
    '<circle cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="15" stroke-dasharray="1 3"/>' +
    cross(24,24,23) + '<g transform="rotate(28 24 24)">' +
    path('M24 4 19 24H29Z','fill="#b85029" stroke="#b85029"')+path('M24 44 19 24H29Z','fill="currentColor"')+'</g>');
  if(style === 'gallery') return svg('0 0 48 48',repeat(6,i=>path('M24 3V45',`transform="rotate(${i*30} 24 24)" stroke-width="6.5" stroke-linecap="butt"`)));
  return svg('0 0 42 32',mk);
}

function processor() {
  const blue = '#194acc';
  const bg = '#fafbff';
  const slab = (y,r,h,face) => `<g transform="translate(220 ${y})">
    ${path(`M-${r} 0v${h}l${r} ${r/2} ${r} -${r/2}v-${h}`, 'fill="#dce7ff"')}
    ${path(`M0 ${r/2}v${h}l${r} -${r/2}v-${h}`, 'fill="#a6bffc"')}
    <g transform="matrix(1 .5 -1 .5 0 ${-r/2})">
      <rect width="${r}" height="${r}" fill="${bg}"/>${face}
    </g></g>`;
  const traces = repeat(4,side=>`<g transform="rotate(${side*90} 72 72)">` +
    repeat(17,i=>{
      const x=16+i*7, y=6+((i*7)%11);
      const end = 38+i*4.2;
      return path(`M${x} ${y}V${y+5}L${end} ${y+5+Math.abs(x-end)}V53`)+dot(x,y,1.9);
    })+'</g>');
  const squares = (n, step, size) => repeat(n*n,i=>`<rect x="${(i%n)*step}" y="${Math.floor(i/n)*step}" width="${size}" height="${size}" rx="1"/>`);
  const lines = repeat(4,i=>`<g transform="rotate(${90*i} 55 55)">` +
    repeat(22,j=>path(`M${12+j*4.05} 4v7`,'stroke-width="2"'))+'</g>');
  const die = `<rect width="76" height="76" fill="${blue}"/><g stroke="#ebf2ff">
    <rect width="68" height="68" x="4" y="4"/>
    <g transform="translate(8 8)">${squares(2,32,28)}</g>
    ${repeat(4,i=>`<g transform="translate(${11+i%2*32} ${11+Math.floor(i/2)*32})">
      ${repeat(6,j=>path(`M0 ${j*2.4}h22`,'opacity=".74"'))}
      <rect width="13" height="6" y="16"/><rect width="6" height="6" y="16" x="16"/></g>`)}
    </g>`;
  return svg('0 0 440 356',`
    <defs><pattern id="points" width="16" height="16" x="12" y="2" patternUnits="userSpaceOnUse">${dot(8,8,.8,'#c3ceea')}</pattern></defs>
    <rect width="440" height="356" fill="url(#points)" stroke="none"/>
    <g opacity=".65">${cross(36,42)}${cross(404,42)}${cross(36,314)}${cross(404,314)}</g>
    <g stroke-dasharray="4 5" opacity=".65">${path('M220 11V345M26 261 378 85M56 83 414 262M110 136V229M330 136V229M144 65V142M296 65V142')}</g>
    <g stroke-width="2.4">${repeat(2,i=>repeat(30,j=>path(`M${220+(i?1:-1)*(j*4.7+2)} ${310-j*2.35}v13`)))}</g>
    ${slab(228,144,10,traces)}
    ${slab(151,110,12, lines+'<rect x="15" y="15" width="80" height="80" fill="#e3ecff"/><g transform="translate(21 21)" stroke-width=".7">'+squares(9,7.7,6)+'</g>')}
    <g stroke-dasharray="3 4">${path('M220 104V190M144 65V157M296 65V157M110 152V227M330 152V227M220 216V296')}</g>
    ${slab(67,76,9,die)}
    ${path('M273 53 329 25h43M123 163l-39 -20H40M326 251l42 21h35')}
    ${dot(372,25,3)}${dot(40,143,3)}${dot(403,272,3)}
  `, 'processor');
}

function terrain() {
  // Topographic lines dissolve into the paper behind the type.
  const hill = (x,c,w) => Math.exp(-((x-c)**2)/(w*w));
  let contours = '';
  for (let side of [0,1]) {
    contours += `<g transform="${side ? 'translate(1500 0) scale(-1 1)' : ''}">`;
    for (let i=0; i<48; i++) {
      const t = i/47;
      let d = '';
      for(let x=-5; x<=595; x+=5) {
        const r = x+side*82;
        const y = 278 + t*185 - (1-t)*(
          114*hill(r,124-158*t,128) + 76*hill(r,280+36*t,94) +
          36*hill(r,400,100) + 40*Math.sin(.016*r + t*7) +
          13*Math.cos(.042*r + t*7) + 4*Math.sin(r*.109+t*3)
        ) - 81*t*hill(r,340-t*140,166) + 6*Math.cos(r*.02+t*8);
        d += (x<0?'M':'L')+x+' '+y.toFixed(1);
      }
      contours += path(d,`opacity="${i%5===0 ? .82 : .5}"`);
    }
    contours += '</g>';
  }
  return svg('0 0 1500 430',`<defs><linearGradient id="wash">
    <stop stop-color="#fff"/><stop offset=".21" stop-color="#fff"/>
    <stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/>
    <stop offset=".79" stop-color="#fff"/><stop offset="1" stop-color="#fff"/>
    </linearGradient><mask id="fade"><rect width="1500" height="430" fill="url(#wash)"/></mask></defs>
    <g mask="url(#fade)" stroke-width="1.1">${contours}</g>`, 'terrain');
}

function wave(){
  return svg('0 0 460 166',`<g opacity=".35">${path('M0 83H460','stroke-dasharray="1 6"')}</g>` + repeat(32,i => {
    let d = '';
    for(let x=0;x<=460;x+=2) {
      const y = 83 + 77 * Math.sin(Math.PI*x/460)**1.7 *
        Math.sin(x*.027+i*.075) * Math.cos(x*.008-i*.031);
      d += (x?'L':'M')+x+' '+y.toFixed(1);
    }
    return path(d, `stroke-width=".95" stroke="hsl(${19+i*.48} 98% ${58+i*.58}%)"`);
  }), 'wave');
}

function computer(){
  return svg('0 0 104 84',`
    <g stroke-width="2" stroke-linejoin="miter" shape-rendering="crispEdges">
    ${path('M22 7H73V10H76V51H72V55H22V51H19V10H22Z','fill="#d9cdff"')}
    ${path('M67 8V53H72V51H76V10H73V8Z','fill="#aa96e5"')}
    <rect x="25" y="14" width="36" height="26" fill="currentColor"/>
    ${path('M32 21l6 6-6 6M42 33h9','stroke="#eae1ff" stroke-width="3"')}
    ${path('M47 47h11M26 47h2')}
    <rect x="26" y="55" width="44" height="6" fill="#b8a7e7"/>
    ${path('M20 63H66L72 73V77H13V73Z','fill="#e2d7ff"')}
    ${path('M14 73H71M24 67h37M21 70h42','stroke-dasharray="3 3"')}
    ${path('M77 43h8v20h-4v5M77 69h10v7H77Z')}
    ${cross(88,16,5)}${cross(7,44,3)}${cross(96,34,2)}
    </g>`, 'computer');
}

function glyph(i) {
  const drawings = [
    'M8 19h32l3 23H5ZM17 23V13a7 7 0 1 1 14 0v10M12 36h7',
    'M4 14 24 4 44 14v21L24 45 4 35ZM4 14l20 10 20-10M24 24v21M14 9l20 10v8',
    'M5 38h38M15 38v-7H5l6-9H7L16 8l9 14h-4l6 9H16M30 29l4-6h-4l6-10 7 10h-4l5 8H32v7',
    'M9 9h30v30H9ZM16 16h16v16H16ZM15 4v5m9-5v5m9-5v5M15 39v5m9-5v5m9-5v5M4 15h5m-5 9h5m-5 9h5M39 15h5m-5 9h5m-5 9h5'
  ];
  return svg('0 0 48 48',path(drawings[i],'stroke-width="2.2"'));
}

function illustration(i,style) {
  if(style === 'draft') return glyph(i);
  const paper = '#fffef8', ink = '#191b20';
  const shape = (d,color) => path(d,`fill="${color}"`);
  const box = (x,y,w,h,r,color) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
  const store = () => `
    <g transform="rotate(-8 210 126)">
      ${box(106,50,219,155,10,ink)}
      ${box(100,43,219,155,10,paper)}
      ${path('M101 68H318')}
      ${dot(114,56,3)}${dot(125,56,3)}${dot(136,56,3)}
      ${path('M287 53h19m-19 6h19')}
      <g transform="translate(0 2) rotate(-5 204 126)">
      ${shape('M133 149q0-18 20-18l25-4q9-3 33-31l-3-9 12-2 17 15q9 5 22-5l8-4 9 58Z','#8ba6ff')}
      ${shape('M134 144q0-12 22-13l17 12ZM252 143l-2-22 20-12 6 35Z', paper)}
      ${shape('M133 142q47 6 89-3l51-3 4 6v11l-9 6h-115q-20-1-20-17Z',paper)}
      ${path('M137 151q48 6 92-3l47-2M185 121l14 9M192 114l14 9M199 107l14 9M206 100l14 9M227 131l14-15')}
      </g>
      ${box(117,172,85,6,3,ink)}${box(256,166,45,17,8,'#b1d5ff')}
    </g>
    <g stroke-width="3">
    ${shape('M292 143l55 26-23 6 12 24-14 7-12-24-15 15Z',ink)}
    ${shape('M287 139l55 26-23 6 12 24-14 7-12-24-15 15Z','#ffdb4e')}
    ${cross(73,108,9)}${cross(336,58,6)}</g>`;
  const orders = () => `
    ${shape('M124 77 218 32 308 77 216 122Z','#fff4cf')}
    ${shape('M124 77 216 122V221L124 174Z','#fffdf2')}
    ${shape('M308 77 216 122V221L308 174Z','#f2bb4a')}
    ${shape('M160 60 252 105v34l20-10V94L180 50Z',ink)}
    ${path('M137 158l24 12m-24-6 14 7M281 169l14-7m-10 0v-16l-5 9m10-4-5-5')}
    <g transform="rotate(-13 135 123)">
    ${box(69,88,116,77,5,ink)}
    ${box(65,83,116,77,5,paper)}
    ${repeat(25,j=>path(`M${77+j*3.85} 96v${j%6?37:45}`,`stroke-width="${1+(j*5%3)}"`))}
    ${path('M85 143h77','stroke-dasharray="2 4"')}
    </g>
    <circle cx="302" cy="90" r="33" fill="${ink}"/>
    <circle cx="298" cy="86" r="33" fill="#c6fa91"/>
    ${path('M282 86l11 11 21-24','stroke-width="6"')}
    ${cross(116,57,8)}${cross(340,151,6)}`;
  const biosphere = () => `
    <circle cx="210" cy="121" r="94" fill="#e3f8ff"/>
    <circle cx="247" cy="82" r="24" fill="#ffcc67"/>
    ${shape('M120 147Q165 82 225 146Q264 95 300 146A94 94 0 0 1 120 147Z','#7bb581')}
    ${shape('M136 178Q210 119 286 177A94 94 0 0 1 136 178Z','#cbf486')}
    ${shape('M207 154q58 10 12 23t15 35q-28 8-55-3-36-20 16-32t12-23Z','#6cbbff')}
    ${[ [175,80,1],[143,119,.63],[263,109,.83] ].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})">
      ${shape('M0 0l-24 39h12l-22 33h68L12 39h12Z','#388d63')}${path('M0 47v42')}</g>`).join('')}
    ${path('M198 89q5-5 10 1 5-9 11-6M162 67q5-4 10 0 6-8 11-6')}
    ${cross(97,83,8)}${cross(321,165,7)}${cross(316,59,4)}`;
  const cpu = () => `<g transform="rotate(-12 210 125)">
    ${repeat(4,k=>`<g transform="rotate(${k*90} 210 125)">${repeat(10,n=>box(149+n*13,29,6,26,2,paper))}</g>`)}
    ${box(139,54,150,150,10,ink)}${box(135,50,150,150,10,'#a18cec')}
    ${box(154,69,112,112,6,'#dcd1ff')}${box(163,78,94,94,4,paper)}
    ${repeat(4,k=>box(171+k%2*41,86+Math.floor(k/2)*41,37,37,2,k===1?'#ffe95f':'#b1a0ee'))}
    </g>${cross(96,79,7)}${cross(337,164,11)}`;
  return svg('0 0 420 250',`<g class="graphic-${i}" stroke-width="2.8">${[store,orders,biosphere,cpu][i]()}</g>`);
}
