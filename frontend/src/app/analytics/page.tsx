"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Brain,
  Search,
  BarChart3,
  Database,
  ArrowLeft,
  Loader2,
  Package,
  Info,
} from "lucide-react";

import api from "@/lib/api";
import BottomNav from "@/components/BottomNav";
import { toast } from "sonner";

interface CatalogProduct {
  product_id: number;
  product_name: string;
  department: string;
}

interface Analysis {
  product: CatalogProduct;
  order_number: number;
  result: {
    prediction: number;
    reorder_probability: number;
    percentage: number;
    model: string;
    label: string;
  };
}

interface Metrics {
  model: string;
  dataset_rows: number;
  test_samples: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
}

export default function AnalyticsPage() {
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [products, setProducts] =
    useState<CatalogProduct[]>([]);

  const [selected, setSelected] =
    useState<CatalogProduct | null>(null);

  const [orderNumber, setOrderNumber] =
    useState(11);

  const [analysis, setAnalysis] =
    useState<Analysis | null>(null);

  const [metrics, setMetrics] =
    useState<Metrics | null>(null);

  const [searching, setSearching] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  useEffect(() => {
    const token =
      localStorage.getItem("access_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    api.get("/ml/metrics")
      .then((response) => {
        setMetrics(response.data);
      })
      .catch(() => {
        toast.error("ML мэдээлэл татаж чадсангүй");
      });

    api.get("/ml/catalog", {
      params: { limit: 10 },
    })
      .then((response) => {
        setProducts(response.data);
      })
      .catch(() => {
        toast.error("Dataset татаж чадсангүй");
      });
  }, [router]);

  async function searchProducts() {
    setSearching(true);

    try {
      const response = await api.get(
        "/ml/catalog",
        {
          params: {
            q: query,
            limit: 20,
          },
        }
      );

      setProducts(response.data);
    } catch {
      toast.error("Хайлт амжилтгүй");
    } finally {
      setSearching(false);
    }
  }

  async function analyzeProduct() {
    if (!selected) {
      toast.error("Бүтээгдэхүүн сонгоно уу");
      return;
    }

    if (
      !Number.isInteger(orderNumber) ||
      orderNumber < 3 ||
      orderNumber > 100
    ) {
      toast.error(
        "Захиалгын дугаар 3–100 хооронд байна"
      );
      return;
    }

    setLoading(true);
    setAnalysis(null);

    try {
      const response = await api.post(
        "/ml/analyze",
        {
          product_id: selected.product_id,
          order_number: orderNumber,
        }
      );

      setAnalysis(response.data);

      toast.success("ML шинжилгээ дууслаа");
    } catch {
      toast.error("Шинжилгээ хийхэд алдаа гарлаа");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-4xl mx-auto px-5 py-8 pb-28">

      <button
        onClick={() => router.push("/assistant")}
        className="flex items-center gap-2 text-sm mb-5"
      >
        <ArrowLeft size={18} />
        AI туслах
      </button>

      <header className="mb-6">

        <p className="text-xs font-bold tracking-widest text-[#b28a4d]">
          AHUI MACHINE LEARNING
        </p>

        <h1 className="text-2xl font-bold mt-2">
          Худалдан авалтын шинжилгээ
        </h1>

        <p className="text-sm text-gray-500 mt-2">
          Өөрсдийн сургасан ML загварын туршилт
        </p>

      </header>

      {/* Model information */}

      <section className="bg-[#293d34] text-white rounded-3xl p-6 mb-6">

        <Brain size={35} />

        <h2 className="text-xl font-bold mt-4">
          Logistic Regression
        </h2>

        <p className="text-sm text-[#c9d4c6] mt-2">
          Давтан худалдан авалтын ангилал
        </p>

        <div className="grid grid-cols-2 gap-4 mt-6">

          <div>
            <Database size={20} />

            <p className="text-xl font-bold mt-2">
              124,056
            </p>

            <p className="text-xs text-[#c9d4c6]">
              Dataset мөр
            </p>
          </div>

          <div>
            <BarChart3 size={20} />

            <p className="text-xl font-bold mt-2">
              21
            </p>

            <p className="text-xs text-[#c9d4c6]">
              Бүтээгдэхүүний ангилал
            </p>
          </div>

        </div>

      </section>

      {/* Model metrics */}

      {metrics && (
        <section className="mb-6">

          <h2 className="font-bold mb-3">
            Загварын үнэлгээ
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">

            {[
              {
                name: "Accuracy",
                value: metrics.accuracy,
              },
              {
                name: "Precision",
                value: metrics.precision,
              },
              {
                name: "Recall",
                value: metrics.recall,
              },
              {
                name: "F1 Score",
                value: metrics.f1_score,
              },
              {
                name: "ROC AUC",
                value: metrics.roc_auc,
              },
            ].map((item) => (
              <div
                key={item.name}
                className="bg-white rounded-2xl p-4"
              >

                <p className="text-xs text-gray-500">
                  {item.name}
                </p>

                <p className="text-2xl font-bold mt-2">
                  {(item.value * 100).toFixed(2)}%
                </p>

                <div className="h-2 bg-gray-100 rounded-full mt-3 overflow-hidden">

                  <div
                    className="h-full bg-[#a8b5a2] rounded-full"
                    style={{
                      width: `${item.value * 100}%`,
                    }}
                  />

                </div>

              </div>
            ))}

            <div className="bg-white rounded-2xl p-4">

              <p className="text-xs text-gray-500">
                Test samples
              </p>

              <p className="text-2xl font-bold mt-2">
                {metrics.test_samples.toLocaleString()}
              </p>

            </div>

          </div>

        </section>
      )}

      {/* Product search */}

      <section className="bg-white rounded-3xl p-5 mb-6">

        <h2 className="font-bold mb-2">
          ML загвар турших
        </h2>

        <p className="text-sm text-gray-500 mb-4">
          Instacart dataset-ээс бүтээгдэхүүн сонгоно.
          Англи нэрээр хайгаарай.
        </p>

        <form
          className="flex gap-2 mb-4"
          onSubmit={(e) => {
            e.preventDefault();
            searchProducts();
          }}
        >

          <input
            className="auth-input flex-1 min-w-0"
            placeholder="Milk, apple, bread..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <button
            type="submit"
            disabled={searching}
            className="bg-[#293d34] text-white rounded-xl px-4"
          >
            {searching ? (
              <Loader2
                size={20}
                className="animate-spin"
              />
            ) : (
              <Search size={20} />
            )}
          </button>

        </form>

        <div className="max-h-72 overflow-y-auto space-y-2">

          {products.length === 0 && (
            <p className="text-sm text-gray-500 p-3">
              Бүтээгдэхүүн олдсонгүй.
            </p>
          )}

          {products.map((product) => (
            <button
              key={product.product_id}
              onClick={() => {
                setSelected(product);
                setAnalysis(null);
              }}
              className={`w-full text-left rounded-xl p-3 flex gap-3 items-center ${
                selected?.product_id ===
                product.product_id
                  ? "bg-[#e8ece3] border border-[#293d34]"
                  : "bg-[#f8f5ee]"
              }`}
            >

              <Package
                size={20}
                className="shrink-0"
              />

              <div>

                <p className="text-sm font-medium">
                  {product.product_name}
                </p>

                <p className="text-xs text-gray-500 mt-1">
                  {product.department} · ID:{" "}
                  {product.product_id}
                </p>

              </div>

            </button>
          ))}

        </div>

        {selected && (
          <div className="bg-[#e8ece3] rounded-xl p-4 mt-5">

            <p className="text-xs font-bold">
              СОНГОСОН БҮТЭЭГДЭХҮҮН
            </p>

            <p className="font-medium mt-2">
              {selected.product_name}
            </p>

          </div>
        )}

        <label className="block text-sm mt-5">

          Захиалгын дарааллын дугаар

          <input
            type="number"
            min={3}
            max={100}
            className="auth-input mt-2"
            value={orderNumber}
            onChange={(e) => {
              setOrderNumber(Number(e.target.value));
              setAnalysis(null);
            }}
          />

        </label>

        <p className="text-xs text-gray-500 mt-2">
          Dataset дахь хэрэглэгчийн захиалгын
          дарааллыг төлөөлөх туршилтын утга.
        </p>

        <button
          disabled={!selected || loading}
          onClick={analyzeProduct}
          className="primary-button mt-5 flex items-center justify-center gap-2 disabled:opacity-50"
        >

          {loading ? (
            <Loader2
              size={20}
              className="animate-spin"
            />
          ) : (
            <Brain size={20} />
          )}

          {loading
            ? "Шинжилж байна..."
            : "ML шинжилгээ хийх"}

        </button>

      </section>

      {/* Analysis result */}

      {analysis && (
        <section className="bg-white rounded-3xl p-6 mb-6">

          <p className="text-xs font-bold text-[#b28a4d]">
            MACHINE LEARNING RESULT
          </p>

          <h2 className="font-bold text-lg mt-3">
            {analysis.product.product_name}
          </h2>

          <div className="text-center py-8">

            <p className="text-5xl font-bold text-[#293d34]">
              {analysis.result.percentage}%
            </p>

            <p className="text-sm text-gray-500 mt-3">
              Давтан худалдан авалтын ангиллын
              магадлалын үнэлгээ
            </p>

            <div className="h-4 bg-gray-100 rounded-full mt-5 overflow-hidden">

              <div
                className="h-full bg-[#a8b5a2] rounded-full transition-all"
                style={{
                  width: `${analysis.result.percentage}%`,
                }}
              />

            </div>

          </div>

          <div className="bg-[#e8ece3] rounded-xl p-4 space-y-3">

            <p className="text-sm">
              Ангилал:{" "}
              <strong>
                {analysis.result.label}
              </strong>
            </p>

            <p className="text-sm">
              Model: {analysis.result.model}
            </p>

            <p className="text-sm">
              Product ID:{" "}
              {analysis.product.product_id}
            </p>

            <p className="text-sm">
              Department:{" "}
              {analysis.product.department}
            </p>

            <p className="text-sm">
              Order number:{" "}
              {analysis.order_number}
            </p>

          </div>

        </section>
      )}

      {/* Limitations */}

      <section className="bg-[#e8ece3] rounded-2xl p-4 flex gap-3">

        <Info size={22} className="shrink-0" />

        <div>

          <h3 className="font-bold text-sm">
            Загварын хязгаарлалт
          </h3>

          <p className="text-xs text-gray-600 mt-2 leading-relaxed">
            Энэхүү загвар нь Instacart өгөгдөл дээр
            давтан худалдан авалтыг ангилдаг.
            Монгол өрхийн ирээдүйн худалдан авалт
            болон бүтээгдэхүүн дуусах хугацааг
            шууд таамаглахгүй. Үр дүн нь
            туршилтын шинжилгээ бөгөөд бодит
            худалдан авалтыг автоматаар хийхгүй.
          </p>

        </div>

      </section>

      <BottomNav />

    </main>
  );
}