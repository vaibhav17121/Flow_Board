import { Sheet, SheetContent } from "@/components/ui/Sheet";
import { SidebarNavContent } from "@/components/layout/SidebarNavContent";
import { useUIStore } from "@/stores/uiStore";

export function MobileNav() {
  const { mobileNavOpen, setMobileNavOpen } = useUIStore();

  return (
    <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
      <SheetContent side="left">
        <SidebarNavContent onNavigate={() => setMobileNavOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
