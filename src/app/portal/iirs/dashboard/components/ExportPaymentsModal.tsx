"use client"

import { useState } from 'react';
import { IoClose, IoDownloadOutline, IoCalendarOutline } from 'react-icons/io5';
import toast from 'react-hot-toast';
import { useAuth } from '../../providers/AuthProvider';
import { exportPaymentsCsv } from '@/lib/iirs/dataInteraction';
import { ExamTypeEnum } from '@/app/portal/store/api/authApi';

interface ExportPaymentsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const EXAM_TYPE_LABELS: Record<ExamTypeEnum, string> = {
    [ExamTypeEnum.UBEGPT]: 'UBEGPT',
    [ExamTypeEnum.UBETMS]: 'UBETMS',
    [ExamTypeEnum.COMMON_ENTRANCE]: 'Common Entrance',
    [ExamTypeEnum.BECE]: 'BECE',
    [ExamTypeEnum.BECE_RESIT]: 'BECE Resit',
    [ExamTypeEnum.UBEAT]: 'UBEAT',
    [ExamTypeEnum.JSCBE]: 'JSCBE',
    [ExamTypeEnum.WAEC]: 'WAEC',
};

const todayStr = () => new Date().toISOString().split('T')[0];

export default function ExportPaymentsModal({ isOpen, onClose }: ExportPaymentsModalProps) {
    const { token } = useAuth();
    const [from, setFrom] = useState(todayStr());
    const [to, setTo] = useState(todayStr());
    const [examType, setExamType] = useState<string>('');
    const [isExporting, setIsExporting] = useState(false);

    if (!isOpen) return null;

    async function handleExport() {
        if (!token) {
            toast.error('User not authenticated');
            return;
        }

        if (from && to && from > to) {
            toast.error('Start date must be before end date');
            return;
        }

        const loadingToast = toast.loading('Preparing export...');
        try {
            setIsExporting(true);
            await exportPaymentsCsv(token, {
                from: from || undefined,
                to: to || undefined,
                examType: examType || undefined,
            });
            toast.success('Export downloaded', { id: loadingToast });
            onClose();
        } catch (error: any) {
            console.error('Export failed:', error);
            toast.error(error?.message || 'Failed to export payments', { id: loadingToast });
        } finally {
            setIsExporting(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                {/* Header */}
                <div className="relative bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-5">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-1.5 cursor-pointer hover:bg-white/20 rounded-full transition-colors"
                    >
                        <IoClose size={20} className="text-white" />
                    </button>
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white/20 rounded-lg">
                            <IoDownloadOutline className="text-white" size={22} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white">Export Payments</h2>
                            <p className="text-sm text-white/80">Download recent payments as a CSV file</p>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-5">
                    {/* Date Range */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <IoCalendarOutline size={16} />
                            Date Range
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <p className="text-xs text-gray-500 mb-1">From</p>
                                <input
                                    type="date"
                                    value={from}
                                    max={to || undefined}
                                    onChange={(e) => setFrom(e.target.value)}
                                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all text-gray-900 text-sm"
                                />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 mb-1">To</p>
                                <input
                                    type="date"
                                    value={to}
                                    min={from || undefined}
                                    onChange={(e) => setTo(e.target.value)}
                                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all text-gray-900 text-sm"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Exam Type (optional) */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">
                            Exam Type <span className="text-gray-400 font-normal">(optional)</span>
                        </label>
                        <select
                            value={examType}
                            onChange={(e) => setExamType(e.target.value)}
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all text-gray-900 text-sm bg-white"
                        >
                            <option value="">All exam types</option>
                            {Object.values(ExamTypeEnum).map((type) => (
                                <option key={type} value={type}>
                                    {EXAM_TYPE_LABELS[type] || type}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isExporting}
                            className="flex-1 px-4 cursor-pointer py-3 border-2 border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={handleExport}
                            disabled={isExporting}
                            className={`flex-1 px-4 cursor-pointer py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-all flex items-center justify-center gap-2 ${isExporting ? 'opacity-70 cursor-not-allowed' : 'active:scale-[0.98]'}`}
                        >
                            {isExporting ? (
                                <>
                                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Exporting...
                                </>
                            ) : (
                                <>
                                    <IoDownloadOutline size={18} />
                                    Export CSV
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
