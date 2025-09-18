import AppSidebar from "./AppSidebar";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import BackToTop from "@/components/BackToTop";

interface A2ALayoutProps {
  children: React.ReactNode;
}

export default function A2ALayout({ children }: A2ALayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    console.log("A2A Sidebar state changed to:", sidebarOpen);
  }, [sidebarOpen]);

  const handleHamburgerClick = () => {
    console.log("A2A Hamburger clicked, setting sidebar to true");
    setSidebarOpen(prev => {
      console.log("A2A Previous state:", prev, "New state:", true);
      return true;
    });
  };

  const handleCloseSidebar = () => {
    console.log("A2A Closing sidebar");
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
      {/* A2A-specific main content area with full width utilization */}
      <div className="flex-1 md:ml-64 min-h-screen bg-background">
        <main className="w-full min-h-screen" role="main">
          {children}
        </main>
      </div>
      <BackToTop />
    </div>
  );
}