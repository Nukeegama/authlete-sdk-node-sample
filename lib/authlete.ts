import { Authlete } from "@authlete/typescript-sdk";
import type { User } from "./auth";

if (!process.env.AUTHLETE_BEARER) {
  throw new Error('AUTHLETE_BEARER is required');
}

if (!process.env.AUTHLETE_SERVICE_ID) {
  throw new Error('AUTHLETE_SERVICE_ID is required');
}

export const authlete = new Authlete({
  bearer: process.env.AUTHLETE_BEARER,
  serverURL: process.env.AUTHLETE_BASE_URL || "https://us.authlete.com",
});

export const serviceId = process.env.AUTHLETE_SERVICE_ID;

export function getUserSubject(user: User): string {
  return user.id;
}

export function handleAuthleteError(error: any) {
  console.error('Authlete Error:', error);
  return {
    statusCode: error.statusCode || 500,
    error: 'server_error',
    error_description: error.message || 'Internal error'
  };
}
