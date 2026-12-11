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
// Each ladder tray serves four racks. Fibers peel off the tray at the rack roof.
const trayHeight = 120;
function overheadTray(rowY) {
  const tray = element('g', {'class':'overhead-tray'});
  layers.physical.push(tray);
  const height = trayHeight;
  const rail = '#d4ac38';
  for (const edge of [rowY-5,rowY+5]) {
    line([[-122,edge,height],[128,edge,height]],rail,1.3,tray);
    line([[-122,edge,height+4],[128,edge,height+4]],rail,1,tray);
  }
  for (let x=-122;x<=128;x+=8) {
    line([[x,rowY-5,height+4],[x,rowY-5,height],[x,rowY+5,height],[x,rowY+5,height+4]],rail,.85,tray);
  }
  // Individually routed pairs start and end at cable entries on opposing racks.
  for (const [left,right,lane] of [[-102,55,-2],[-48,109,2]]) {
    const y=rowY+lane;
    trace('physical',[[left-3,y+4,80.4],[left-3,y+4,height-6],[left-2,y+3,height-2],
      [left,y,height+1.5],[right,y,height+1.5],[right+2,y+2,height-1],[right+3,y+4,height-5],
      [right+3,y+4,80.4]],'#ffe449');
  }
}
const trayAssembly = element('g', {id:'tray-assembly'});
drawingParent = trayAssembly;
overheadTray(-50);
overheadTray(18);

drawingParent = site;
const logicalOverlay = element('g', {id:'logical-overlay'});
drawingParent = logicalOverlay;
for(const [x,y] of positions) {
  const sx=x<0?-75:79;
  const cx=x+20,cy=y+18;
  trace('fabric',[[cx,cy,81],[cx,cy,95],[cx,-22,95],[sx,-22,95],[sx,-22,110]],blue);
}
for(const x of [-96,58]) {
  box(x,-40,110,45,34,8,['#3b344d','#252032','#756e85']);
  for(let i=4;i<43;i+=5) line([[x+i,-6,113],[x+i+2,-6,113]],glow,1.3);
}
trace('fabric',[[-75,-22,118],[-75,-64,118],[79,-64,118],[79,-22,118]],blue);
for(const x of [-75,79]) trace('agent',[[x,-22,119],[x,-22,142],[0,-22,142],[0,-22,177]],glow);
const agentBox = element('g', {id:'agent-box'});
layers.agent.push(agentBox);
drawingParent = agentBox;
box(-23,-44,177,47,44,10,['#574978','#3a2f54','#b5a4de']);
box(-15,-36,187,31,28,2,['#2e283b','#2f2841','#2c253c']);
const [tx,ty]=project([0,-22,191]);
element('text',{x:tx,y:ty+3,'text-anchor':'middle',fill:glow,'font-family':'monospace','font-weight':'bold','font-size':12,transform:'rotate(24 '+tx+' '+ty+')'}).textContent='NEA';

drawingParent = scene;
label(615,52,[19,-23,186],'ENGINEERING AGENT','agent');
label(48,142,[-91,-18,117],'ROUTED FABRIC','fabric');
label(716,286,[102,22,trayHeight+1.5],'OVERHEAD FIBER','physical');
const captions={agent:'Routing and traffic telemetry feed NEA.',fabric:'Two switches connect the rack rows.',physical:'Single-mode fiber follows the overhead trays into each rack.'};
const compactDiagram = window.matchMedia('(max-width: 600px)');
function fitDiagram() {
  scene.setAttribute('viewBox', compactDiagram.matches ? '65 54 605 383' : '0 0 760 510');
}
compactDiagram.addEventListener('change', fitDiagram);
fitDiagram();

function selectMode(mode) {
  scene.dataset.activeLayer = mode;
  const physicalSelected = mode === 'physical';
  // Paint both tray runs over the switches at crossings in the physical view.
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
