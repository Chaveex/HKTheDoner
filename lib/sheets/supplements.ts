import { unstable_cache } from 'next/cache'
import { getSheetValues } from './client'
import { parseSupplementRow } from './parse'
import { Supplement } from './types'

export const getSupplements = unstable_cache(
  async (): Promise<Supplement[]> => {
    const rows = await getSheetValues('supplements!A2:D')
    return rows.map(parseSupplementRow)
  },
  ['supplements'],
  { revalidate: 60 }
)
