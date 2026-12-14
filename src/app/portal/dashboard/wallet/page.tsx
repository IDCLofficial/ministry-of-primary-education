'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { IoArrowBack, IoSwapHorizontalOutline } from 'react-icons/io5'
import Header from '../components/Header'
import DashboardShell from '../components/DashboardShell'
import { useAuth } from '../../providers/AuthProvider'
import { ExamTypeEnum } from '../../store/api/authApi'
import { useGetMyWalletsQuery } from '../../store/api/walletApi'
import WalletCard from './components/WalletCard'
import TopUpModal from './components/TopUpModal'
import TransferPointsModal from './components/TransferPointsModal'

const EXAM_TYPES = Object.values(ExamTypeEnum)

const WALLET_TOPUPS_ENABLED = process.env.NEXT_PUBLIC_WALLET_TOPUPS_ENABLED !== 'false'

// The per-exam cost-per-point, mirrored from the backend's EXAM_PAYMENT_CONFIG,
// used only to show an estimate before a wallet exists yet (once it exists,
// the wallet summary itself carries the real costPerPoint).
const FALLBACK_COST_PER_POINT: Record<ExamTypeEnum, number> = {
  [ExamTypeEnum.BECE]: 8500,
  [ExamTypeEnum.COMMON_ENTRANCE]: 4500,
  [ExamTypeEnum.BECE_RESIT]: 3500,
  [ExamTypeEnum.JSCBE]: 8500,
  [ExamTypeEnum.UBEAT]: 6500,
  [ExamTypeEnum.UBEGPT]: 6500,
  [ExamTypeEnum.UBETMS]: 4500,
  [ExamTypeEnum.WAEC]: 8500,
}

type ModalState =
  | { kind: 'none' }
  | { kind: 'topup'; examType: ExamTypeEnum; costPerPoint: number }
  | { kind: 'transfer'; examType?: ExamTypeEnum }

export default function WalletPage() {
  const { school } = useAuth()
  const router = useRouter()
  const { data: wallets = [], isLoading } = useGetMyWalletsQuery()
  const [modal, setModal] = useState<ModalState>({ kind: 'none' })

  const closeModal = () => setModal({ kind: 'none' })
  const walletByExamType = new Map(wallets.map((w) => [w.examType, w]))

  const totalPointsAvailable = wallets.reduce((sum, w) => sum + w.pointsAvailable, 0)

  return (
    <div className="sm:p-4 p-2 bg-[#F3F3F3] min-h-screen relative w-full flex flex-col">
      <Header schoolCount={0} />

      <div className="flex-1 mt-4 sm:mt-6">
        <div className="mx-auto">
          <DashboardShell active="wallet">
            <Link
              href="/portal/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-700 mb-4 cursor-pointer"
            >
              <IoArrowBack className="w-4 h-4" />
              Back to Schools
            </Link>

            {/* ── Hero: total points available ── */}
            <div className="flex items-center justify-between gap-4 flex-wrap bg-green-50 border border-green-100 rounded-xl px-6 py-5 mb-6">
              <div>
                <p className="text-xs font-medium text-green-700/70 mb-1">Total Points Available</p>
                <p className="text-2xl sm:text-3xl font-bold tabular-nums text-green-900">{totalPointsAvailable}</p>
              </div>
              <button
                onClick={() => setModal({ kind: 'transfer' })}
                className="flex items-center gap-1.5 text-sm font-medium text-green-800 hover:text-green-900 cursor-pointer"
              >
                <IoSwapHorizontalOutline className="w-4 h-4" />
                Move points between schools
              </button>
            </div>

            {!WALLET_TOPUPS_ENABLED && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-3 mb-6 text-sm text-amber-800">
                Wallet top-ups are temporarily disabled. You can still transfer or return points between schools.
              </div>
            )}

            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {EXAM_TYPES.map((examType) => {
                  const wallet = walletByExamType.get(examType)
                  const costPerPoint = wallet?.costPerPoint || FALLBACK_COST_PER_POINT[examType]

                  return (
                    <WalletCard
                      key={examType}
                      examType={examType}
                      wallet={wallet}
                      topupsEnabled={WALLET_TOPUPS_ENABLED}
                      onAddMoney={() => setModal({ kind: 'topup', examType, costPerPoint })}
                      onHistory={() => wallet && router.push(`/portal/dashboard/wallet/${encodeURIComponent(wallet.walletId)}`)}
                    />
                  )
                })}
              </div>
            )}
          </DashboardShell>
        </div>
      </div>

      {modal.kind === 'topup' && (
        <TopUpModal
          isOpen
          onClose={closeModal}
          examType={modal.examType}
          costPerPoint={modal.costPerPoint}
        />
      )}
      {modal.kind === 'transfer' && (
        <TransferPointsModal
          isOpen
          onClose={closeModal}
          lga={school?.lga || ''}
          defaultExamType={modal.examType}
        />
      )}
    </div>
  )
}
