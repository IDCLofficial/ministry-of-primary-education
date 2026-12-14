'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { IoChevronForward } from 'react-icons/io5'
import Header from '../../components/Header'
import DashboardShell from '../../components/DashboardShell'
import Pagination from '../../components/Pagination'
import { useGetWalletSummaryQuery, useGetWalletTransactionsQuery } from '@/app/portal/store/api/walletApi'

const formatNaira = (n: number) =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(n || 0)

const formatDate = (value?: string) => {
  if (!value) return '-'
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString('en-NG', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const statusBadge = (status: string) => {
  const styles =
    status === 'completed' ? 'bg-green-100 text-green-800'
    : status === 'failed' ? 'bg-red-100 text-red-800'
    : status === 'cancelled' ? 'bg-gray-100 text-gray-600'
    : 'bg-yellow-100 text-yellow-800'
  return <span className={`px-2 py-1 text-xs font-semibold rounded capitalize ${styles}`}>{status}</span>
}

function StatCard({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className={`text-xl font-bold tabular-nums ${highlight ? 'text-green-700' : 'text-gray-900'}`}>{value}</p>
    </div>
  )
}

export default function WalletDetailPage() {
  const params = useParams()
  const walletId = decodeURIComponent(String(params?.walletId || ''))
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(20)

  const { data: summary, isLoading: isLoadingSummary } = useGetWalletSummaryQuery(walletId, { skip: !walletId })
  const { data: txData, isLoading: isLoadingTx, isFetching } = useGetWalletTransactionsQuery(
    summary ? { walletId, examType: summary.examType, page, limit } : ({} as any),
    { skip: !summary },
  )

  const transactions = txData?.transactions ?? []

  return (
    <div className="sm:p-4 p-2 bg-[#F3F3F3] min-h-screen relative w-full flex flex-col">
      <Header schoolCount={0} />

      <div className="flex-1 mt-4 sm:mt-6">
        <div className="mx-auto">
          <DashboardShell active="wallet">
            <nav className="flex items-center flex-wrap gap-x-1 gap-y-1 text-xs sm:text-sm font-medium text-gray-500 mb-4">
              <Link href="/portal/dashboard" className="hover:text-gray-700 cursor-pointer">
                Schools
              </Link>
              <IoChevronForward className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <Link href="/portal/dashboard/wallet" className="hover:text-gray-700 cursor-pointer">
                My Wallet
              </Link>
              <IoChevronForward className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <span className="text-gray-900">
                {summary?.examType ? `${summary.examType} Wallet` : 'Wallet'}
              </span>
            </nav>

            {isLoadingSummary ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : !summary ? (
              <div className="text-center py-16 bg-white border border-gray-200 rounded-xl text-sm text-gray-500">
                Wallet not found.
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{summary.examType} Wallet</h1>
                  <p className="text-sm text-gray-500">Everything paid in and given out, for transparency</p>
                </div>

                {/* ── Overview cards ── */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                  <StatCard label="Total Money In" value={formatNaira(summary.totalPaidIn)} />
                  <StatCard label="Total Points Purchased" value={String(summary.totalPointsEverFunded)} />
                  <StatCard label="Available Points" value={String(summary.pointsAvailable)} highlight />
                  <StatCard label="Total Points Used" value={String(summary.totalPointsAllocated)} />
                </div>

                {/* ── Transaction history ── */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h2 className="text-base font-bold text-gray-900 mb-4">Transaction History</h2>

                  {isLoadingTx ? (
                    <div className="flex items-center justify-center py-16">
                      <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : transactions.length === 0 ? (
                    <div className="text-center py-16 text-sm text-gray-600">No activity yet.</div>
                  ) : (
                    <div className={`overflow-x-auto ${isFetching ? 'opacity-60' : ''}`}>
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-xs font-medium text-gray-500 border-b border-gray-200">
                            <th className="py-3 pr-4">Date</th>
                            <th className="py-3 pr-4">Description</th>
                            <th className="py-3 pr-4 text-right">Points</th>
                            <th className="py-3 pr-4 text-right">Amount</th>
                            <th className="py-3 pr-4">Status</th>
                            <th className="py-3 pr-4">Reference</th>
                          </tr>
                        </thead>
                        <tbody>
                          {transactions.map((tx) => {
                            const isCredit = tx.type === 'credit'
                            const isReturn = isCredit && tx.source === 'reversal'
                            const description = isReturn
                              ? `Points returned from ${tx.schoolName || 'a school'}`
                              : isCredit
                              ? 'Money paid into wallet'
                              : `Points given to ${tx.schoolName || 'a school'}`
                            return (
                              <tr key={tx._id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                                <td className="py-3 pr-4 text-gray-500 whitespace-nowrap">{formatDate(tx.createdAt)}</td>
                                <td className="py-3 pr-4 text-gray-900 font-medium">
                                  {description}
                                </td>
                                <td className="py-3 pr-4 text-right text-gray-700">{isCredit && !isReturn ? '-' : tx.points}</td>
                                <td className={`py-3 pr-4 text-right font-medium ${isCredit ? 'text-green-700' : 'text-gray-700'}`}>
                                  {isCredit ? '+' : '-'}{formatNaira(tx.amount)}
                                </td>
                                <td className="py-3 pr-4">{statusBadge(tx.status)}</td>
                                <td className="py-3 pr-4 text-gray-500 whitespace-nowrap">{tx.reference}</td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>

                      {txData && txData.totalPages > 0 && (
                        <Pagination
                          currentPage={txData.page}
                          totalPages={txData.totalPages}
                          itemsPerPage={txData.limit || limit}
                          totalItems={txData.total}
                          onPageChange={setPage}
                          onItemsPerPageChange={(n) => { setLimit(n); setPage(1) }}
                        />
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </DashboardShell>
        </div>
      </div>
    </div>
  )
}
