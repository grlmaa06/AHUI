"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Package, Wallet, Bell, ShoppingCart, Sparkles, LogOut, ArrowUpRight, ArrowRight, ScanLine, Clock, AlertTriangle } from "lucide-react";
import api from "@/lib/api";
import styles from "./dashboard.module.css";
import { toast } from "sonner";
import BottomNav from "@/components/BottomNav";
import type { Reminder } from "@/components/InAppReminders";

interface Budget {
  monthly_budget: number;
  total_spent: number;
  remaining_budget: number;
  used_percentage: number | null;
}

interface Product {
  _id: string;
  name: string;
  quantity: number;
  unit: string;
  remaining_percentage: number;
  status: string;
}

export default function Dashboard() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [budget, setBudget] = useState<Budget | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [openRemindersRequest, setOpenRemindersRequest] = useState(0);
  const [shoppingCount, setShoppingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function loadDashboard() {
      const token = localStorage.getItem("access_token");
      const householdId = localStorage.getItem("household_id");
      if (!token) {
        router.replace("/login");
        return;
      }
      if (!householdId) {
        router.replace("/onboarding");
        return;
      }
      try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        setName(user.name || "");
        const params = { household_id: householdId };
        const [b, p, r, s] = await Promise.all([
          api.get("/budgets", { params }),
          api.get("/products", { params }),
          api.get("/reminders", { params }),
          api.get("/shopping-list", { params }),
        ]);
        setBudget(b.data);
        setProducts(p.data);
        setReminders(r.data.reminders);
        setShoppingCount(s.data.total_items);
      } catch {
        setError(true);
        toast.error("Мэдээлэл татахад алдаа гарлаа");
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, [router]);

  function logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    localStorage.removeItem("household_id");
    router.push("/login");
  }

  if (loading) {
    return <main className="auth-page">Мэдээлэл ачаалж байна...</main>;
  }

  if (error) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <p className="mb-4">Мэдээлэл татаж чадсангүй.</p>
          <button className="primary-button" onClick={() => window.location.reload()}>
            Дахин оролдох
          </button>
          <button className="secondary-button mt-3" onClick={logout}>
            Дахин нэвтрэх
          </button>
        </div>
      </main>
    );
  }


  const urgentCount = reminders.filter((r) => r.priority === "high").length;
  const remaining = budget?.remaining_budget ?? 0;
  const spentPercent = Math.max(0, Math.min(100, budget?.used_percentage ?? 0));
  const today = new Intl.DateTimeFormat("mn-MN", {
    month: "long", day: "numeric", weekday: "long", timeZone: "Asia/Ulaanbaatar",
  }).format(new Date());
  const money = (value: number) => value.toLocaleString("mn-MN") + " ₮";
  const openReminders = () => setOpenRemindersRequest((n) => n + 1);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <img src="/logo.png" alt="AHUI" width={88} height={88} className={styles.brandLogo} />
        </div>
        <div className={styles.headerActions}>
          <button type="button" onClick={openReminders} className={styles.iconButton} aria-label={`Сануулга: ${reminders.length}`}>
            <Bell size={21} />{reminders.length > 0 && <span className={styles.notificationDot}>{reminders.length > 99 ? "99+" : reminders.length}</span>}
          </button>
          <button type="button" onClick={logout} aria-label="Гарах" className={styles.iconButton}><LogOut size={20} /></button>
        </div>
      </header>

      <div className={styles.greeting}>
        <div><div className={styles.kicker}>{today}</div><h1>Сайн уу, {name || "найз аа"}! <span>✦</span></h1><p>Өнөөдрийн ахуйгаа ухаалгаар төлөвлөе.</p></div>
        <span className={styles.live}><i /> Таны өрх</span>
      </div>

      <div className={styles.heroGrid}>
        <section className={styles.hero}>
          <div className={styles.heroBody}>
            <span className={styles.aiPill}><Sparkles size={14} /> AHUI INTELLIGENCE</span>
            <h2>{reminders.length ? "Дуусахаас нь өмнө мэд." : "Өдөр тутмаа илүү хялбар болго."}</h2>
            <p>{reminders.length ? `${reminders.length} бүтээгдэхүүний нөөцийг шалгах цаг болжээ. AHUI таны хэрэглээний түүхэд тулгуурлан сануулна.` : "Нөөцөө бүртгэж, хэрэглээний түүхээ тогтмол шинэчлээрэй."}</p>
            <button type="button" className={styles.heroButton} onClick={() => router.push("/assistant")}><Sparkles size={18} /> AI зөвлөгөө авах <ArrowUpRight size={17} /></button>
          </div>
          <div className={styles.heroArt} aria-hidden="true">
            <div className={styles.orbit1} /><div className={styles.orbit2} />
            <div className={styles.artCore}><Sparkles size={52} strokeWidth={1.5} /></div>
            <div className={styles.artTile1}><Package size={23} /></div>
            <div className={styles.artTile2}><Clock size={23} /></div>
            <div className={styles.artTile3}><ShoppingCart size={22} /></div>
          </div>
        </section>

        <section className={styles.budgetCard}>
          <div className={styles.cardTop}><span><Wallet size={17} /> Сарын төсөв</span><button type="button" onClick={() => router.push("/budget")} aria-label="Төсөв харах"><ArrowUpRight size={19} /></button></div>
          <div className={styles.budgetInner}>
            <div><small>Үлдсэн төсөв</small><h2>{money(remaining)}</h2></div>
            <div className={styles.ring} style={{background: `conic-gradient(#7967ed ${spentPercent}%, #eae7f4 0)`}}><div><b>{Math.round(spentPercent)}%</b><small>ашигласан</small></div></div>
          </div>
          <div className={styles.budgetFooter}><div><small>Зарцуулсан</small><b>{money(budget?.total_spent ?? 0)}</b></div><div><small>Нийт төсөв</small><b>{money(budget?.monthly_budget ?? 0)}</b></div></div>
        </section>
      </div>

      <div className={styles.statGrid}>
        <button type="button" className={styles.stat} onClick={() => router.push("/inventory")}><div className={styles.statIcon}><Package size={22} /></div><div><b>{products.length}</b><small>Бүтээгдэхүүн</small></div><ArrowUpRight className={styles.statArrow} size={16} /></button>
        <button type="button" className={`${styles.stat} ${styles.alertStat}`} onClick={openReminders}><div className={styles.statIcon}><Bell size={22} /></div><div><b>{reminders.length}</b><small>Сануулга</small></div><ArrowUpRight className={styles.statArrow} size={16} /></button>
        <button type="button" className={`${styles.stat} ${styles.shopStat}`} onClick={() => router.push("/shopping")}><div className={styles.statIcon}><ShoppingCart size={22} /></div><div><b>{shoppingCount}</b><small>Авах зүйлс</small></div><ArrowUpRight className={styles.statArrow} size={16} /></button>
      </div>

      <div className={styles.detailsGrid}>
        <section className={styles.panel}>
          <div className={styles.sectionHead}><div><span className={styles.kicker}>УХААЛАГ САНУУЛГА</span><h2>Анхаарах зүйлс</h2></div><button type="button" onClick={openReminders}>Бүгд <ArrowRight size={15} /></button></div>
          {urgentCount > 0 && <div className={styles.urgentBanner}><AlertTriangle size={17} /> {urgentCount} бүтээгдэхүүн яаралтай шалгах шаардлагатай</div>}
          {reminders.length === 0 ? (
            <div className={styles.empty}><Bell size={27} /><b>Бүгд хэвийн байна</b><span>Одоогоор идэвхтэй сануулга алга.</span></div>
          ) : reminders.slice(0, 3).map((r) => (
            <button type="button" key={r.product_id} className={styles.reminderRow} onClick={openReminders}>
              <span className={r.priority === "high" ? styles.urgentIcon : styles.warningIcon}>{r.priority === "high" ? <AlertTriangle size={20} /> : <Clock size={20} />}</span>
              <span className={styles.rowText}><b>{r.product_name}</b><small>{r.message}</small></span><ArrowRight size={17} />
            </button>
          ))}
        </section>
        <section className={styles.panel}>
          <div className={styles.sectionHead}><div><span className={styles.kicker}>ТАНЫ НӨӨЦ</span><h2>Бүтээгдэхүүн</h2></div><button type="button" onClick={() => router.push("/inventory")}>Бүгд <ArrowRight size={15} /></button></div>
          {products.length === 0 ? <div className={styles.empty}><Package size={27} /><b>Нөөц бүртгээгүй байна</b><span>Баримтаа уншуулж эхлээрэй.</span></div> : products.slice(0, 4).map((p) => {
            const percent = Math.max(0, Math.min(100, Number(p.remaining_percentage) || 0));
            return <div key={p._id} className={styles.productRow}>
              <div className={styles.productTop}><span className={styles.productName}><Package size={17} /> <b>{p.name}</b></span><small>{p.quantity} {p.unit}</small></div>
              <div className={styles.productBar}><div style={{width: `${percent}%`, background: p.status === "normal" ? "#7967ed" : "#ee9953"}} /></div>
            </div>;
          })}
        </section>
      </div>
      <button type="button" className={styles.receiptAction} onClick={() => router.push("/receipt")}><span><ScanLine size={22} /></span><div><b>Баримтаа уншуулах</b><small>AI ашиглан худалдан авалтаа бүртгэ</small></div><ArrowUpRight size={21} /></button>

      <BottomNav openRemindersRequest={openRemindersRequest} onRemindersChange={setReminders} />
    </main>
  );
}
