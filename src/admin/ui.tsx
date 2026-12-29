import { CircleAlert, LoaderCircle, Search, X } from 'lucide-react'
import { useEffect, useId, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { Link } from 'react-router'
import { STAGES, docState, type CrmDocument, type Stage } from '../../shared/crm'
import { useNotices, type ApiError } from './api'

const looks = {
  primary: 'bg-orange-600 text-white hover:bg-orange-700',
  dark: 'bg-navy-900 text-white hover:bg-navy-800',
  plain: 'border border-steel-300 bg-white text-navy-900 hover:border-steel-400 hover:bg-steel-50',
  danger: 'border border-danger-700/40 bg-white text-danger-700 hover:bg-danger-50',
  quiet: 'text-blue-700 hover:bg-blue-50',
}
export type Look = keyof typeof looks
const buttonClass = (look: Look, small: boolean) =>
  `inline-flex items-center justify-center gap-1.5 rounded font-semibold whitespace-nowrap transition-colors disabled:opacity-55 ${small ? 'h-8 px-2.5 text-[13px]' : 'h-10 px-4 text-[14px]'} ${looks[look]}`

export function Button({ look = 'plain', small = false, busy = false, className = '', children, disabled, ...props }: ComponentPropsWithoutRef<'button'> & { look?: Look; small?: boolean; busy?: boolean }) {
  return (
    <button type="button" disabled={disabled || busy} className={`${buttonClass(look, small)} ${className}`} {...props}>
      {busy && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
      {children}
    </button>
  )
}
export function ButtonLink({ look = 'plain', small = false, className = '', ...props }: ComponentPropsWithoutRef<typeof Link> & { look?: Look; small?: boolean }) {
  return <Link className={`${buttonClass(look, small)} ${className}`} {...props} />
}
/** An ordinary link that looks like a button, for phone numbers, WhatsApp and downloads. */
export function ButtonAnchor({ look = 'plain', small = false, className = '', ...props }: ComponentPropsWithoutRef<'a'> & { look?: Look; small?: boolean }) {
  // oxlint-disable-next-line jsx-a11y/anchor-has-content
  return <a className={`${buttonClass(look, small)} ${className}`} {...props} />
}

export function Page({ title, back, actions, children }: { title: ReactNode; back?: { to: string; label: string }; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-5 sm:px-6 lg:py-7">
      {back && (
        <Link to={back.to} className="mb-1 inline-block text-[13px] font-medium text-blue-700 hover:underline">
          ← {back.label}
        </Link>
      )}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h1 className="flex min-w-0 flex-wrap items-center gap-3 text-[24px] leading-tight font-bold text-navy-900">{title}</h1>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  )
}

export function Panel({ title, aside, className = '', children }: { title?: ReactNode; aside?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={`panel ${className}`}>
      {title && (
        <div className="flex min-h-11 items-center justify-between gap-3 border-b border-steel-200 px-4 py-1.5">
          <h2 className="text-[15px] font-bold text-navy-900">{title}</h2>
          {aside}
        </div>
      )}
      {children}
    </section>
  )
}

export function Field({ label, hint, error, className = '', children }: { label: string; hint?: ReactNode; error?: string; className?: string; children: ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-[13px] font-semibold text-navy-900">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="mt-1 flex items-start gap-1 text-[12.5px] text-danger-700">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          {error}
        </span>
      ) : (
        hint && <span className="mt-1 block text-[12.5px] text-steel-600">{hint}</span>
      )}
    </label>
  )
}
export const Input = ({ className = '', ...props }: ComponentPropsWithoutRef<'input'>) => <input className={`field h-10 ${className}`} {...props} />
export const Area = ({ className = '', ...props }: ComponentPropsWithoutRef<'textarea'>) => <textarea className={`field py-2 leading-relaxed ${className}`} {...props} />
export const Select = ({ className = '', ...props }: ComponentPropsWithoutRef<'select'>) => <select className={`field h-10 cursor-pointer ${className}`} {...props} />

/** The message for a whole form; messages about one field are shown under that field instead. */
export function FormError({ error, fields }: { error?: ApiError; fields?: string[] }) {
  if (!error || (error.field && fields?.includes(error.field))) return null
  return (
    <p role="alert" className="flex items-start gap-2 rounded bg-danger-50 px-3 py-2 text-[13.5px] text-danger-700">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {error.message}
    </p>
  )
}

export function SearchBox({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div className="relative w-full sm:w-72">
      <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-steel-400" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={label} aria-label={label} className="field h-10 pl-8" />
    </div>
  )
}

export function Dialog({ title, onClose, wide = false, children }: { title: string; onClose: () => void; wide?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const d = ref.current
    d?.showModal()
    return () => d?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      className={`max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-md bg-white shadow-raised ${wide ? 'max-w-2xl' : 'max-w-md'}`}
    >
      <div className="flex items-center justify-between border-b border-steel-200 py-2.5 pr-2.5 pl-5">
        <h2 id={id} className="text-[17px] font-bold text-navy-900">
          {title}
        </h2>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded text-steel-600 hover:bg-steel-100">
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  )
}

/* ---------- states ---------- */

const tones: Record<string, string> = {
  new: 'bg-orange-500', contacted: 'bg-cyan-400', quoted: 'bg-blue-600', negotiation: 'bg-navy-700', won: 'bg-success-700', lost: 'bg-steel-400',
  draft: 'bg-steel-400', sent: 'bg-blue-600', accepted: 'bg-success-700', rejected: 'bg-steel-400', expired: 'bg-orange-500',
  unpaid: 'bg-blue-600', part: 'bg-cyan-400', paid: 'bg-success-700', overdue: 'bg-danger-700', cancelled: 'bg-steel-400',
}
function State({ id, label }: { id: string; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-[13px] font-medium whitespace-nowrap ${id === 'overdue' ? 'text-danger-700' : 'text-ink'}`}>
      <span aria-hidden="true" className={`size-2 rounded-[2px] ${tones[id]}`} />
      {label}
    </span>
  )
}
export const StageState = ({ stage }: { stage: Stage }) => <State id={stage} label={STAGES.find((s) => s.id === stage)!.label} />
export const DocState = ({ doc }: { doc: Pick<CrmDocument, 'kind' | 'status' | 'due_date' | 'total' | 'paid'> }) => <State {...docState(doc)} />

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="px-6 py-12 text-center">
      <p className="text-[15px] font-semibold text-navy-900">{title}</p>
      {children && <div className="mx-auto mt-1 max-w-md text-steel-600">{children}</div>}
    </div>
  )
}

/** What to show in place of a page or list that hasn't arrived. */
export function Pending({ error, retry }: { error?: ApiError; retry: () => void }) {
  if (error)
    return (
      <Empty title={error.message}>
        <Button small className="mt-3" onClick={retry}>
          Try again
        </Button>
      </Empty>
    )
  return (
    <p className="flex items-center justify-center gap-2 px-6 py-16 text-steel-600">
      <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> Loading
    </p>
  )
}

export function Notices() {
  const notices = useNotices()
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 lg:bottom-6">
      {notices.map((n) => (
        <p key={n.id} className={`rounded px-4 py-2.5 text-[14px] font-medium text-white shadow-raised ${n.bad ? 'bg-danger-700' : 'bg-navy-900'}`}>
          {n.text}
        </p>
      ))}
    </div>
  )
}
