'use client'

import { useEffect, useState } from 'react'
import { forceMigrate } from '@/app/actions/diagnostics'

export default function DiagPage() {
  const [res, setRes] = useState<any>(null)

  useEffect(() => {
    forceMigrate().then(setRes)
  }, [])

  return (
    <div className="p-20 text-white font-mono whitespace-pre">
      {JSON.stringify(res, null, 2)}
    </div>
  )
}
