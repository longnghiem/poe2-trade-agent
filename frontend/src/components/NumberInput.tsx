import { numberInputCls } from '../styles'

interface NumberInputProps {
  /** Read by screen readers, and shown in lower case while the box is empty. */
  label: string
  value: number | null
  onChange: (value: number | null) => void
}

/** A small number box for a min, max or weight; an empty box is `null`, which means "no limit". */
export function NumberInput({ label, value, onChange }: NumberInputProps) {
  return (
    <input
      className={numberInputCls}
      type="number"
      step="any"
      aria-label={label}
      placeholder={label.toLowerCase()}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
    />
  )
}
