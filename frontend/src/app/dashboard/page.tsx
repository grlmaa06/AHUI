"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Package,
  Wallet,
  Bell,
  ShoppingCart,
  Sparkles,
  LogOut,
} from "lucide-react";

import api from "@/lib/api";
import { toast } from "sonner";
import BottomNav from "@/components/BottomNav";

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

interface Reminder {
  product_id: string;
  product_name: string;
  message: string;
  priority: string;
}

export default function Dashboard() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [budget, setBudget] = useState<Budget | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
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
        const user = JSON.parse(
          localStorage.getItem("user") || "{}"
        );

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
    return (
      <main className="auth-page">
        Мэдээлэл ачаалж байна...
      </main>
    );
  }

  if (error) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <p className="mb-4">Мэдээлэл татаж чадсангүй.</p>
          <button
            className="primary-button"
            onClick={() => window.location.reload()}
          >
            Дахин оролдох
          </button>
          <button
            className="secondary-button mt-3"
            onClick={logout}
          >
            Дахин нэвтрэх
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-5 py-8 pb-28">

      <header className="flex justify-between items-center mb-8">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#b28a4d]">
            AHUI
          </p>
          <h1 className="text-2xl font-bold mt-2">
            Сайн уу, {name}!
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Таны өрхийн өнөөдрийн төлөв
          </p>
        </div>

        <button
          onClick={logout}
          aria-label="Гарах"
          className="bg-white p-3 rounded-full"
        >
          <LogOut size={20} />
        </button>
      </header>

      {/* Budget */}

      <section className="bg-[#293d34] text-white rounded-3xl p-6 mb-6">
        <div className="flex justify-between items-center">
          <p className="text-sm text-[#c9d4c6]">
            Сарын үлдсэн төсөв
          </p>
          <Wallet size={22} />
        </div>

        <h2 className="text-3xl font-bold mt-3">
          {(budget?.remaining_budget || 0).toLocaleString()} ₮
        </h2>

        <div className="h-2 bg-white/20 rounded-full mt-5 overflow-hidden">
          <div
            className="h-full bg-[#d7bb86] rounded-full"
            style={{
              width: `${Math.max(
                0,
                Math.min(100, budget?.used_percentage || 0)
              )}%`,
            }}
          />
        </div>

        <div className="flex justify-between mt-4 text-sm">
          <div>
            <p className="text-[#c9d4c6]">Зарцуулсан</p>
            <p className="font-bold mt-1">
              {(budget?.total_spent || 0).toLocaleString()} ₮
            </p>
          </div>

          <div className="text-right">
            <p className="text-[#c9d4c6]">Нийт төсөв</p>
            <p className="font-bold mt-1">
              {(budget?.monthly_budget || 0).toLocaleString()} ₮
            </p>
          </div>
        </div>
      </section>

      {/* Summary */}

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          {
            icon: Package,
            label: "Бүтээгдэхүүн",
            value: products.length,
          },
          {
            icon: Bell,
            label: "Сануулга",
            value: reminders.length,
          },
          {
            icon: ShoppingCart,
            label: "Авах зүйлс",
            value: shoppingCount,
          },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="bg-white rounded-2xl p-4">
            <Icon size={22} />
            <p className="text-2xl font-bold mt-3">{value}</p>
            <p className="text-xs text-gray-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* AI Assistant */}

      <section className="bg-[#e8ece3] rounded-3xl p-5 mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-white rounded-2xl p-3">
            <Sparkles size={24} color="#b28a4d" />
          </div>

          <div>
            <h2 className="font-bold">AHUI AI Assistant</h2>
            <p className="text-xs text-gray-500">
              Таны хувийн ахуйн туслах
            </p>
          </div>
        </div>

        <p className="text-sm mt-4">
          {reminders.length > 0
            ? `${reminders.length} бүтээгдэхүүний нөөц багассан байна.`
            : "Одоогоор нөөц багассан бүтээгдэхүүн бүртгэгдээгүй байна."}
        </p>

        <button
        onClick={() => router.push("/assistant")}
        className="primary-button mt-4 flex
                    items-center justify-center gap-2">
        <Sparkles size={20} />
        AI зөвлөгөө авах
        </button>
        
      </section>

      {/* Inventory */}

      <h2 className="text-lg font-bold mb-4">
        Бүтээгдэхүүний нөөц
      </h2>

      <div className="space-y-3">
        {products.length === 0 && (
          <div className="bg-white rounded-2xl p-8 text-center">
            <Package className="mx-auto mb-3" size={32} />
            <p className="text-sm text-gray-500">
              Бүтээгдэхүүн хараахан бүртгээгүй байна.
            </p>
          </div>
        )}

        {products.slice(0, 5).map((product) => (
          <div key={product._id} className="bg-white rounded-2xl p-4">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">{product.name}</h3>
              <span className="text-sm text-gray-500">
                {product.quantity} {product.unit}
              </span>
            </div>

            <div className="h-2 bg-gray-100 rounded-full mt-3 overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  product.status === "normal"
                    ? "bg-[#a8b5a2]"
                    : "bg-[#d5a46b]"
                }`}
                style={{
                  width: `${Math.min(
                    100,
                    product.remaining_percentage
                  )}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Bottom navigation */}

      <BottomNav />
    </main>
  );
}