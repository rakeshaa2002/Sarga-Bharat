import { FileText, KeyRound, LayoutDashboard, LogOut, ReceiptIndianRupee, Settings as Cog, Tags, UserRound, UsersRound, type LucideIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router'
import { SessionContext, api, asError, type ApiError, type Session } from './api'
import { Customer } from './pages/Customer'
import { Customers } from './pages/Customers'
import { Dashboard } from './pages/Dashboard'
import { DocumentEdit } from './pages/DocumentEdit'
import { DocumentView } from './pages/DocumentView'
import { Documents } from './pages/Documents'
import { Items } from './pages/Items'
import { Lead } from './pages/Lead'
import { Leads } from './pages/Leads'
import { Reset, SignIn } from './pages/SignIn'
import { Settings } from './pages/Settings'
import { PasswordDialog } from './PasswordDialog'
import { Notices, Pending } from './ui'

interface Entry {
  to: string
  label: string
  icon: LucideIcon
  /** kept in the menu on phones, where the bottom bar holds five */
  minor?: boolean
}
const menu: Entry[] = [
  { to: '/', label: 'Today', icon: LayoutDashboard },
  { to: '/leads', label: 'Leads', icon: UserRound },
  { to: '/quotes', label: 'Quotations', icon: FileText },
  { to: '/invoices', label: 'Invoices', icon: ReceiptIndianRupee },
  { to: '/customers', label: 'Customers', icon: UsersRound },
  { to: '/items', label: 'Price list', icon: Tags, minor: true },
  { to: '/settings', label: 'Settings', icon: Cog, minor: true },
]

export function App() {
  const { pathname } = useLocation()
  if (pathname === '/reset') return <Reset />
  return <Gate />
}

function Gate() {
  const [session, setSession] = useState<Omit<Session, 'reload'> | null>()
  const [error, setError] = useState<ApiError>()
  const [turn, setTurn] = useState(0)

  useEffect(() => {
    api<Omit<Session, 'reload'>>('GET', '/me').then(
      (s) => {
        setError(undefined)
        setSession(s)
      },
      (e) => (asError(e).status === 401 ? setSession(null) : setError(asError(e))),
    )
  }, [turn])
  useEffect(() => {
    const signedOut = () => setSession(null)
    window.addEventListener('crm:signed-out', signedOut)
    return () => window.removeEventListener('crm:signed-out', signedOut)
  }, [])

  const value = useMemo(() => session && { ...session, reload: () => setTurn((t) => t + 1) }, [session])
  if (value === undefined) return <Pending error={error} retry={() => setTurn((t) => t + 1)} />
  if (value === null) return <SignIn onDone={() => setTurn((t) => t + 1)} />
  return (
    <SessionContext value={value}>
      <Routes>
        <Route element={<Frame session={value} />}>
          <Route index element={<Dashboard />} />
          <Route path="leads" element={<Leads />} />
          <Route path="leads/:id" element={<Lead />} />
          {(['quote', 'invoice'] as const).map((kind) => (
            <Route key={kind} path={`${kind}s`}>
              <Route index element={<Documents key={kind} kind={kind} />} />
              <Route path="new" element={<DocumentEdit key={kind} kind={kind} />} />
              <Route path=":id" element={<DocumentView kind={kind} />} />
              <Route path=":id/edit" element={<DocumentEdit key={`${kind}-edit`} kind={kind} />} />
            </Route>
          ))}
          <Route path="customers" element={<Customers />} />
          <Route path="customers/:id" element={<Customer />} />
          <Route path="items" element={<Items />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <Notices />
    </SessionContext>
  )
}

function Frame({ session }: { session: Session }) {
  const { pathname } = useLocation()
  const [password, setPassword] = useState(false)
  const navigate = useNavigate()
  useEffect(() => {
    // braces matter: newer browsers return a promise here, which React would take for a clean-up function
    window.scrollTo(0, 0)
  }, [pathname])

  const signOut = async () => {
    await api('POST', '/logout').catch(() => {})
    navigate('/')
    window.dispatchEvent(new Event('crm:signed-out'))
  }
  const account = (
    <div className="flex items-center gap-1">
      <button type="button" onClick={() => setPassword(true)} title="Change password" aria-label="Change password" className="grid size-9 place-items-center rounded text-steel-300 hover:bg-white/10 hover:text-white">
        <KeyRound aria-hidden="true" className="size-[18px]" />
      </button>
      <button type="button" onClick={signOut} title="Sign out" aria-label="Sign out" className="grid size-9 place-items-center rounded text-steel-300 hover:bg-white/10 hover:text-white">
        <LogOut aria-hidden="true" className="size-[18px]" />
      </button>
    </div>
  )

  return (
    <div className="min-h-dvh lg:pl-56">
      <header className="flex h-13 items-center justify-between bg-navy-950 pr-2 pl-3 text-white lg:fixed lg:inset-y-0 lg:left-0 lg:h-auto lg:w-56 lg:flex-col lg:items-stretch lg:p-0">
        <div className="flex items-center gap-2.5 lg:border-b lg:border-white/10 lg:px-4 lg:py-4">
          <span className="rounded-sm bg-white p-1">
            <img src="/images/brand/sarga-bharat-mark.webp" alt="" width={167} height={80} className="h-5 w-auto" />
          </span>
          <span className="text-[15px] leading-tight font-bold [font-stretch:88%]">Sarga Bharat</span>
        </div>
        <nav aria-label="Main" className="hidden flex-1 flex-col gap-0.5 p-2 pt-3 lg:flex">
          {menu.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex h-10 items-center gap-3 rounded px-3 text-[14px] font-medium ${isActive ? 'bg-white/12 text-white shadow-[inset_3px_0_0_var(--color-orange-500)]' : 'text-steel-300 hover:bg-white/6 hover:text-white'}`
              }
            >
              <Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.75} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center justify-between border-t border-white/10 py-2 pr-2 pl-4 lg:flex">
          <span className="min-w-0 truncate text-[13px] text-steel-300">{session.user.name}</span>
          {account}
        </div>
        <div className="flex items-center gap-1 lg:hidden">
          {menu.filter((e) => e.minor).map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} aria-label={label} title={label} className={({ isActive }) => `grid size-9 place-items-center rounded ${isActive ? 'bg-white/12 text-white' : 'text-steel-300'}`}>
              <Icon aria-hidden="true" className="size-[18px]" />
            </NavLink>
          ))}
          {account}
        </div>
      </header>
      <main className="pb-20 lg:pb-0">
        <Outlet />
      </main>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-steel-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {menu.filter((e) => !e.minor).map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `flex h-15 flex-col items-center justify-center gap-1 text-[11.5px] font-medium ${isActive ? 'text-orange-600 shadow-[inset_0_2px_0_var(--color-orange-600)]' : 'text-steel-600'}`}
          >
            <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
            {label}
          </NavLink>
        ))}
      </nav>
      {password && <PasswordDialog onClose={() => setPassword(false)} />}
    </div>
  )
}
