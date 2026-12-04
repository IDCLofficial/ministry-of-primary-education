import { NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
    if (process.env.NODE_ENV === 'development') {
        return NextResponse.next()
    }

    return NextResponse.rewrite(new URL('/exam-portal-closed', request.url))
}

export const config = {
    matcher: '/exam-portal/:path*',
}
