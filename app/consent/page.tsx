"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useSession } from "@/lib/auth-client";

interface Scope {
  name: string;
  description?: string;
}

export default function ConsentPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const ticket = searchParams.get("ticket");
  const clientName = searchParams.get("client") || "Unknown Application";
  const scopesParam = searchParams.get("scopes");

  const [scopes, setScopes] = useState<Scope[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (scopesParam) {
      try {
        const parsed = JSON.parse(scopesParam);
        setScopes(Array.isArray(parsed) ? parsed : []);
      } catch {
        setScopes([]);
      }
    }
  }, [scopesParam]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isPending && !session) {
      const currentUrl = window.location.href;
      router.push(`/login?callbackUrl=${encodeURIComponent(currentUrl)}`);
    }
  }, [session, isPending, router]);

  const handleConsent = async (approved: boolean) => {
    if (!ticket || loading) {
      if (!ticket) setError("Missing authorization ticket");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("ticket", ticket);
      formData.append("action", approved ? "approve" : "deny");

      const response = await fetch("/api/oauth/consent", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      // Handle redirect URL from server
      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
        return;
      }

      if (data.error) {
        setError(data.error_description || data.error || "Failed to process consent");
        setLoading(false);
        return;
      }
    } catch (err: any) {
      setError(err.message || "An error occurred");
      setLoading(false);
    }
  };

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const scopeDescriptions: Record<string, string> = {
    openid: "Access your user ID",
    profile: "Access your profile information (name, picture)",
    email: "Access your email address",
    address: "Access your address",
    phone: "Access your phone number",
    offline_access: "Access your data when you're not using the app",
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Authorization Request
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            <span className="font-semibold text-blue-600 dark:text-blue-400">{clientName}</span>
            {" "}wants to access your account
          </p>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <div className="mb-6">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
            Signed in as <span className="font-medium text-gray-900 dark:text-white">{session.user.email}</span>
          </p>
        </div>

        {scopes.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
              This application will be able to:
            </h3>
            <ul className="space-y-2">
              {scopes.map((scope, index) => {
                const scopeName = typeof scope === 'string' ? scope : scope.name;
                const description = scopeDescriptions[scopeName] || scope.description || scopeName;
                return (
                  <li key={index} className="flex items-start">
                    <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-gray-700 dark:text-gray-300">{description}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div className="space-y-3">
          <button
            onClick={() => handleConsent(true)}
            disabled={loading}
            className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Processing..." : "Allow"}
          </button>
          <button
            onClick={() => handleConsent(false)}
            disabled={loading}
            className="w-full py-2 px-4 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-white font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Deny
          </button>
        </div>

        <p className="mt-4 text-xs text-center text-gray-500 dark:text-gray-400">
          By clicking Allow, you authorize this application to access your information according to its terms and privacy policy.
        </p>
      </div>
    </div>
  );
}
