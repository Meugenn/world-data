"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Global Overview", region: "global" },
  { href: "/west-africa", label: "West Africa", region: "west-africa" },
  { href: "/europe", label: "Europe", region: "europe" },
  { href: "/world", label: "World", region: "world" },
  { href: "/regions", label: "Regions", region: "regions" },
];

export function TabNavigation() {
  const pathname = usePathname();

  return (
    <div className="tab-navigation">
      <div className="tab-container">
        {TABS.map((tab) => {
          const isActive = 
            tab.href === "/" 
              ? pathname === "/" 
              : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`tab ${isActive ? "active" : ""}`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}