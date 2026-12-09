"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Package,
  Plus,
  Search,
  Trash2,
  X,
  AlertTriangle,
  CheckCircle,
  Clock,
  Loader2,
  TrendingDown,
  Pencil,
} from "lucide-react";

import api from "@/lib/api";
import BottomNav from "@/components/BottomNav";
import { toast } from "sonner";

interface ConsumptionPrediction {
  history_count: number;
  average_daily_consumption: number | null;
  estimated_days_remaining: number | null;
  estimated_empty_date: string | null;
  prediction_status: string;
  prediction_method?: string | null;
  observed_days?: number | null;
  validation_samples?: number;
  validation_mae_baseline?: number | null;
  validation_mae_linear?: number | null;
}

interface Product {
  _id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  full_quantity: number;
  min_quantity: number;
  price: number;
  remaining_percentage: number;
  status: string;
  consumption_prediction?: ConsumptionPrediction;
}

function hasUpcomingPrediction(product: Product) {
  const p = product.consumption_prediction;
  return product.quantity > 0 && p?.prediction_status === "estimated" &&
    p.estimated_days_remaining != null &&
    Number.isFinite(p.estimated_days_remaining) && p.estimated_days_remaining <= 3;
}

function formatForecastDate(value: string | null) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString("mn-MN", {
    timeZone: "Asia/Ulaanbaatar", year: "numeric", month: "short", day: "numeric",
  });
}

function predictionMethodLabel(method?: string | null) {
  if (method === "linear_regression") return "Linear Regression";
  if (method === "historical_mean") return "Хэрэглээний түүхийн дундаж";
  return "Өрхийн хэрэглээний тооцоолол";
}

const categories = [
  "Хүнс",
  "Сүүн бүтээгдэхүүн",
  "Мах, махан бүтээгдэхүүн",
  "Жимс, ногоо",
  "Ундаа",
  "Ариун цэвэр",
  "Цэвэрлэгээ",
  "Ахуйн хэрэглээ",
  "Бусад",
];

const unitLabels: Record<string, string> = {
  g: "гр",
  ml: "мл",
  pcs: "ш",
};

const initialForm = {
  name: "",
  category: "Хүнс",
  quantity: 1000,
  unit: "g",
  full_quantity: 1000,
  min_quantity: 250,
  price: 0,
};

export default function InventoryPage() {
  const router = useRouter();

  const [householdId, setHouseholdId] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);

  const [updatingId, setUpdatingId] = useState<string | null>(
    null
  );

  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    async function initialize() {
      const token = localStorage.getItem("access_token");
      const id = localStorage.getItem("household_id");

      if (!token) {
        router.replace("/login");
        return;
      }

      if (!id) {
        router.replace("/onboarding");
        return;
      }

      setHouseholdId(id);

      try {
        const response = await api.get("/products", {
          params: { household_id: id },
        });

        setProducts(response.data);
      } catch {
        setError(true);
        toast.error("Бүтээгдэхүүний мэдээлэл татаж чадсангүй");
      } finally {
        setLoading(false);
      }
    }

    initialize();
  }, [router]);

  // Бүтээгдэхүүн нэмэх

  async function addProduct(e: React.FormEvent) {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Бүтээгдэхүүний нэр оруулна уу");
      return;
    }

    if (
      !Number.isFinite(form.quantity) ||
      !Number.isFinite(form.full_quantity) ||
      !Number.isFinite(form.min_quantity) ||
      !Number.isFinite(form.price) ||
      form.quantity < 0 ||
      form.full_quantity <= 0 ||
      form.min_quantity < 0 ||
      form.price < 0
    ) {
      toast.error("Хэмжээ болон үнээ шалгана уу");
      return;
    }

    if (form.min_quantity > form.full_quantity) {
      toast.error(
        "Сануулах хэмжээ нийт хэмжээнээс их байж болохгүй"
      );
      return;
    }

    setSaving(true);

    try {
      const response = await api.post("/products", {
        ...form,
        name: form.name.trim(),
        household_id: householdId,
      });

      setProducts((previous) => [
        ...previous,
        response.data,
      ]);

      setForm(initialForm);
      setShowModal(false);

      toast.success("Бүтээгдэхүүн нэмэгдлээ");
    } catch {
      toast.error("Бүтээгдэхүүн нэмэхэд алдаа гарлаа");
    } finally {
      setSaving(false);
    }
  }

  // Үлдэгдэл шинэчлэх

  async function updateQuantity(
    productId: string,
    quantity: number
  ) {
    if (!Number.isFinite(quantity) || quantity < 0) {
      toast.error("Хэмжээ буруу байна");
      return;
    }

    if (updatingId) return;

    setUpdatingId(productId);

    try {
      const response = await api.patch(
        `/products/${productId}`,
        { quantity }
      );

      setProducts((previous) =>
        previous.map((product) =>
          product._id === productId
            ? response.data
            : product
        )
      );

      toast.success("Үлдэгдэл шинэчлэгдлээ");
    } catch {
      toast.error("Үлдэгдэл шинэчлэхэд алдаа гарлаа");
    } finally {
      setUpdatingId(null);
    }
  }

  // Хувиар шинэчлэх

  function updatePercentage(
    product: Product,
    percentage: number
  ) {
    const quantity =
      Math.round(product.full_quantity * percentage) / 100;

    if (product.quantity === quantity) return;

    if (product.quantity > product.full_quantity) {
      const confirmed = window.confirm(
        "Одоогийн нөөц нэг бүтэн савлагаанаас их байна. Үлдэгдлийг сонгосон хэмжээнд өөрчлөх үү?"
      );

      if (!confirmed) return;
    }

    updateQuantity(product._id, quantity);
  }

  // Нарийн хэмжээ оруулах

  function updateExactQuantity(product: Product) {
    const value = window.prompt(
      `Одоогийн үлдэгдэл (${
        unitLabels[product.unit] || product.unit
      })`,
      String(product.quantity)
    );

    if (value === null) return;

    if (!value.trim()) {
      toast.error("Хэмжээ оруулна уу");
      return;
    }

    const quantity = Number(value);

    if (!Number.isFinite(quantity) || quantity < 0) {
      toast.error("Зөв хэмжээ оруулна уу");
      return;
    }

    if (quantity === product.quantity) return;

    updateQuantity(product._id, quantity);
  }

  // Бүтээгдэхүүн устгах

  async function deleteProduct(product: Product) {
    const confirmed = window.confirm(
      `"${product.name}" бүтээгдэхүүнийг устгах уу?`
    );

    if (!confirmed || updatingId) return;

    setUpdatingId(product._id);

    try {
      await api.delete(`/products/${product._id}`);

      setProducts((previous) =>
        previous.filter(
          (item) => item._id !== product._id
        )
      );

      toast.success("Бүтээгдэхүүн устгагдлаа");
    } catch {
      toast.error("Устгахад алдаа гарлаа");
    } finally {
      setUpdatingId(null);
    }
  }

  // Нөөцийн статистик

  const totalProducts = products.length;

  const lowProducts = products.filter(
    (product) => product.status === "low"
  ).length;

  const emptyProducts = products.filter(
    (product) => product.status === "empty"
  ).length;

  const upcomingProducts = products.filter(hasUpcomingPrediction).length;

  // Хайлт болон шүүлтүүр

  const filteredProducts = products.filter((product) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query);

    const matchesFilter =
      filter === "all" ||
      (filter === "upcoming" ? hasUpcomingPrediction(product) : product.status === filter);

    return matchesSearch && matchesFilter;
  });

  function getStatusText(status: string) {
    if (status === "empty") return "Дууссан";
    if (status === "low") return "Багассан";
    return "Хангалттай";
  }

  function getStatusColor(status: string) {
    if (status === "empty") {
      return "bg-red-50 text-red-600";
    }

    if (status === "low") {
      return "bg-amber-50 text-amber-700";
    }

    return "bg-[#eee9ff] text-[#292542]";
  }

  function getProgressColor(status: string) {
    if (status === "empty") return "bg-red-400";
    if (status === "low") return "bg-amber-400";
    return "bg-[#9382ef]";
  }

  function formatQuantity(quantity: number) {
    return Number(quantity.toFixed(2)).toLocaleString();
  }

  if (loading) {
    return (
      <main className="auth-page">
        <Loader2 className="animate-spin mr-3" />
        Мэдээлэл ачаалж байна...
      </main>
    );
  }

  if (error) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <AlertTriangle
            size={35}
            className="mx-auto text-amber-600 mb-4"
          />

          <p className="text-center">
            Бүтээгдэхүүний мэдээлэл татаж чадсангүй.
          </p>

          <button
            className="primary-button mt-4"
            onClick={() => window.location.reload()}
          >
            Дахин оролдох
          </button>

          <button
            className="secondary-button mt-3"
            onClick={() => router.push("/dashboard")}
          >
            Нүүр хуудас
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-5 py-8 pb-36">

      {/* Header */}

      <header className="flex justify-between items-center gap-3 mb-6">

        <div>
          <p className="text-xs font-bold tracking-widest text-[#7967ed]">
            AHUI
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight mt-2">
            Миний нөөц
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Өрхийн хэрэглээгээ хянаарай
          </p>
        </div>

        <button
          onClick={() => {
            setForm(initialForm);
            setShowModal(true);
          }}
          className="bg-[#292542] text-white rounded-2xl px-4 py-3 flex items-center gap-2 text-sm"
        >
          <Plus size={20} />
          Нэмэх
        </button>

      </header>

      {/* Summary */}

      <section className="grid grid-cols-3 gap-3 mb-6">

        <div className="bg-white rounded-2xl p-4 border border-[#eeeaf5] shadow-sm">
          <Package size={23} />

          <p className="text-2xl font-bold mt-3">
            {totalProducts}
          </p>

          <p className="text-xs text-gray-500 mt-1">
            Нийт нөөц
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#eeeaf5] shadow-sm">
          <AlertTriangle
            size={23}
            className="text-amber-500"
          />

          <p className="text-2xl font-bold mt-3">
            {lowProducts}
          </p>

          <p className="text-xs text-gray-500 mt-1">
            Багассан
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#eeeaf5] shadow-sm">
          <TrendingDown
            size={23}
            className="text-red-500"
          />

          <p className="text-2xl font-bold mt-3">
            {emptyProducts}
          </p>

          <p className="text-xs text-gray-500 mt-1">
            Дууссан
          </p>
        </div>

      </section>

      {upcomingProducts > 0 && (
        <section className="bg-[#eee9ff] rounded-2xl p-4 mb-4 flex items-center gap-3">
          <Clock size={24} className="shrink-0 text-[#292542]" />
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm">{upcomingProducts} бүтээгдэхүүн 3 хоногт дуусах төлөвтэй</p>
            <p className="text-xs text-gray-600 mt-1">Танай өрхийн бүртгэсэн хэрэглээнд тулгуурласан тооцоо. Үлдэгдлээ шалгаарай.</p>
          </div>
          <button className="text-xs font-bold underline shrink-0" onClick={() => setFilter("upcoming")}>Харах</button>
        </section>
      )}

      {/* Search */}

      <div className="bg-white rounded-2xl flex items-center gap-3 px-4 py-3 mb-4">

        <Search size={20} className="text-gray-400" />

        <input
          type="text"
          placeholder="Бүтээгдэхүүн хайх..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full outline-none bg-transparent text-sm"
        />

        {search && (
          <button
            onClick={() => setSearch("")}
            aria-label="Хайлт цэвэрлэх"
          >
            <X size={18} />
          </button>
        )}

      </div>

      {/* Filter */}

      <div className="flex gap-2 overflow-x-auto mb-6">

        {[
          { label: "Бүгд", value: "all" },
          { label: "Хангалттай", value: "normal" },
          { label: "Багассан", value: "low" },
          { label: "Дууссан", value: "empty" },
          { label: "Удахгүй дуусах", value: "upcoming" },
        ].map((item) => (
          <button
            key={item.value}
            onClick={() => setFilter(item.value)}
            className={`px-4 py-2 rounded-full text-sm whitespace-nowrap ${
              filter === item.value
                ? "bg-[#292542] text-white"
                : "bg-white text-gray-500"
            }`}
          >
            {item.label}
          </button>
        ))}

      </div>

      {/* Empty State */}

      {filteredProducts.length === 0 && (
        <div className="bg-white rounded-3xl p-10 text-center">

          <Package
            size={45}
            className="mx-auto text-[#9382ef] mb-4"
          />

          <h2 className="font-bold">
            Бүтээгдэхүүн олдсонгүй
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            {products.length === 0
              ? "Өрхийн бүтээгдэхүүнээ нэмж эхлээрэй."
              : "Хайлт болон шүүлтүүрээ өөрчлөөд үзээрэй."}
          </p>

          {products.length === 0 && (
            <button
              onClick={() => setShowModal(true)}
              className="primary-button mt-5"
            >
              Бүтээгдэхүүн нэмэх
            </button>
          )}

        </div>
      )}

      {/* Product Cards */}

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {filteredProducts.map((product) => (
          <article
            key={product._id}
            className="bg-white rounded-3xl p-5 border border-[#eeeaf5] shadow-sm"
          >

            {/* Product Header */}

            <div className="flex items-start gap-3">

              <div className="bg-[#f5f2fc] rounded-2xl p-3">
                <Package size={25} />
              </div>

              <div className="flex-1 min-w-0">

                <h3 className="font-bold break-words">
                  {product.name}
                </h3>

                <p className="text-xs text-gray-500 mt-1">
                  {product.category}
                </p>

                <span
                  className={`inline-block text-xs px-3 py-1 rounded-full mt-2 ${getStatusColor(
                    product.status
                  )}`}
                >
                  {getStatusText(product.status)}
                </span>

              </div>

              <button
                disabled={updatingId !== null}
                onClick={() => deleteProduct(product)}
                className="text-gray-400 hover:text-red-500 disabled:opacity-50"
                aria-label="Бүтээгдэхүүн устгах"
              >
                <Trash2 size={19} />
              </button>

            </div>

            {/* Remaining Quantity */}

            <div className="mt-6">

              <div className="flex justify-between items-center mb-2">

                <p className="text-sm text-gray-500">
                  Үлдэгдэл
                </p>

                <p className="font-bold">
                  {product.remaining_percentage}%
                </p>

              </div>

              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">

                <div
                  className={`h-full rounded-full transition-all duration-300 ${getProgressColor(
                    product.status
                  )}`}
                  style={{
                    width: `${Math.max(
                      0,
                      Math.min(
                        100,
                        product.remaining_percentage
                      )
                    )}%`,
                  }}
                />

              </div>

              <div className="flex justify-between mt-3 text-xs text-gray-500">

                <span>
                  {formatQuantity(product.quantity)} /{" "}
                  {formatQuantity(product.full_quantity)}{" "}
                  {unitLabels[product.unit] || product.unit}
                </span>

                <span>
                  {product.price.toLocaleString()} ₮
                </span>

              </div>

            </div>

            {/* Personalized consumption prediction */}
            {product.consumption_prediction ? (
              <div className="bg-[#eee9ff] rounded-xl p-4 mt-4">
                <div className="flex items-center gap-2">
                  <Clock size={17} className="shrink-0" />
                  <p className="text-xs font-bold text-[#292542]">ӨРХИЙН ХУВЬЧИЛСАН ТААМАГЛАЛ</p>
                </div>

                {product.consumption_prediction.prediction_status === "empty" ? (
                  <p className="text-sm text-red-700 mt-2">Бүртгэгдсэн нөөц дууссан байна.</p>
                ) : product.consumption_prediction.prediction_status === "estimated" &&
                    product.consumption_prediction.estimated_days_remaining != null ? (
                  <>
                    <div className="mt-3">
                      {product.consumption_prediction.estimated_days_remaining <= 0 ? (
                        <p className="text-lg font-bold text-amber-800">Дууссан байж болзошгүй</p>
                      ) : (
                        <p className="text-2xl font-bold text-[#292542]">
                          {product.consumption_prediction.estimated_days_remaining} хоног
                        </p>
                      )}
                      {hasUpcomingPrediction(product) && (
                        <p className="text-xs font-medium text-amber-800 mt-2">Удахгүй дуусах төлөвтэй. Бодит үлдэгдлээ шалгана уу.</p>
                      )}
                    </div>

                    {product.consumption_prediction.estimated_empty_date && (
                      <p className="text-xs text-gray-600 mt-2">
                        Таамагласан дуусах огноо: {formatForecastDate(product.consumption_prediction.estimated_empty_date) || "Тодорхойгүй"}
                      </p>
                    )}
                    {product.consumption_prediction.average_daily_consumption != null && (
                      <p className="text-xs text-gray-600 mt-2">
                        Өдрийн тооцоолсон хэрэглээ: {formatQuantity(product.consumption_prediction.average_daily_consumption)} {unitLabels[product.unit] || product.unit}
                      </p>
                    )}
                    <p className="text-xs text-gray-600 mt-2">
                      Арга: <strong>{predictionMethodLabel(product.consumption_prediction.prediction_method)}</strong>
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      Хэрэглээний бүртгэл: {product.consumption_prediction.history_count}
                      {product.consumption_prediction.observed_days != null &&
                        " · Ажигласан хугацаа: " + product.consumption_prediction.observed_days + " хоног"}
                    </p>
                    <p className="text-xs text-gray-500 mt-2 leading-relaxed">Энэ бол танай өрхийн бүртгэлд тулгуурласан ойролцоо прогноз; нөөцийг автоматаар өөрчлөхгүй.</p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-medium mt-2">Хэрэглээний мэдээлэл цуглуулж байна...</p>
                    <p className="text-xs text-gray-500 mt-2">Бүртгэгдсэн хэрэглээ: {product.consumption_prediction.history_count}</p>
                    <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                      Ихэвчлэн дор хаяж 3 өөр хугацааны хэрэглээний бүртгэл, 3 хоногийн ажиглалт хэрэгтэй.
                      Үлдэгдлээ тогтмол шинэчилж таамаглалаа сайжруулаарай.
                    </p>
                  </>
                )}
              </div>
            ) : (
              <p className="text-xs text-gray-500 mt-4">Хэрэглээний таамаглалын мэдээлэл одоогоор байхгүй.</p>
            )}

            {/* Quick Update */}

            <p className="text-xs text-gray-500 mt-5 mb-2">
              Үлдэгдэл шинэчлэх
            </p>

            <div className="grid grid-cols-5 gap-2">

              {[0, 25, 50, 75, 100].map((percentage) => (
                <button
                  key={percentage}
                  disabled={updatingId !== null}
                  onClick={() =>
                    updatePercentage(product, percentage)
                  }
                  className={`py-3 rounded-xl text-xs font-medium transition disabled:opacity-50 ${
                    Math.abs(
                      product.quantity -
                        (product.full_quantity *
                          percentage) /
                          100
                    ) < 0.01
                      ? "bg-[#292542] text-white"
                      : "bg-[#f5f2fc] hover:bg-[#eee9ff]"
                  }`}
                >
                  {percentage}%
                </button>
              ))}

            </div>

            {/* Exact Quantity */}

            <button
              disabled={updatingId !== null}
              onClick={() => updateExactQuantity(product)}
              className="w-full flex items-center justify-center gap-2 border border-[#e4dff2] rounded-xl py-3 mt-3 text-sm disabled:opacity-50"
            >
              {updatingId === product._id ? (
                <Loader2
                  size={16}
                  className="animate-spin"
                />
              ) : (
                <Pencil size={15} />
              )}

              Нарийн хэмжээ оруулах
            </button>

          </article>
        ))}

      </section>

      {/* Add Product Modal */}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

          <div className="bg-white rounded-3xl p-6 w-full max-w-md max-h-[90dvh] overflow-y-auto">

            <div className="flex justify-between items-center mb-6">

              <h2 className="text-xl font-bold">
                Бүтээгдэхүүн нэмэх
              </h2>

              <button
                disabled={saving}
                onClick={() => setShowModal(false)}
                aria-label="Хаах"
              >
                <X size={23} />
              </button>

            </div>

            <form onSubmit={addProduct} className="space-y-4">

              <label className="block text-sm">
                Бүтээгдэхүүний нэр

                <input
                  className="auth-input mt-2"
                  placeholder="Жишээ: Сүү"
                  value={form.name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label className="block text-sm">
                Ангилал

                <select
                  className="auth-input mt-2"
                  value={form.category}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      category: e.target.value,
                    })
                  }
                >
                  {categories.map((category) => (
                    <option
                      key={category}
                      value={category}
                    >
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm">
                Хэмжих нэгж

                <select
                  className="auth-input mt-2"
                  value={form.unit}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      unit: e.target.value,
                    })
                  }
                >
                  <option value="g">Грамм (гр)</option>
                  <option value="ml">Миллилитр (мл)</option>
                  <option value="pcs">Ширхэг (ш)</option>
                </select>
              </label>

              <label className="block text-sm">
                Нэг бүтэн савлагааны хэмжээ

                <input
                  type="number"
                  min="0.01"
                  step="any"
                  className="auth-input mt-2"
                  value={form.full_quantity}
                  onChange={(e) => {
                    const value = Number(e.target.value);

                    setForm({
                      ...form,
                      full_quantity: value,
                      quantity: value,
                      min_quantity: value * 0.25,
                    });
                  }}
                  required
                />
              </label>

              <label className="block text-sm">
                Одоогийн үлдэгдэл

                <input
                  type="number"
                  min={0}
                  step="any"
                  className="auth-input mt-2"
                  value={form.quantity}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      quantity: Number(e.target.value),
                    })
                  }
                  required
                />
              </label>

              <label className="block text-sm">
                Сануулах доод хэмжээ

                <input
                  type="number"
                  min={0}
                  step="any"
                  className="auth-input mt-2"
                  value={form.min_quantity}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      min_quantity: Number(e.target.value),
                    })
                  }
                  required
                />

                <p className="text-xs text-gray-500 mt-2">
                  Үлдэгдэл энэ хэмжээнд хүрэхэд
                  сануулга гарна.
                </p>
              </label>

              <label className="block text-sm">
                Нэг бүтэн савлагааны үнэ (₮)

                <input
                  type="number"
                  min={0}
                  step="any"
                  className="auth-input mt-2"
                  value={form.price}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      price: Number(e.target.value),
                    })
                  }
                  required
                />
              </label>

              <div className="bg-[#f5f2fc] rounded-xl p-3 text-xs text-gray-500">
                Нөөцөд гараар бүтээгдэхүүн нэмэх нь
                худалдан авалтын зарлага бүртгэхгүй.
              </div>

              <button
                type="submit"
                disabled={saving}
                className="primary-button flex items-center justify-center gap-2"
              >
                {saving ? (
                  <Loader2
                    size={19}
                    className="animate-spin"
                  />
                ) : (
                  <CheckCircle size={19} />
                )}

                {saving
                  ? "Нэмж байна..."
                  : "Бүтээгдэхүүн нэмэх"}
              </button>

            </form>

          </div>

        </div>
      )}

      <BottomNav />

    </main>
  );
}
