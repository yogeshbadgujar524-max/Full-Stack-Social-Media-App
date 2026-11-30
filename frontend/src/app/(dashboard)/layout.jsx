
import { Suspense } from "react";
import MainLayout from "@/components/layout/MainLayout";

export default function MainGroupLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          Loading application...
        </div>
      }
    >
      <MainLayout>{children}</MainLayout>
    </Suspense>
  );
}
