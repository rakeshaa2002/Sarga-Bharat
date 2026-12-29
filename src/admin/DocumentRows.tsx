import { Link } from 'react-router'
import { DOC_NAME, formatDate, rupeesShort, type CrmDocument } from '../../shared/crm'
import { DocState } from './ui'

export type DocumentRow = Pick<CrmDocument, 'id' | 'kind' | 'number' | 'status' | 'issue_date' | 'due_date' | 'total' | 'paid'>

/** Quotations and invoices of one lead, customer or quotation. */
export function DocumentRows({ rows }: { rows: DocumentRow[] }) {
  return (
    <ul className="divide-y divide-steel-200">
      {rows.map((d) => (
        <li key={d.id}>
          <Link to={`/${d.kind}s/${d.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 px-4 py-2.5 hover:bg-steel-50">
            <span className="truncate font-semibold text-navy-900">{d.number ?? `${DOC_NAME[d.kind]} draft`}</span>
            <span className="text-right font-semibold tabular-nums">{rupeesShort(d.total)}</span>
            <span className="text-[13px] text-steel-600">
              {DOC_NAME[d.kind]}, {formatDate(d.issue_date)}
            </span>
            <span className="text-right">
              <DocState doc={d} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
