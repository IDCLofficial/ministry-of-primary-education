'use client'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { walletApi, VerifyTopupResponse } from '../../../store/api/walletApi'
import { useAppDispatch } from '../../../store/hooks'

export default function WalletPaymentCallbackPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const dispatch = useAppDispatch()

  const reference = searchParams.get('reference') || searchParams.get('trxref')

  const [status, setStatus] = useState<'processing' | 'success' | 'failed'>('processing')
  const [message, setMessage] = useState<string | null>(null)
  const [countdown, setCountdown] = useState<number | null>(null)

  useEffect(() => {
    if (!reference) {
      setStatus('failed')
      setMessage('No payment reference was found.')
      return
    }

    dispatch(walletApi.endpoints.verifyWalletTopup.initiate(reference))
      .unwrap()
      .then((result: VerifyTopupResponse) => {
        if (result.status === 'success' || result.status === 'already_processed') {
          setStatus('success')
        } else {
          setStatus('failed')
          setMessage(result.message || 'Payment was not successful.')
        }
      })
      .catch((error: any) => {
        setStatus('failed')
        setMessage(error?.data?.message || 'We could not verify this payment. Please check your wallet history.')
      })
  }, [reference, dispatch])

  useEffect(() => {
    if (status === 'success' || status === 'failed') {
      setCountdown(4)
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev === null || prev <= 1) {
            clearInterval(timer)
            return 0
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [status])

  useEffect(() => {
    if (countdown === 0) {
      router.replace('/portal/dashboard/wallet')
    }
  }, [countdown, router])

  if (status === 'processing') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600 mx-auto mb-6" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Checking your payment...</h2>
          <p className="text-gray-600">Please wait a moment.</p>
        </div>
      </div>
    )
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Money Added!</h2>
          <p className="text-gray-600 mb-4">Your wallet has been topped up successfully.</p>
          {countdown !== null && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-6">
              <p className="text-sm text-green-800">Taking you to your wallet in <span className="font-semibold">{countdown}</span>...</p>
            </div>
          )}
          <button
            onClick={() => router.replace('/portal/dashboard/wallet')}
            className="w-full px-4 py-2.5 bg-green-600 text-white rounded-lg font-medium cursor-pointer hover:bg-green-700"
          >
            Go to My Wallet
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Not Successful</h2>
        <p className="text-gray-600 mb-6">{message}</p>
        <button
          onClick={() => router.replace('/portal/dashboard/wallet')}
          className="w-full px-4 py-2.5 bg-green-600 text-white rounded-lg font-medium cursor-pointer hover:bg-green-700"
        >
          Back to My Wallet
        </button>
      </div>
    </div>
  )
}
