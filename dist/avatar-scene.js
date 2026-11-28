// Coordinates are in metres; +Y is up and +Z faces the visitor.
const TAU = 2 * Math.PI;
const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => { const k = clamp(t); return k * k * (3 - 2 * k); };
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const times = (v, k) => v.map(n => n * k);
const unit = v => times(v, 1 / (Math.hypot(...v) || 1));
const cross = ([a, b, c], [x, y, z]) => [b*z-c*y, c*x-a*z, a*y-b*x];

const skin = '#c78f71', skinLight = '#d49e83', lips = '#a66258';
const hair = '#382a28', knit = '#252933', darkDenim = '#333d48';
const silver = '#c1c8cb', ivory = '#e8ded2', accent = '@theme';
const rgb = hex => [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);

// Bake each rigid bone into one batch. The articulated pose only changes the
// model matrices; the GPU receives the geometry once, including the glasses.
function sculpt() {
  const vertices = [];
  let paint = [1, 1, 1, 0];
  function material(color) {
    paint = color === accent ? [1, 1, 1, 1] : [...rgb(color), 0];
  }
  function triangle(a, b, c) {
    const normal = unit(cross(sub(b, a), sub(c, a)));
    for (const p of [a,b,c]) vertices.push(...p, ...normal, ...paint);
  }
  function surface(rings, color, smooth = true) {
    material(color);
    const normals = smooth && rings.map((ring,r) => ring.map((_,i) => {
      const lo = Math.max(0,r-1), hi = Math.min(rings.length-1,r+1);
      const adjacent = r === 0 ? rings[hi] : r === rings.length-1 ? rings[lo] : ring;
      const tangent = sub(adjacent[(i+1)%ring.length],adjacent[(i+ring.length-1)%ring.length]);
      return unit(cross(tangent,sub(rings[hi][i], rings[lo][i])));
    }));
    function vertex(row, index) { vertices.push(...rings[row][index], ...normals[row][index], ...paint); }
    for (let r = 1; r < rings.length; r++) {
      const a = rings[r-1], b = rings[r];
      for (let i = 0; i < a.length; i++) {
        const j = (i+1) % a.length;
        if (smooth) {
          vertex(r-1,i); vertex(r-1,j); vertex(r,i);
          vertex(r-1,j); vertex(r,j); vertex(r,i);
        } else {
          triangle(a[i], a[j], b[i]); triangle(a[j], b[j], b[i]);
        }
      }
    }
  }
  // Rings run clockwise when seen from above, with their first point in front.
  function loft(rows, color, sides = 20) {
    surface(rows.map(([y, rx, rz, z = 0, x = 0]) =>
      Array.from({length:sides}, (_, i) => {
        const angle = TAU*i/sides;
        return [x + rx*Math.sin(angle), y, z + rz*Math.cos(angle)];
      })), color);
  }
  function oval([x,y,z], [rx,ry,rz], color, sides = 16, rings = 8) {
    loft(Array.from({length:rings+1}, (_, i) => {
      const lat = Math.PI*i/rings - Math.PI/2;
      return [y + ry*Math.sin(lat), rx*Math.cos(lat), rz*Math.cos(lat), z, x];
    }), color, sides);
  }
  function tube(points, radius, color, sides = 6) {
    const rings = points.map((p, i) => {
      const tangent = unit(sub(points[Math.min(i+1, points.length-1)], points[Math.max(0,i-1)]));
      const ref = Math.abs(tangent[2]) > .94 ? [0,1,0] : [0,0,1];
      const a = unit(cross(tangent, ref)), b = cross(a, tangent);
      return Array.from({length:sides}, (_, j) => add(p, add(times(a,radius*Math.sin(TAU*j/sides)),times(b,radius*Math.cos(TAU*j/sides)))));
    });
    surface(rings, color);
  }
  const meshes = {};
  function part(name, draw) {
    const start = vertices.length / 10;
    draw();
    meshes[name] = {start, count:vertices.length / 10 - start};
  }

  part('body', () => {
    loft([[.83,.14,.098],[.88,.182,.112],[1.01,.177,.105],[1.19,.193,.116],[1.32,.216,.123],
      [1.4,.207,.104],[1.447,.152,.084],[1.465,.092,.077]], knit, 24);
    loft([[1.43,.081,.069],[1.465,.07,.065],[1.54,.061,.059],[1.56,.066,.062]], skin);
    loft([[1.443,.102,.08],[1.452,.103,.081],[1.469,.086,.071]], '#343842');
    for (const s of [-1,1]) oval([s*.179,1.383,-.002],[.06,.063,.069],knit);
    tube([[-.084,1.455,.021],[-.076,1.439,.066],[-.045,1.417,.094],[0,1.397,.109],
      [.047,1.419,.094],[.078,1.440,.066],[.084,1.455,.017]], .0032, silver);
    loft([[.749,.134,.086],[.81,.177,.106],[.872,.181,.103],[.9,.166,.099]], darkDenim);
  });
  part('head', () => {
    // The jaw, cheeks, temples and forehead have distinct profiles and depth.
    loft([[.008,.04,.052,.015],[.02,.064,.079,.018],[.047,.084,.089,.019],
      [.079,.098,.097,.013],[.12,.107,.105,.009],[.159,.106,.109,.004],
      [.207,.107,.108],[.25,.098,.098,-.004],[.281,.071,.074,-.006],[.302,0,0,-.007]], skin, 32);
    for (const s of [-1,1]) {
      oval([s*.106,.123,-.001],[.019,.035,.013], skinLight);
      oval([s*.115,.125,.009],[.006,.019,.005], '#a97565', 12);
      oval([s*.047,.14,.101],[.024,.008,.009], ivory, 16);
      tube([[s*.02,.164,.108],[s*.038,.169,.107],[s*.059,.169,.098],[s*.078,.162,.088]],.0041,hair);
      const hoop = Array.from({length:17}, (_,i) => [s*(.112+.008*Math.cos(TAU*i/16)), .097+.012*Math.sin(TAU*i/16),.012]);
      tube(hoop,.0019,silver);
    }
    loft([[.095,.012,.006,.118],[.10,.02,.013,.119],[.109,.016,.018,.121],
      [.131,.011,.012,.111],[.158,.009,.005,.107]],skinLight,16);
    // A tapering smile follows the curve of the cheeks.
    function smileBand(yTop,yBottom,color) {
      material(color);
      const column=i=>{
        const t=i/10, edge=t*t, width=1-edge;
        const x=t*.042, z=.119-.010*edge;
        return [[x,.072+.010*edge+yBottom*width,z],[x,.072+.010*edge+yTop*width,z]];
      };
      for (let i=-10;i<10;i++) {
        const [a,b]=column(i),[c,d]=column(i+1);
        triangle(a,c,b);triangle(c,d,b);
      }
    }
    smileBand(.009,.006,lips);smileBand(.006,-.004,ivory);
    smileBand(-.004,-.007,'#78463f');smileBand(-.007,-.010,lips);
    // Close-cropped sides and a small swept forelock. The low back hairline
    // belongs to the same cap, so turning the head never reveals a seam.
    const hairProfile = [[0,1],[.28,1.01],[.58,.95],[.79,.82],[.92,.65],[.98,.40],[1,0]];
    function hairPoint(angle, t, radius) {
      const front = (1 + Math.cos(angle)) / 2;
      const edge = .121 + .122*front**1.8 + .008*Math.sin(angle)*front;
      return [.115*radius*Math.sin(angle)-.006*t, mix(edge,.304+.003*front,t),
        -.004+.119*radius*Math.cos(angle)+.006*t*front];
    }
    const cap = hairProfile.map(([t,r]) =>
      Array.from({length:36}, (_,i) => hairPoint(TAU*i/36,t,r)));
    surface(cap,hair);
    for (let k = 0; k < 8; k++) {
      const parting = -.91 + .23*k;
      const strand = hairProfile.slice(0,-1).map(([t,r]) =>
        hairPoint(parting-.58*t, t, r+.005));
      tube(strand,.0011,k%2 ? '#45332e' : '#4d3931',5);
    }
    for (const s of [-1,1]) {
      const lens = Array.from({length:29}, (_,i) => {
        const a = TAU*i/28, x = s*.05+.044*Math.cos(a);
        return [x,.14+.038*Math.sin(a),.128-.28*Math.abs(x)];
      });
      tube(lens,.0022,'#282a2b',7);
      tube([[s*.093,.149,.102],[s*.107,.147,.077],[s*.112,.138,.015],[s*.112,.124,-.018]],.0029,'#393937');
    }
    tube([[-.009,.147,.126],[0,.151,.131],[.009,.147,.126]],.0026,'#494c49');
  });
  part('eyes', () => {
    for (const s of [-1,1]) {
      oval([s*.047,.14,.111],[.0086,.0085,.0035], '#47342e',12,6);
      oval([s*.047-.002,.143,.114],[.0021,.0021,.0014], ivory,8,4);
    }
  });
  // Limbs are authored from joint (y=0) to joint (y=1); the pose matrix
  // scales only their length, preserving the widths and the hand details.
  part('upperArm', () => {
    loft([[0,.040,.044],[.1,.06,.061],[.47,.059,.056],[.64,.054,.05]], knit);
    loft([[.637,.049,.047],[.74,.049,.045],[.94,.039,.038],[1,.039,.037]],skin);
  });
  for (const ink of [false,true]) part(ink ? 'inkedArm' : 'forearm', () => {
    loft([[0,.038,.037],[.12,.044,.043],[.35,.044,.044],[.65,.036,.035],[.95,.026,.028],[1,.026,.028]],skin);
    if (ink) {
      // An abstract dark scroll, deliberately distinct from a literal tattoo replica.
      const lines = [
        [[-.024,.28],[.001,.18],[.024,.22],[.027,.30],[.011,.35],[-.009,.38],[-.018,.46],[-.001,.50],[.018,.48]],
        [[.014,.34],[.028,.38],[.019,.42],[.008,.42],[-.006,.47],[.004,.55],[.017,.58]],
        [[-.018,.43],[-.031,.39],[-.024,.31],[-.012,.34]], [[.022,.25],[.028,.19],[.014,.22]]
      ];
      for (const line of lines) tube(line.map(([x,y]) => [x,y,Math.sqrt(.042**2-x*x)+.001]),.0035,'#39403e');
    }
  });
  part('hand', () => {
    oval([0,.038,0],[.034,.049,.017],skinLight);
    [-.026,-.009,.009,.025].forEach((x,i) => {
      const len = [.036,.044,.041,.031][i];
      tube([[x*.78,.063,0],[x*.97,.080,.001],[x*1.13,.068+len,.005]],.0071,skinLight,8);
      oval([x*1.13,.068+len,.005],[.0072,.007,.0071],skinLight,8,4);
    });
    tube([[.025,.028,0],[.042,.042,.003],[.052,.060,.005]],.009,skinLight);
  });
  part('thigh', () => loft([[0,.08,.085],[.12,.087,.085],[.43,.08,.077],[.75,.066,.062],[1,.056,.057]],darkDenim));
  part('shin', () => {
    loft([[0,.056,.057],[.16,.063,.065],[.35,.062,.063],[.72,.044,.049],[.91,.045,.05],[1,.047,.048]],darkDenim);
    loft([[.92,.047,.05],[.94,.048,.05],[.99,.046,.049]],'#45505a');
  });
  part('shoe', () => {
    loft([[.006,.052,.099,.03],[.012,.057,.109,.034],[.03,.056,.11,.033]],'#aeb1ab');
    loft([[.03,.056,.106,.033],[.046,.054,.104,.031],[.071,.048,.089,.018],[.094,.043,.054,-.006]],'#272a30');
    for (const [y,z] of [[.068,.07],[.074,.053],[.08,.036]])
      tube([[-.03,y-.005,z],[0,y+.002,z],[.03,y-.005,z]],.0025, '#a9a9a5',5);
  });
  part('step', () => {
    // Clipped corners and thin metallic inlays keep the treads readable on black.
    const outline = [[-.235,.21],[.235,.21],[.29,.155],[.29,-.155],[.235,-.21],[-.235,-.21],[-.29,-.155],[-.29,.155]];
    const layer = (y,scale) => outline.map(([x,z])=>[x*scale,y,z*scale]);
    surface([layer(-.088,.91),layer(-.071,1),layer(-.018,1)],'#353b48',false);
    surface([layer(-.018,1),layer(-.013,1)],accent,false);
    surface([layer(-.013,1),layer(0,.97)],'#66707d',false);
    material('#4c5561');
    const top = layer(0,.97);
    for (let i=0;i<top.length;i++) triangle([0,0,0],top[i],top[(i+1)%top.length]);
    tube([[-.166,.002,.166],[-.196,.002,.166],[-.231,.002,.131],[-.231,.002,.097]],.0023,accent);
  });
  return {vertices:new Float32Array(vertices), meshes};
}

// Column-major affine matrices, including a bone basis directed at the next joint.
function frame(origin=[0,0,0], x=[1,0,0], y=[0,1,0], z=[0,0,1]) {
  return [...x,0,...y,0,...z,0,...origin,1];
}
function product(a,b) {
  const out = new Array(16);
  for (let c=0;c<4;c++) for (let r=0;r<4;r++)
    out[4*c+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];
  return out;
}
function rotate([x,y,z],yaw=0,pitch=0,roll=0) {
  const a=Math.cos(yaw), b=Math.sin(yaw), c=Math.cos(pitch), d=Math.sin(pitch), e=Math.cos(roll), f=Math.sin(roll);
  return frame([x,y,z],[a*e+b*d*f,c*f,-b*e+a*d*f],[-a*f+b*d*e,c*e,b*f+a*d*e],[b*c,-d,a*c]);
}
function bone(from,to) {
  const axis=sub(to,from), u=unit(axis);
  const x=unit(cross(u,Math.abs(u[2])>.96?[0,1,0]:[0,0,1]));
  return frame(from,x,axis,unit(cross(x,u)));
}
function stair(index) { return [-.43+index*.33,-index*.155,.055+index*.23]; }
function footPath(p,side) {
  const offsets=[[-.53,.24,-.17],stair(0),stair(1),stair(2)];
  const walk=clamp((p-.32)/.64)*3;
  const i=Math.min(2,Math.floor(walk));
  const lead=(i%2===0 ? side<0 : side>0);
  const shift=lead ? ease((walk-i)/.68) : ease((walk-i-.29)/.71);
  const loc=blend(offsets[i],offsets[i+1],shift);
  loc[0]+=side*.079;
  loc[1]+=Math.sin(shift*Math.PI)*(.105+(i===0?.045:0));
  return loc;
}

function pose(p,gazeX,gazeY,aspect,draw) {
  const reveal=ease((p-.025)/.34), depart=ease((p-.26)/.19);
  const feet=[footPath(p,-1),footPath(p,1)];
  const mid=blend(...feet,.5);
  const root=add(mid,[0,-.014+.012*Math.sin(p*16),0]);
  const viewHeight=mix(.56,2.46,reveal);
  const center=blend(add(root,[0,1.59,.05]),[0,root[1]+.86,.08],reveal);
  const view=product(rotate([0,0,0],0,mix(.028,.16,reveal)),frame(times(center,-1)));
  const scale=2/(viewHeight*Math.min(1,aspect));
  const projection=frame([0,0,0],[scale/aspect,0,0],[0,scale,0],[0,0,-.15]);
  const camera=product(projection,view);
  const render=(name,model)=>draw(name,model,camera);

  for (let i=0;i<3;i++) {
    const grow=ease((p-.25-i*.17)/.15);
    if (grow===0) continue;
    const pos=stair(i); pos[1]-=(1-grow)*.17;
    render('step',frame(pos,[grow,0,0],[0,grow,0],[0,0,grow]));
  }
  const bodyYaw=.26*depart;
  const body=rotate(root,bodyYaw,0,.016*Math.sin(p*20)*depart);
  const part=(name,local)=>render(name,product(body,local));
  part('body',frame());
  const head=rotate([0,1.503,0],-.07-.15*depart+gazeX*.40,gazeY*.21-.025,.12*(1-depart)-.02);
  part('head',head);
  part('eyes',product(head,frame([gazeX*.0035,-gazeY*.0028,0])));
  for (const [index,side] of [-1,1].entries()) {
    const shoulder=[side*.182,1.385,0];
    let elbow,wrist,hand;
    if (side>0) {
      const wave=ease((p-.2)/.28);
      const flutter=wave*Math.sin((p-.39)*Math.PI*9);
      elbow=blend([.25,1.17,.095],[.351,1.244,.065],wave);
      wrist=blend([.066,1.465,.134],[.421-.045*flutter,1.461,.13],wave);
      hand=rotate(wrist,-.27,-.18,-.29*flutter+.88*(1-wave));
    } else {
      elbow=[-.223,1.119,-.018+.027*Math.sin(p*19)*depart];
      wrist=[-.218,.916,.047+.044*Math.sin(p*19)*depart];
      hand=rotate(wrist,.8,0,Math.PI-.08);
    }
    part('upperArm',bone(shoulder,elbow));
    part(side>0?'inkedArm':'forearm',bone(elbow,wrist));
    part('hand',hand);
    const hip=[side*.089,.79,.002];
    const foot=sub(feet[index],root);
    // Inverse body yaw keeps each planted shoe in place while the torso turns.
    const [x,y,z]=foot;
    const target=[x*Math.cos(bodyYaw)-z*Math.sin(bodyYaw),y+.074,z*Math.cos(bodyYaw)+x*Math.sin(bodyYaw)];
    const axis=sub(target,hip), len=Math.hypot(...axis);
    const bend=unit(cross([1,0,0],unit(axis))).map(n=>-n);
    const knee=add(blend(hip,target,.51),times(bend,Math.sqrt(Math.max(0,.378**2-(len/2)**2))));
    part('thigh',bone(hip,knee));
    part('shin',bone(knee,target));
    part('shoe',rotate(add(target,[0,-.074,0]),side*.07));
  }
}

const vertexSource = `
attribute vec3 position;
attribute vec3 normal;
attribute vec4 paint;
uniform mat4 model;
uniform mat4 camera;
uniform vec3 accent;
varying vec3 color;
void main() {
  // Orthonormal axes with inverse scale keep the long bone lighting consistent.
  mat3 m=mat3(model);
  vec3 n=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
  float key=max(0.0,dot(n,normalize(vec3(-.57,.75,.86))));
  float rim=pow(max(0.0,dot(n,normalize(vec3(.68,.58,-.41)))),2.2);
  vec3 base=mix(paint.rgb,accent,paint.a);
  color=base*(.67+.38*key)+accent*.12*rim;
  gl_Position=camera*model*vec4(position,1.0);
}`;
const fragmentSource = `
precision mediump float;
varying vec3 color;
void main() { gl_FragColor=vec4(color,1.0); }`;

function renderer(gl) {
  const program=gl.createProgram(), shaders=[];
  let buffer;
  const release=()=>{
    if (buffer) gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    shaders.forEach(shader=>gl.deleteShader(shader));
  };
  try {
    for (const [type,source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]) {
      const shader=gl.createShader(type);
      shaders.push(shader); gl.shaderSource(shader,source); gl.compileShader(shader); gl.attachShader(program,shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error('Avatar shader unavailable');
    gl.useProgram(program);
    const {vertices,meshes}=sculpt();
    buffer=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buffer); gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    for (const [name,size,offset] of [['position',3,0],['normal',3,12],['paint',4,24]]) {
      const loc=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,size,gl.FLOAT,false,40,offset);
    }
    const uniforms=Object.fromEntries(['camera','model','accent'].map(name=>[name,gl.getUniformLocation(program,name)]));
    gl.clearColor(0,0,0,0); gl.enable(gl.DEPTH_TEST);
    return {
      draw(p,x,y,w,h,theme) {
        gl.viewport(0,0,w,h); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform3fv(uniforms.accent,theme);
        let view;
        pose(p,x,y,w/h,(name,model,camera)=>{
          if (view!==camera) { gl.uniformMatrix4fv(uniforms.camera,false,camera); view=camera; }
          gl.uniformMatrix4fv(uniforms.model,false,model);
          gl.drawArrays(gl.TRIANGLES,meshes[name].start,meshes[name].count);
        });
      }, release
    };
  } catch (error) { release(); throw error; }
}

/** Returns null when 3D is unavailable, so the host can retain the original portrait. */
export function mountAvatar(canvas) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,stencil:false,powerPreference:'low-power'});
  if (!gl) return null;
  let scene;
  try { scene=renderer(gl); } catch { return null; }
  let theme, width=1, height=1, last, lost=false;
  const paint=()=>{ if (!lost && last && width && height) scene.draw(...last,width,height,theme); };
  const resize=()=>{
    const rect=canvas.getBoundingClientRect();
    const scale=Math.min(window.devicePixelRatio||1,1.5,720/Math.max(rect.width,rect.height,1));
    width=Math.round(rect.width*scale); height=Math.round(rect.height*scale);
    if (!width || !height) return;
    if (canvas.width!==width || canvas.height!==height) { canvas.width=width; canvas.height=height; paint(); }
  };
  const palette=()=>{
    const color=getComputedStyle(canvas).getPropertyValue('--accent').trim();
    theme=rgb(/^#[0-9a-f]{6}$/i.test(color)?color:'#d8ad83'); paint();
  };
  const contextLost=event=>{event.preventDefault();lost=true;canvas.dataset.avatarState='unavailable';};
  const contextRestored=()=>{
    try {scene=renderer(gl);lost=false;canvas.dataset.avatarState='ready';paint();}
    catch { canvas.dataset.avatarState='unavailable'; }
  };
  canvas.addEventListener('webglcontextlost',contextLost);
  canvas.addEventListener('webglcontextrestored',contextRestored);
  const sizes=new ResizeObserver(resize), themes=new MutationObserver(palette);
  sizes.observe(canvas); themes.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  palette();resize();canvas.dataset.avatarState='ready';
  return {
    update(progress,gazeX=0,gazeY=0) {
      const next=[clamp(progress),clamp(gazeX,-1,1),clamp(gazeY,-1,1)];
      if (last && next.every((v,i)=>v===last[i])) return;
      last=next;paint();
    },
    destroy() {
      sizes.disconnect();themes.disconnect();
      canvas.removeEventListener('webglcontextlost',contextLost);canvas.removeEventListener('webglcontextrestored',contextRestored);
      if (!lost) scene.release();
      last=null;delete canvas.dataset.avatarState;
    }
  };
}
