import type { ComponentProps } from 'react';

export function Field({ id, label, error, required, ...rest }: ComponentProps<'input'> & { id: string; label: string; error?: string }) {
  return <div className="field"><label htmlFor={id}>{label}{required && <span className="req"> *</span>}</label><input id={id} required={required} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...rest} />{error && <span id={`${id}-error`} className="field__error" role="alert">{error}</span>}</div>;
}
