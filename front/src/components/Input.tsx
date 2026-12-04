import type { InputHTMLAttributes } from 'react';

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'children'> & {
  label: string;
};

export function Input({ label, id, ...inputProps }: InputProps) {
  return (
    <label className="campo-formulario" htmlFor={id}>
      {label}
      <input id={id} {...inputProps} />
    </label>
  );
}
