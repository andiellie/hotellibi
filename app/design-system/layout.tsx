import type { Metadata } from "next";
import { notFound } from "next/navigation";

// Internal reference page: never indexed, and not served on the production deployment.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function DesignSystemLayout({ children }: { children: React.ReactNode }) {
  if (process.env.VERCEL_ENV === "production") notFound();
  return children;
}
