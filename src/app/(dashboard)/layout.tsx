import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { AuthGuard } from "@/components/auth/auth-guard";
import { ToastContainer } from "@/components/ui/toast";
import { ContentWrapper } from "@/components/layout/content-wrapper";
import { AppEntryLoaderController } from "@/components/loaders/app-entry-loader-controller";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="flex h-dvh overflow-hidden bg-[#0C0C0E]">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Topbar />
          <main className="flex-1 overflow-y-auto overflow-x-hidden">
            <div className="mx-auto max-w-screen-2xl p-4 sm:p-5">
              <ContentWrapper>{children}</ContentWrapper>
            </div>
          </main>
        </div>
      </div>
      <ToastContainer />
      <AppEntryLoaderController />
    </AuthGuard>
  );
}
