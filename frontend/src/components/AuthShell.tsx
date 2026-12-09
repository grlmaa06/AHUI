import { type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bell, Wallet, Package } from "lucide-react";
import styles from "./auth-shell.module.css";

interface AuthShellProps {
  children: ReactNode;
}

export default function AuthShell({
  children,
}: AuthShellProps) {
  return (
    <main className={styles.page}>
      <div className={styles.container}>

        <aside className={styles.brand}>

          <Link href="/" className={styles.logoLink}>
            <Image
              src="/logo.png"
              alt="AHUI"
              width={80}
              height={80}
              className={styles.logo}
              priority
            />
          </Link>

          <div className={styles.hero}>
            <span className={styles.eyebrow}>
              SMART LIVING
            </span>

            <h2>
              Гэртээ санаа амар.
              <span>Өдөр бүр ухаалаг.</span>
            </h2>

            <p>
              Таны өрхийн хэрэгцээ, хэрэглээ,
              төсөв нэг дор.
            </p>
          </div>

          <div className={styles.features}>
            <div>
              <Bell size={22} />
              <span>Ухаалаг сануулга</span>
            </div>

            <div>
              <Package size={22} />
              <span>Хэрэглээний таамаглал</span>
            </div>

            <div>
              <Wallet size={22} />
              <span>Өрхийн төсвийн хяналт</span>
            </div>
          </div>

          <p className={styles.footer}>
            AHUI © 2026
          </p>
        </aside>

        <section className={styles.formSide}>
          <Link href="/" className={styles.mobileLogo}>
            <Image
              src="/logo.png"
              alt="AHUI"
              width={95}
              height={95}
              priority
            />
          </Link>

          <div className={styles.formContent}>
            {children}
          </div>
        </section>

      </div>
    </main>
  );
}