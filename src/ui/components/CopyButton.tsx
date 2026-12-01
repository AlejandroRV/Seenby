import { useEffect, useState } from 'react';
import { CheckIcon, CopyIcon } from '../icons';
import { Button, type ButtonProps } from './Button';

export interface CopyButtonProps extends Omit<ButtonProps, 'onClick' | 'children'> {
  /** The text to copy. A function is called at click time, for values that are costly to build. */
  text: string | (() => string);
  /** Visible label. Leave it out for an icon-only button and pass `aria-label`. */
  label?: string;
}

export function CopyButton({ text, label, ...rest }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    await navigator.clipboard.writeText(typeof text === 'function' ? text() : text);
    setCopied(true);
  };

  return (
    <Button iconOnly={!label} onClick={copy} {...rest}>
      {copied ? <CheckIcon /> : <CopyIcon />}
      {label && (copied ? 'Copied' : label)}
      {!label && copied && <span className="sb-visually-hidden">Copied</span>}
    </Button>
  );
}
