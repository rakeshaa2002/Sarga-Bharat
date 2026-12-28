import { m } from 'framer-motion'
import type { SpecTable as SpecTableData } from '../../data/catalogue'
import { ease, revealViewport } from '../../lib/motion'

const rowVariants = {
  hidden: { opacity: 0, x: 14 },
  show: { opacity: 1, x: 0, transition: { duration: 0.45, ease } },
}

/** Technical table from the brochure: one value column, or several when it compares products. */
export function SpecTable({ table, id }: { table: SpecTableData; id: string }) {
  const compare = table.columns && table.columns.length > 1
  return (
    <div className="overflow-hidden rounded-lg border border-steel-200 bg-white shadow-tile">
      <div className="on-dark flex items-center gap-3 bg-navy-900 px-5 py-4 text-white sm:px-6">
        <span aria-hidden="true" className="h-5 w-1.5 -skew-x-[24deg] rounded-[1px] bg-orange-500" />
        <h3 id={id} className="text-lg font-bold [font-stretch:88%]">
          {table.title}
        </h3>
      </div>
      <div className={compare ? 'overflow-x-auto' : ''}>
        <table aria-labelledby={id} className={`w-full border-collapse text-left text-[15px] ${compare ? 'min-w-[640px]' : ''}`}>
          {compare && (
            <thead>
              <tr className="border-b border-steel-200 bg-steel-50 text-[13px] text-navy-900">
                <th scope="col" className="px-5 py-3 font-semibold sm:px-6">
                  Parameter
                </th>
                {table.columns!.map((c) => (
                  <th key={c} scope="col" className="px-4 py-3 font-semibold">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <m.tbody
            initial="hidden"
            whileInView="show"
            viewport={revealViewport()}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
          >
            {table.rows.map(({ icon: Icon, label, values }) => (
              <m.tr key={label} variants={rowVariants} className="group border-b border-steel-100 transition-colors last:border-b-0 hover:bg-blue-50/60">
                <th
                  scope="row"
                  className={`px-5 py-3.5 align-top font-semibold text-navy-900 sm:px-6 ${compare ? 'w-[26%]' : 'block pb-0.5 sm:table-cell sm:w-[38%] sm:pb-3.5'}`}
                >
                  <span className="flex items-start gap-3">
                    <Icon aria-hidden="true" className="mt-0.5 size-[18px] shrink-0 text-blue-700 transition-transform duration-300 group-hover:scale-110" strokeWidth={1.75} />
                    {label}
                  </span>
                </th>
                {values.map((value, i) => (
                  <td
                    key={i}
                    className={`py-3.5 align-top leading-relaxed text-steel-600 ${compare ? 'px-4' : 'block pt-0 pr-5 pl-[3.125rem] sm:table-cell sm:px-6 sm:pt-3.5 sm:pl-2'}`}
                  >
                    {value}
                  </td>
                ))}
              </m.tr>
            ))}
          </m.tbody>
        </table>
      </div>
    </div>
  )
}
