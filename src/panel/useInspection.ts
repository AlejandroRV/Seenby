import { useCallback, useEffect, useRef, useState } from 'react';
import { type Analysis, analyze, type ImageInfo } from '../core';
import { collectActiveTab, watchActiveTab } from '../extension/collect';

export type Inspection =
  | { status: 'loading' }
  | { status: 'ok'; analysis: Analysis }
  | { status: 'needs-access' }
  | { status: 'unsupported'; url?: string }
  | { status: 'failed' };

/** Inspects the active tab and re-inspects whenever it changes or reloads. */
export function useInspection() {
  const [inspection, setInspection] = useState<Inspection>({ status: 'loading' });
  const latest = useRef(0);

  const inspect = useCallback(async () => {
    const run = ++latest.current;
    setInspection({ status: 'loading' });
    let next: Inspection;
    try {
      const result = await collectActiveTab();
      next = result.status === 'ok' ? { status: 'ok', analysis: analyze(result.capture) } : result;
    } catch (error) {
      console.error('Seenby could not inspect the page', error);
      next = { status: 'failed' };
    }
    // A newer inspection started while this one was in flight; drop this result.
    if (run === latest.current) setInspection(next);
  }, []);

  useEffect(() => {
    inspect();
    return watchActiveTab(inspect);
  }, [inspect]);

  return { inspection, inspect };
}

/** Loads an image to learn whether it works and how large it is. */
export function useImageInfo(url: string | null): ImageInfo | null {
  const [info, setInfo] = useState<ImageInfo | null>(null);

  useEffect(() => {
    setInfo(null);
    if (!url) return;
    const img = new Image();
    img.onload = () =>
      setInfo({ url, ok: true, width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => setInfo({ url, ok: false });
    img.src = url;
    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [url]);

  return info;
}
