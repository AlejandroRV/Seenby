import type { ButtonHTMLAttributes } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** `solid` for the one primary action in a view, `outline` otherwise, `ghost` for toolbars. */
  variant?: 'solid' | 'outline' | 'ghost';
  size?: 'medium' | 'small';
  /** Square button holding a single icon. Always pass `aria-label` with it. */
  iconOnly?: boolean;
  block?: boolean;
}

export function Button({
  variant = 'outline',
  size = 'medium',
  iconOnly,
  block,
  className,
  type = 'button',
  ...rest
}: ButtonProps) {
  const classes = [
    'sb-button',
    `sb-button--${variant}`,
    size === 'small' && 'sb-button--small',
    iconOnly && 'sb-button--icon',
    block && 'sb-button--block',
    className,
  ];
  return <button type={type} className={classes.filter(Boolean).join(' ')} {...rest} />;
}
