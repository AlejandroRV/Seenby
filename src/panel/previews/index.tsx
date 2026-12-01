import type { ReactNode } from 'react';
import type { FieldId, ImageInfo, PlatformResult } from '../../core';
import { domainOf, SEARCH_DESCRIPTION_MAX, SEARCH_TITLE_MAX } from '../../core';
import './previews.css';

export interface PreviewProps {
  platform: PlatformResult;
  /** The measured preview image, or null while it loads or when there is none. */
  image: ImageInfo | null;
  pageUrl: string;
}

const value = (platform: PlatformResult, field: FieldId) => platform.fields[field]?.value ?? null;

const truncate = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;

function Picture({
  image,
  url,
  square,
}: {
  image: ImageInfo | null;
  url: string | null;
  square?: boolean;
}) {
  const shape = `pv-image${square ? ' pv-image--square' : ''}`;
  if (!url) return <div className={`${shape} pv-image--empty`}>No image</div>;
  if (image && !image.ok)
    return <div className={`${shape} pv-image--empty`}>Image failed to load</div>;
  return <img className={shape} src={url} alt="" />;
}

function X({ platform, image }: PreviewProps) {
  const title = value(platform, 'title');
  const img = value(platform, 'image');
  if (value(platform, 'card') === 'summary_large_image' && img) {
    return (
      <div className="pv pv-x">
        <div className="pv-x__large">
          <Picture image={image} url={img} />
          {title && <div className="pv-x__overlay pv-clamp-1">{title}</div>}
        </div>
        <div className="pv-x__from">From {value(platform, 'url')}</div>
      </div>
    );
  }
  return (
    <div className="pv pv-x">
      <div className="pv-x__summary">
        <Picture image={image} url={img} square />
        <div className="pv-x__text">
          <span>{value(platform, 'url')}</span>
          <span className="pv-clamp-1">{title}</span>
          <span className="pv-clamp-2">{value(platform, 'description')}</span>
        </div>
      </div>
    </div>
  );
}

function Facebook({ platform, image }: PreviewProps) {
  return (
    <div className="pv pv-fb">
      <Picture image={image} url={value(platform, 'image')} />
      <div className="pv-fb__text">
        <div className="pv-fb__domain">{value(platform, 'url')}</div>
        <div className="pv-fb__title pv-clamp-2">{value(platform, 'title')}</div>
        <div className="pv-fb__description pv-clamp-1">{value(platform, 'description')}</div>
      </div>
    </div>
  );
}

function LinkedIn({ platform, image }: PreviewProps) {
  return (
    <div className="pv pv-li">
      <Picture image={image} url={value(platform, 'image')} />
      <div>
        <div className="pv-li__title pv-clamp-2">{value(platform, 'title')}</div>
        <div className="pv-li__domain">{value(platform, 'url')}</div>
      </div>
    </div>
  );
}

function Slack({ platform, image }: PreviewProps) {
  const icon = value(platform, 'icon');
  const img = value(platform, 'image');
  return (
    <div className="pv pv-slack">
      <div className="pv-slack__bar" />
      <div>
        <div className="pv-slack__site">
          {icon && <img src={icon} alt="" />}
          {value(platform, 'siteName')}
        </div>
        <div className="pv-slack__title">{value(platform, 'title')}</div>
        <div className="pv-clamp-3">{value(platform, 'description')}</div>
        {img && (
          <Picture
            image={image}
            url={img}
            square={value(platform, 'card') !== 'summary_large_image'}
          />
        )}
      </div>
    </div>
  );
}

function Discord({ platform, image }: PreviewProps) {
  const img = value(platform, 'image');
  const large = value(platform, 'card') === 'summary_large_image';
  return (
    <div className="pv pv-discord">
      <div className="pv-discord__body">
        <div className="pv-discord__site">{value(platform, 'siteName')}</div>
        <div className="pv-discord__title pv-clamp-2">{value(platform, 'title')}</div>
        <div className="pv-clamp-3">{value(platform, 'description')}</div>
        {img && large && <Picture image={image} url={img} />}
      </div>
      {img && !large && <Picture image={image} url={img} square />}
    </div>
  );
}

function WhatsApp({ platform, image, pageUrl }: PreviewProps) {
  const img = value(platform, 'image');
  return (
    <div className="pv pv-wa">
      <div className="pv-wa__card">
        {img && <Picture image={image} url={img} />}
        <div className="pv-wa__text">
          <div className="pv-wa__title pv-clamp-2">{value(platform, 'title')}</div>
          <div className="pv-wa__description pv-clamp-2">{value(platform, 'description')}</div>
          <div className="pv-wa__domain">{value(platform, 'url')}</div>
        </div>
      </div>
      <div className="pv-wa__link pv-clamp-1">{pageUrl}</div>
    </div>
  );
}

function Google({ platform }: PreviewProps) {
  const icon = value(platform, 'icon');
  const url = value(platform, 'url') ?? '';
  const path = (() => {
    try {
      return new URL(url).pathname.split('/').filter(Boolean).join(' › ');
    } catch {
      return '';
    }
  })();
  return (
    <div className="pv pv-google">
      <div className="pv-google__site">
        <div className="pv-google__icon">{icon && <img src={icon} alt="" />}</div>
        <div>
          <div className="pv-google__name">{value(platform, 'siteName')}</div>
          <div className="pv-google__url pv-clamp-1">
            {domainOf(url)}
            {path && ` › ${path}`}
          </div>
        </div>
      </div>
      <div className="pv-google__title">
        {truncate(value(platform, 'title') ?? '', SEARCH_TITLE_MAX)}
      </div>
      <div className="pv-google__description">
        {truncate(value(platform, 'description') ?? '', SEARCH_DESCRIPTION_MAX)}
      </div>
    </div>
  );
}

const PREVIEWS: Record<string, (props: PreviewProps) => ReactNode> = {
  x: X,
  facebook: Facebook,
  linkedin: LinkedIn,
  slack: Slack,
  discord: Discord,
  whatsapp: WhatsApp,
  google: Google,
};

/** Draws the link card for one platform. To add a platform, add its spec in core and a component here. */
export function PlatformPreview(props: PreviewProps) {
  const Component = PREVIEWS[props.platform.id];
  return Component ? <Component {...props} /> : null;
}
