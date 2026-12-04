import type { ReactNode, SelectHTMLAttributes } from 'react';

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> & {
  label: string;
  children: ReactNode;
};

export function Select({ label, id, children, ...selectProps }: SelectProps) {
  return (
    <label className="campo-formulario" htmlFor={id}>
      {label}
      <select id={id} {...selectProps}>
        {children}
      </select>
    </label>
  );
}
