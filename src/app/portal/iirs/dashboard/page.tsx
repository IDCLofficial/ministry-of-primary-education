"use client"

import { useState } from 'react';
import { IoDownloadOutline } from 'react-icons/io5';
import InvoiceTable from './components/InvoiceTable';
import WalletTopupTransactionsTable from './components/WalletTopupTransactionsTable';
import MetricsCards from './components/MetricsCards';
import DownloadReportButton from './components/DownloadReportButton';
import ExportPaymentsModal from './components/ExportPaymentsModal';
import SessionToggle from './components/SessionToggle';
import { useAuth } from '../providers/AuthProvider';
import { useExamSession } from '../context/examSessionContext';

export default function Dashboard() {
    const { isLoading, role } = useAuth();
    const { selectedExamYear, selectedSession } = useExamSession();
    const [showExportModal, setShowExportModal] = useState(false);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading dashboard...</p>
                </div>
            </div>
        );
    }
    
    return (
        <div className="h-full w-full overflow-y-auto px-4 sm:px-6 lg:px-8">
            <div className="w-full mt-6 sm:mt-8 lg:mt-10 pb-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 sm:mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                        IIRS Dashboard
                        <span className="text-gray-500 text-sm sm:text-base block sm:inline mt-1 sm:mt-0">
                            {role === "iirs" ? "" : "(View Only)"}
                        </span>
                    </h1>
                    <div className="flex items-center gap-3">
                        <SessionToggle />
                        <DownloadReportButton />
                    </div>
                </div>

                {/* Metrics Cards */}
                <MetricsCards role={role} />

                {/* Export Payments */}
                <div className="flex justify-end mb-6">
                    <button
                        onClick={() => setShowExportModal(true)}
                        className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors shadow-sm cursor-pointer text-sm font-medium"
                    >
                        <IoDownloadOutline size={18} />
                        Export Payments
                    </button>
                </div>

                <ExportPaymentsModal isOpen={showExportModal} onClose={() => setShowExportModal(false)} />

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 gap-6">
                    {/* Left Column - Transactions, source depends on the selected session */}
                    <div className="lg:col-span-2">
                        {selectedSession?.mode === 'wallet' ? (
                            <WalletTopupTransactionsTable examYear={selectedExamYear} />
                        ) : (
                            <InvoiceTable examYear={selectedExamYear} />
                        )}
                    </div>

                    {/* Right Column - Charts
                    <div className="space-y-6">
                        <MonthlyChart />
                        Transaction Overview Skeleton
                    </div> */}
                </div>

                <p className="text-center text-gray-500 text-sm mt-4">Powered by Imo Digital City Limited</p>
            </div>
        </div>
    );
}