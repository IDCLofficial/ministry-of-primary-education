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

const QUICK_AMOUNTS = [1000, 5000, 10000, 20000, 50000, 100000]

export default function TopUpModal({ isOpen, onClose, examType, costPerPoint }: TopUpModalProps) {
  const [amount, setAmount] = useState('')
  const [createOrGetWallet] = useCreateOrGetWalletMutation()
  const [initiateTopup, { isLoading }] = useInitiateWalletTopupMutation()

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => { if (e.key === 'Escape' && isOpen) onClose() }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  useEffect(() => {
    if (isOpen) setAmount('')
  }, [isOpen])

  if (!isOpen) return null

  const numericAmount = Number(amount)
  const isValid = Number.isFinite(numericAmount) && numericAmount >= 100
  const estimatedPoints = costPerPoint > 0 ? Math.floor(numericAmount / costPerPoint) : 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isValid) {
      toast.error('Please enter an amount of at least ₦100')
      return
    }

    try {
      const wallet = await createOrGetWallet({ examType }).unwrap()
      const callbackUrl = `${window.location.origin}/portal/dashboard/wallet/callback`

      const result = await initiateTopup({
        walletId: wallet.walletId,
        examType,
        amount: numericAmount,
        numberOfStudents: estimatedPoints,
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
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        {/* Light tinted header, matching the wallet card style */}
        <div className="relative bg-green-50 border-b border-green-100 px-6 pt-6 pb-8">
          <button onClick={onClose} className="absolute top-5 right-5 text-green-700/50 hover:text-green-900 cursor-pointer">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <p className="text-sm font-medium text-green-900 mb-1">Add Money &middot; {examType} Wallet</p>
          <p className="text-xs text-green-700/60">Enter how much you want to pay in</p>
        </div>

        <form onSubmit={handleSubmit} className="px-6 -mt-4">
          {/* Big centered amount entry, floating over the header like a fintech funding screen */}
          <div className="bg-white border border-gray-200 rounded-2xl shadow-md px-4 py-5 flex items-center justify-center gap-1">
            <span className="text-2xl sm:text-3xl font-bold text-gray-400">₦</span>
            <input
              type="number"
              min={100}
              step={100}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              autoFocus
              className="w-full text-center text-3xl sm:text-4xl font-bold text-gray-900 focus:outline-none tabular-nums"
            />
          </div>

          <div className="flex flex-wrap gap-2 justify-center mt-4">
            {QUICK_AMOUNTS.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setAmount(String(v))}
                className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                  numericAmount === v ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {formatNaira(v)}
              </button>
            ))}
          </div>

          {numericAmount > 0 && costPerPoint > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-800 mt-4 text-center">
              ≈ <span className="font-semibold">{estimatedPoints}</span> point(s) for {examType} (₦{costPerPoint.toLocaleString()} per point) — enough for {estimatedPoints} student(s).
            </div>
          )}

          <div className="flex gap-3 pt-5 pb-6">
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
              {isLoading ? 'Please wait...' : isValid ? `Pay ${formatNaira(numericAmount)}` : 'Enter an amount'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
