'use client'

import { useEffect } from 'react'
import { ExamTypeEnum } from '@/app/portal/store/api/authApi'
import { useGetWalletTransactionsQuery } from '@/app/portal/store/api/walletApi'

interface WalletHistoryModalProps {
  isOpen: boolean
  onClose: () => void
  walletId: string
  examType: ExamTypeEnum
}

const formatNaira = (n: number) =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(n || 0)

const formatDate = (value?: string) => {
  if (!value) return '-'
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString('en-NG', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function WalletHistoryModal({ isOpen, onClose, walletId, examType }: WalletHistoryModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => { if (e.key === 'Escape' && isOpen) onClose() }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  const { data, isLoading, isError } = useGetWalletTransactionsQuery({ walletId, examType }, { skip: !isOpen })

  if (!isOpen) return null

  const transactions = data?.transactions ?? []

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 shrink-0">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{examType} Wallet — History</h2>
            <p className="text-xs text-gray-500 mt-0.5">Every payment in, and every point given out, for transparency</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : isError ? (
            <p className="text-center text-sm text-gray-600 py-16">Could not load wallet history.</p>
          ) : transactions.length === 0 ? (
            <p className="text-center text-sm text-gray-600 py-16">No activity yet.</p>
          ) : (
            <div className="space-y-2">
              {transactions.map((tx) => {
                const isCredit = tx.type === 'credit'
                return (
                  <div key={tx._id} className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isCredit ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                        {isCredit ? (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19V5m0 0l-6 6m6-6l6 6" /></svg>
                        ) : (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 5v14m0 0l6-6m-6 6l-6-6" /></svg>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {isCredit ? 'Money paid in' : `Points given to ${tx.schoolName || 'a school'}`}
                        </p>
                        <p className="text-xs text-gray-400">{formatDate(tx.createdAt)}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-sm font-bold tabular-nums ${isCredit ? 'text-emerald-700' : 'text-gray-900'}`}>
                        {isCredit ? '+' : '-'}{formatNaira(tx.amount)}
                      </p>
                      {!isCredit && <p className="text-xs text-gray-400">{tx.points} point(s)</p>}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
