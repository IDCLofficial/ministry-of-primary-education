'use client'

import { IoAdd, IoTimeOutline } from 'react-icons/io5'
import { ExamTypeEnum } from '@/app/portal/store/api/authApi'
import { WalletSummary } from '@/app/portal/store/api/walletApi'

const formatNaira = (n: number) =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(n || 0)

interface IconButtonProps {
  icon: React.ReactNode
  label: string
  onClick: () => void
  disabled?: boolean
}

function IconButton({ icon, label, onClick, disabled }: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className="w-9 h-9 rounded-full bg-green-50 hover:bg-green-100 text-green-700 flex items-center justify-center transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
    >
      {icon}
    </button>
  )
}

interface WalletCardProps {
  examType: ExamTypeEnum
  wallet?: WalletSummary
  onAddMoney: () => void
  onHistory: () => void
}

export default function WalletCard({ examType, wallet, onAddMoney, onHistory }: WalletCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <span className="px-2.5 py-1 rounded-full bg-green-50 text-green-800 text-xs font-semibold">{examType}</span>
        <div className="flex items-center gap-1.5">
          <IconButton icon={<IoAdd className="w-4 h-4" />} label="Add Money" onClick={onAddMoney} />
          <IconButton icon={<IoTimeOutline className="w-4 h-4" />} label="History" onClick={onHistory} disabled={!wallet} />
        </div>
      </div>

      <p className="text-[11px] text-gray-400 mb-1">Wallet Balance</p>
      <p className="text-2xl font-bold tabular-nums text-gray-900 mb-3">{formatNaira(wallet?.currentBalance || 0)}</p>

      {wallet ? (
        <div className="flex items-center gap-4 text-sm">
          <span className="text-gray-500">
            <span className="font-semibold text-gray-900">{wallet.pointsAvailable}</span> points available
          </span>
          <span className="text-gray-300">&middot;</span>
          <span className="text-gray-500">
            <span className="font-semibold text-gray-900">{wallet.totalPointsAllocated}</span> points given out
          </span>
        </div>
      ) : (
        <p className="text-sm text-gray-400">Not started yet</p>
      )}
    </div>
  )
}
