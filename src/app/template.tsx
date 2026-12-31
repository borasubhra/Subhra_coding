"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

// True only until the first client-side navigation: the very first paint of a
// hard load stays instant (no LCP/SEO cost); in-app navigations then glide in.
let firstLoad = true;

export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const [skip] = useState(() => firstLoad);
  useEffect(() => {
    firstLoad = false;
  }, []);

  if (skip || reduce) return <>{children}</>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
