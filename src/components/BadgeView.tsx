import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as T from 'three';
import { foilVertex, foilFragment, stampFragment, auroraFragment } from '../shaders/badgeFoil';
import SurfaceFinishControls from './SurfaceFinishControls';
import './badge.css';

type Foil = 'aurora' | 'stars' | 'glitter' | 'stamp' | 'none';

function makeMicroGrainTexture() {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  let seed = 73421;
  for (let i = 0; i < size * size; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const grain = 122 + ((seed >>> 24) % 13);
    const index = i * 4;
    data[index] = grain;
    data[index + 1] = grain;
    data[index + 2] = grain;
    data[index + 3] = 255;
  }
  const texture = new T.DataTexture(data, size, size, T.RGBAFormat);
  texture.wrapS = T.RepeatWrapping;
  texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(5, 5);
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

function makeFace() {
  const geometry = new T.PlaneGeometry(2, 2, 96, 96);
  const positions = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < positions.count; i++) {
    const u = positions.getX(i), v = positions.getY(i);
    const x = u * Math.sqrt(1 - v*v/2), y = v * Math.sqrt(1 - u*u/2);
    const r2 = x*x + y*y;
    positions.setXYZ(i, x, y, 0.045 + 0.105 * Math.sqrt(Math.max(0, 1-r2)));
    uv.setXY(i, (x+1)/2, (y+1)/2);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function makeWrappedArtworkRing() {
  const segments = 256;
  const innerRadius = 0.91;
  const outerRadius = 0.96;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    for (const radius of [innerRadius, outerRadius]) {
      const x = radius * cos;
      const y = radius * sin;
      // Match the front face's square-to-disc UV mapping so this samples its printed edge.
      const imageX = x / Math.sqrt(1 - y * y / 2);
      const imageY = y / Math.sqrt(1 - x * x / 2);
      positions.push(x, y, 0);
      uvs.push((imageX + 1) / 2, (imageY + 1) / 2);
    }
  }
  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function Badge({ artwork, mask, foil, strength, matte, back, zoom, offset, aim }: {
  artwork: HTMLImageElement | null; mask: T.Texture | null; foil: Foil; strength: number; matte: boolean; back: boolean; zoom: number;
  offset: number[]; aim: { current: number[] };
}) {
  const group = useRef<T.Group>(null);
  const face = useMemo(makeFace, []);
  const wrappedRing = useMemo(makeWrappedArtworkRing, []);
  const microGrain = useMemo(makeMicroGrainTexture, []);
  const foilUniforms = useMemo(() => ({ grain: { value: foil === 'glitter' ? 1 : 0 }, intensity: { value: strength } }), [foil, strength]);
  const texture = useMemo(() => {
    if (!artwork) return null;
    const t = new T.Texture(artwork);
    t.colorSpace = T.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  }, [artwork]);
  useEffect(() => () => texture?.dispose(), [texture]);
  useEffect(() => () => face.dispose(), [face]);
  useEffect(() => () => wrappedRing.dispose(), [wrappedRing]);
  useEffect(() => () => microGrain.dispose(), [microGrain]);
  if (texture && artwork) {
    const side = Math.min(artwork.width, artwork.height) / zoom;
    texture.repeat.set(side/artwork.width, side/artwork.height);
    texture.offset.set((1-texture.repeat.x)*offset[0], (1-texture.repeat.y)*(1-offset[1]));
  }
  const stampUniforms = useMemo(() => ({
    stampMask: { value: mask },
    customMask: { value: Boolean(mask) },
    intensity: { value: strength },
    crop: { value: new T.Vector4(1, 1, 0, 0) },
  }), [mask]);
  if (texture) {
    stampUniforms.crop.value.set(texture.repeat.x, texture.repeat.y, texture.offset.x, texture.offset.y);
  }
  useFrame((_, dt) => {
    if (!group.current) return;
    const rot = group.current.rotation;
    rot.x = T.MathUtils.damp(rot.x, aim.current[1]*0.42, 8, dt);
    rot.y = T.MathUtils.damp(rot.y, (back ? Math.PI : 0) + aim.current[0]*0.52, 8, dt);
  });
  const filmShader = { aurora: auroraFragment, stamp: stampFragment, stars: foilFragment, glitter: foilFragment };
  const steel = <meshStandardMaterial color="#b9c2c5" metalness={0.94} roughness={0.3}/>;
  const darkSteel = <meshStandardMaterial color="#59666c" metalness={0.88} roughness={0.4}/>;
  const pinMetal = <meshStandardMaterial color="#e0e2dd" metalness={0.96} roughness={0.2}/>;
  const backMetal = <meshStandardMaterial color="#aeb7ba" metalness={0.72} roughness={0.86} roughnessMap={microGrain} bumpMap={microGrain} bumpScale={0.0015}/>;
  return <group ref={group}>
    <mesh geometry={face}><meshPhysicalMaterial map={texture} roughness={matte ? .84 : .36} roughnessMap={matte ? microGrain : undefined} bumpMap={matte ? microGrain : undefined} bumpScale={matte ? .0012 : 0} clearcoat={matte ? .06 : 1} clearcoatRoughness={matte ? .72 : .075}/></mesh>
    {foil !== 'none' && <mesh geometry={face} position-z={.0006}>
      <shaderMaterial vertexShader={foilVertex} key={foil} fragmentShader={filmShader[foil]}
        uniforms={foil === 'stamp' ? stampUniforms : foilUniforms} transparent depthWrite={false} />
    </mesh>}
    <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[1,1,.09,128]}/>{steel}</mesh>
    <mesh position={[0,0,.029]}><torusGeometry args={[.986,.014,12,128]}/>{steel}</mesh>
    <mesh position={[0,0,-.029]}><torusGeometry args={[.986,.014,12,128]}/>{steel}</mesh>
    <mesh position={[0,0,-.05]}><torusGeometry args={[.965,.037,20,128]}/>{steel}</mesh>
    <mesh position={[0,0,-.09]} rotation={[Math.PI,0,0]}><circleGeometry args={[.925,128]}/>{backMetal}</mesh>
    {texture && <mesh geometry={wrappedRing} position={[0,0,-.092]} rotation={[Math.PI,0,0]}>
      <meshStandardMaterial map={texture} metalness={0.08} roughness={0.68} side={T.DoubleSide}/>
    </mesh>}
    <mesh position={[0,0,-.095]}><torusGeometry args={[.91,.006,8,160]}/>{darkSteel}</mesh>
    <mesh position={[0,0,-.094]}><torusGeometry args={[.96,.008,8,160]}/>{steel}</mesh>
    <mesh position={[0,0,-.096]} rotation={[Math.PI,0,0]}><ringGeometry args={[.84,.865,128]}/>{darkSteel}</mesh>
    <mesh position={[0,0,-.098]} rotation={[Math.PI,0,0]}><ringGeometry args={[.76,.767,128]}/>{darkSteel}</mesh>
    <mesh position={[0,0,-.101]} rotation={[Math.PI,0,0]}><circleGeometry args={[.018,32]}/>{darkSteel}</mesh>
    {[-.59,.59].map(x => <group key={x} position={[x,.09,-.118]} rotation={[0,Math.PI/2,0]}>
      <mesh><cylinderGeometry args={[.075,.075,.035,48]}/>{darkSteel}</mesh>
      <mesh position={[0,0,.021]}><torusGeometry args={[.057,.014,16,40]}/>{pinMetal}</mesh>
      <mesh position={[0,0,.023]}><cylinderGeometry args={[.027,.027,.012,32]}/>{pinMetal}</mesh>
    </group>)}
    <mesh position={[0,.09,-.14]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.014,.014,1.08,16]}/>{pinMetal}</mesh>
    <mesh position={[0,.055,-.14]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.009,.009,1.08,12]}/>{pinMetal}</mesh>
    <mesh position={[-.60,.09,-.14]} rotation={[0,0,Math.PI/2]}><torusGeometry args={[.052,.013,16,40]}/>{pinMetal}</mesh>
    <mesh position={[-.60,.09,-.14]}><cylinderGeometry args={[.033,.033,.035,32]}/>{darkSteel}</mesh>
    <mesh position={[.60,.09,-.14]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.047,.012,16,40]}/>{pinMetal}</mesh>
    <mesh position={[.45,.09,-.133]} rotation={[0,0,-.12]}><cylinderGeometry args={[.012,.012,.25,12]}/>{pinMetal}</mesh>
  </group>;
}

export default function BadgeView() {
  const [src,setSrc] = useState(import.meta.env.BASE_URL+'shikishi/deepwater.webp');
  const [art,setArt] = useState<HTMLImageElement|null>(null);
  const [error,setError] = useState('');
  const [foil, setFoil] = useState<Foil>(new URLSearchParams(location.search).get('finish') === 'stamp' ? 'stamp' : 'aurora');
  const [matte,setMatte] = useState(false), [back,setBack] = useState(false);
  const [finishStrength,setFinishStrength] = useState(1);
  const [zoom,setZoom] = useState(1), [offset,setOffset] = useState([.5,.5]);
  const [maskFile, setMaskFile] = useState<File | null>(null);
  const [mask, setMask] = useState<T.Texture | null>(null);
  const [maskError, setMaskError] = useState('');
  useEffect(() => {
    setMask(null);
    setMaskError('');
    if (!maskFile) return;
    const url = URL.createObjectURL(maskFile);
    const img = new Image();
    let loaded: T.Texture | undefined;
    img.onload = () => {
      loaded = new T.Texture(img);
      loaded.needsUpdate = true;
      setMask(loaded);
    };
    img.onerror = () => setMaskError('蒙版读取失败，当前使用双线边框');
    img.src = url;
    return () => {
      img.onload = img.onerror = null;
      URL.revokeObjectURL(url);
      loaded?.dispose();
    };
  }, [maskFile]);
  const isStamp = foil === 'stamp';
  const aim = useRef([0,0]);
  useEffect(() => {
    const img = new Image();
    img.onload = () => { setArt(img); setError(''); setZoom(1); setOffset([.5,.5]); setBack(false); };
    img.onerror = () => setError('图片读取失败，请重新选择');
    img.src = src;
    return () => { img.onload = img.onerror = null; if (src.startsWith('blob:')) URL.revokeObjectURL(src); };
  }, [src]);
  return <main className="studio-layout"><div className="badge-stage studio-stage" onPointerLeave={() => {aim.current=[0,0];}} onPointerMove={e=>{
    const b=e.currentTarget.getBoundingClientRect();
    aim.current=[2*(e.clientX-b.left)/b.width-1,2*(e.clientY-b.top)/b.height-1];
  }}>
    <Canvas camera={{position:[0,0,3.7],fov:39}} dpr={[1,2]}>
      <ambientLight intensity={.8}/><directionalLight position={[2,4,5]} intensity={1.6}/>
      <Environment resolution={128}><Lightformer position={[-2,2,4]} scale={[1,5,1]} intensity={4}/><Lightformer position={[2,-1,-4]} scale={[3,5,1]} intensity={3} rotation={[0,Math.PI,0]}/></Environment>
      <Badge artwork={art} mask={mask} foil={foil} strength={finishStrength} matte={matte || isStamp} back={back} zoom={zoom} offset={offset} aim={aim}/>
    </Canvas>
  </div><section className="badge-panel studio-panel"><h1>吧唧工坊</h1><p>圆形马口铁徽章</p>
    <label className="badge-upload">更换图案<input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0]; if(f)setSrc(URL.createObjectURL(f)); e.target.value='';}}/></label>
    {error && <span role="alert">{error}</span>}
    <label>底材覆膜<select disabled={isStamp} value={matte || isStamp?'matte':'gloss'} onChange={e=>setMatte(e.target.value==='matte')}><option value="gloss">亮膜</option><option value="matte">哑膜</option></select></label>
    <SurfaceFinishControls kind="badge" finish={foil} onFinishChange={value => setFoil(value as Foil)} strength={finishStrength} onStrengthChange={setFinishStrength} />
    {isStamp && <div className="badge-mask">
      <label className="badge-upload">{mask ? '更换烫箔蒙版' : '上传烫箔蒙版'}<input type="file" accept="image/*" onChange={e => {
        const file = e.target.files?.[0];
        if (file) setMaskFile(file);
        e.target.value = '';
      }}/></label>
      <p>默认双线边框。上传与底图对齐的蒙版，白色烫箔，黑色或透明处保留哑面。</p>
      {maskError && <span role="alert">{maskError}</span>}
      {maskFile && <button onClick={() => setMaskFile(null)}>恢复双线边框</button>}
    </div>}
    <label>图案缩放<input type="range" min="1" max="3" step=".01" value={zoom} onChange={e=>setZoom(+e.target.value)}/></label>
    {['水平位置','垂直位置'].map((s,i)=><label key={s}>{s}<input type="range" min="0" max="1" step=".01" value={offset[i]} onChange={e=>setOffset(offset.map((n,j)=>j===i?+e.target.value:n))}/></label>)}
    <button onClick={()=>setBack(!back)}>{back?'查看正面':'翻看背面'}</button></section></main>;
}





