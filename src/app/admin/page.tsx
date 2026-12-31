import type { Metadata } from "next";
import AdminDashboard from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Site analytics — admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">📊 Site analytics</h1>
      <p className="mt-1 text-sm text-slate-500">
        Footfall for fatafattools.com — powered by Cloudflare Web Analytics (cookieless, privacy-first).
        Figures are sampled estimates.
      </p>
      <AdminDashboard />
    </div>
  );
}
