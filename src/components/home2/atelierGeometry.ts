import * as THREE from "three";

export const lensX = .79;
export const joint = new THREE.Vector3(1.49, .225, -.26);
const wrap = (x: number) => -.092 * x * x;

function extrude(shape: THREE.Shape, depth: number, bevel: number) {
  const mesh = new THREE.ExtrudeGeometry(shape, {
    depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 24,
  });
  mesh.translate(0, 0, -depth / 2);
  return mesh;
}

// The brow, endpieces and saddle are cut from a single acetate blank.
function front(contour: THREE.Vector2[]) {
  const half = new THREE.Shape();
  half.moveTo(0, .222);
  half.bezierCurveTo(.26, .23, .32, .49, .81, .495);
  half.bezierCurveTo(1.13, .51, 1.41, .44, 1.54, .37);
  half.bezierCurveTo(1.58, .33, 1.56, .18, 1.5, .15);
  half.bezierCurveTo(1.41, .10, 1.43, -.23, 1.18, -.43);
  half.bezierCurveTo(.98, -.60, .64, -.59, .43, -.46);
  half.bezierCurveTo(.20, -.32, .21, -.10, .143, .055);
  half.quadraticCurveTo(.09, .137, 0, .135);
  const profile = half.getPoints(32);
  const face = new THREE.Shape([...profile, ...profile.slice(1,-1).reverse().map(p=>new THREE.Vector2(-p.x,p.y))]);
  for (const sign of [-1, 1]) {
    face.holes.push(new THREE.Path(contour.map(p => new THREE.Vector2(sign*(lensX+p.x),p.y))));
  }
  const geometry = extrude(face, .135, .026);
  const pos = geometry.attributes.position;
  const normal = geometry.attributes.normal;
  const v = new THREE.Vector3();
  for (let i=0; i<pos.count; i++) {
    const x=pos.getX(i);
    pos.setZ(i,pos.getZ(i)+wrap(x));
    v.fromBufferAttribute(normal,i);
    v.x += .184*x*v.z;
    v.normalize();
    normal.setXYZ(i,v.x,v.y,v.z);
  }
  return geometry;
}

function opticalBlank(contour: THREE.Vector2[]) {
  const points: number[] = [], indices: number[] = [], colors: number[] = [];
  const sectors=contour.length, rings=14;
  for (const side of [1,-1]) {
    const start=points.length/3;
    const point=(x:number,y:number,r:number) => {
      points.push(x,y,wrap(lensX+x)+.09*(1-r*r)+side*(.015+.005*(1-r*r)));
      const tint = THREE.MathUtils.clamp(0.84 - y * 0.42, 0.63, 1);
      colors.push(tint * 0.82, tint, tint * 0.94);
    };
    point(0,0,0);
    for(let ring=1;ring<=rings;ring++) {
      const r=ring/rings;
      contour.forEach(p=>point(p.x*r,p.y*r,r));
      for(let i=0;i<sectors;i++) {
        const a=start+1+(ring-1)*sectors+i, b=start+1+(ring-1)*sectors+(i+1)%sectors;
        const tri=(x:number,y:number,z:number)=>indices.push(x,...(side===1?[y,z]:[z,y]));
        if(ring===1) tri(start,a,b);
        else {tri(a-sectors,a,b);tri(a-sectors,b,b-sectors);}
      }
    }
  }
  const back=1+rings*sectors, edge=back-sectors;
  for(let i=0;i<sectors;i++) {
    const a=edge+i,b=edge+(i+1)%sectors;
    indices.push(a,a+back,b,b,a+back,b+back);
  }
  const mesh=new THREE.BufferGeometry();
  mesh.setAttribute("position",new THREE.Float32BufferAttribute(points,3));
  mesh.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  return mesh;
}

export function createAtelierGeometry() {
  const hole=new THREE.Shape();
  hole.moveTo(.57,.21);
  hole.bezierCurveTo(.56,.385,.25,.395,.02,.39);
  hole.bezierCurveTo(-.25,.39,-.49,.30,-.51,.16);
  hole.bezierCurveTo(-.55,-.035,-.46,-.31,-.28,-.40);
  hole.bezierCurveTo(-.08,-.51,.19,-.49,.35,-.36);
  hole.bezierCurveTo(.53,-.21,.565,.05,.57,.21);
  const outline=hole.getSpacedPoints(128).slice(0,-1);
  const arm=new THREE.Shape();
  arm.moveTo(0,.098);
  arm.bezierCurveTo(.51,.10,1.37,.05,1.88,.015);
  arm.bezierCurveTo(2.12,.0,2.27,-.24,2.48,-.37);
  arm.bezierCurveTo(2.57,-.44,2.51,-.54,2.40,-.50);
  arm.bezierCurveTo(2.20,-.44,2.06,-.15,1.83,-.13);
  arm.bezierCurveTo(1.31,-.085,.39,-.17,0,-.10);
  arm.closePath();
  const temple=extrude(arm,.077,.024);
  const pos=temple.attributes.position;
  for(let i=0;i<pos.count;i++) {
    const t=pos.getX(i)/2.5;
    pos.setZ(i,pos.getZ(i)+.30*t*t-.085*Math.sin(t*Math.PI));
  }
  temple.computeVertexNormals();
  const padWire=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(.24,.028,-.045),new THREE.Vector3(.24,.015,-.13),
    new THREE.Vector3(.187,-.078,-.204),new THREE.Vector3(.198,-.136,-.215),
  ]),24,.014,10,false);
  return {frame:front(outline),lens:opticalBlank(outline),temple,padWire};
}

// A polished dark tortoiseshell with translucent-looking amber inclusions.
export function acetateMaterial() {
  const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.24,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.3,
  });
  material.onBeforeCompile=shader=>{
    shader.vertexShader="varying vec3 acetatePosition;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nacetatePosition = position;");
    shader.fragmentShader=`varying vec3 acetatePosition;
      float hashCell(vec3 p){return fract(sin(dot(p,vec3(37.1,91.7,27.3)))*4375.13);}
      float grain(vec3 p){
        vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(hashCell(i),hashCell(i+vec3(1,0,0)),f.x),
          mix(hashCell(i+vec3(0,1,0)),hashCell(i+vec3(1,1,0)),f.x),f.y),
          mix(mix(hashCell(i+vec3(0,0,1)),hashCell(i+vec3(1,0,1)),f.x),
          mix(hashCell(i+vec3(0,1,1)),hashCell(i+vec3(1)),f.x),f.y),f.z);
      }
    `+shader.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      vec3 p=acetatePosition*vec3(5.1,8.,6.);
      float m=grain(p+1.7*grain(p*1.6))*.72+.28*grain(p*2.8);
      float amber=smoothstep(.44,.73,m);
      float flecks=grain(p*4.5+vec3(m*2.));
      vec3 base=mix(vec3(.012,.006,.005),vec3(.36,.127,.029),amber);
      diffuseColor.rgb=mix(base,vec3(.45,.205,.065),smoothstep(.63,.88,m)*flecks*.55);
    `);
  };
  return material;
}
