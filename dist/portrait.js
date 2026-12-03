/* A texture-space puppet. All landmarks are in the approved front view's
   768 × 1024 coordinate system. The same field moves the face and its glasses. */

async function preparePortraitArt(image) {
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);
  const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = frame.data, stride = canvas.width * 4;
  const alpha = new Uint8ClampedArray(canvas.width * canvas.height);
  // Contract the contaminated perimeter once. Retain fractional coverage so
  // the cutout remains antialiased and leave all interior colors untouched.
  for (let y = 2; y < canvas.height - 2; y++) {
    if (y % 128 === 0) await new Promise(resolve => setTimeout(resolve, 0));
    for (let x = 2; x < canvas.width - 2; x++) {
      const index = y * canvas.width + x, p = index * 4;
      if (!pixels[p + 3]) continue;
      const near = Math.min(pixels[p + 3], pixels[p - 4 + 3], pixels[p + 4 + 3],
        pixels[p - stride + 3], pixels[p + stride + 3]);
      const far = Math.min(near, pixels[p - 8 + 3], pixels[p + 8 + 3],
        pixels[p - 2 * stride + 3], pixels[p + 2 * stride + 3]);
      alpha[index] = (near + far) / 2;
    }
  }
  for (let i = 0; i < alpha.length; i++) pixels[i * 4 + 3] = alpha[i];
  ctx.putImageData(frame, 0, 0);
  return canvas;
}

// Corresponding points on the two authored views, in pixels within each half.
// Lens rims, nostrils, lips and chin each get their own contour during a turn.
const portraitPairs=[
  [0,0,0,0],[384,0,384,0],[768,0,768,0],[768,512,768,512],[768,1024,768,1024],[384,1024,384,1024],[0,1024,0,1024],[0,512,0,512],
  [186,338,146,343],[190,245,160,243],[219,165,195,169],[277,103,256,103],[382,69,384,67],[482,89,483,86],[553,137,550,137],[583,228,590,218],[588,342,598,333],
  [219,274,178,260],[238,198,195,195],[292,151,232,150],[381,135,306,131],[470,140,398,134],[540,166,466,144],
  [164,397,144,395],[182,477,157,465],[219,515,180,495],[201,489,161,474],[217,536,193,532],[245,579,221,579],[293,618,245,618],[384,652,308,644],[473,623,415,614],[526,582,488,570],[553,527,527,517],
  [573,371,536,367],[607,362,581,357],[624,400,606,397],[608,468,596,465],[582,511,571,498],[566,478,543,476],
  [203,338,119,347],[235,324,148,326],[290,307,193,311],[348,323,229,326],[365,346,241,347],[365,375,242,379],[340,420,219,421],[294,437,184,436],[246,421,147,421],[224,386,130,390],
  [422,331,290,326],[447,312,302,310],[496,297,360,287],[546,313,412,293],[570,324,443,297],[557,389,426,369],[529,420,394,408],[490,430,355,420],[442,408,320,409],[421,374,291,365],
  [311,364,211,368],[476,359,353,349],[231,311,165,307],[290,285,196,298],[340,301,238,308],[438,296,279,284],[502,274,360,256],[548,281,399,267],
  [369,330,254,323],[414,326,271,315],[379,395,242,389],[353,444,218,433],[361,467,224,458],[393,478,256,470],[429,466,298,455],[446,449,320,437],[392,447,227,444],
  [332,524,234,516],[359,520,252,511],[395,517,282,511],[424,517,310,509],[468,512,357,509],[391,543,282,530],[392,557,291,547],
  [280,638,269,640],[264,704,268,714],[387,785,365,784],[529,703,541,698],[520,622,495,607],[160,744,174,751],[62,811,96,815],[15,918,70,922],[125,976,121,973],[387,997,392,992],[666,973,671,969],[755,919,755,921],[705,827,702,826],[613,746,607,742],
  [270,744,266,744],[280,778,259,778],[292,809,257,809],[310,840,260,840],[323,860,266,860],[342,880,276,880],[365,896,290,896],[395,908,318,909],[413,910,334,910],[447,896,373,896],[468,880,396,880],[484,860,419,860],[495,840,438,840],[512,809,464,809],[524,778,488,778],[534,744,514,744]
];

// Delaunay triangulation on the midpoint avoids choosing either pose as a grid.
function portraitMesh(cutout=false){
  // These contour points become occluded by the rim or jaw in the second
  // view. Keeping them on the cutout would fold triangles across its outline.
  const occluded=new Set([186,164,182,607,245]);
  // Register the hair outline independently of the arm of the glasses.
  // The diagonal view reveals a much wider strip of hair behind that arm.
  const cutoutContours=[
    [594,265,599,265],[623,379,611,379],[611,457,592,458],[519,642,514,642]
  ];
  const pairs=cutout ? portraitPairs.filter(([x])=>!occluded.has(x)).concat(cutoutContours) : portraitPairs;
  const pts=pairs.map(([x,y,u,v])=>[(x+u)/2,(y+v)/2]);
  const n=pts.length;pts.push([-6000,-5000],[6000,-5000],[0,7000]);
  let tris=[[n,n+1,n+2]];
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  function encloses(tri,p){
    const [a,b,c]=tri.map(i=>[pts[i][0]-p[0],pts[i][1]-p[1]]);
    const sq=v=>v[0]*v[0]+v[1]*v[1];
    return (sq(a)*(b[0]*c[1]-b[1]*c[0])-sq(b)*(a[0]*c[1]-a[1]*c[0])+sq(c)*(a[0]*b[1]-a[1]*b[0]))*Math.sign(cross(a,b,c))>0;
  }
  for(let i=0;i<n;i++){
    const edges=new Map();
    tris=tris.filter(tri=>{
      if(!encloses(tri,pts[i]))return true;
      for(let j=0;j<3;j++){const a=tri[j],b=tri[(j+1)%3],k=Math.min(a,b)+','+Math.max(a,b);if(edges.has(k))edges.delete(k);else edges.set(k,[a,b]);}
      return false;
    });
    for(const e of edges.values())tris.push([...e,i]);
  }
  return new Float32Array(tris.filter(t=>t.every(i=>i<n)).flatMap(t=>t.flatMap(i=>pairs[i])));
}

function mountPortrait(canvas,source,{cutout=false}={}) {
  const options={alpha:cutout,antialias:false,preserveDrawingBuffer:!cutout,premultipliedAlpha:false};
  const gl2=cutout && canvas.getContext('webgl2',options);
  const gl=gl2 || canvas.getContext('webgl',options);
  if(!gl) throw Error('WebGL unavailable');
  const vertex=`
    attribute vec2 front,side; varying vec2 uvFront,uvSide;
    uniform float turn,deskMatch;
    void main(){
      uvFront=front; uvSide=side;
      vec2 p=mix(front,side,turn);
      ${cutout ? `
        // In eye-registered texture coordinates the seated pose reveals more
        // crown and temple. Ease those landmarks into place before the reveal.
        float crown=1.-smoothstep(75.,345.,side.y);
        float temple=smoothstep(410.,590.,side.x)*(1.-smoothstep(460.,730.,side.y));
        p+=deskMatch*vec2(66.*temple+20.*crown, -57.*crown-25.*temple*(1.-crown));` : ''}
      p/=vec2(768.,1024.);
      gl_Position=vec4(2.*p.x-1.,1.-2.*p.y,0.,1.);
    }`;
  const fragment=`
    precision highp float;
    varying vec2 uvFront,uvSide;
    uniform sampler2D art;
    uniform vec4 pose; // gaze x, gaze y, eyelid closure, nod
    uniform vec2 neck;
    uniform float breath,turn,panels;
    float panel;
    const vec2 size=vec2(768.,1024.);
    vec4 sampleArt(vec2 p){
      vec2 uv=clamp(p/size,0.,1.);uv.x=(uv.x+panel)/panels;
      vec4 color=texture2D(art,uv);
      ${cutout ? 'color.rgb/=max(color.a,.0001);' : ''}
      return color;
    }
    vec3 at(vec2 p){return sampleArt(p).rgb;}
    float oval(vec2 p){return dot(p,p);}
    vec2 faceWarp(vec2 p){
      // The lower neck anchors the head. A separate shallow deformation in
      // the shoulders gives the collar and chain a quiet breath together.
      float upper=1.-smoothstep(577.,790.,p.y);
      float shoulders=smoothstep(570.,800.,p.y)*(1.-smoothstep(930.,1024.,p.y));
      p.y+=breath*(1.8*upper+4.*shoulders);
      vec2 headGaze=${cutout ? 'neck' : 'pose.xy'};
      float turn=headGaze.x*${cutout ? '.039' : '.028'}+pose.w*.016;
      vec2 local=p-vec2(383.,${cutout ? '735.' : '676.'});
      p-=upper*vec2(-turn*local.y,turn*local.x);
      float cheek=exp(-oval((p-vec2(383.,405.))/vec2(188.,266.)));
      float nose=exp(-oval((p-vec2(393.,439.))/vec2(63.,88.)));
      p-=upper*vec2(headGaze.x*(4.*cheek+3.*nose),pose.w*(5.*cheek+2.*nose)+headGaze.y*2.*cheek);
      ${cutout ? 'p.y -= upper * headGaze.y * .034 * max(0.,-local.y);' : ''}
      return p;
    }
    vec3 eye(vec2 p, vec2 c, vec2 radius, vec3 base){
      vec2 d=p-c;
      vec2 eyeZone=${cutout ? 'radius*vec2(1.95,1.50)' : 'vec2(39.,43.)'};
      float zone=1.-smoothstep(.62,1.15,length(d/eyeZone));
      vec2 q=p-zone*${cutout ? 'vec2(11.,6.5)' : 'vec2(6.,3.3)'}*pose.xy;
      // Blend each eye locally and sample outside divergent fragment branches.
      // This keeps texture filtering continuous at the edges of the eye patch.
      vec3 openEye=mix(base,at(q),zone);
      float blink=pose.z;
      vec2 v=q-c;
      float mask=1.-smoothstep(.96,1.42,length(v/radius));
      // Borrow unoccluded skin either side of this eye, inside the lens.
      float across=smoothstep(-radius.x,radius.x,v.x);
      vec3 lid=mix(at(vec2(c.x-radius.x-8.,q.y)),at(vec2(c.x+radius.x+8.,q.y)),across);
      float lineY=2.8+2.2*(1.-min(1.,v.x*v.x/(radius.x*radius.x)));
      float crease=(1.-smoothstep(.7,2.4,abs(v.y-lineY)))*(1.-smoothstep(.72,1.08,abs(v.x)/radius.x));
      lid*=1.-.31*crease*smoothstep(.72,.96,blink);
      float aperture=max(.025,1.-blink);
      vec2 inside=vec2(v.x,(v.y-blink*lineY)/aperture);
      float show=(1.-smoothstep(.95,1.22,length(inside/radius)))*(1.-smoothstep(.94,1.,blink));
      vec3 shut=mix(lid,at(c+inside),show);
      return mix(openEye,shut,mask*smoothstep(.0,.24,blink));
    }
    vec4 paint(vec2 pos,vec2 eyeA,vec2 eyeB){
      vec2 p=faceWarp(pos);
      vec4 sourceColor=sampleArt(p);
      vec3 col=eye(p,eyeA,vec2(mix(17.5,13.,panel),25.8),sourceColor.rgb);
      return vec4(eye(p,eyeB,vec2(17.7,26.),col),sourceColor.a);
    }
    ${cutout ? `
    // Measured silhouettes of the far forehead at matching heights. During
    // a turn this edge slides across the surface and cannot follow a single
    // skin landmark. Sampling relative to the edge keeps its curve intact.
    vec2 foreheadEdges(float y){
      vec2 edge=mix(vec2(252.,234.),vec2(210.,197.),clamp((y-115.)/50.,0.,1.));
      edge=mix(edge,vec2(201.,196.),clamp((y-165.)/20.,0.,1.));
      edge=mix(edge,vec2(184.,175.),clamp((y-185.)/40.,0.,1.));
      edge=mix(edge,vec2(181.,165.),clamp((y-225.)/40.,0.,1.));
      return mix(edge,vec2(184.,158.),clamp((y-265.)/50.,0.,1.));
    }` : ''}
    void main(){
      if(turn<=0.){
        panel=0.;gl_FragColor=paint(uvFront,vec2(311.,364.),vec2(476.,359.));return;
      }
      if(turn>=1.){
        panel=1.;gl_FragColor=paint(uvSide,vec2(211.,368.),vec2(353.,349.));return;
      }
      vec2 front=uvFront,side=uvSide;
      ${cutout ? `
        vec2 pos=mix(front,side,turn);
        if(pos.x<310. && pos.y>115. && pos.y<330.){
          vec2 edges=foreheadEdges(pos.y);
          float distanceToEdge=pos.x-mix(edges.x,edges.y,turn);
          float weight=(1.-smoothstep(8.,40.,distanceToEdge))
            *smoothstep(115.,145.,pos.y)*(1.-smoothstep(301.,330.,pos.y));
          float offset=edges.x-edges.y;
          front=mix(front,vec2(pos.x+turn*offset,pos.y),weight);
          side=mix(side,vec2(pos.x-(1.-turn)*offset,pos.y),weight);
        }` : ''}
      panel=0.;vec4 a=paint(front,vec2(311.,364.),vec2(476.,359.));
      panel=1.;vec4 b=paint(side,vec2(211.,368.),vec2(353.,349.));
      ${cutout ? `
        // Reveal the newly visible temple from the diagonal texture early.
        // Keep the far lens and nose on their own, later transition.
        float temple=smoothstep(425.,575.,uvFront.x)*(1.-smoothstep(415.,575.,uvFront.y));
        float center=mix(.10+.77*uvFront.x/size.x,.13,temple);
        float blend=smoothstep(center-.10,center+.10,turn);
        // Where only one view covers a pixel, hand over its contour quickly
        // instead of leaving a translucent second ear or hairline behind.
        float contour=smoothstep(.08,.5,abs(a.a-b.a));
        blend=mix(blend,smoothstep(.38,.62,blend),contour);
        float alpha=mix(a.a,b.a,blend);
        gl_FragColor=vec4(mix(a.rgb*a.a,b.rgb*b.a,blend)/max(alpha,.0001),alpha);
      ` : 'gl_FragColor=mix(a,b,smoothstep(.10,.90,turn));'}
    }`;
  const compile=(type,source)=>{
    const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;
  };
  const program=gl.createProgram();
  const shaders=[compile(gl.VERTEX_SHADER,vertex),compile(gl.FRAGMENT_SHADER,fragment)];
  for(const s of shaders)gl.attachShader(program,s);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  const mesh=portraitMesh(cutout);gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
  for(const [name,offset] of [['front',0],['side',8]]){const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,16,offset);}
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
  for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR);
  for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
  // Filter coverage-weighted colors so invisible pixels cannot tint the hair.
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,cutout);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
  if(gl2){
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    const anisotropy=gl.getExtension('EXT_texture_filter_anisotropic');
    if(anisotropy){
      const max=gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
      gl.texParameterf(gl.TEXTURE_2D,anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,max));
    }
  }
  const pose=gl.getUniformLocation(program,'pose'),breath=gl.getUniformLocation(program,'breath'),turn=gl.getUniformLocation(program,'turn');
  const neck=gl.getUniformLocation(program,'neck');
  const deskMatch=gl.getUniformLocation(program,'deskMatch');
  const dual=source.width/source.height>1.14;gl.uniform1f(gl.getUniformLocation(program,'panels'),dual?2:1);
  const pulse=(x,left,right)=>x<left||x>right?0:Math.pow(Math.sin(Math.PI*(x-left)/(right-left)),2);
  canvas.dataset.renderer = gl2 ? 'WebGL 2' : 'WebGL 1';
  return {draw(seconds,gazeX,gazeY,cameraTurn,headX=0,headY=0,registration=0){
    gl.viewport(0,0,canvas.width,canvas.height);
    const t=seconds%5.4;
    const blink=Math.max(pulse(t,1.54,1.82),pulse(t,3.84,4.13));
    const nod=pulse(t,2.0,3.2)-.29*pulse(t,3.19,3.88);
    gl.uniform4f(pose,gazeX,gazeY,blink*(1-registration),nod*(1-registration));
    gl.uniform2f(neck,headX,headY);
    gl.uniform1f(deskMatch,registration);
    gl.uniform1f(breath,Math.sin(2*Math.PI*t/5.4));
    const side=Math.min(1,Math.max(0,-gazeX*1.34));
    const angle = dual ? (cameraTurn ?? side*side*(3-2*side)) : 0;
    gl.uniform1f(turn,angle);
    gl.drawArrays(gl.TRIANGLES,0,mesh.length/4);
    // The portrait submits one draw call per rendered frame.
    canvas.onPortraitDraw?.(angle, gazeX, gazeY, registration);
  },destroy(){gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);for(const s of shaders)gl.deleteShader(s);}};
}
