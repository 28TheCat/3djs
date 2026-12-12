import { useEffect, useState, type CSSProperties } from 'react';
import { History, Infinity, Sparkles, Square, Trash2, Zap } from 'lucide-react';
import { asset } from '../data/cardAssets';
import { useLocale } from '../i18n';
import StudioStage from './StudioStage';
import SceneLoader from './SceneLoader';
import './rolling-draw.css';

const cards = [
  '09-IX-the-hermit', '10-X-wheel-of-fortune', '11-XI-strength', '12-XII-the-hanged-man',
  '13-XIII-death', '14-XIV-temperance', '15-XV-the-devil', '16-XVI-the-tower',
  '17-XVII-the-stars', '18-XVIII-the-moon', '19-XIX-the-sun', '20-XX-judgement', '21-XXI-the-world',
].map((file, index) => ({
  src: asset('cards/front/isaac-rebirth-steam-cards/' + file + '.png'),
  zh: ['隐者', '命运之轮', '力量', '倒吊人', '死神', '节制', '恶魔', '高塔', '星星', '月亮', '太阳', '审判', '世界'][index],
  en: file.slice(3).replaceAll('-', ' ').replace(/\b[a-z]/g, letter => letter.toUpperCase()),
}));

const GOLD_RATE = 0.05;
type DrawResult = { index: number; gold: boolean };

function randomIndex() {
  return Math.floor(Math.random() * cards.length);
}

export default function RollingDraw() {
  const { locale, t } = useLocale();
  const [center, setCenter] = useState<{ index: number; failed: boolean }>();
  const en = locale === 'en';
  const name = (index: number) => en ? cards[index].en : cards[index].zh;
  const [sidebar, setSidebar] = useState<HTMLDivElement | null>(null);
  const [history, setHistory] = useState<DrawResult[]>([]);
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState<number | null>(null);
  const [auto, setAuto] = useState(false);
  const [fast, setFast] = useState(true);
  const current = history[0]?.index ?? 0;
  const rolling = target !== null;
  const gold = !rolling && !!history[0]?.gold;
  const odds = GOLD_RATE * 100 + '%';
  const steps = rolling ? cards.length + (target - current + cards.length) % cards.length : 0;

  useEffect(() => {
    if (!auto || rolling) return;
    const timer = window.setTimeout(() => setTarget(randomIndex()), gold ? 2100 : fast ? 420 : 950);
    return () => window.clearTimeout(timer);
  }, [auto, rolling, fast, gold]);

  function finish() {
    if (target === null) return;
    const result = { index: target, gold: Math.random() < GOLD_RATE };
    setHistory(previous => [result, ...previous].slice(0, 50));
    setCount(value => value + 1);
    setTarget(null);
  }

  return (
    <div className="studio-layout draw-layout">
      <StudioStage sidebar={sidebar} title="滚动抽卡" zoomContentOnly>
        <div className={gold ? 'studio-stage draw-stage is-gold' : 'studio-stage draw-stage'}>
          <div className="draw-heading">
            <span>{en ? 'Isaac · Tarot' : '以撒 · 塔罗牌'}</span>
            <label><Zap />{en ? 'Quick' : '快速模式'}
              <input type="checkbox" role="switch" checked={fast} disabled={rolling || auto}
                onChange={event => setFast(event.target.checked)} />
            </label>
          </div>
          <SceneLoader active={!rolling && center?.index !== current} label={t('正在加载卡牌')} />
          {!rolling && center?.index === current && center.failed && <span role="alert">{t('图片读取失败')}</span>}
          <div className="draw-window" aria-hidden="true">
            <div className="draw-orbit" />
            <div className={rolling ? 'draw-reel rolling' : 'draw-reel'}
              style={{ '--steps': steps, '--speed': fast ? '1050ms' : '2450ms' } as CSSProperties}
              onAnimationEnd={event => {
                if (event.target === event.currentTarget) finish();
              }}>
              {Array.from({ length: steps + 13 }, (_, i) => {
                const offset = i - 6;
                const index = (current + offset + cards.length) % cards.length;
                return <img key={offset} src={cards[index].src} alt="" draggable={false}
                  onLoad={offset === 0 ? () => setCenter({ index, failed: false }) : undefined}
                  onError={offset === 0 ? () => setCenter({ index, failed: true }) : undefined}
                  className={!rolling && !offset ? 'winner' : undefined} />;
              })}
            </div>
            {gold && <div className="gold-burst">
              {Array.from({ length: 24 }, (_, i) => (
                <i key={i} style={{ '--angle': i * 15 + 'deg', '--delay': (i % 5) * 55 + 'ms' } as CSSProperties} />
              ))}
            </div>}
          </div>
          <div className="draw-actions">
            <strong role="status">{rolling ? (en ? 'Rolling…' : '抽取中…') :
              gold ? <><em>{en ? '✦ GOLD' : '✦ 金卡'}</em>{name(current)}</> :
              history.length ? name(current) : (en ? `13 cards · ${odds} gold` : `13 张卡牌 · ${odds} 出金率`)}</strong>
            <div>
              <button disabled={rolling || auto} onClick={() => setTarget(randomIndex())}>
                <Sparkles />
                {en ? 'Draw' : '抽一张'}
              </button>
              <button aria-pressed={auto} onClick={() => {
                if (!auto && !rolling) setTarget(randomIndex());
                setAuto(!auto);
              }}>{auto ? <Square /> : <Infinity />}{auto ? (en ? 'Stop' : '停止连抽') : (en ? 'Auto draw' : '连续抽取')}</button>
            </div>
          </div>
        </div>
      </StudioStage>
      <aside className="studio-panel draw-panel">
        <div className="stage-controls" ref={setSidebar} />
        <header>
          <h2><History />{en ? 'Draw history' : '抽取记录'} <b>{count}</b></h2>
          {count > 0 && <button disabled={rolling || auto} onClick={() => { setHistory([]); setCount(0); }}>
            <Trash2 />{en ? 'Clear' : '清空'}</button>}
        </header>
        {!count && <div className="draw-empty">
          <div aria-hidden="true"><i /><i /><i /></div>
          {en ? 'Your draws will appear here' : '抽到的卡牌会显示在这里'}
        </div>}
        <ol>
          {history.map(({ index, gold }, i) => (
            <li key={count - i} className={gold ? 'is-gold' : undefined}>
              <img src={cards[index].src} alt="" loading="lazy" />
              {gold && <em>{en ? '✦ GOLD' : '✦ 金卡'}</em>}
              <span title={name(index)}>{name(index)}</span> <small>#{count - i}</small>
            </li>
          ))}
        </ol>
        {count > 50 && <small>{en ? 'Showing the latest 50 draws' : '仅显示最近 50 抽'}</small>}
      </aside>
    </div>
  );
}
