'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html>
      <body className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center space-y-4 px-4">
          <h1 className="text-4xl font-black text-slate-900">Something went wrong</h1>
          <p className="text-slate-600">{error.message}</p>
          <button
            onClick={() => reset()}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-bold hover:scale-105 transition-all"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
