'use client'

import { useState } from 'react'
import { Combobox, type ComboboxValue } from '@hina-ui/react'

const studios = [
  { value: 'key', label: 'Key' },
  { value: 'type-moon', label: 'TYPE-MOON' },
  { value: 'august', label: 'August' },
  { value: 'saga-planets', label: 'SAGA PLANETS' },
  { value: 'yuzusoft', label: 'ゆずソフト' },
]

export default function Demo() {
  const [studio, setStudio] = useState<ComboboxValue>(null)
  const [search, setSearch] = useState('')

  return (
    <Combobox
      value={studio}
      onValueChange={setStudio}
      search={search}
      onSearchChange={setSearch}
      options={studios}
      placeholder="Search studios"
      aria-label="Studio"
      className="w-64"
      empty={`No studio named “${search}”`}
    />
  )
}
