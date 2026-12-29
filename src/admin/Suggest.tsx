import { useEffect, useId, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useSettled } from './api'

export interface Option {
  id: string
  title: string
  note?: string
}

/** A text field that offers matches while typing (ARIA combobox). What is typed is kept unless a match is chosen. */
export function Suggest<T extends Option>({
  label, value, onChange, onPick, find, placeholder, invalid, footer, className = '',
}: {
  label: string
  value: string
  onChange: (text: string) => void
  onPick: (option: T) => void
  find: (query: string) => T[] | Promise<T[]>
  placeholder?: string
  invalid?: boolean
  /** shown under the matches, such as a way to add a new record */
  footer?: ReactNode
  className?: string
}) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [options, setOptions] = useState<T[]>([])
  const query = useSettled(value, 120)

  useEffect(() => {
    if (!open) return
    let current = true
    Promise.resolve(find(query.trim())).then(
      (found) => {
        if (!current) return
        setOptions(found)
        setActive(-1)
      },
      () => {},
    )
    return () => {
      current = false
    }
    // `find` is a new function on every render; what it finds depends on the query
    // oxlint-disable-next-line react/exhaustive-deps
  }, [query, open])

  const pick = (o: T) => {
    onPick(o)
    setOpen(false)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setOpen(true)
      setActive((a) => Math.max(-1, Math.min(options.length - 1, a + (e.key === 'ArrowDown' ? 1 : -1))))
    } else if (e.key === 'Enter' && open && options[active]) {
      e.preventDefault()
      pick(options[active])
    } else if (e.key === 'Escape' && open) {
      e.preventDefault()
      setOpen(false)
    }
  }
  const show = open && (options.length > 0 || Boolean(footer))
  return (
    <div className={`relative ${className}`} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <input
        role="combobox"
        aria-label={label}
        aria-expanded={show}
        aria-controls={`${id}-list`}
        aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
        aria-autocomplete="list"
        aria-invalid={invalid}
        autoComplete="off"
        placeholder={placeholder}
        value={value}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          onChange(e.target.value)
          setOpen(true)
        }}
        onKeyDown={onKeyDown}
        className={`field h-10 ${invalid ? 'border-danger-700!' : ''}`}
      />
      {show && (
        <div className="absolute top-full left-0 z-30 mt-1 w-full min-w-72 rounded border border-steel-300 bg-white py-1 shadow-raised">
          <ul id={`${id}-list`} role="listbox" aria-label={label} className="max-h-72 overflow-y-auto">
            {options.map((o, i) => (
              <li
                key={o.id}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === active}
                // mousedown would move focus out of the field and close the list before the click arrives
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(o)}
                className="cursor-pointer px-3 py-1.5 hover:bg-steel-100 aria-selected:bg-blue-50"
              >
                <span className="block truncate font-medium">{o.title}</span>
                {o.note && <span className="block truncate text-[12.5px] text-steel-600">{o.note}</span>}
              </li>
            ))}
          </ul>
          {footer}
        </div>
      )}
    </div>
  )
}
