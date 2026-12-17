import { UserProfile } from "@/app/portal/iirs/providers/AuthProvider";
import { StringDecoder } from "string_decoder";
import { ExamTypeLgaBreakdownResponse } from "./examTypeLgaBreakdown.types";

export const BASE_URL = `${process.env.NEXT_PUBLIC_API_BASE_URL}/iirs-admin`;


export interface Payment {
    id: string;
    schoolName: string;
    schoolCode: string;
    state: string;
    amount: number;
    numberOfStudents: number;
    paymentStatus: "successful" | string;
    paymentMethod: string;
    notes: string;
    description: string;
    pointsAwarded: number;
    paidAt: string;
    reference: string;
    iirsEarning: number;
    idclEarning: number;
}

export interface Pagination {
    page: number;
    limit: number;
    total: number;
    pages: number;
}

export interface statsData {
    totalPayments: number;
    totalAmountProcessedByTsa: number;
    totalTsaEarnings: number;
    totalIdclEarnings: number;
    totalPaystackCharge: number;
    recentPayments: any[];
    totalLatestPayout: number;
    totalLatestIdclPayout: number;
    totalLatestTsaPayout: number;
}

export async function getTransactionData(
  token: string,
  period: 'today' | '1week' | '1month' | '1year' | 'all' = 'all',
  date?: string,
  mode: 'dashboard' | 'report' = 'dashboard',
  examYear?: number
): Promise<statsData> {

  const params = new URLSearchParams();

  params.append('period', period);

  if (date) {
    params.append('date', date);
    console.log(date)
  }

  params.append('mode', mode);

  if (examYear) {
    params.append('examYear', String(examYear));
  }

  const response = await fetch(
    `${BASE_URL}/stats?${params.toString()}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.json();
}

export interface ExamYearSession {
    examYear: number;
    mode: 'wallet' | 'school';
}

export interface SessionsResponse {
    activeExamYear: number;
    sessions: ExamYearSession[];
}

export async function getSessions(token: string): Promise<SessionsResponse> {
    const response = await fetch(`${BASE_URL}/sessions`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch sessions: ${response.statusText}`);
    }

    return response.json();
}

export interface PaymentsData {
    payments: Payment[];
    pagination: Pagination;
}

export interface ResultPaymentStatsQuery {
    examType?: string;
    year?: string;
    paymentStatus?: string;
    page?: string;
    limit?: string;
}

export interface ResultPaymentRecord {
    _id: string;
    examType: string;
    amount: number;
    examNumber: string;
    examYear: number;
    studentName: string;
    lga: string;
    schoolName: string;
    school: string;
    paymentReference: string;
    paymentStatus: string;
    searchMode: string;
    createdAt: string;
    updatedAt: string;
    __v: number;
    authorizationUrl?: string;
    email?: string;
    paidAt?: string;
}

export interface ResultPaymentExamTypeStats {
    totalAmount: number;
    count: number;
}

export interface ResultPaymentStatsResponse {
    data: ResultPaymentRecord[];
    total: number;
    totalAmount: number;
    amountByExamType: Record<string, ResultPaymentExamTypeStats>;
    /** Exam type -> search mode (`default` | `multiForm` | `batch`) -> totals. */
    breakdownBySearchMode: Record<string, Record<string, ResultPaymentExamTypeStats>>;
    page: number;
    limit: number;
    totalPages: number;
}

export async function getPaymentsData(
    token: string,
    page: number = 1,
    limit?: number,
    date?: string,
    period: '1day' | '1week' | '1month' | '1year' | 'all' = 'all',
    examYear?: number
): Promise<PaymentsData> {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    params.append('period', period);
    if (date) params.append('date', date);
    if (examYear) params.append('examYear', String(examYear));

    const response = await fetch(`${BASE_URL}/payments?${params.toString()}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    return response.json();
}

const ALL_PAYMENTS_PAGE_SIZE = 500;

/**
 * Every payment for the given filters, not just the first page.
 *
 * `/payments` caps a page at a server-side default (20) when no `limit` is sent, so callers that
 * aggregate across the whole set — charts, totals — must page through to the end rather than
 * trusting a single response.
 */
export async function getAllPaymentsData(
    token: string,
    date?: string,
    period: '1day' | '1week' | '1month' | '1year' | 'all' = 'all'
): Promise<PaymentsData> {
    const firstPage = await getPaymentsData(token, 1, ALL_PAYMENTS_PAGE_SIZE, date, period);

    const totalPages = firstPage.pagination?.pages ?? 1;
    if (totalPages <= 1) {
        return firstPage;
    }

    const remainingPages = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, index) =>
            getPaymentsData(token, index + 2, ALL_PAYMENTS_PAGE_SIZE, date, period)
        )
    );

    const payments = [
        ...(firstPage.payments || []),
        ...remainingPages.flatMap(page => page.payments || []),
    ];

    return {
        payments,
        pagination: {
            page: 1,
            limit: payments.length,
            total: firstPage.pagination?.total ?? payments.length,
            pages: 1,
        },
    };
}

export async function getResultPaymentStats(
    token: string,
    query: ResultPaymentStatsQuery = {}
): Promise<ResultPaymentStatsResponse> {
    const params = new URLSearchParams();

    if (query.examType) params.append('examType', query.examType);
    if (query.year) params.append('year', query.year);
    if (query.paymentStatus) params.append('paymentStatus', query.paymentStatus);
    if (query.page) params.append('page', query.page);
    if (query.limit) params.append('limit', query.limit);

    const queryString = params.toString();
    const endpoint = `${BASE_URL.split("/iirs-admin")[0]}/result-payment/all${queryString ? `?${queryString}` : ''}`;

    const response = await fetch(endpoint, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        if (response.status === 401) {
            throw new Error('Unauthorized access. Please log in again.');
        }
        throw new Error(`Failed to fetch result payment stats: ${response.statusText}`);
    }

    return response.json();
}

export interface PaymentBreakdownByExamType {
    count: number;
    totalAmount: number;
    amountPerStudent: number;
}

export interface PaymentBreakdownStats {
    totalAmount: number;
    amountByExamType: Record<string, PaymentBreakdownByExamType>;
}

export async function getPaymentBreakdownStats(token: string): Promise<PaymentBreakdownStats> {
    const endpoint = `${BASE_URL.split('/iirs-admin')[0]}/admin/result-payment-stats`;

    const response = await fetch(endpoint, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch payment breakdown: ${response.statusText}`);
    }

    const json = await response.json();
    return json.data as PaymentBreakdownStats;
}

export async function getExamTypeLgaBreakdown(
    token: string,
    examType: string
): Promise<ExamTypeLgaBreakdownResponse> {
    const params = new URLSearchParams({ examType });

    const endpoint = `${BASE_URL.split('/iirs-admin')[0]}/admin/result-payment-stats/lga-breakdown?${params.toString()}`;

    const response = await fetch(endpoint, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.message || `Failed to fetch LGA breakdown: ${response.statusText}`);
    }

    const json = await response.json();
    return (json?.data ?? json) as ExamTypeLgaBreakdownResponse;
}

export interface ExportPaymentsParams {
    from?: string;
    to?: string;
    examType?: string;
}

/**
 * Downloads the CSV export of successful payments for the given date range
 * (and optional exam type) by triggering a browser file save.
 */
export async function exportPaymentsCsv(
    token: string,
    params: ExportPaymentsParams
): Promise<void> {
    const query = new URLSearchParams();
    if (params.from) query.append('from', params.from);
    if (params.to) query.append('to', params.to);
    if (params.examType) query.append('examType', params.examType);

    const response = await fetch(`${BASE_URL}/payments/export/csv?${query.toString()}`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.message || `Failed to export payments: ${response.statusText}`);
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const disposition = response.headers.get('Content-Disposition');
    const filenameMatch = disposition?.match(/filename="(.+)"/);
    link.download = filenameMatch?.[1] || `payments_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
}

export interface WalletTopupBreakdownRow {
    count: number;
    amount: number;
}

export interface WalletTopupExamTypeBreakdownRow extends WalletTopupBreakdownRow {
    examType: string;
    tsaEarnings: number;
    idclEarnings: number;
}

export interface WalletTopupStats {
    totalTopups: number;
    totalAmount: number;
    totalTsaEarnings: number;
    totalIdclEarnings: number;
    byGateway: (WalletTopupBreakdownRow & { gateway: string })[];
    byMethod: (WalletTopupBreakdownRow & { method: string })[];
    byLga: (WalletTopupBreakdownRow & { lga: string })[];
    byExamType: WalletTopupExamTypeBreakdownRow[];
    recentTopups: WalletTopupRecord[];
}

export interface WalletTopupRecord {
    id: string;
    aeeName: string;
    aeePhoneNumber: string;
    lga: string;
    numberOfStudents: number | null;
    examType: string | null;
    examYear: number | null;
    amount: number;
    tsaEarning: number;
    idclEarning: number;
    gateway: string;
    method: string | null;
    completedAt: string;
    reference: string;
}

export interface WalletTopupsData {
    topups: WalletTopupRecord[];
    pagination: Pagination;
}

export async function getWalletTopupStats(
    token: string,
    date?: string,
    examYear?: number
): Promise<WalletTopupStats> {
    const params = new URLSearchParams();
    if (date) params.append('date', date);
    if (examYear) params.append('examYear', String(examYear));

    const response = await fetch(`${BASE_URL}/wallet-topups/stats?${params.toString()}`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch wallet top-up stats: ${response.statusText}`);
    }

    return response.json();
}

export async function getWalletTopupsData(
    token: string,
    page: number = 1,
    limit?: number,
    date?: string,
    examYear?: number
): Promise<WalletTopupsData> {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    if (date) params.append('date', date);
    if (examYear) params.append('examYear', String(examYear));

    const response = await fetch(`${BASE_URL}/wallet-topups?${params.toString()}`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch wallet top-ups: ${response.statusText}`);
    }

    return response.json();
}

export interface ExportWalletTopupsParams {
    from?: string;
    to?: string;
}

/**
 * Downloads the CSV export of completed wallet top-ups for the given date
 * range, mirroring exportPaymentsCsv's browser-download pattern.
 */
export async function exportWalletTopupsCsv(
    token: string,
    params: ExportWalletTopupsParams
): Promise<void> {
    const query = new URLSearchParams();
    if (params.from) query.append('from', params.from);
    if (params.to) query.append('to', params.to);

    const response = await fetch(`${BASE_URL}/wallet-topups/export/csv?${query.toString()}`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.message || `Failed to export wallet top-ups: ${response.statusText}`);
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const disposition = response.headers.get('Content-Disposition');
    const filenameMatch = disposition?.match(/filename="(.+)"/);
    link.download = filenameMatch?.[1] || `wallet_topups_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
}

export async function login(email: string, password: string) {
    try {
        const response = await fetch(`${BASE_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });
        const data = await response.json();
        if (data.access_token) {
            return { success: true, message: 'Login Successful', access_token: data.access_token }
        } else {
            return { success: false, message: data.message, access_token: null }
        }
    } catch (error) {
        console.error('Login failed:', error);
        throw error;
    }
}


export async function getProfile(token: string): Promise<UserProfile> {
    try {
        const response = await fetch(`${BASE_URL}/profile`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.status === 401) {
            throw new Error('Unauthorized');
        }
        return response.json();
    } catch (error) {
        console.error('Profile fetch failed:', error);
        throw error;
    }
}