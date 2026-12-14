'use client'

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { ExamTypeEnum } from '../../store/api/authApi'
import { useReturnPointsToWalletMutation } from '../../store/api/walletApi'

interface ReturnPointsModalProps {
  isOpen: boolean
  onClose: () => void
  onReturned: () => void
  schoolCode: string
  schoolName: string
  examType: ExamTypeEnum
  availablePoints: number
}

export default function ReturnPointsModal({
  isOpen,
  onClose,
  onReturned,
  schoolCode,
  schoolName,
  examType,
  availablePoints,
}: ReturnPointsModalProps) {
  const [points, setPoints] = useState('')
  const [returnPoints, { isLoading }] = useReturnPointsToWalletMutation()

  useEffect(() => {
    if (isOpen) setPoints('')
  }, [isOpen])

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => { if (e.key === 'Escape' && isOpen && !isLoading) onClose() }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, isLoading, onClose])

  if (!isOpen) return null

  const numericPoints = Number(points)
  const isValid = Number.isInteger(numericPoints) && numericPoints > 0 && numericPoints <= availablePoints

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isValid) {
      toast.error(`Enter a whole number between 1 and ${availablePoints}`)
      return
    }
    try {
      await returnPoints({ schoolCode, examType, points: numericPoints }).unwrap()
      toast.success(`${numericPoints} point(s) returned to your ${examType} wallet`)
      onReturned()
      onClose()
    } catch (error: any) {
      toast.error(error?.data?.message || 'Could not return points. Please try again.')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 17l-5-5m0 0l5-5m-5 5h12" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Return Points to Wallet</h2>
          </div>
          <button onClick={onClose} disabled={isLoading} className="text-gray-400 hover:text-gray-600 cursor-pointer disabled:opacity-50">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-sm text-gray-600">
            Gave <span className="font-medium capitalize">{schoolName.toLowerCase()}</span> too many {examType} points? Send unused ones back to your {examType} wallet.
          </p>

          <div className="p-3 bg-orange-50 border border-orange-100 rounded-lg text-sm text-orange-800">
            <span className="font-medium">Unused points available:</span> {availablePoints.toLocaleString()}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">How many points to return?</label>
            <input
              type="number"
              min={1}
              max={availablePoints}
              step={1}
              disabled={isLoading}
              onWheel={(e) => e.preventDefault()}
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              placeholder="0"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition-colors"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-full hover:bg-gray-50 transition-colors font-medium cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isValid || isLoading}
              className="flex-1 px-4 py-2.5 bg-orange-600 text-white rounded-full hover:bg-orange-700 transition-colors font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Please wait...' : 'Return Points'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
