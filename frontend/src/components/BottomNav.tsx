"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Package, ScanLine, ShoppingCart, Wallet, Settings } from "lucide-react";
import styles from "./navigation.module.css";
import InAppReminders, { type Reminder } from "@/components/InAppReminders";

const menus = [
  { icon: House, label: "Нүүр", href: "/dashboard" },
  { icon: Package, label: "Нөөц", href: "/inventory" },
  { icon: ScanLine, label: "Баримт", href: "/receipt" },
  { icon: ShoppingCart, label: "Жагсаалт", href: "/shopping" },
  { icon: Wallet, label: "Төсөв", href: "/budget" },
  { icon: Settings, label: "Тохиргоо", href: "/settings" },
];

interface Props {
  openRemindersRequest?: number;
  onRemindersChange?: (reminders: Reminder[]) => void;
}

export default function BottomNav({ openRemindersRequest, onRemindersChange }: Props = {}) {
  const pathname = usePathname();

  return (
    <nav className={styles.dock} aria-label="Үндсэн цэс">
      <div className={styles.dockInner}>
        {menus.map((menu) => {
          const Icon = menu.icon;
          const active = pathname === menu.href;
          return (
            <Link
              key={menu.href}
              href={menu.href}
              aria-current={active ? "page" : undefined}
              className={`${styles.tab} ${active ? styles.active : ""} ${menu.href === "/receipt" ? styles.scanTab : ""}`}
            >
              <div className={styles.tabIcon}>
                <Icon size={21} strokeWidth={active ? 2.5 : 1.8} />
              </div>
              <span className={styles.tabLabel}>{menu.label}</span>
            </Link>
          );
        })}
        <InAppReminders openRequest={openRemindersRequest} onRemindersChange={onRemindersChange} />
      </div>
    </nav>
  );
}
