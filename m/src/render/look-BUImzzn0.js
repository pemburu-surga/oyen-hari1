const v=`
float hash3(vec3 p){p=fract(p*.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vnoise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);
 return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.0;for(int i=0;i<4;i++){s+=a*vnoise(p);p*=2.03;a*=.5;}return s;}
float hatchLines(vec3 p,vec3 d,float freq,float width){float v=dot(p,d)*freq;float w=fwidth(v)+1e-4;float f=abs(fract(v)-.5);return 1.0-smoothstep(width-w,width+w,f);}
`,c=new WeakSet;function h(e,o="set",{grain:r=1,hatch:a=0}={}){if(!e||c.has(e)||!e.isMeshToonMaterial)return;c.add(e);const s=e.onBeforeCompile,i=e.customProgramCacheKey?.bind(e);e.onBeforeCompile=(f,l)=>{s&&s.call(e,f,l),o==="set"&&(f.vertexShader=`varying vec3 vWP;
`+f.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vWP=(modelMatrix*vec4(transformed,1.0)).xyz;`)),f.fragmentShader=(o==="set"?`varying vec3 vWP;
`:"")+v+f.fragmentShader;const t=o==="set"?"vWP":"vRest",n=o==="set"?`float dn=fbm(${t}*1.3)-.5,gr=vnoise(${t}*38.0)-.5,sp=step(.92,vnoise(${t}*9.0+3.1));diffuseColor.rgb*=1.0+${(.16*r).toFixed(3)}*dn+${(.05*r).toFixed(3)}*gr-.06*sp*${r.toFixed(2)};`:`float st=vnoise(vec3(${t}.x*70.0,${t}.y*13.0,${t}.z*70.0))-.5,lo=fbm(${t}*4.0)-.5;float cloth=step(.5,max(max(shA.x*smoothstep(-.001,.001,fS),paA.x*smoothstep(-.001,.001,fP)),scA.x*smoothstep(-.001,.001,fC)));
    float weave=(sin(${t}.x*420.0)*sin(${t}.y*420.0)+sin(${t}.z*420.0)*sin(${t}.y*410.0))*.5;
    diffuseColor.rgb*=1.0+mix(.10*st+.06*lo,.035*weave+.08*lo,cloth);`;f.fragmentShader=f.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+n),o==="fur"&&(f.fragmentShader=f.fragmentShader.replace(n,"").replace("diffuseColor.rgb*=col;",`diffuseColor.rgb*=col;
`+n));const m=a?`float lumO=dot(outgoingLight,vec3(.299,.587,.114)),lumB=dot(diffuseColor.rgb,vec3(.299,.587,.114));float shade=lumO/max(lumB,.002);
   float hm=hatchLines(${t},normalize(vec3(.62,.78,.1)),${o==="set"?"9.0":"22.0"},.07)*(1.0-smoothstep(.62,.9,shade))*${(.22*a).toFixed(3)};
   hm+=hatchLines(${t},normalize(vec3(-.55,.8,.25)),${o==="set"?"9.0":"22.0"},.06)*(1.0-smoothstep(.45,.7,shade))*${(.18*a).toFixed(3)};
   outgoingLight*=1.0-hm;`:"";f.fragmentShader=f.fragmentShader.replace("#include <opaque_fragment>",m+`
#include <opaque_fragment>`)},e.customProgramCacheKey=()=>(i?i():"")+"|look-"+o+r+a,e.needsUpdate=!0}function d(e,o){e.traverse(r=>{if(!r.isMesh||r.name==="ink")return;const a=Array.isArray(r.material)?r.material:[r.material];for(const s of a)r.isSkinnedMesh?h(s,"fur",o):h(s,"set",o)})}export{h as enrich,d as enrichScene};
