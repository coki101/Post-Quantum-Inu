"""Render original WebGL scene geometry offline using Mesa EGL/OpenGL.
Requires Python, Pillow, numpy, Mesa libEGL and libGL. No mockup input.
"""
import ctypes as C, os, json, subprocess, pathlib, sys, time
os.environ.setdefault('EGL_PLATFORM','surfaceless');os.environ.setdefault('LIBGL_ALWAYS_SOFTWARE','1')
import numpy as np
from PIL import Image,ImageFilter,ImageEnhance
ROOT=pathlib.Path(__file__).resolve().parents[1]
(ROOT/'art-source').mkdir(exist_ok=True)
(ROOT/'public/art').mkdir(parents=True,exist_ok=True)
E=C.CDLL('libEGL.so.1');G=C.CDLL('libGL.so.1')
P=C.c_void_p;I=C.c_int;U=C.c_uint;F=C.c_float;B=C.c_ubyte

def fn(lib,name,restype,*args):
 f=getattr(lib,name);f.restype=restype;f.argtypes=args;return f
getdisplay=fn(E,'eglGetDisplay',P,P);init=fn(E,'eglInitialize',U,P,C.POINTER(I),C.POINTER(I));bind=fn(E,'eglBindAPI',U,U);choose=fn(E,'eglChooseConfig',U,P,C.POINTER(I),C.POINTER(P),I,C.POINTER(I));surface=fn(E,'eglCreatePbufferSurface',P,P,P,C.POINTER(I));context=fn(E,'eglCreateContext',P,P,P,P,C.POINTER(I));current=fn(E,'eglMakeCurrent',U,P,P,P,P);destroy_s=fn(E,'eglDestroySurface',U,P,P);destroy_c=fn(E,'eglDestroyContext',U,P,P);term=fn(E,'eglTerminate',U,P)
display=getdisplay(None);major=I();minor=I();assert init(display,C.byref(major),C.byref(minor)), 'EGL init failed';assert bind(0x30A2),'EGL OpenGL API failed'
config=P();count=I();attrs=(I*15)(0x3033,1,0x3040,8,0x3024,8,0x3023,8,0x3022,8,0x3025,24,0x3038,0,0);assert choose(display,attrs,C.byref(config),1,C.byref(count)) and count.value
ctx=context(display,config,None,(I*1)(0x3038));assert ctx
create_shader=fn(G,'glCreateShader',U,U);shader_source=fn(G,'glShaderSource',None,U,I,C.POINTER(C.c_char_p),C.POINTER(I));compile_shader=fn(G,'glCompileShader',None,U);get_shader=fn(G,'glGetShaderiv',None,U,U,C.POINTER(I));get_slog=fn(G,'glGetShaderInfoLog',None,U,I,C.POINTER(I),C.c_char_p);create_program=fn(G,'glCreateProgram',U);attach=fn(G,'glAttachShader',None,U,U);link=fn(G,'glLinkProgram',None,U);get_program=fn(G,'glGetProgramiv',None,U,U,C.POINTER(I));get_plog=fn(G,'glGetProgramInfoLog',None,U,I,C.POINTER(I),C.c_char_p);use=fn(G,'glUseProgram',None,U);uniformloc=fn(G,'glGetUniformLocation',I,U,C.c_char_p);attrloc=fn(G,'glGetAttribLocation',I,U,C.c_char_p);gen=fn(G,'glGenBuffers',None,I,C.POINTER(U));bindbuf=fn(G,'glBindBuffer',None,U,U);bufferdata=fn(G,'glBufferData',None,U,C.c_ssize_t,P,U);enable_attr=fn(G,'glEnableVertexAttribArray',None,U);vertexptr=fn(G,'glVertexAttribPointer',None,U,I,U,B,I,P);mat4=fn(G,'glUniformMatrix4fv',None,I,I,B,C.POINTER(F));mat3=fn(G,'glUniformMatrix3fv',None,I,I,B,C.POINTER(F));vec3=fn(G,'glUniform3fv',None,I,I,C.POINTER(F));scalar=fn(G,'glUniform1f',None,I,F);enable=fn(G,'glEnable',None,U);viewport=fn(G,'glViewport',None,I,I,I,I);clear_color=fn(G,'glClearColor',None,F,F,F,F);clear=fn(G,'glClear',None,U);draw=fn(G,'glDrawArrays',None,U,I,I);read=fn(G,'glReadPixels',None,I,I,I,I,U,U,P);finish=fn(G,'glFinish',None);pixel=fn(G,'glPixelStorei',None,U,I)

def shader(typ,src):
 s=create_shader(typ);src=('#version 120\n'+src.replace('precision mediump float;','')).encode();v=C.c_char_p(src);shader_source(s,1,C.byref(v),None);compile_shader(s);ok=I();get_shader(s,0x8B81,C.byref(ok));log=C.create_string_buffer(8192);get_slog(s,8192,None,log);assert ok.value,log.value.decode();return s

def render(name,mode,w,h,t,websize):
 start=time.time();surf=surface(display,config,(I*5)(0x3057,w,0x3056,h,0x3038));assert surf;assert current(display,surf,surf,ctx)
 data=json.loads(subprocess.check_output(['node',str(ROOT/'scripts/export-scene.mjs'),mode,str(w),str(h),str(t)]));pr=create_program();attach(pr,shader(0x8B31,data['shaders']['3']));attach(pr,shader(0x8B30,data['shaders']['4']));link(pr);ok=I();get_program(pr,0x8B82,C.byref(ok));log=C.create_string_buffer(8192);get_plog(pr,8192,None,log);assert ok.value,log.value.decode();use(pr)
 locations={k:uniformloc(pr,k.encode()) for k in ['model','vp','nm','color','emission','material','time']};pl=attrloc(pr,b'p');nl=attrloc(pr,b'n');buffers={}
 for k,v in data['meshes'].items():
  a=np.asarray(v,dtype=np.float32);b=U();gen(1,C.byref(b));bindbuf(0x8892,b);bufferdata(0x8892,a.nbytes,a.ctypes.data,0x88E4);buffers[int(k)]=(b,len(a)//6)
 viewport(0,0,w,h);enable(0x0B71);clear_color(.017,.027,.059,1);clear(0x4000|0x100);last=None
 for item in data['draws']:
  mesh=item['mesh'];b,count=buffers[mesh]
  if last!=mesh:
   bindbuf(0x8892,b);enable_attr(pl);enable_attr(nl);vertexptr(pl,3,0x1406,0,24,None);vertexptr(nl,3,0x1406,0,24,P(12));last=mesh
  for k,fun,n in [('vp',mat4,16),('model',mat4,16),('nm',mat3,9),('color',vec3,3)]:
   if locations[k]>=0:
    vals=(F*n)(*item[k]);fun(locations[k],1,0,vals) if n!=3 else fun(locations[k],1,vals)
  for k in ['emission','material','time']:
   if locations[k]>=0:scalar(locations[k],item[k])
  draw(0x0004,0,count)
 finish();a=np.empty((h,w,4),dtype=np.uint8);pixel(0x0D05,1);read(0,0,w,h,0x1908,0x1401,a.ctypes.data);im=Image.fromarray(np.flipud(a)[:,:,:3].copy(),'RGB');
 # Subtle optical bloom from bright pixels; no composited mockup content.
 lum=np.asarray(im).max(axis=2);mask=Image.fromarray(np.clip((lum.astype(np.float32)-150)*2.1,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(max(2,w/550)));glow=Image.composite(im,Image.new('RGB',im.size),mask).filter(ImageFilter.GaussianBlur(max(2,w/440)));from PIL import ImageChops
 im=ImageChops.screen(im,ImageEnhance.Brightness(glow).enhance(.85));im.save(ROOT/'art-source'/f'{name}.png',compress_level=4);im.thumbnail(websize,Image.Resampling.LANCZOS);im.save(ROOT/'public/art'/f'{name}.webp',quality=88,method=4);current(display,None,None,None);destroy_s(display,surf);print(name,w,h,round(time.time()-start,1),'sec',flush=True)

if __name__=='__main__':
 specs=[('hero','hero',3840,768,1.3,(1920,384)),('hero-uhd','hero',3840,2160,1.3,(1920,1080)),('hero-mobile','hero',3840,3456,1.3,(1000,900)),('survivor','survivor',4096,4096,1,(750,750)),('experiment','experiment',3840,2160,0,(800,450)),('anomaly','anomaly',3840,2160,2.7,(1100,650)),('evolution','evolution',3840,2160,4,(800,450)),('escape','escape',3840,2160,1,(1600,900)),('community','community',3840,416,1,(1920,208)),('community-mobile','community',3840,2160,1,(1200,675))]
 if len(sys.argv)>1:specs=[x for x in specs if x[0] in sys.argv[1:]]
 for args in specs:render(*args)
 destroy_c(display,ctx);term(display)
