const scene = document.querySelector('#scene');
const ns = 'http://www.w3.org/2000/svg';
let drawingParent = scene;
function element(tag, attributes, parent = drawingParent) {
  const item = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attributes)) item.setAttribute(key, value);
  parent.appendChild(item);
  return item;
}
function project([x,y,z]) { return [367 + (x-y)*1.02, 279 + (x+y)*0.46-z]; }
function points(vertices) { return vertices.map(v => project(v).join(',')).join(' '); }
function line(vertices, color, width=1, parent=drawingParent) {
  return element('polyline',{points:points(vertices),fill:'none',stroke:color,'stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round'},parent);
}
function face(vertices, fill, stroke='#605972') {
  return element('polygon',{points:points(vertices),fill,stroke,'stroke-width':0.8,'stroke-linejoin':'round'});
}
function box(x,y,z,w,d,h,colors) {
  const top=z+h;
  face([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,top],[x,y+d,top]],colors[0]);
  face([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,top],[x+w,y,top]],colors[1]);
  face([[x,y,top],[x+w,y,top],[x+w,y+d,top],[x,y+d,top]],colors[2]);
}
const glow = '#c7b2ff', blue = '#85d5da';
const layers = {agent:[], fabric:[], physical:[]};
function trace(mode,vertices,color) {
  const group=element('g',{'data-trace':mode});
  line(vertices,color,7,group).setAttribute('opacity','.12');
  line(vertices,color,1.8,group);
  const marker=line(vertices,mode==='physical' ? '#fff29b' : '#f4f0fe',2.6,group);
  marker.setAttribute('pathLength','100');
  marker.setAttribute('stroke-dasharray','6 200');
  marker.setAttribute('class','travel');
  layers[mode].push(group);
}
function rack(x,y) {
  box(x-2,y-2,4,43,43,4,['#262230','#14111c','#514c5e']);
  box(x,y,8,39,39,72,['#282432','#1d1927','#676371']);
  for(let z=12;z<76;z+=6) {
    line([[x+3,y+39,z],[x+36,y+39,z]],'#8a8694',.85);
    line([[x+5,y+39,z+2],[x+17,y+39,z+2]],'#0d0b11',2);
    line([[x+30,y+39,z+2],[x+32,y+39,z+2]],glow,1.2);
  }
  for(let t=5;t<35;t+=4) line([[x+39,y+t,13],[x+39,y+t,73]],'#3c3747',.8);
  for(let t=5;t<35;t+=4) line([[x+t,y+6,80.3],[x+t,y+31,80.3]],'#3c364a',1);
}
const layerLabels = {};
function label(x,y,target,text,mode) {
  const [tx,ty]=project(target);
  const right=x>tx;
  const g=element('g',{class:'callout'});
  element('polyline',{points:[[tx,ty],[tx+(right?20:-20),y+9],[x,y+9]].map(p=>p.join(',')).join(' '),fill:'none',stroke:'#a49db6','stroke-width':1},g);
  element('circle',{cx:tx,cy:ty,r:2.5,fill:glow},g);
  element('text',{x,y,fill:'#e0dcea','font-size':14,'font-family':'monospace','text-anchor':right?'end':'start'},g).textContent=text;
  layerLabels[mode] = g;
}
const site = element('g', {id:'site-model'}, scene);
drawingParent = site;
// Three exposed strata represent cabling, forwarding and the operator's view.
box(-151,-123,-17,303,248,14,['#282432','#1a1524','#2f2a3a']);
for(let x=-144;x<150;x+=13) line([[x,-120,-2],[x,122,-2]],'#4e4959',.55);
for(let y=-119;y<122;y+=13) line([[-148,y,-2],[149,y,-2]],'#4e4959',.55);

const positions=[[-122,-68],[-68,-68],[-122,0],[-68,0],[35,-68],[89,-68],[35,0],[89,0]];
positions.sort((a,b)=>a[0]+a[1]-b[0]-b[1]).forEach(([x,y])=>rack(x,y));
// One switch per rack pair. Both views use the same unordered pairs.
const switches = [[-75,-50],[79,-50],[-75,18],[79,18]];
const links = switches.flatMap((a,i)=>switches.slice(i+1).map(b=>[a,b]));
const trayHeight = 132;
const trayAssembly = element('g', {id:'tray-assembly'});
drawingParent = trayAssembly;
function overheadTray(start,end,fixed,cross=false) {
  const tray = element('g', {class:'overhead-tray'});
  layers.physical.push(tray);
  const point = (t,d) => cross ? [fixed+d,t,trayHeight] : [t,fixed+d,trayHeight];
  for(const d of [-5,5]) line([point(start,d),point(end,d)],'#d4ac38',1,tray);
  for(let t=start;t<=end;t+=8) line([point(t,-5),point(t,5)],'#d4ac38',.8,tray);
}
for(const y of [-50,18]) overheadTray(-110,117,y);
for(const x of [-75,2,79]) overheadTray(-50,18,x,true);
const fiber='#ffe449';
const h=trayHeight+1.5;
for(const [[x,y],[u,v]] of links) {
  // Diagonal links share the middle tray in separate lanes.
  const diagonal=x!==u && y!==v;
  const lane=diagonal ? Math.sign(u-x)*3 : 0;
  const bends=diagonal ? [[2+lane,y+lane,h],[2+lane,v+lane,h]] : [];
  trace('physical',[[x,y,118],[x,y+lane,h],...bends,[u,v+lane,h],[u,v,118]],fiber);
}
const logicalOverlay = element('g', {id:'logical-overlay'},site);
drawingParent = logicalOverlay;
for(const [x,y] of switches) {
  for(const dx of [-27,27]) {
    const rackTop=[x+dx,y,81];
    trace('fabric',[rackTop,[x+dx,y,96],[x+dx/2,y,110]],blue);
    drawingParent=trayAssembly;
    trace('physical',[rackTop,[x+dx,y-3,h],[x+dx/2,y-3,h],[x+dx/2,y,118]],fiber);
    drawingParent=logicalOverlay;
  }
}
for(const [[x,y],[u,v]] of links) {
  trace('fabric',[[x,y,118],[u,v,118]],blue);
}
for(const [x,y] of switches) {
  box(x-17,y-11,110,34,22,8,['#3b344d','#252032','#756e85']);
  for(let i=-13;i<=13;i+=5) line([[x+i,y+11,113],[x+i+2,y+11,113]],blue,1.3);
  trace('agent',[[x,y,119],[x,y,137],[0,-22,146],[0,-22,177]],glow);
}
const [ax,ay] = project([0,-22,177]);
const brain = element('g',{transform:'translate('+ax+' '+(ay-18)+')'});
layers.agent.push(brain);
const halo = element('radialGradient',{id:'nea-halo'},brain);
element('stop',{offset:0,'stop-color':'#976aff','stop-opacity':.55},halo);
element('stop',{offset:1,'stop-color':'#976aff','stop-opacity':0},halo);
element('circle',{r:50,fill:'url(#nea-halo)'},brain);
element('ellipse',{cy:24,rx:23,ry:5,stroke:glow,opacity:.5,fill:'none'},brain);
for(const side of [-1,1]) {
  const half = element('g',{transform:'scale('+side+' 1)'},brain);
  element('path',{d:'M2 -17 Q7 -29 18 -21 Q29 -21 30 -11 Q40 -5 34 5 Q35 14 25 15 Q17 25 8 17 L2 10Z',fill:'#352857',stroke:glow,'stroke-width':1.6},half);
  element('path',{d:'M2 -17 L15 -11 18 -21 M15 -11 L30 -11 24 1 34 5 M24 1 L15 -11 7 -3 24 1 25 15 14 10 24 1 M7 -3 L14 10 8 17 M2 10 L14 10',fill:'none',stroke:'#aa8be8','stroke-width':1.15},half);
  for(const [cx,cy] of [[15,-11],[24,1],[14,10],[7,-3],[30,-11],[25,15]]) {
    element('circle',{cx,cy,r:2.4,fill:cy===1?blue:'#f4ecff'},half);
  }
}
element('path',{d:'M0 -7 L5 0 0 9 -5 0Z',fill:'#fff'},brain);

drawingParent = scene;
label(655,52,[30,-22,192],'NEA · ENGINEERING AGENT','agent');
label(48,142,[-91,18,117],'ROUTED FABRIC','fabric');
label(716,286,[102,22,trayHeight+1.5],'OVERHEAD FIBER','physical');
const captions={agent:'Routing and traffic telemetry feed NEA.',fabric:'Each switch connects directly to the other three.',physical:'Six fiber links form the mesh above eight racks.'};
const compactDiagram = window.matchMedia('(max-width: 600px)');
function fitDiagram() {
  scene.setAttribute('viewBox', compactDiagram.matches ? '65 32 605 405' : '0 0 760 510');
}
compactDiagram.addEventListener('change', fitDiagram);
fitDiagram();

function selectMode(mode) {
  const physicalSelected = mode === 'physical';
  // Paint the trays over the switches at crossings in the physical view.
  site.insertBefore(trayAssembly, physicalSelected ? logicalOverlay.nextSibling : logicalOverlay);
  logicalOverlay.setAttribute('opacity', physicalSelected ? '.62' : '1');
  for(const [name,items] of Object.entries(layers)) {
    layerLabels[name].setAttribute('opacity', name === mode ? '1' : '.32');
    for(const item of items) item.setAttribute('opacity',name===mode?'1':physicalSelected?'.75':'.32');
  }
  for(const button of document.querySelectorAll('[data-mode]')) button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
  document.querySelector('#caption').textContent=captions[mode];
}
for(const button of document.querySelectorAll('[data-mode]')) button.addEventListener('click',()=>selectMode(button.dataset.mode));
selectMode('agent');

scene.querySelectorAll('.travel').forEach((marker, index) => {
  marker.style.animationDelay = -(index * 1.15 % 3) + 's';
});
const motion = document.querySelector('#motion');
let inView = !('IntersectionObserver' in window);
let paused = false;
function updateMotion() {
  scene.classList.toggle('running', inView && !document.hidden && !paused);
}
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updateMotion();
  }).observe(scene);
}
document.addEventListener('visibilitychange', updateMotion);
motion.addEventListener('click', () => {
  paused = !paused;
  motion.textContent = paused ? '▶' : 'Ⅱ';
  motion.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation');
  updateMotion();
});
updateMotion();

const caseButtons = document.querySelectorAll('[data-case]');
for (const button of caseButtons) {
  button.addEventListener('click', () => {
    for (const choice of caseButtons) {
      const selected = choice === button;
      choice.setAttribute('aria-pressed', String(selected));
      const panel = document.getElementById(choice.getAttribute('aria-controls'));
      panel.setAttribute('aria-hidden', String(!selected));
      panel.inert = !selected;
    }
  });
}
