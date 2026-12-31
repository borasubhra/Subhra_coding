"use client";

import { Suspense, lazy, useState } from "react";

const Panel = lazy(() => import("./HelpBotPanel"));

/** Floating help launcher; the knowledge panel loads only on first open. */
export function HelpBot() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close help chat" : "Open help chat"}
        className="fixed bottom-5 right-5 z-50 flex h-13 w-13 items-center justify-center rounded-full bg-indigo-600 p-3.5 text-2xl shadow-lg transition-transform hover:scale-105 hover:bg-indigo-700"
      >
        {open ? "✕" : "💬"}
      </button>
      {open && (
        <Suspense fallback={null}>
          <Panel />
        </Suspense>
      )}
    </>
  );
}
