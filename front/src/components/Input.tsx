import { useState } from 'react';

type InputProps = {
  labelText: string;
  inputValue?: number | string;
};

export function Input({ inputValue, labelText }: InputProps) {
  const [value, setValue] = useState(inputValue ?? '');

  return (
    <label>
      {labelText}
      <input value={value} onChange={(event) => setValue(event.target.value)} />
    </label>
  );
}
