"use client"

import { FaMagnifyingGlass } from "react-icons/fa6";
import { useState, useEffect } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import { getWalletTopupsData, WalletTopupRecord } from "@/lib/iirs/dataInteraction";
import { useAuth } from '@/app/portal/iirs/providers/AuthProvider';
import { useDate } from "../../context/dateContext";

const formatDate = (dateString: string | null) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

const formatAmount = (amount: number) => {
  return `₦${amount.toLocaleString()}`;
};

const ITEMS_PER_PAGE = 10;

export default function WalletTopupTransactionsTable({ examYear }: { examYear: number | null }) {
  const { token } = useAuth();
  const [transactions, setTransactions] = useState<WalletTopupRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const { selectedDate } = useDate();

  // Snap back to the first page whenever the date/session filter changes, before the fetch below
  // runs — otherwise a filter change while on page 3 would request page 3 of a different result set.
  const filterKey = `${selectedDate?.toISOString() ?? ''}|${examYear ?? ''}`;
  const [activeFilterKey, setActiveFilterKey] = useState(filterKey);
  if (activeFilterKey !== filterKey) {
    setActiveFilterKey(filterKey);
    setCurrentPage(1);
  }

  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    async function fetchData(tokenKey: string, page: number, date?: string, year?: number | null) {
      try {
        setLoading(true);
        const result = await getWalletTopupsData(tokenKey, page, ITEMS_PER_PAGE, date, year ?? undefined);
        if (cancelled) return;

        setTransactions(result.topups || []);
        setTotalRecords(result.pagination?.total ?? 0);
        setTotalPages(result.pagination?.pages ?? 0);
      } catch (e) {
        console.error(e);
        if (cancelled) return;

        setTransactions([]);
        setTotalRecords(0);
        setTotalPages(0);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchData(token, currentPage, selectedDate?.toISOString(), examYear);

    return () => { cancelled = true; };
  }, [token, selectedDate, examYear, currentPage]);

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('...');
        pageNumbers.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pageNumbers.push(i);
        }
      } else {
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('...');
        pageNumbers.push(totalPages);
      }
    }
    return pageNumbers;
  };

  if (loading && transactions.length === 0) {
    return (
      <div className="bg-white rounded-lg p-6 shadow-sm border h-full overflow-y-auto border-gray-100">
        <div className="flex justify-between items-center mb-6">
          <div className="h-7 bg-gray-200 rounded w-40 animate-pulse"></div>
        </div>
        <div className="space-y-3">
          {[...Array(8)].map((_, index) => (
            <div key={index} className="h-10 bg-gray-100 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg p-4 sm:p-6 shadow-sm border h-full overflow-y-auto border-gray-100">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Wallet Top-up Transactions</h2>
      </div>

      <div className={`overflow-x-auto -mx-4 sm:mx-0 transition-opacity ${loading ? 'opacity-50' : ''}`}>
        <table className="w-full min-w-[900px]">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">AEE Name</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">LGA</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">Students</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">Exam Type</th>
              <th className="text-right py-3 px-4 font-medium text-gray-600 text-sm">Amount</th>
              <th className="text-right py-3 px-4 font-medium text-gray-600 text-sm">Due to IDCL</th>
              <th className="text-right py-3 px-4 font-medium text-gray-600 text-sm">Due to TSA</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">Reference</th>
              <th className="text-left py-3 px-4 font-medium text-gray-600 text-sm">Date</th>
            </tr>
          </thead>
          <tbody>
            {(transactions || []).length > 0 ? (
              transactions.map((transaction) => (
                <tr key={transaction.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-4 px-4">
                    <span className="font-medium text-gray-900">{transaction.aeeName}</span>
                  </td>
                  <td className="py-4 px-4 text-gray-600 text-sm">{transaction.lga || '-'}</td>
                  <td className="py-4 px-4 text-gray-600 text-sm">{transaction.numberOfStudents ?? '-'}</td>
                  <td className="py-4 px-4 text-gray-600 text-sm">{transaction.examType || '-'}</td>
                  <td className="py-4 px-4 text-right font-medium text-gray-900">{formatAmount(transaction.amount)}</td>
                  <td className="py-4 px-4 text-right text-gray-700">{formatAmount(transaction.idclEarning)}</td>
                  <td className="py-4 px-4 text-right text-gray-700">{formatAmount(transaction.tsaEarning)}</td>
                  <td className="py-4 px-4 text-gray-600 font-mono text-xs max-w-10 overflow-hidden text-ellipsis">{transaction.reference}</td>
                  <td className="py-4 px-4 text-gray-600 text-xs">{formatDate(transaction.completedAt)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="py-12 text-center">
                  <div className="flex flex-col items-center space-y-3">
                    <FaMagnifyingGlass className="w-12 h-12 text-gray-300" />
                    <div>
                      <p className="text-gray-500 font-medium">No transactions found</p>
                      <p className="text-gray-400 text-sm mt-1">No wallet top-ups available for this session</p>
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages >= 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 px-0 sm:px-4">
          <div className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
            Showing {totalRecords === 0 ? 0 : startIndex + 1} to {startIndex + transactions.length} of {totalRecords} results
          </div>

          <div className="flex items-center space-x-1 sm:space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`flex items-center px-2 sm:px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors ${currentPage === 1
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
            >
              <FaChevronLeft className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-1" />
              <span className="hidden sm:inline">Previous</span>
            </button>

            <div className="flex items-center space-x-0.5 sm:space-x-1">
              {getPageNumbers().map((pageNum, index) => {
                if (pageNum === '...') {
                  return (
                    <span key={`ellipsis-${index}`} className="px-1 sm:px-3 py-2 text-gray-400 text-xs sm:text-sm">
                      ...
                    </span>
                  );
                }

                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum as number)}
                    className={`px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors ${currentPage === pageNum
                        ? 'bg-green-600 text-white'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className={`flex items-center px-2 sm:px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors ${currentPage === totalPages
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
            >
              <span className="hidden sm:inline">Next</span>
              <FaChevronRight className="w-3 h-3 sm:w-4 sm:h-4 sm:ml-1" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
