import type { ReactNode } from "react";

export const dynamic = "force-dynamic";

type AdminProtectedLayoutProps = {
  children: ReactNode;
};

export default async function AdminProtectedLayout({
  children,
}: AdminProtectedLayoutProps) {
  return children;
}
