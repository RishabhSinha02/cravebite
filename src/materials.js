import * as T from "three";

// All positions here are in camera space. The highlights follow the camera
// reflection across the folds, as they would under a studio strip light.
const vertexShader = `
varying vec3 N, P, tint, tangentDir;
varying vec2 st;
void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  P=p.xyz;
  st=uv;
  N=normalMatrix*normal;
  tangentDir=normalMatrix*cross(normal,vec3(.0,1.,.41));
  tint=color;
  gl_Position=projectionMatrix*p;
}`;
const common = `
varying vec3 N,P,tint,tangentDir;
varying vec2 st;
uniform sampler2D surface;
uniform float separation;
vec3 facing(){return normalize(N)*(gl_FrontFacing?1.:-1.);}
`;
const finish = `
#include <colorspace_fragment>
}`;
const crust =
  common +
  `
void main(){
 vec3 n=facing();
 vec3 map=texture2D(surface,st).rgb;
 vec3 t=normalize(tangentDir);
 vec3 b=cross(t,n);
 vec2 slope=map.rg*2.-1.;
 n=normalize(n+.93*(t*slope.x+b*slope.y));
 float grain=clamp(map.b*1.65+.11,.08,1.45);
 vec3 key=normalize(vec3(-.46,.79,.42));
 float diffuse=max(0.,dot(n,key));
 float back=max(0.,dot(n,normalize(vec3(.63,.71,-.4))));
 float glint=pow(max(0.,dot(n,normalize(key-normalize(P)))),24.);
 vec3 light=vec3(.50,.395,.34)+vec3(1.02,.98,.93)*diffuse+vec3(1.06,.86,.59)*back;
 vec3 baked=tint*light*vec3(grain,pow(grain,1.23),pow(grain,1.36));
 gl_FragColor=vec4(baked+glint*.092*grain,1.);
` +
  finish;

const ganache =
  common +
  `
float panel(vec3 r,vec3 dir,vec2 size,float feather){
 vec3 z=normalize(dir),x=normalize(cross(z,vec3(0.,1.,0.))),y=cross(x,z);
 vec2 p=vec2(dot(r,x),dot(r,y))/max(.001,dot(r,z));
 vec2 d=abs(p)-size;
 return 1.-smoothstep(-feather,feather,length(max(d,vec2(0.)))+min(max(d.x,d.y),0.));
}
void main(){
 vec3 n=facing(),v=normalize(-P);
 float variation=texture2D(surface,st*.36).b-.52;
 vec3 r=reflect(-v,n);
 float fres=pow(1.-max(0.,dot(n,v)),4.);
 float soft=.12+variation*.075;
 float sheen=panel(r,vec3(-.85,1.,.48),vec2(.68,.126),soft)*.38
  +panel(r,vec3(.8,.9,-.63),vec2(.64,.28),soft)*.91
  +panel(r,vec3(.88,.05,.39),vec2(.17,.49),soft)*.12
  +panel(r,vec3(-.4,.4,1.),vec2(.88,.6),.56)*.053;
 float diffuse=max(dot(n,normalize(vec3(-.45,.72,.63))),0.);
 vec3 color=tint*(.46+diffuse*1.08+.068*variation);
 float occlusion=mix(1.,.70,(1.-separation)*(1.-smoothstep(.055,.19,tint.r)));
 gl_FragColor=vec4((color+vec3(1.,.96,.91)*(sheen*(.58+fres)+.042*fres))*occlusion,1.);
` +
  finish;
export async function surfaces() {
  const surface = await new T.TextureLoader().loadAsync("/crust.png");
  surface.wrapS = surface.wrapT = T.RepeatWrapping;
  surface.anisotropy = 4;
  const separation = { value: 0 };
  const make = (fragmentShader) =>
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      side: T.DoubleSide,
      vertexColors: true,
      uniforms: { surface: { value: surface }, separation },
    });
  return { baked: make(crust), chocolate: make(ganache), surface, separation };
}
