// The landscape: height function and terrain mesh.
import * as THREE from 'three';
import {R,ss} from '../core/util.js';
import {scene} from '../core/renderer.js';

/* ---------- landscape ---------- */
function H(x,z){let h=-62;
  h-=55*Math.exp(-(((x-330)/95)**2));
  h+=200*ss(430,1150,x)+18*Math.sin(z*.004)*ss(500,900,x);
  h-=24*Math.exp(-(((x+330)/60)**2));
  h+=55*ss(-420,-950,x);
  h-=45*ss(280,950,z)*ss(-450,-250,x);
  h+=35*ss(-300,-1100,z);
  h+=4*Math.sin(x*.013+z*.007)+3*Math.sin(z*.021-x*.005)+1.5*Math.sin(x*.05)*Math.sin(z*.043);
  {const tg=-6-89*ss(-540,-320,x)+40*ss(-560,-1000,x),m=ss(-420,-300,z)*(1-ss(650,820,z))*(1-ss(-330,-290,x))*(1-ss(-1120,-1300,x)),k=8,sm=(h+tg+Math.sqrt((h-tg)**2+k*k))/2;h+=(sm-h)*m}
  return h}
{const g=new THREE.PlaneGeometry(6000,6000,240,240);g.rotateX(-Math.PI/2);const p=g.attributes.position;const col=[];
 const a=new THREE.Color('#b9a57b'),b=new THREE.Color('#7f8452'),c=new THREE.Color('#8f7a58'),t=new THREE.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const h=H(x,z);p.setY(i,h);
   t.copy(a).lerp(b,ss(420,700,x)*.8+.15*Math.sin(x*.02+z*.03)).lerp(c,ss(-70,-110,h)*.6);t.offsetHSL(0,0,(R()-.5)*.04);col.push(t.r,t.g,t.b)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));m.receiveShadow=true;scene.add(m)}
function terrainY(x,z){const s=25,gx=(x+3000)/s,gz=(z+3000)/s,i=Math.floor(gx),j=Math.floor(gz),fx=gx-i,fz=gz-j,X=i*s-3000,Z=j*s-3000;
  const a=H(X,Z),b=H(X+s,Z),c=H(X,Z+s),d=H(X+s,Z+s);return (a*(1-fx)+b*fx)*(1-fz)+(c*(1-fx)+d*fx)*fz}

export {H,terrainY};
