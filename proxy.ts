import { NextRequest, NextResponse } from 'next/server';

export function proxy(request: NextRequest) {
  const token = process.env.DEMO_ACCESS_TOKEN;
  const host = request.nextUrl.hostname;
  if (!token && ['localhost','127.0.0.1','[::1]'].includes(host)) return NextResponse.next();
  if (!token) return new NextResponse('Private demo', {status:403});
  const auth = request.headers.get('authorization');
  const expected = 'Basic ' + btoa('demo:' + token);
  if (auth && auth.length === expected.length) {
    let diff = 0;
    for (let i = 0; i < auth.length; i++) diff |= auth.charCodeAt(i) ^ expected.charCodeAt(i);
    if (!diff) return NextResponse.next();
  }
  return new NextResponse('Private demo', {status:401, headers:{'WWW-Authenticate':'Basic realm="Clinic demo"','X-Robots-Tag':'noindex'}});
}
export const config = { matcher: '/:path*' };