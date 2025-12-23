import { NextRequest, NextResponse } from "next/server";
import { authlete, serviceId } from "@/lib/authlete";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const params = new URLSearchParams();
    formData.forEach((value, key) => params.append(key, value.toString()));

    console.log('Token request:', formData.get('grant_type'));
    console.log('Token params:', params.toString());

    // Call Authlete - pass all parameters including client credentials
    const response: any = await authlete.token.process({
      serviceId,
      tokenRequest: {
        parameters: params.toString(),
      },
    });

    console.log('Token action:', response.action);

    if (response.action === 'OK') {
      const tokenResponse: Record<string, any> = {
        access_token: response.accessToken,
        token_type: response.tokenType || 'Bearer',
        expires_in: response.accessTokenExpiresIn || response.expiresIn,
      };

      if (response.refreshToken) {
        tokenResponse.refresh_token = response.refreshToken;
      }
      if (response.scope || response.scopes) {
        tokenResponse.scope = response.scope || (Array.isArray(response.scopes) ? response.scopes.join(' ') : response.scopes);
      }
      if (response.idToken) {
        tokenResponse.id_token = response.idToken;
      }

      return NextResponse.json(tokenResponse);
    }

    return NextResponse.json({
      error: response.resultError || response.error || 'invalid_request',
      error_description: response.resultErrorDescription || response.errorDescription || response.resultMessage
    }, { status: 400 });

  } catch (error) {
    console.error('Token error:', error);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
