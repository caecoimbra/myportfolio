// The picture is drawn in character space. Feet and knees are solved in stage
// space so a shoe can stay on its tread while the hips pass over it.
const ink = '#202034';
const skin = '#f5d7c3', shade = '#dfad9c', blush = '#eac0af';
const clamp = x => Math.max(0, Math.min(1,x));
const smooth = x => { const t = clamp(x); return t*t*(3-2*t); };
const mix = (a,b,t) => a+(b-a)*t;
const between = (a,b,t) => a.map((v,i)=>mix(v,b[i],t));
const at = (t,a,b) => smooth((t-a)/(b-a));
const platforms = [[99,237],[124,250],[149,263],[174,276]];

function shoePosition(t, side) {
  const lateral = side*8;
  let position = [platforms[0][0]+lateral, platforms[0][1]];
  const landings = side < 0 ? [[.29,.46,1],[.62,.80,3]] : [[.45,.63,2],[.80,.98,3]];
  for (const [start,end,index] of landings) {
    if (t <= start) break;
    const target = [platforms[index][0]+lateral, platforms[index][1]];
    if (t >= end) { position = target; continue; }
    const u = at(t,start,end);
    return [mix(position[0],target[0],u),mix(position[1],target[1],u)-Math.sin(u*Math.PI)*13];
  }
  return position;
}

// Two links of fixed length form a visible bend, even when seen at small scale.
function joint(a,b,upper,lower,direction) {
  const dx=b[0]-a[0], dy=b[1]-a[1], distance=Math.max(.001,Math.hypot(dx,dy));
  const reach=Math.min(upper+lower-.01,distance);
  const along=(upper*upper-lower*lower+reach*reach)/(2*reach);
  const bend=direction*Math.sqrt(Math.max(0,upper*upper-along*along));
  return [a[0]+(dx*along-dy*bend)/distance,a[1]+(dy*along+dx*bend)/distance];
}

export function mountAvatar(canvas) {
  const g=canvas.getContext('2d');
  if (!g) return null;
  let last, accent, width=0, height=0;
  const paths=new Map();
  function path(d,fill,edge=ink,weight=1.6) {
    if (!paths.has(d)) paths.set(d,new Path2D(d));
    const shape=paths.get(d);
    if (fill) {g.fillStyle=fill;g.fill(shape);}
    if (edge) {g.strokeStyle=edge;g.lineWidth=weight;g.stroke(shape);}
  }
  function ellipse(x,y,rx,ry,fill) {
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=fill;g.fill();
  }
  function link(a,b,size,color,highlight) {
    g.lineCap='round';
    function line(thickness,paint,offset=0) {
      g.beginPath();g.moveTo(a[0]+offset,a[1]);g.lineTo(b[0]+offset,b[1]);
      g.strokeStyle=paint;g.lineWidth=thickness;g.stroke();
    }
    line(size+3,ink);line(size,color);
    if(highlight) line(1,highlight,-size*.24);
  }
  function head(x,y,gazeX,gazeY,tilt) {
    g.save();g.translate(x,y);g.rotate(tilt);
    // The cropped hair follows the skull, with short grain above the faded temples.
    const cheek=g.createRadialGradient(-7,-15,1,4,-5,33);
    cheek.addColorStop(0,'#ffead9');cheek.addColorStop(.7,skin);cheek.addColorStop(1,'#e3b7a4');

    path('M-16 -6Q-23 -13 -25 -6Q-26 2 -17 6M20 -7Q29 -14 29 -6Q28 3 21 6',skin);
    path('M-22 -23Q-16 -34 3 -34Q22 -33 24 -20Q27 -8 23 4Q20 17 9 21Q-3 26 -15 16Q-25 9 -24 -3Z',cheek,ink,1.85);
    const buzz=g.createLinearGradient(-8,-37,4,-13);
    buzz.addColorStop(0,'#c9c5b6');buzz.addColorStop(.53,'#aea99b');buzz.addColorStop(1,'#d9c4b2');
    path('M-23 -10Q-25 -18 -22 -25C-19 -33 -10 -37 2 -37C13 -37 20 -32 23 -26Q26 -20 23 -11L21 -15L20 -22Q17 -27 13 -28C5 -31 -6 -30 -14 -27Q-19 -25 -20 -18L-21 -12Z',buzz,ink,1.45);
    path('M-18 -27l1.5 -1.8m3.8 -.5 1.6 -1.6m4 -1.6 1.4 -1.3m4.4 1.1 1.6 -1.4m4.8 .3 1.4 -1m4 2 1.3 -.7m4.2 2 .9 -.6',null,'#999689',.6);
    path('M-13 -29.3l1.5 -1.4m5.8 -2.2 1.5 -1m7.6 1.7 1.2 -.9m4 1.7 1 -.5',null,'#d9d5c7',.7);
    path('M-17 -16Q-12 -20 -6 -17M7 -17Q12 -21 18 -17',null,'#706a61',2.75);
    for (const s of [-1,1]) {
      const cx=s*12;
      ellipse(cx,-8.8,4.45,5.6,'#fff6e9');
      ellipse(cx+gazeX*1.25,-9+gazeY,3.55,4.8,'#56483e');
      ellipse(cx+gazeX*1.25,-9.4+gazeY,2.6,3.7,'#2f2b2c');
      ellipse(cx+gazeX*1.25-1,-11.4+gazeY,1.05,1.05,'#fffaf0');
    }
    path('M0 -10Q-1 -4 -3 -2Q0 0 3 -2',null,'#b97e71',1.2);
    path('M-7 6Q0 8 12 3Q6 14 0 12Q-4 11 -7 6Z','#fff7ee',ink,1.35);
    path('M-15 0l-3 2m7 -2 -3 2m29 -5 -3 2',null,'#d69787',.85);
    path('M-22 -12Q-13 -17 -3 -12Q0 -4 -6 0Q-17 5 -20 -4ZM4 -13Q11 -19 22 -15Q25 -7 19 -2Q8 3 5 -4ZM-3 -11Q0 -13 4 -12M-25 -11l4 1m43-4 4-3',null,'#393749',1.7);
    path('M-18 -12l5 -2m21 0 5 -2',null,'#fffdf4',1);
    path('M24 1q4 0 2 5q-3 4-5 0',null,'#dfe7e5',1.7);
    g.restore();
  }
  function leg(hip,foot,back) {
    const ankle=[foot[0],foot[1]-5];
    const k=joint(hip,ankle,29,28,-1);
    const cloth=back?'#34374b':'#494e63';
    link(hip,k,14,cloth);link(k,ankle,11,cloth,'#808599');
    g.save();g.translate(...k);
    path('M-4 -4l6 1 2 4m-7 0 4 1',null,'#777e91',1.1);
    g.restore();g.save();g.translate(...foot);
    path('M-6 -8Q0 -10 5 -6L11 -4Q15 -4 15 -1Q13 1 -6 0Z','#393b4d');
    path('M-6 -2Q3 0 14 -2',null,'#d2d0c9',1.7);
    path('M3 -6l3 2m0 -3 3 2',null,accent,1);g.restore();
  }
  function sleeveArm(shoulder,wrist,front,wave,raise=0) {
    const el=front ? between([27,-23],[36,-32],raise) : joint(shoulder,wrist,20,19,-1);
    link(shoulder,el,9.3,shade);link(el,wrist,8.2,skin);
    link(shoulder,between(shoulder,el,.51),14,front?'#394255':'#293044');
    g.save();g.translate(...el);path('M-2 -1q2 2 4 0',null,'#b8786c',1);g.restore();
    if (front) {
      g.save();g.translate(...el);g.rotate(Math.atan2(wrist[1]-el[1],wrist[0]-el[0]));
      path('M3 -2q5 5 8 0t6 0m-12 1 4 -3m1 4 3 -3',null,'#64606a',1.6);g.restore();
    }
    g.save();g.translate(...wrist);
    g.rotate(front?-.45+.48*wave:Math.PI-.35);
    path('M-4 2q-3 -2 -5 -6q-1 -3 1 -3l3 3 -1 -9q0 -3 2 -2l2 8 0 -10q1 -3 2 0l1 9 1 -8q1 -2 2 0l0 9 2 -5q2 -2 2 1L6 1Q2 7 -4 2Z',skin,ink,1.15);g.restore();
  }
  function paint(p,gx,gy) {
    if (!width||!height) return;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,width,height);
    const scale=Math.min(width,height)/320;
    g.setTransform(scale,0,0,scale,width/2,height/2);g.lineJoin='round';g.lineCap='round';
    const feet=[shoePosition(p,-1),shoePosition(p,1)];
    const center=between(feet[0],feet[1],.5);
    const sway=Math.sin(at(p,.29,.98)*Math.PI*3);
    const hip=[center[0]-1+sway*1.8,center[1]-55-2*sway*sway];
    const headCenter=[hip[0]-1,hip[1]-64];
    const reveal=at(p,.02,.30);
    const zoom=mix(3.45,1.20,reveal);
    const camera=between([headCenter[0],headCenter[1]-6],[140,173],reveal);
    g.scale(zoom,zoom);g.translate(-camera[0],-camera[1]);
    platforms.forEach(([x,y],i)=>{
      const grow=at(p,.13+i*.14,.24+i*.14);if(!grow)return;
      g.save();g.translate(x,y);g.scale(grow,grow);
      path('M-18 0l9 -6h29l-8 6z','#677284',ink,1);
      path('M-18 0h30v5h-29z','#303343',ink,1);
      path('M13 0l7 -6v5l-7 6z','#424a59',ink,1);
      path('M-15 2h9m2 0h3',null,accent,1.5);g.restore();
    });
    leg([hip[0]-5,hip[1]],feet[0],true);
    leg([hip[0]+5,hip[1]],feet[1],false);
    g.save();g.translate(...hip);
    const wave=at(p,.16,.43);const flutter=Math.sin(at(p,.36,.90)*Math.PI*4);
    sleeveArm([-13,-40],[-16+sway*3,-7],false,0);
    path('M-8 -51Q-4 -47 4 -50L14 -44L18 -28L12 -24L13 0Q1 4 -13 0L-12 -23L-18 -27L-16 -42Z','#303647');
    path('M-12 -32l1 24 6 3 -4 -12 2 -11m16 -10 4 11 -3 3',null,'#515a70',1.6);
    path('M-11 -3l18 1m-15 -3 4 0m-8 -33 4-3 7-1',null,'#718094',.8);
    path('M1 -37h6l2 2 -5 5h-4l4-5H1z',accent,null);
    path('M-10 -47l3 5 4 3 5 -1 4 -5',null,'#ccd4d8',1);
    head(0,-64,gx,gy,mix(-.10,.045,wave)+gx*.055);
    const wrist=between([6,-38],[40+flutter*4,-56],wave);
    sleeveArm([13,-41],wrist,true,flutter*wave,wave);
    g.restore();
  }
  function refresh() {
    if(last)paint(...last);
  }
  function resize() {
    const r=canvas.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,1.75,800/Math.max(r.width,r.height,1));
    width=Math.round(r.width*d);height=Math.round(r.height*d);
    if (width!==canvas.width||height!==canvas.height) {canvas.width=width;canvas.height=height;refresh();}
  }
  function recolor() {accent=getComputedStyle(canvas).getPropertyValue('--accent').trim()||'#edbb8e';refresh();}
  const sizes=new ResizeObserver(resize), themes=new MutationObserver(recolor);
  sizes.observe(canvas);themes.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  recolor();resize();canvas.dataset.avatarState='ready';
  return {update(p,x=0,y=0){if(last&&last[0]===p&&last[1]===x&&last[2]===y)return;last=[p,x,y];refresh();},
    destroy(){sizes.disconnect();themes.disconnect();last=null;paths.clear();delete canvas.dataset.avatarState;}};
}
