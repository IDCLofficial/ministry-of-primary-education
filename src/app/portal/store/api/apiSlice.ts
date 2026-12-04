import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { getPortalToken } from '@/app/result-checking/utils/secureStorage'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://moe-backend-production-3842.up.railway.app'

// Base API slice
export const apiSlice = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({
        baseUrl: API_BASE_URL,
        prepareHeaders: (headers, { endpoint } ) => {
            const token = getPortalToken();
            // Add ngrok header for external API calls
            const skipAuthEndpoints = [
                'login', 
                'registerSchool', 
                'submitSchoolApplication', 
                'getSchoolNames',
                'getLGAs',
                'getUBEATResult',
                'getBECEResult',
                'findUBEATResult',
                'forgotPassword',
                'resetPassword',
                'verifyResetToken',
            ]
            headers.set('ngrok-skip-browser-warning', 'true')
            if (!skipAuthEndpoints.includes(endpoint)) {
                if (!token) {
                    throw new Error('No authentication token found')
                }
                headers.set('Authorization', `Bearer ${token}`)
            }
            return headers
        },
    }),
    tagTypes: ['School', 'Students', 'Wallet'],
    endpoints: () => ({}),
})

// Export hooks for usage in functional components
export const massInvalidateTags = apiSlice.util.invalidateTags;