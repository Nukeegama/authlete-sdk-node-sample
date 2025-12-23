"use client";

import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import { useEffect } from "react";

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [session, isPending, router]);

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <nav className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                OAuth Authorization Server
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {session.user.email}
              </span>
              <button
                onClick={handleSignOut}
                className="px-3 py-2 text-sm text-red-600 hover:text-red-700 dark:text-red-400"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Welcome, {session.user.name || session.user.email}!
            </h2>

            <div className="space-y-4">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                  Your Account
                </h3>
                <dl className="space-y-2">
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-600 dark:text-gray-300">User ID:</dt>
                    <dd className="text-sm font-mono text-gray-900 dark:text-white">{session.user.id}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-600 dark:text-gray-300">Email:</dt>
                    <dd className="text-sm text-gray-900 dark:text-white">{session.user.email}</dd>
                  </div>
                  {session.user.name && (
                    <div className="flex justify-between">
                      <dt className="text-sm text-gray-600 dark:text-gray-300">Name:</dt>
                      <dd className="text-sm text-gray-900 dark:text-white">{session.user.name}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <h3 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
                  OAuth 2.0 Authorization Server
                </h3>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  This server is ready to handle OAuth authorization requests.
                  When a client application requests authorization, you'll be redirected here to approve or deny access.
                </p>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                  Available Endpoints
                </h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center space-x-2">
                    <code className="bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded text-xs">GET</code>
                    <span className="font-mono text-gray-900 dark:text-white">/api/oauth/authorize</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <code className="bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded text-xs">POST</code>
                    <span className="font-mono text-gray-900 dark:text-white">/api/oauth/token</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
