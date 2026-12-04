"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  House,
  Package,
  ScanLine,
  ShoppingCart,
  Wallet,
  Settings,
} from "lucide-react";

const menus = [
  {
    icon: House,
    label: "Нүүр",
    href: "/dashboard",
  },
  {
    icon: Package,
    label: "Нөөц",
    href: "/inventory",
  },
  {
    icon: ScanLine,
    label: "Баримт",
    href: "/receipt",
  },
  {
    icon: ShoppingCart,
    label: "Жагсаалт",
    href: "/shopping",
  },
  {
    icon: Wallet,
    label: "Төсөв",
    href: "/budget",
  },
  {
    icon: Settings,
    label: "Тохиргоо",
    href: "/settings",
  },
];

export default function BottomNav() {

  const pathname = usePathname();

  return (

    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-100">

      <div className="max-w-lg mx-auto flex justify-around items-center px-1 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">

        {menus.map((menu) => {

          const Icon = menu.icon;

          const active = pathname === menu.href;

          return (

            <Link
              key={menu.href}
              href={menu.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-1 flex-1 min-w-0 py-1 ${
                active
                  ? "text-[#293d34] font-bold"
                  : "text-gray-400"
              }`}
            >

              <div
                className={`rounded-xl px-3 py-1 ${
                  active
                    ? "bg-[#e8ece3]"
                    : ""
                }`}
              >

                <Icon
                  size={21}
                  strokeWidth={active ? 2.5 : 1.8}
                />

              </div>

              <span className="text-[10px] whitespace-nowrap">

                {menu.label}

              </span>

            </Link>

          );

        })}

      </div>

    </nav>

  );
}