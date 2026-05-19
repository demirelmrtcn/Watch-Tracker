import { Sidebar } from "@/components/sidebar";
import { SearchModal } from "@/components/search-modal";
import { SessionProvider } from "next-auth/react";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 ml-64">
          <header className="sticky top-0 z-30 border-b border-border/50 bg-background/80 backdrop-blur-xl">
            <div className="flex items-center justify-between px-8 py-4">
              <div />
              <SearchModal />
            </div>
          </header>
          <div className="p-8">{children}</div>
        </main>
      </div>
    </SessionProvider>
  );
}
