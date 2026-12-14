'use client'

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { ExamTypeEnum } from '@/app/portal/store/api/authApi'
import { useTransferPointsMutation } from '@/app/portal/store/api/walletApi'
import SchoolPicker, { PickedSchool } from './SchoolPicker'

interface TransferPointsModalProps {
  isOpen: boolean
  onClose: () => void
  lga: string
  defaultExamType?: ExamTypeEnum
  /** When set, the "from" school is fixed to this school (e.g. opened from that school's exam page) and can't be changed. The exam dropdown is locked to `defaultExamType` too, since that's the exam whose points are being moved. */
  lockedFromSchool?: PickedSchool
  onTransferred?: () => void
}

const EXAM_TYPES = Object.values(ExamTypeEnum)

export default function TransferPointsModal({ isOpen, onClose, lga, defaultExamType, lockedFromSchool, onTransferred }: TransferPointsModalProps) {
  const [fromSchool, setFromSchool] = useState<PickedSchool | null>(lockedFromSchool || null)
  const [toSchool, setToSchool] = useState<PickedSchool | null>(null)
  const [examName, setExamName] = useState<ExamTypeEnum>(defaultExamType || EXAM_TYPES[0])
  const [points, setPoints] = useState('')
  const [transferPoints, { isLoading }] = useTransferPointsMutation()

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => { if (e.key === 'Escape' && isOpen) onClose() }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  useEffect(() => {
    if (isOpen) {
      setFromSchool(lockedFromSchool || null)
      setToSchool(null)
      setExamName(defaultExamType || EXAM_TYPES[0])
      setPoints('')
    }
  }, [isOpen, defaultExamType, lockedFromSchool])

  if (!isOpen) return null

  const numericPoints = Number(points)
  const sameSchool = !!fromSchool && !!toSchool && fromSchool._id === toSchool._id
  const isValid = !!fromSchool && !!toSchool && !sameSchool && Number.isInteger(numericPoints) && numericPoints > 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fromSchool || !toSchool) {
      toast.error('Please choose both schools')
      return
    }
    if (sameSchool) {
      toast.error('Choose two different schools')
      return
    }
    if (!isValid) {
      toast.error('Please enter a whole number of points')
      return
    }

    try {
      const result = await transferPoints({
        fromSchoolId: fromSchool._id,
        toSchoolId: toSchool._id,
        examName,
        points: numericPoints,
      }).unwrap()

      if (result.success) {
        toast.success(result.message)
        onTransferred?.()
        onClose()
      } else {
        toast.error(result.message)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || 'Could not move points. Please try again.')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Move Points Between Schools</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-sm text-gray-600">
            Gave a school too much, or too little? Move points from one school to another — this doesn't touch your wallet balance.
          </p>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Which exam?</label>
            <select
              value={examName}
              onChange={(e) => setExamName(e.target.value as ExamTypeEnum)}
              disabled={!!lockedFromSchool}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed"
            >
              {EXAM_TYPES.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>

          {lockedFromSchool ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Take points from</label>
              <div className="px-4 py-2.5 border border-gray-200 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-900 truncate">{lockedFromSchool.schoolName}</p>
                <p className="text-xs text-gray-500">{lockedFromSchool.schoolCode}</p>
              </div>
            </div>
          ) : (
            <SchoolPicker lga={lga} label="Take points from" value={fromSchool} onChange={setFromSchool} excludeSchoolId={toSchool?._id} />
          )}
          <SchoolPicker lga={lga} label="Give points to" value={toSchool} onChange={setToSchool} excludeSchoolId={fromSchool?._id} />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">How many points?</label>
            <input
              type="number"
              min={1}
              step={1}
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              placeholder="0"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-full hover:bg-gray-50 transition-colors font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isValid || isLoading}
              className="flex-1 px-4 py-2.5 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Please wait...' : 'Move Points'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
