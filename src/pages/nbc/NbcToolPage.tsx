import type { NbcTool } from '../../data/nbc'
import { CodesPage } from './CodesPage'
import { GreasePage } from './GreasePage'
import { PartNumbersPage } from './PartNumbersPage'
import { VehiclePage } from './VehiclePage'

const pages = { numbers: PartNumbersPage, vehicles: VehiclePage, codes: CodesPage, grease: GreasePage }

/** Entry point of the on-demand NBC pages (see load.ts). */
export function NbcToolPage({ tool }: { tool: NbcTool['id'] }) {
  const Page = pages[tool]
  return <Page />
}
