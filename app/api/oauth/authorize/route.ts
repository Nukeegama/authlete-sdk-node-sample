import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { authlete, serviceId, getUserSubject } from "@/lib/authlete";
import { headers } from "next/headers";

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams.toString();
    console.log('Authorization request:', params);

    // Call Authlete
    const authResponse: any = await authlete.authorization.processRequest({
      serviceId,
      authorizationRequest: {
        parameters: params,
      },
    });

    console.log('Authlete action:', authResponse.action);
    console.log('Authlete response:', JSON.stringify(authResponse, null, 2));

    switch (authResponse.action) {
      case 'BAD_REQUEST':
        return NextResponse.json({
          error: authResponse.resultError || 'bad_request',
          error_description: authResponse.resultErrorDescription || authResponse.responseContent
        }, { status: 400 });

      case 'LOCATION':
        return NextResponse.redirect(authResponse.responseContent!);

      case 'FORM':
        return new NextResponse(authResponse.responseContent, {
          headers: { 'Content-Type': 'text/html' }
        });

      case 'INTERACTION':
        // Check if user logged in
        const session = await auth.api.getSession({
          headers: await headers(),
        });

        if (!session) {
          // Redirect to login
          const loginUrl = new URL('/login', request.url);
          loginUrl.searchParams.set('callbackUrl', request.url);
          return NextResponse.redirect(loginUrl);
        }

        // Show consent screen
        const consentUrl = new URL('/consent', request.url);
        consentUrl.searchParams.set('ticket', authResponse.ticket!);
        consentUrl.searchParams.set('client', authResponse.client?.clientName || 'Unknown');
        consentUrl.searchParams.set('scopes', JSON.stringify(authResponse.scopes || []));
        return NextResponse.redirect(consentUrl);

      case 'NO_INTERACTION':
        const sessionNoInt = await auth.api.getSession({
          headers: await headers(),
        });

        if (!sessionNoInt) {
          return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
        }

        const issueResp: any = await authlete.authorization.issue({
          serviceId,
          authorizationIssueRequest: {
            ticket: authResponse.ticket!,
            subject: getUserSubject(sessionNoInt.user),
          },
        });

        if (issueResp.action === 'LOCATION') {
          return NextResponse.redirect(issueResp.responseContent!);
        }
        break;
    }

    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  } catch (error) {
    console.error('Authorization error:', error);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
