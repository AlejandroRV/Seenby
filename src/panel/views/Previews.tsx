import { useState } from 'react';
import type { Analysis, FieldId, ImageInfo, ResolvedField } from '../../core';
import { Choice, Code, Row, Rows, Section, Specimen, Tag } from '../../ui';
import { PlatformPreview } from '../previews';

const FIELD_LABELS: Record<FieldId, string> = {
  card: 'Card type',
  title: 'Title',
  description: 'Description',
  image: 'Image',
  siteName: 'Site name',
  url: 'Address',
  icon: 'Icon',
};

/** Shows every source a platform tried, so the reason for a fallback is visible. */
function Chain({ field }: { field: ResolvedField }) {
  return (
    <div className="chain">
      {field.chain.map((step, index) => (
        <span key={step.source} style={{ display: 'contents' }}>
          {index > 0 && <span aria-hidden>then</span>}
          {step.source === field.source ? (
            <Tag strong>{step.source}</Tag>
          ) : (
            <Code>
              <span className={step.value ? undefined : 'chain__empty'}>{step.source}</span>
            </Code>
          )}
        </span>
      ))}
    </div>
  );
}

export interface PreviewsProps {
  analysis: Analysis;
  image: ImageInfo | null;
}

export function Previews({ analysis, image }: PreviewsProps) {
  const [platformId, setPlatformId] = useState(analysis.platforms[0]?.id ?? 'x');
  const platform = analysis.platforms.find((p) => p.id === platformId) ?? analysis.platforms[0];
  if (!platform) return null;

  const fields = Object.values(platform.fields).filter((field) =>
    field.chain.some((step) => !['domain', 'page-url'].includes(step.source)),
  );

  return (
    <div className="view">
      <h1 className="seen-by">Seen by {platform.name}</h1>
      <Choice
        label="Platform"
        options={analysis.platforms.map((p) => ({ id: p.id, label: p.name }))}
        value={platform.id}
        onChange={setPlatformId}
      />
      <Specimen
        caption={
          analysis.raw
            ? 'Drawn from the HTML the server sends, which is what crawlers read.'
            : 'Drawn from the rendered page, because the server HTML could not be fetched.'
        }
      >
        <PlatformPreview platform={platform} image={image} pageUrl={analysis.url} />
      </Specimen>

      <Section
        title="Where each value comes from"
        hint={`${platform.name} tries these tags in order and uses the first one that has a value.`}
      >
        <Rows>
          {fields.map((field) => (
            <Row
              key={field.field}
              title={FIELD_LABELS[field.field]}
              detail={field.value ?? 'Nothing found'}
            >
              <Chain field={field} />
            </Row>
          ))}
        </Rows>
      </Section>
    </div>
  );
}
