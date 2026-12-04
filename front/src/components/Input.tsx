import { useState } from 'react';

type InputProps = {
  labelText: string;
  inputValue?: number | string;
  name?: string;
};

export function Input({ inputValue, labelText, name }: InputProps) {
  const [value, setValue] = useState(inputValue ?? '');

  return (
    <label>
      {labelText}
      <input
        name={name}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
    </label>
  );
}
