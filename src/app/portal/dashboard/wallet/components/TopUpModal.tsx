'use client'

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { ExamTypeEnum } from '@/app/portal/store/api/authApi'
import { useCreateOrGetWalletMutation, useInitiateWalletTopupMutation } from '@/app/portal/store/api/walletApi'

interface TopUpModalProps {
  isOpen: boolean
  onClose: () => void
  examType: ExamTypeEnum
  costPerPoint: number
}

const formatNaira = (n: number) =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(n || 0)

const QUICK_STUDENT_COUNTS = [10, 25, 50, 100, 200, 500]

export default function TopUpModal({ isOpen, onClose, examType, costPerPoint }: TopUpModalProps) {
  const [students, setStudents] = useState('')
  const [createOrGetWallet] = useCreateOrGetWalletMutation()
  const [initiateTopup, { isLoading }] = useInitiateWalletTopupMutation()

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => { if (e.key === 'Escape' && isOpen) onClose() }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  useEffect(() => {
    if (isOpen) setStudents('')
  }, [isOpen])

  if (!isOpen) return null

  const numberOfStudents = Math.floor(Number(students))
  // Computed by multiplication, never by dividing an entered amount back into
  // points — that floor-division path is exactly what let a paid-in amount
  // and the points actually credited quietly drift apart.
  const computedAmount = numberOfStudents > 0 ? numberOfStudents * costPerPoint : 0
  const isValid = Number.isFinite(numberOfStudents) && numberOfStudents >= 1 && computedAmount >= 100

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isValid) {
      toast.error('Please enter at least 1 student')
      return
    }

    try {
      const wallet = await createOrGetWallet({ examType }).unwrap()
      const callbackUrl = `${window.location.origin}/portal/dashboard/wallet/callback`

      const result = await initiateTopup({
        walletId: wallet.walletId,
        examType,
        amount: computedAmount,
        numberOfStudents,
        callbackUrl,
      }).unwrap()

      if (result.authorization_url) {
        window.location.href = result.authorization_url
      } else {
        toast.error('Could not start payment. Please try again.')
      }
    } catch (error: any) {
      toast.error(error?.data?.message || 'Could not start payment. Please try again.')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header — states plainly what this screen is for and what rate applies */}
        <div className="relative bg-green-50 border-b border-green-100 px-6 py-5 shrink-0">
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 text-green-700 hover:text-green-900 cursor-pointer p-1"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <p className="text-lg font-bold text-green-900 pr-8">Top Up {examType} Wallet</p>
          <p className="text-sm text-green-800 mt-1">
            Price per student: <span className="font-semibold">{formatNaira(costPerPoint)}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 overflow-y-auto flex flex-col gap-5">
          {/* Student-count entry — the one thing an AEE actually has to decide */}
          <div>
            <label htmlFor="topup-students" className="block text-sm font-semibold text-gray-800 mb-1.5">
              How many students are you paying for?
            </label>
            <p className="text-xs text-gray-500 mb-3">
              Enter the number of students from your LGA you want to register for {examType}. We work out the amount for you.
            </p>

            <div className="bg-white border-2 border-gray-200 focus-within:border-green-500 rounded-xl px-4 py-4 flex items-center gap-3 transition-colors">
              <input
                id="topup-students"
                type="number"
                min={1}
                step={1}
                value={students}
                onChange={(e) => setStudents(e.target.value)}
                placeholder="e.g. 50"
                autoFocus
                className="w-full text-3xl sm:text-4xl font-bold text-gray-900 focus:outline-none tabular-nums placeholder:text-gray-300"
              />
              <span className="text-sm font-medium text-gray-500 whitespace-nowrap">student(s)</span>
            </div>
          </div>

          {/* Quick-select shortcuts */}
          <div>
            <p className="text-xs font-medium text-gray-500 mb-2">Quick select</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_STUDENT_COUNTS.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setStudents(String(v))}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-medium cursor-pointer transition-colors ${
                    numberOfStudents === v ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Itemized breakdown, so the total is never a mystery */}
          {numberOfStudents > 0 && costPerPoint > 0 && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Summary</p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Number of students</span>
                  <span className="font-medium text-gray-900 tabular-nums">{numberOfStudents}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Price per student</span>
                  <span className="font-medium text-gray-900 tabular-nums">{formatNaira(costPerPoint)}</span>
                </div>
              </div>
              <div className="border-t border-gray-200 mt-3 pt-3 flex items-center justify-between">
                <span className="text-base font-semibold text-gray-900">Total to pay</span>
                <span className="text-xl font-bold text-green-700 tabular-nums">{formatNaira(computedAmount)}</span>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-full hover:bg-gray-50 transition-colors font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isValid || isLoading}
              className="flex-1 px-4 py-3 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Please wait...' : isValid ? `Pay ${formatNaira(computedAmount)}` : 'Enter number of students'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
