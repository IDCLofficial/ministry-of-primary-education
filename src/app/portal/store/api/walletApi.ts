import { apiSlice } from './apiSlice'
import { endpoints } from '../../utils/constants/Api.const'
import { ExamTypeEnum } from './authApi'

// ─── Types ──────────────────────────────────────────────────────────────────

export interface WalletSummary {
  walletId: string
  examType: ExamTypeEnum
  examYear: number
  currentBalance: number
  totalPaidIn: number
  costPerPoint: number
  pointsAvailable: number
  totalPointsAllocated: number
  totalPointsEverFunded: number
}

export interface WalletTransaction {
  _id: string
  walletId: string
  type: 'credit' | 'debit'
  amount: number
  examType: ExamTypeEnum
  points: number
  reference: string
  description: string
  balanceBefore: number
  balanceAfter: number
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled'
  source: 'topup' | 'purchase' | 'refund' | 'adjustment' | 'reversal'
  schoolName?: string
  schoolCode?: string
  amountPerPoint?: number
  createdAt: string
}

export interface WalletTransactionsResponse {
  transactions: WalletTransaction[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface PurchasePointsRequest {
  walletId: string
  schoolName: string
  schoolCode: string
  examType: ExamTypeEnum
  points: number
}

export interface PurchasePointsResponse {
  purchaseId: string
  purchaseReference: string
  walletId: string
  points: number
  schoolName: string
  schoolCode: string
  examType: string
  totalAmount: number
  balanceBefore: number
  balanceAfter: number
  status: string
  completedAt: string
}

export interface ReturnPointsRequest {
  schoolCode: string
  examType: ExamTypeEnum
  points: number
}

export interface ReturnPointsResponse {
  reference: string
  walletId: string
  points: number
  schoolName: string
  schoolCode: string
  examType: string
  totalAmount: number
  balanceBefore: number
  balanceAfter: number
  status: string
  completedAt: string
}

export interface InitiateTopupRequest {
  walletId: string
  examType: ExamTypeEnum
  amount: number
  numberOfStudents: number
  callbackUrl?: string
}

export interface InitiateTopupResponse {
  status: 'success' | 'duplicate'
  reference: string
  authorization_url: string
  access_code: string
  amount?: number
}

export interface VerifyTopupResponse {
  status: 'success' | 'failed' | 'already_processed'
  message?: string
  amount?: number
  reference?: string
}

export interface TransferPointsRequest {
  fromSchoolId: string
  toSchoolId: string
  examName: ExamTypeEnum
  toExamName?: string
  points: number
}

export interface TransferPointsResponse {
  success: boolean
  message: string
}

export interface AeeWalletTransactionsQueryArgs {
  page?: number
  limit?: number
  type?: 'credit' | 'debit'
  status?: WalletTransaction['status']
  examType?: ExamTypeEnum
  from?: string
  to?: string
}

export interface AeeWalletTransactionsSummary {
  totalPaidIn: number
  totalGivenOut: number
  totalTransactions: number
  completed: number
  pending: number
  failed: number
}

export interface AeeWalletTransactionsPagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface AeeWalletTransactionsResponse {
  data: WalletTransaction[]
  summary: AeeWalletTransactionsSummary
  pagination: AeeWalletTransactionsPagination
}

// ─── API slice ──────────────────────────────────────────────────────────────

export const walletApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMyWallets: builder.query<WalletSummary[], void>({
      query: () => endpoints.GET_MY_WALLETS,
      providesTags: ['Wallet'],
    }),

    createOrGetWallet: builder.mutation<{ walletId: string; examType: ExamTypeEnum }, { examType: ExamTypeEnum }>({
      query: (body) => ({
        url: endpoints.CREATE_OR_GET_WALLET,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Wallet'],
    }),

    getWalletSummary: builder.query<WalletSummary, string>({
      query: (walletId) => endpoints.GET_WALLET_SUMMARY(walletId),
      providesTags: ['Wallet'],
    }),

    getWalletTransactions: builder.query<WalletTransactionsResponse, { walletId: string; examType: ExamTypeEnum; page?: number; limit?: number }>({
      query: ({ walletId, examType, page = 1, limit = 20 }) =>
        `${endpoints.GET_WALLET_TRANSACTIONS(walletId)}?examType=${examType}&page=${page}&limit=${limit}`,
      providesTags: ['Wallet'],
    }),

    purchasePoints: builder.mutation<PurchasePointsResponse, PurchasePointsRequest>({
      query: (body) => ({
        url: endpoints.PURCHASE_POINTS,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Wallet', 'School'],
    }),

    returnPointsToWallet: builder.mutation<ReturnPointsResponse, ReturnPointsRequest>({
      query: (body) => ({
        url: endpoints.RETURN_POINTS,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Wallet', 'School'],
    }),

    initiateWalletTopup: builder.mutation<InitiateTopupResponse, InitiateTopupRequest>({
      query: (body) => ({
        url: endpoints.INITIATE_WALLET_TOPUP,
        method: 'POST',
        body,
      }),
    }),

    verifyWalletTopup: builder.query<VerifyTopupResponse, string>({
      query: (reference) => ({
        url: endpoints.VERIFY_WALLET_TOPUP(reference),
        method: 'POST',
      }),
      providesTags: ['Wallet'],
    }),

    transferPoints: builder.mutation<TransferPointsResponse, TransferPointsRequest>({
      query: (body) => ({
        url: endpoints.TRANSFER_POINTS,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Wallet', 'School'],
    }),

    getMyWalletTransactions: builder.query<AeeWalletTransactionsResponse, AeeWalletTransactionsQueryArgs | void>({
      query: (args) => {
        const { page = 1, limit = 20, type, status, examType, from, to } = args || {}
        const params = new URLSearchParams()
        params.set('page', String(page))
        params.set('limit', String(limit))
        if (type) params.set('type', type)
        if (status) params.set('status', status)
        if (examType) params.set('examType', String(examType))
        if (from) params.set('from', from)
        if (to) params.set('to', to)
        return `${endpoints.GET_MY_WALLET_TRANSACTIONS}?${params.toString()}`
      },
      providesTags: ['Wallet'],
    }),
  }),
})

export const {
  useGetMyWalletsQuery,
  useCreateOrGetWalletMutation,
  useGetWalletSummaryQuery,
  useGetWalletTransactionsQuery,
  usePurchasePointsMutation,
  useReturnPointsToWalletMutation,
  useInitiateWalletTopupMutation,
  useLazyVerifyWalletTopupQuery,
  useTransferPointsMutation,
  useGetMyWalletTransactionsQuery,
} = walletApi
