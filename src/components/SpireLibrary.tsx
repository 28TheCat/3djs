import { Check, Search, SlidersHorizontal, Upload } from 'lucide-react';
import { useLocale } from '../i18n';
import { CLASSES, type SpireCard } from '../data/spireCards';
import { useState } from 'react';
import { artworks, type Artwork } from '../data/spireLibrary';

export type { Artwork } from '../data/spireLibrary';
const typeLabels = {
  Quest: '任务',
  Stance: '姿态',
  Attack: '攻击',
  Skill: '技能',
  Power: '能力',
  Curse: '诅咒',
  Status: '状态牌',
  Other: '其他 / 未分类',
} as const;

export default function SpireLibrary({
  card,
  selected,
  choose,
  upload,
}: {
  card: SpireCard;
  selected?: string;
  upload: (file: File) => void;
  choose: (art: Artwork) => void;
}) {
  const { t, locale } = useLocale();
  const displayName = (item: Artwork) => (locale === 'en' ? item.info?.enTitle : item.info?.title) ?? item.title;
  const [filters, setFilters] = useState(false);
  const [query, setQuery] = useState('');
  const group = card.edition + t('代 ·') + ' ' + t(CLASSES[card.character].label);
  const [variant, setVariant] = useState('release');
  const [type, setType] = useState('');
  const [limit, setLimit] = useState(24);
  const normalizedQuery = query.trim().toLowerCase();
  const matches = artworks.filter(
    (item) =>
      item.edition === card.edition &&
      item.character === card.character &&
      (!type || item.type === type) &&
      item.beta === (variant === 'Beta') &&
      item.search.includes(normalizedQuery),
  );

  return (
    <details open className="studio-section">
      <summary>
        {t('插画素材')} <span title={group}>{matches.length}</span>
      </summary>
      <label className="badge-upload library-upload">
        <Upload />
        {t('上传')}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) upload(file);
            event.target.value = '';
          }}
        />
      </label>
      <fieldset className="spire-editor__fields" onChange={() => setLimit(24)}>
        {filters && (
          <>
            <select aria-label={t('卡牌类型')} value={type} onChange={(event) => setType(event.target.value)}>
              <option value="">{t('全部牌型')}</option>
              {Object.entries(typeLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {t(label)}
                </option>
              ))}
            </select>
            <select
              aria-label={t('插画版本')}
              value={variant}
              onChange={(event) => setVariant(event.target.value)}
            >
              <option value="release">{t('正式版')}</option>
              <option>Beta</option>
            </select>
          </>
        )}
        <div className="spire-editor__full library-search">
          <Search size={16} />
          <input
            type="search"
            aria-label={t('搜索插画')}
            placeholder={locale === 'en' ? 'Search card names' : '搜索中文或英文卡名'}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button
            type="button"
            title={t('筛选')}
            aria-expanded={filters}
            aria-pressed={!!type || variant === 'Beta'}
            onClick={() => setFilters(!filters)}
          >
            <SlidersHorizontal />
          </button>
        </div>
        <div
          className="spire-editor__full spire-library"
          key={card.edition + card.character + variant + type + query}
        >
          {matches.slice(0, limit).map((item) => (
            <button
              key={item.src}
              type="button"
              title={displayName(item) + ' · ' + t(typeLabels[item.type])}
              aria-pressed={selected === item.name}
              onClick={() => choose(item)}
            >
              {item.thumbnail ? (
                <div className="spire-thumbnail" style={{
                  backgroundImage: 'url("' + item.thumbnail.src + '")',
                  backgroundPosition: item.thumbnail.position,
                }} />
              ) : <img loading="lazy" src={item.src} alt="" />}
              {selected === item.name && <Check aria-hidden="true" />}
              <span>{displayName(item)}</span>
            </button>
          ))}
          {limit < matches.length && (
            <button type="button" className="spire-editor__full" onClick={() => setLimit(limit + 36)}>
              {t('加载更多')}
            </button>
          )}
          {!matches.length && (
            <small className="spire-editor__full">{t('没有匹配的插画，请更换筛选条件。')}</small>
          )}
        </div>
        <small className="spire-editor__full">
          {locale === 'en'
            ? 'Choosing a card replaces the current card details.'
            : '选图会替换当前卡名、费用、描述、牌型和稀有度。'}
        </small>
      </fieldset>
    </details>
  );
}
