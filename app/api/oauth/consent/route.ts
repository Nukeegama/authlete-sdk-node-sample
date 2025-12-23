import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { authlete, serviceId, getUserSubject } from "@/lib/authlete";
import { headers } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const ticket = formData.get('ticket')?.toString();
    const action = formData.get('action')?.toString();

    console.log('Consent request:', { ticket, action });

    if (!ticket) {
      return NextResponse.json({ error: 'missing_ticket' }, { status: 400 });
    }

    // Check if user is authenticated
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }

    if (action === 'approve') {
      // User approved - issue authorization code
      const issueResponse: any = await authlete.authorization.issue({
        serviceId,
        authorizationIssueRequest: {
          ticket,
          subject: getUserSubject(session.user),
        },
      });

      console.log('Authorization issue action:', issueResponse.action);

      if (issueResponse.action === 'LOCATION') {
        // Return redirect URL as JSON for client-side redirect
        return NextResponse.json({ redirectUrl: issueResponse.responseContent });
      }

      if (issueResponse.action === 'FORM') {
        return new NextResponse(issueResponse.responseContent, {
          headers: { 'Content-Type': 'text/html' }
        });
      }

      return NextResponse.json({
        error: 'server_error',
        error_description: issueResponse.resultMessage || 'Failed to issue authorization'
      }, { status: 400 });

    } else {
      // User denied - fail authorization
      const failResponse: any = await authlete.authorization.fail({
        serviceId,
        authorizationFailRequest: {
          ticket,
          reason: 'DENIED',
        },
      });

      console.log('Authorization denied:', failResponse.action);

      if (failResponse.action === 'LOCATION') {
        return NextResponse.json({ redirectUrl: failResponse.responseContent });
      }

      return NextResponse.json({
        error: 'access_denied',
        error_description: 'User denied the request'
      }, { status: 403 });
    }

  } catch (error) {
    console.error('Consent error:', error);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
