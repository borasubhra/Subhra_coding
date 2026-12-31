"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE = "ft-license-key";

/** React hook for the Pro license state, shared by the Pro tools. */
export function useLicense() {
  const [pro, setPro] = useState(false);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE)) setPro(true);
    } catch {}
  }, []);

  const activate = useCallback(async (raw: string): Promise<{ ok: boolean; message: string }> => {
    const key = raw.trim().toUpperCase();
    if (!/^FT-?[A-Z0-9]{4}-?[A-Z0-9]{4}-?[A-Z0-9]{4}$/.test(key))
      return { ok: false, message: "That doesn't look like a key (format: FT-XXXX-XXXX-XXXX)." };
    setChecking(true);
    try {
      const res = await fetch(`/api/license?key=${encodeURIComponent(key)}`);
      const data = await res.json();
      if (data.valid) {
        try { localStorage.setItem(STORAGE, key); } catch {}
        setPro(true);
        return { ok: true, message: "Unlocked! Pro features are now on for this browser." };
      }
      return { ok: false, message: "This key is not valid. Check for typos, or contact us." };
    } catch {
      return { ok: false, message: "Could not reach the license server — are you online?" };
    } finally {
      setChecking(false);
    }
  }, []);

  return { pro, activate, checking };
}
