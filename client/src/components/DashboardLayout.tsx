import AppSidebar from "./AppSidebar";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import BackToTop from "@/components/BackToTop";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    console.log("Sidebar state changed to:", sidebarOpen);
  }, [sidebarOpen]);

  const handleHamburgerClick = () => {
    console.log("Hamburger clicked, setting sidebar to true");
    setSidebarOpen(prev => {
      console.log("Previous state:", prev, "New state:", true);
      return true;
    });
  };

  const handleCloseSidebar = () => {
    console.log("Closing sidebar");
    setSidebarOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar isOpen={sidebarOpen} onClose={handleCloseSidebar} />
      {/* Mobile hamburger button */}
      {!sidebarOpen && (
        <Button
          variant="ghost"
          size="icon"
          className="fixed top-4 left-4 z-[100] md:hidden bg-white shadow-md rounded-lg p-2.5 hover:bg-neutral-50 transition-colors"
          onClick={handleHamburgerClick}
          aria-label="Open navigation menu"
          aria-expanded="false"
          aria-controls="navigation"
        >
          <Menu className="h-5 w-5 text-neutral-700" />
        </Button>
      )}
      <main id="main-content" className="flex-1 md:pl-64 min-h-screen w-full" role="main">
        {children}
      </main>
      <BackToTop />
    </div>
  );
}