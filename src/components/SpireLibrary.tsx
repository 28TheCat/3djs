import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectItem } from '@/components/ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Check, Search, SlidersHorizontal, Upload } from 'lucide-react';
import { useLocale } from '../i18n';
import { CLASSES, type SpireCard } from '../data/spireCards';
import { useState } from 'react';
import type { Artwork } from '../data/spireLibrary';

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
  artworks,
  card,
  selected,
  choose,
  upload,
}: {
  artworks: Artwork[];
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
    <Collapsible defaultOpen className="studio-section">
      <CollapsibleTrigger className="section-trigger flex w-full cursor-pointer items-center justify-start border-none bg-transparent px-0 text-left text-studio-text">
        {t('插画素材')} <span title={group}>{matches.length}</span>
      </CollapsibleTrigger>
      <CollapsibleContent>
      <Label className="badge-upload library-upload">
        <Upload />
        {t('上传')}
        <Input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) upload(file);
            event.target.value = '';
          }}
        />
      </Label>
      <Collapsible open={filters} onOpenChange={setFilters} asChild>
      <fieldset className="spire-editor__fields" onChange={() => setLimit(24)}>
        <CollapsibleContent className="contents">
            <Select aria-label={t('卡牌类型')} value={type} onValueChange={next => { setType(next); setLimit(24); }}>
              <SelectItem value="">{t('全部牌型')}</SelectItem>
              {Object.entries(typeLabels).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  {t(label)}
                </SelectItem>
              ))}
            </Select>
            <Select
              aria-label={t('插画版本')}
              value={variant}
              onValueChange={next => { setVariant(next); setLimit(24); }}
            >
              <SelectItem value="release">{t('正式版')}</SelectItem>
              <SelectItem value="Beta">Beta</SelectItem>
            </Select>
        </CollapsibleContent>
        <div className="spire-editor__full library-search">
          <Search size={16} />
          <Input
            type="search"
            aria-label={t('搜索插画')}
            placeholder={locale === 'en' ? 'Search card names' : '搜索中文或英文卡名'}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <CollapsibleTrigger
            title={t('筛选')}
            aria-pressed={!!type || variant === 'Beta'}
          >
            <SlidersHorizontal />
          </CollapsibleTrigger>
        </div>
        <div
          className="spire-editor__full spire-library"
          key={card.edition + card.character + variant + type + query}
        >
          {matches.slice(0, limit).map((item) => (
            <Button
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
            </Button>
          ))}
          {limit < matches.length && (
            <Button type="button" className="spire-editor__full" onClick={() => setLimit(limit + 36)}>
              {t('加载更多')}
            </Button>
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
      </Collapsible>
    </CollapsibleContent></Collapsible>
  );
}
