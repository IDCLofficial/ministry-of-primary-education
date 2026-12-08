import { NextRequest, NextResponse } from 'next/server'

// NODE_ENV can't be used here — Next.js hardcodes it to 'production' for
// every `next build`/`next start`, including this dev deployment, regardless
// of what's set in Vercel's project env vars. The only reliable way to tell
// this dev deployment apart from the real production domain is its hostname.
const UNGATED_HOSTNAMES = ['ministry-of-primary-education-dev.vercel.app', 'education.im.gov.ng']

export function middleware(request: NextRequest) {
    const isLocalDev = process.env.NODE_ENV === 'development'
    const isUngatedHost = UNGATED_HOSTNAMES.includes(request.nextUrl.hostname)

    if (isLocalDev || isUngatedHost) {
        return NextResponse.next()
    }
    return NextResponse.rewrite(new URL('/exam-portal-closed', request.url))
}

export const config = {
    matcher: '/portal/:path*',
}
