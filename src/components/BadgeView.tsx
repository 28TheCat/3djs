import MobilePanelHeading from '@/components/MobilePanelHeading';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { finishes } from '../shaders/surfaceFinish';
import { PrintedSurface } from './PrintedSurface';
import { useMaterialShortcut, useEdit, type Print } from '../workbench/edit';
import { Select, SelectItem } from '@/components/ui/select';
import { Slider as RangeSlider } from '@/components/ui/slider';
import { CropGuide, useCropGuide } from './CropGuide';
import { loadImage } from '../utils/imageIO';
import { useDisplayMotion } from './DisplayMotion';
import { CardMotion } from '../utils/cardMotion';
import { LightingPicker, useLighting } from './Lighting';
import { Upload } from 'lucide-react';
import SceneLoader from './SceneLoader';
import StudioStage from './StudioStage';
import { useLocale } from '../i18n';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import PreviewCanvas from './PreviewCanvas';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as T from 'three';
import { foilVertex, foilFragment, stampFragment, auroraFragment } from '../shaders/badgeFoil';
import SurfaceFinishControls from './SurfaceFinishControls';

type Foil = 'aurora' | 'stars' | 'glitter' | 'stamp' | 'none';

function makeMicroGrainTexture(silver = false) {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  let seed = 73421;
  for (let i = 0; i < size * size; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const grain = silver ? 198 + (seed >>> 26) * .75 : 122 + ((seed >>> 24) % 13);
    const index = i * 4;
    data[index] = grain;
    data[index + 1] = grain;
    data[index + 2] = grain;
    data[index + 3] = 255;
  }
  const texture = new T.DataTexture(data, size, size, T.RGBAFormat);
  texture.wrapS = T.RepeatWrapping;
  texture.wrapT = T.RepeatWrapping;
  texture.repeat.setScalar(silver ? 3.25 : 5);
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

function makePressedBack() {
  // Radius, depth from the middle of the shell, and local ambient shading.
  const profile = [
    [0, .044, 1], [.75, .044, 1], [.782, .044, .97],
    [.793, .046, .81], [.804, .052, .68], [.817, .064, .66],
    [.893, .119, .83], [.906, .127, .95], [.922, .131, 1],
    [.935, .130, 1], [.947, .124, .94], [.955, .113, .76],
    [.959, .098, .42], [.961, .086, .19], [.964, .082, .12],
  ];
  const geometry = new T.LatheGeometry(profile.map(([r, depth]) => new T.Vector2(r, -depth)), 256);
  const { position, uv } = geometry.attributes;
  const colors = [];
  for (let i = 0; i < position.count; i++) {
    // Project across the disc to keep the grain uniform even at the centre.
    uv.setXY(i, position.getX(i) / 2 + .5, position.getZ(i) / 2 + .5);
    const shade = profile[i % profile.length][2];
    colors.push(shade, shade, shade);
  }
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  return geometry;
}

function makePrintEdge() {
  // Radius, depth and sampling radius on the cropped artwork.
  const profile = [
    [.964, .082, .866], [.966, .09, .873], [.970, .096, .88],
    [.976, .098, .886], [.984, .096, .893], [.992, .088, .903],
    [.998, .075, .915], [1, .058, .929], [1, -.045, 1],
  ];
  const geometry = new T.LatheGeometry(profile.map(([r, depth]) => new T.Vector2(r, -depth)), 256);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const [radius, , sample] = profile[i % profile.length];
    const scale = sample / (2 * radius);
    uv.setXY(i, .5 + position.getX(i) * scale, .5 - position.getZ(i) * scale);
  }
  return geometry;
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

type BadgeAim = { active: boolean; x: number; y: number; mouse: boolean };

function Badge({ design, artwork, mask, foil, strength, matte, back, zoom, offset, aim }: {
  design?:Print; artwork: HTMLImageElement | null; mask: T.Texture | null; foil: Foil; strength: number; matte: boolean; back: boolean; zoom: number;
  offset: number[]; aim: { current: BadgeAim };
}) {
  const group = useRef<T.Group>(null);
  const settings = useDisplayMotion();
  const [motion] = useState(() => new CardMotion(back));
  const face = useMemo(makeFace, []);
  const microGrain = useMemo(makeMicroGrainTexture, []);
  const pressedBack = useMemo(makePressedBack, []);
  const edge = useMemo(makePrintEdge, []);
  useEffect(() => () => edge.dispose(), [edge]);
  const silverGrain = useMemo(() => makeMicroGrainTexture(true), []);
  useEffect(() => () => pressedBack.dispose(), [pressedBack]);
  useEffect(() => () => silverGrain.dispose(), [silverGrain]);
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
  // Ref and uniform changes need a frame even when no mesh prop changes.
  const invalidate = useThree(state => state.invalidate);
  useEffect(() => {
    invalidate();
  }, [invalidate, settings, back, artwork, mask, foil, strength, matte, zoom, offset]);
  useFrame((_, delta) => {
    if (!group.current) return;
    const { x, y, mouse, active } = aim.current;
    const moving = motion.step(delta > .1 ? 1 / 60 : delta, back, active, y, x, mouse, settings);
    motion.apply(group.current, 1.5);
    if (moving) invalidate();
  });
  const filmShader = { aurora: auroraFragment, stamp: stampFragment, stars: foilFragment, glitter: foilFragment };
  const printedBack=useMemo(()=>{
    if(!design || (!design.project.back.layers.length && !design.project.back.finish && design.project.back.background==='#b7b9be'))return;
    return new T.TextureLoader().load(design.back,t=>{t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;invalidate()});
  },[design,invalidate]);
  useEffect(()=>()=>printedBack?.dispose(),[printedBack]);
  return <group ref={group} scale-z={design ? design.project.depth*58/(4*design.project.width) : 1}>
    {printedBack && <mesh rotation-y={Math.PI} position-z={-.045}>
      <circleGeometry args={[.75,128]}/>{design && <PrintedSurface texture={printedBack} coating={design.coating} reverse/>}
    </mesh>}
    <mesh geometry={face}>
      {design && texture && foil==='none'
        ? <PrintedSurface texture={texture} coating={design.coating}/>
        : <meshPhysicalMaterial map={texture} roughness={matte ? .84 : .36} roughnessMap={matte ? microGrain : undefined} bumpMap={matte ? microGrain : undefined} bumpScale={matte ? .0012 : 0} clearcoat={matte ? .06 : 1} clearcoatRoughness={matte ? .72 : .075}/> }
    </mesh>
    {foil !== 'none' && <mesh geometry={face} position-z={.0006}>
      <shaderMaterial vertexShader={foilVertex} key={foil} fragmentShader={filmShader[foil]}
        uniforms={foil === 'stamp' ? stampUniforms : foilUniforms} transparent depthWrite={false} />
    </mesh>}
    <mesh geometry={edge} rotation={[Math.PI/2,0,0]}>
      <meshPhysicalMaterial map={texture} roughness={matte ? .84 : .42} clearcoat={matte ? .06 : .6} />
    </mesh>
    <mesh geometry={pressedBack} rotation={[Math.PI/2,0,0]}>
      <meshStandardMaterial vertexColors color="#e2e1db" metalness={.83} roughness={.56}
        map={silverGrain} roughnessMap={silverGrain} bumpMap={silverGrain} bumpScale={.00047}/>
    </mesh>
  </group>;
}

export default function BadgeView() {
  const edit=useEdit();
  const [design,setDesign]=useState<Print>();
  const { rig } = useLighting();
  const { t } = useLocale();
  const defaultArt = import.meta.env.BASE_URL + 'shikishi/pink-heart.png';
  const [sidebar, setSidebar] = useState<HTMLDivElement | null>(null);
  const [artFile, setArtFile] = useState<File|string>();
  const [art,setArt] = useState<HTMLImageElement|null>(null);
  const [loadingArt, setLoadingArt] = useState(true);
  const [error,setError] = useState('');
  const [foil, setFoil] = useState<Foil>(new URLSearchParams(location.search).get('finish') === 'stamp' ? 'stamp' : 'aurora');
  const [matte,setMatte] = useState(false), [back,setBack] = useState(false);
  const [finishStrength,setFinishStrength] = useState(1);
  const [zoom,setZoom] = useState(1), [offset,setOffset] = useState([.5,.5]);
  const guide = useCropGuide();
  const [maskFile, setMaskFile] = useState<File | null>(null);
  const [mask, setMask] = useState<T.Texture | null>(null);
  const [maskError, setMaskError] = useState('');
  useEffect(() => {
    setMask(null);
    setMaskError('');
    if (!maskFile) return;
    let active = true;
    let loaded: T.Texture | undefined;
    void loadImage(maskFile).then((img) => {
      if (!active) return;
      loaded = new T.Texture(img);
      loaded.needsUpdate = true;
      setMask(loaded);
    }).catch(() => {
      if (active) setMaskError('蒙版读取失败，当前使用双线边框');
    });
    return () => {
      active = false;
      loaded?.dispose();
    };
  }, [maskFile]);
  const isStamp = foil === 'stamp';
  const aim = useRef<BadgeAim>({ active: false, x: 0, y: 0, mouse: false });
  const wake = useRef<() => void>(() => {});
  const loadedFile = useRef<File | string | null | undefined>(null);
  useEffect(() => {
    if (loadedFile.current === artFile) return;
    let active = true;
    setLoadingArt(true);
    setError('');
    const image = artFile ? loadImage(artFile) : loadImage(defaultArt).catch(() =>
      active ? loadImage(import.meta.env.BASE_URL + 'shikishi/deepwater.webp') : null
    );
    void image.then((img) => {
      if (!active || !img) return;
      const useDefaultCrop = !artFile && img.src.endsWith(defaultArt);
      loadedFile.current = artFile;
      setArt(img);
      setZoom(useDefaultCrop ? 1.32 : 1);
      setOffset(useDefaultCrop ? [0, 0] : [.5, .5]);
      setBack(false);
    }).catch(() => {
      if (active) setError('图片读取失败，请重新选择');
    }).finally(() => {
      if (active) setLoadingArt(false);
    });
    return () => { active = false; };
  }, [artFile, defaultArt]);
  const toggleFlip = () => setBack(value => !value);

  const openEditor = (materials = false)=>edit({materials, reverse: materials && back, front:art?.src,apply:result=>{
      setDesign(result);setArtFile(result.front);setFoil('none');setMatte(result.project.front.finish===0);
    }});
  useMaterialShortcut(() => openEditor(true));

  function release() {
    aim.current = { active: false, x: 0, y: 0, mouse: false };
    wake.current();
  }

  return <main className="studio-layout">
    <StudioStage sidebar={sidebar} flipped={back} onFlip={art ? toggleFlip : undefined} title="吧唧预览">
      <div className="badge-stage studio-stage" onPointerEnter={guide.dismiss} onPointerLeave={release} onPointerCancel={release} onPointerUp={e => { if (e.pointerType !== 'mouse') release(); }} onPointerMove={e=>{
    const b=e.currentTarget.getBoundingClientRect();
    aim.current = {
      active: true,
      x: (2 * (e.clientY - b.top) / b.height - 1) * .42,
      y: (2 * (e.clientX - b.left) / b.width - 1) * .52,
      mouse: e.pointerType === 'mouse',
    };
    wake.current();
  }}>
    <PreviewCanvas frameloop="demand" onCreated={({ invalidate }) => { wake.current = invalidate; }} camera={{position:[0,0,3.7],fov:39}}>
      <ambientLight intensity={[.8, 1.2, .55, .35, .4, .25][rig.id]}/>
      <directionalLight color={rig.key} position={rig.id ? [...rig.direction] : [2,4,5]} intensity={rig.id ? 2.4 : 1.6}/>
      {rig.id !== 0 && <directionalLight color={rig.fill} position={[-rig.direction[0], -.4, .5]} intensity={rig.id === 4 ? 2.4 : .8}/>}
      <Environment resolution={128}><Lightformer color={rig.key} position={[-2,2,4]} scale={[1,5,1]} intensity={4}/><Lightformer color={rig.id ? rig.fill : "#ffffff"} position={[2,-1,-4]} scale={[3,5,1]} intensity={3} rotation={[0,Math.PI,0]}/></Environment>
      <Suspense fallback={null}>{art && <Badge design={design} artwork={art} mask={mask} foil={foil} strength={finishStrength} matte={matte || isStamp} back={back} zoom={zoom} offset={offset} aim={aim}/>}</Suspense>
    </PreviewCanvas>
    {!art && error && <span role="alert" style={{ position: 'absolute' }}>{t(error)}</span>}
    <SceneLoader active={loadingArt} label={t('正在加载图案')} />
    <SceneLoader active={!loadingArt && isStamp && !!maskFile && !mask && !maskError} label={t('正在加载蒙版')} />
    {art && guide.visible && <CropGuide image={art} circle
      settings={{ aspect: 1, zoom, x: offset[0] * 100, y: offset[1] * 100 }} />}
  </div>
      </StudioStage><section className="badge-panel studio-panel">
        <MobilePanelHeading title={t('吧唧工坊')} /><h1>{t('吧唧工坊')}</h1><p>{t('圆形马口铁徽章')}</p>
    <div className="stage-controls" ref={setSidebar} />
          <Button variant="default" className="controls__btn" onClick={() => openEditor()}>{t('编辑')}</Button>
          <LightingPicker />
    <Label className="badge-upload"><Upload />{t('更换图案')}<Input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0]; if(f){setDesign(undefined);setArtFile(f);} e.target.value='';}}/></Label>
    {art && error && <span role="alert">{t(error)}</span>}
    {design ? <Button className="controls__btn" onClick={()=>openEditor(true)}>{t('材质')} · {t(finishes[design.project[back ? 'back' : 'front'].finish])}</Button> : <>
    <Label>{t('底材覆膜')}<Select disabled={isStamp} value={matte || isStamp?'matte':'gloss'} onValueChange={next =>setMatte(next==='matte')}><SelectItem value="gloss">{t('亮膜')}</SelectItem><SelectItem value="matte">{t('哑膜')}</SelectItem></Select></Label>
    <SurfaceFinishControls kind="badge" finish={foil} onFinishChange={value => setFoil(value as Foil)} strength={finishStrength} onStrengthChange={setFinishStrength} />
    {isStamp && <div className="badge-mask">
      <Label className="badge-upload">{mask ? t('更换烫箔蒙版') : t('上传烫箔蒙版')}<Input type="file" accept="image/*" onChange={e => {
        const file = e.target.files?.[0];
        if (file) setMaskFile(file);
        e.target.value = '';
      }}/></Label>
      <p>{t('默认双线边框。上传与底图对齐的蒙版，白色烫箔，黑色或透明处保留哑面。')}</p>
      {maskError && <span role="alert">{t(maskError)}</span>}
      {maskFile && <Button onClick={() => setMaskFile(null)}>{t('恢复双线边框')}</Button>}
    </div>}
    </>}
    <div className="badge-placement" {...guide.controls}>
    <h2>{t('图案调整')}</h2>
    <Label>{t('图案缩放')}<RangeSlider aria-label={t('图案缩放')} min={1} max={3} step={.01} value={zoom} onValueChange={next =>setZoom(next)}/></Label>
    {[t('水平位置'),t('垂直位置')].map((s,i)=><Label key={s}>{s}<RangeSlider aria-label={s} min={0} max={1} step={.01} value={offset[i]} onValueChange={next =>setOffset(offset.map((n,j)=>j===i?next:n))}/></Label>)}
    </div>
    <Button variant="default" onClick={toggleFlip}>{back?t('查看正面'):t('翻看背面')}</Button></section></main>;
}





