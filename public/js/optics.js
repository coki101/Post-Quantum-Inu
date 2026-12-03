/* Lightweight post-processing for the live 3D scene. Geometry is rendered into
   an offscreen color/depth target; bloom is calculated from bright pixels only.
   The offline exporter and unsupported GPUs keep the ordinary draw path. */
const vertex=`attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
export const opticalFragment=`precision mediump float;varying vec2 uv;uniform sampler2D scene;uniform vec2 px;
vec3 highlight(vec2 q){vec3 c=texture2D(scene,clamp(q,0.,1.)).rgb;float l=max(c.r,max(c.g,c.b));return c*smoothstep(.57,.98,l);}
void main(){vec3 c=texture2D(scene,uv).rgb;vec3 glow=highlight(uv)*.12;
 glow+=(highlight(uv+px*vec2(4.,0.))+highlight(uv-px*vec2(4.,0.))+highlight(uv+px*vec2(0.,4.))+highlight(uv-px*vec2(0.,4.)))*.095;
 glow+=(highlight(uv+px*vec2(9.,6.))+highlight(uv+px*vec2(-9.,6.))+highlight(uv+px*vec2(9.,-6.))+highlight(uv-px*vec2(9.,6.)))*.070;
 glow+=(highlight(uv+px*vec2(16.,0.))+highlight(uv-px*vec2(16.,0.))+highlight(uv+px*vec2(0.,13.))+highlight(uv-px*vec2(0.,13.)))*.045;
 c=1.-(1.-c)*(1.-glow*.92);c=pow(max(c,vec3(0.)),vec3(1.09));
 float vignette=1.-.20*smoothstep(.25,.78,length((uv-.5)*vec2(1.,.72)));gl_FragColor=vec4(c*vignette,1.);}`;
export function createOptics(gl,canvas){
 if(typeof gl.createFramebuffer!=='function')return null;
 const compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const message=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(message);}return s;};
 let program,buffer,framebuffer,texture,depth,vs,fs,w=0,h=0,usable=false;
 const release=()=>{if(framebuffer)gl.deleteFramebuffer(framebuffer);if(texture)gl.deleteTexture(texture);if(depth)gl.deleteRenderbuffer(depth);if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program);if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);};
 try{
  vs=compile(gl.VERTEX_SHADER,vertex);fs=compile(gl.FRAGMENT_SHADER,opticalFragment);program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);framebuffer=gl.createFramebuffer();texture=gl.createTexture();depth=gl.createRenderbuffer();
  const attr=gl.getAttribLocation(program,'p'),tex=gl.getUniformLocation(program,'scene'),pixel=gl.getUniformLocation(program,'px');
  function begin(){if(w!==canvas.width||h!==canvas.height){w=canvas.width;h=canvas.height;gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);usable=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;}gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,usable?framebuffer:null);}
  function finish(){if(!usable)return;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.disable(gl.DEPTH_TEST);gl.useProgram(program);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.uniform1i(tex,0);gl.uniform2f(pixel,1/w,1/h);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disableVertexAttribArray(attr);gl.bindTexture(gl.TEXTURE_2D,null);gl.enable(gl.DEPTH_TEST);}
  return {begin,finish,dispose:release};
 }catch(error){release();console.warn('Optical pass unavailable:',error.message);return null;}
}
