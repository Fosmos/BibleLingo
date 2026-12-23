"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BookOpen, Settings, Users, type LucideIcon } from "lucide-react";

interface Tab {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
}

// The app's four tabs. Account pages open from Settings, so they keep it lit.
export function LingoTabBar() {
  const pathname = usePathname();
  const tabs: Tab[] = [
    { href: "/", label: "Home", icon: Home, active: pathname === "/" },
    {
      href: "/library",
      label: "Library",
      icon: BookOpen,
      active:
        pathname.startsWith("/library") || pathname.startsWith("/passage"),
    },
    {
      href: "/friends",
      label: "Friends",
      icon: Users,
      active: pathname.startsWith("/friends"),
    },
    {
      href: "/settings",
      label: "Settings",
      icon: Settings,
      active:
        pathname.startsWith("/settings") || pathname.startsWith("/profile"),
    },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-lb-line bg-white pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-md">
        {tabs.map(({ href, label, icon: Icon, active }) => (
          <li key={label} className="flex-1">
            <Link
              href={href}
              className={`flex flex-col items-center gap-0.5 py-2.5 font-body text-xs font-extrabold ${active ? "text-lb-blue" : "text-lb-muted"}`}
            >
              <Icon size={24} strokeWidth={active ? 2.6 : 2.2} />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
