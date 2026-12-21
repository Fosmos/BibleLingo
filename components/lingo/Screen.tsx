import type { ReactNode } from "react";

interface ScreenProps {
  children: ReactNode;
}

// A tab screen's page: the warm ground, a phone-width column, room for the tab bar.
export function Screen({ children }: ScreenProps) {
  return (
    <div className="flex flex-1 justify-center bg-lb-ground font-body text-lb-ink">
      <div className="flex w-full max-w-md flex-col gap-5 px-4 pb-24 pt-5">
        {children}
      </div>
    </div>
  );
}
