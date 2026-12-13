// La foto de entrada se deshace como una aguada de acuarela.
// Un único sombreador pinta la foto sobre un lienzo transparente: unas manchas nacen en varios puntos, se
// corren con un ruido orgánico, dejan a su paso el cerco de pigmento y un velo de color, y lo que hay
// debajo (la película de la isla) asoma por los huecos. `rect` es la caja de la foto dentro del lienzo
// (x, y, ancho, alto, de 0 a 1). Devuelve null si el navegador no tiene WebGL.
const VS = `attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const FS = `precision highp float;
varying vec2 v;uniform sampler2D tex;uniform float T;uniform vec4 R;uniform float px;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s/.96875;}
float box(vec2 q,vec2 c){vec2 e=(abs(q-c)-.5)*R.zw;return length(max(e,0.))+min(max(e.x,e.y),0.);}
void main(){
 vec2 q=(v-R.xy)/R.zw;
 vec2 w=vec2(fbm(v*2.6+1.7),fbm(v*2.6+8.3))-.5;
 float no=fbm(v*3.3+w*1.9+4.);
 float fine=fbm(v*30.+w*4.);
 // dónde empieza a romperse: varias gotas que se van corriendo
 float d=length((q-vec2(.14,.88))*vec2(.8,1.));
 d=min(d,length((q-vec2(.9,.12))*vec2(.8,1.))+.05);
 d=min(d,length((q-vec2(.72,.94))*vec2(.8,1.))+.12);
 d=min(d,length((q-vec2(.06,.2))*vec2(.8,1.))+.16);
 d=min(d,length((q-vec2(.5,.5))*vec2(.8,1.))+.3);
 float f=clamp(d*1.25,0.,1.)*.5+no*.5;
 float k=T*2.-f-.26+(fine-.5)*.06;
 float sd=box(q,vec2(.5));
 float inside=1.-smoothstep(-px,px,sd);
 float wet=smoothstep(-.26,0.,k);
 vec3 ph=texture2D(tex,clamp(q+w*.06*wet*wet,0.,1.)).rgb;
 float l=dot(ph,vec3(.299,.587,.114));
 vec3 paper=vec3(.957,.929,.863);
 vec3 pig=mix(vec3(.2,.47,.52),vec3(.4,.48,.27),smoothstep(.4,.66,fbm(v*1.5+11.)));
 // la foto se empapa: pasa a ser una aguada de un solo pigmento antes de irse
 // (a pinceladas: los tonos de la foto se quedan en cuatro capas, con el grano del papel)
 float lt=clamp(l+(fine-.5)*.2,0.,1.)*4.;
 float lp=(floor(lt)+smoothstep(.3,.7,fract(lt)))/4.;
 vec3 col=mix(ph,mix(paper,pig,(1.-mix(l,lp,.8))*.95+.05)*(.93+.14*fine),wet*.92);
 float rim=exp(-pow((k-.012)/.022,2.));
 col=mix(col,pig*.5,rim*.7);
 float aP=inside*(1.-smoothstep(0.,.14,k));
 // el velo que deja, también por fuera del borde de la foto
 float sm=1.-smoothstep(-.01,.07,sd+(no-.5)*.1);
 // charcos de borde nítido que se van secando, con su cerco de pigmento
 float S=smoothstep(-.12,.02,k)*(1.-smoothstep(.08,.6,k));
 float pool=fbm(v*5.2+w*2.6+30.)+(S-.55)*.34;
 float edge=exp(-pow((pool-.5)/.02,2.));
 float aS=sm*S*(.14+.2*fine+.36*smoothstep(.48,.52,pool)+.3*edge);
 vec3 cS=mix(paper,pig,.82)*(1.-.22*edge);
 // la sombra de la foto sobre el papel, mientras está entera
 float sh=(1.-smoothstep(-.02,.045,box(q,vec2(.5,.528))))*.17*(1.-smoothstep(0.,.3,T))*(1.-inside);
 float a=aP+aS*(1.-aP);
 vec3 rgb=col*aP+cS*aS*(1.-aP);
 gl_FragColor=vec4(rgb+vec3(.22,.17,.08)*sh*(1.-a),a+sh*(1.-a));
}`;

export function createWash(canvas, image, rect) {
  let gl;
  try { gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false }); } catch { gl = null; }
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return null;
  const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); } catch { return null; }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.uniform4f(gl.getUniformLocation(pr, 'R'), rect[0], rect[1], rect[2], rect[3]);
  const uT = gl.getUniformLocation(pr, 'T'), uPx = gl.getUniformLocation(pr, 'px');
  let T = 0;
  return {
    draw(t) {
      if (t != null) T = t;
      const d = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(2, Math.round(canvas.clientWidth * d)), hh = Math.max(2, Math.round(canvas.clientHeight * d));
      if (canvas.width !== w || canvas.height !== hh) { canvas.width = w; canvas.height = hh; }
      gl.viewport(0, 0, w, hh);
      gl.uniform1f(uPx, 1.2 / w);
      gl.uniform1f(uT, T);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
