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
      placeholder="搜索制作商"
      aria-label="制作商"
      className="w-64"
      empty={`没有名为“${search}”的制作商`}
    />
  )
}
