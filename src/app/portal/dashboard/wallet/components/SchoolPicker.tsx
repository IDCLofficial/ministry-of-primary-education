'use client'

import { useMemo, useState } from 'react'
import { useGetSchoolNamesQuery } from '@/app/portal/store/api/authApi'

export interface PickedSchool {
  _id: string
  schoolName: string
  schoolCode: string
}

interface SchoolPickerProps {
  lga: string
  label: string
  value: PickedSchool | null
  onChange: (school: PickedSchool | null) => void
  excludeSchoolId?: string
  placeholder?: string
}

/** A simple searchable "type to find your school" picker, scoped to the AEE's own LGA. */
export default function SchoolPicker({ lga, label, value, onChange, excludeSchoolId, placeholder }: SchoolPickerProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)

  const { data: schools = [], isLoading } = useGetSchoolNamesQuery({ lga, withAuth: true })

  const results = useMemo(() => {
    const term = query.trim().toLowerCase()
    return schools
      .filter((s) => s._id !== excludeSchoolId)
      .filter((s) => !term || s.schoolName.toLowerCase().includes(term) || s.schoolCode.toLowerCase().includes(term))
      .slice(0, 20)
  }, [schools, query, excludeSchoolId])

  return (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      {value ? (
        <div className="flex items-center justify-between px-4 py-2.5 border border-green-300 bg-green-50 rounded-lg">
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{value.schoolName}</p>
            <p className="text-xs text-gray-500">{value.schoolCode}</p>
          </div>
          <button
            type="button"
            onClick={() => { onChange(null); setQuery('') }}
            className="text-xs font-medium text-green-700 hover:text-green-900 cursor-pointer whitespace-nowrap ml-2"
          >
            Change
          </button>
        </div>
      ) : (
        <>
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setOpen(true) }}
            onFocus={() => setOpen(true)}
            placeholder={placeholder || 'Type your school\'s name...'}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
          />
          {open && (
            <div className="absolute z-10 mt-1 w-full max-h-56 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg">
              {isLoading ? (
                <p className="px-4 py-3 text-sm text-gray-500">Loading schools...</p>
              ) : results.length === 0 ? (
                <p className="px-4 py-3 text-sm text-gray-500">No matching school found.</p>
              ) : (
                results.map((s) => (
                  <button
                    key={s._id}
                    type="button"
                    onClick={() => { onChange({ _id: s._id, schoolName: s.schoolName, schoolCode: s.schoolCode }); setOpen(false) }}
                    className="w-full text-left px-4 py-2.5 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-0"
                  >
                    <p className="text-sm font-medium text-gray-900">{s.schoolName}</p>
                    <p className="text-xs text-gray-500">{s.schoolCode}</p>
                  </button>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
