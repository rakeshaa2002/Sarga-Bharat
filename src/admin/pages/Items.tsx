import { useState, type ChangeEvent, type FormEvent } from 'react'
import { UNITS, rupees, type Item } from '../../../shared/crm'
import { ApiError, api, fromPaise, notify, toPaise, useAction, useLoad } from '../api'
import { Button, Dialog, Empty, Field, FormError, Input, Page, Pending, SearchBox, Select } from '../ui'

export function Items() {
  const { data, error, reload } = useLoad<{ rows: Item[] }>('/items')
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState<Item | 'new' | null>(null)
  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  const rows = data?.rows.filter((i) => words.every((w) => `${i.name} ${i.part_no} ${i.brand} ${i.hsn}`.toLowerCase().includes(w))) ?? []
  return (
    <Page
      title="Price list"
      actions={
        <Button look="primary" onClick={() => setOpen('new')}>
          Add item
        </Button>
      }
    >
      <div className="mb-3">
        <SearchBox value={search} onChange={setSearch} label="Search name, part number, brand" />
      </div>
      {!data ? (
        <Pending error={error} retry={reload} />
      ) : (
        <div className="panel">
          {rows.length ? (
            <table className="w-full">
              <thead className="border-b border-steel-200">
                <tr>
                  <th className="th">Item</th>
                  <th className="th max-md:hidden">HSN/SAC</th>
                  <th className="th max-md:hidden">GST</th>
                  <th className="th text-right">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-steel-200">
                {rows.map((i) => (
                  <tr key={i.id} className="relative hover:bg-steel-50">
                    <td className="td">
                      <button type="button" onClick={() => setOpen(i)} className="text-left font-semibold text-navy-900 after:absolute after:inset-0">
                        {i.name}
                      </button>
                      <span className="block text-[13px] text-steel-600">{[i.part_no, i.brand].filter(Boolean).join(' · ')}</span>
                    </td>
                    <td className="td max-md:hidden">{i.hsn || '–'}</td>
                    <td className="td max-md:hidden">{i.gst}%</td>
                    <td className="td text-right whitespace-nowrap tabular-nums">
                      {rupees(i.rate)} <span className="text-[13px] text-steel-600">/ {i.unit}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : data.rows.length ? (
            <Empty title="No items match" />
          ) : (
            <Empty title="No items yet">Items you quote often fill in their HSN code, GST and rate by themselves. You can also save one from a quotation line.</Empty>
          )}
        </div>
      )}
      {open && (
        <ItemDialog
          item={open === 'new' ? undefined : open}
          onClose={() => setOpen(null)}
          onDone={() => {
            setOpen(null)
            reload()
          }}
        />
      )}
    </Page>
  )
}

function ItemDialog({ item, onClose, onDone }: { item?: Item; onClose: () => void; onDone: () => void }) {
  const [v, setV] = useState({ name: item?.name ?? '', part_no: item?.part_no ?? '', brand: item?.brand ?? '', hsn: item?.hsn ?? '', unit: item?.unit ?? 'Nos', rate: fromPaise(item?.rate ?? 0), gst: String(item?.gst ?? 18) })
  const { busy, error, run } = useAction()
  const on = (key: keyof typeof v) => ({ value: v[key], onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setV({ ...v, [key]: e.target.value }) })
  const at = (f: string) => (error?.field === f ? error.message : undefined)
  const save = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      const rate = toPaise(v.rate)
      if (Number.isNaN(rate)) throw new ApiError(400, 'Enter a rate in rupees, such as 250.50.', 'rate')
      const gst = Number(v.gst)
      if (!v.gst.trim() || Number.isNaN(gst)) throw new ApiError(400, 'Enter a percentage, such as 18.', 'gst')
      await api(item ? 'PUT' : 'POST', item ? `/items/${item.id}` : '/items', { ...v, rate, gst })
      notify('Price list saved')
      onDone()
    })
  }
  const remove = () =>
    run(async () => {
      await api('DELETE', `/items/${item!.id}`)
      notify('Item removed')
      onDone()
    })
  return (
    <Dialog title={item ? 'Edit item' : 'Add item'} wide onClose={onClose}>
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-4">
        <Field label="Name" className="sm:col-span-4" error={at('name')}>
          <Input required autoFocus {...on('name')} />
        </Field>
        <Field label="Part number" className="sm:col-span-2" error={at('part_no')}>
          <Input {...on('part_no')} />
        </Field>
        <Field label="Brand" className="sm:col-span-2" error={at('brand')}>
          <Input {...on('brand')} />
        </Field>
        <Field label="HSN/SAC" error={at('hsn')}>
          <Input inputMode="numeric" {...on('hsn')} />
        </Field>
        <Field label="GST %" error={at('gst')}>
          <Input inputMode="decimal" {...on('gst')} />
        </Field>
        <Field label="Rate (₹)" error={at('rate')}>
          <Input inputMode="decimal" {...on('rate')} />
        </Field>
        <Field label="Per">
          <Select {...on('unit')}>
            {[...new Set([...UNITS, v.unit])].map((u) => (
              <option key={u}>{u}</option>
            ))}
          </Select>
        </Field>
        <div className="flex flex-wrap items-center gap-2 sm:col-span-4">
          <FormError error={error} fields={['name', 'part_no', 'brand', 'hsn', 'gst', 'rate']} />
          <Button type="submit" look="primary" busy={busy}>
            Save item
          </Button>
          {item && (
            <Button look="danger" busy={busy} onClick={remove}>
              Remove
            </Button>
          )}
        </div>
      </form>
    </Dialog>
  )
}
