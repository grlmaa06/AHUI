"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/Logo";
import api from "@/lib/api";
import { toast } from "sonner";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post("/users/login", {
        email,
        password,
      });

      localStorage.setItem(
        "access_token",
        response.data.access_token
      );

      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      localStorage.removeItem("household_id");

      const households = await api.get("/households");

      if (households.data.length > 0) {
        localStorage.setItem(
          "household_id",
          households.data[0]._id
        );

        router.push("/dashboard");
      } else {
        router.push("/onboarding");
      }

      toast.success("Амжилттай нэвтэрлээ!");

    } catch {
      toast.error("Нэвтрэхэд алдаа гарлаа. Мэдээллээ шалгана уу.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="flex justify-center mb-6">
          <Logo />
        </div>

        <h1 className="text-2xl font-bold">
          Эргээд тавтай морил
        </h1>

        <p className="text-gray-500 mt-2 mb-6">
          Өрхийн ухаалаг туслахаа үргэлжлүүлээрэй.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm">
            И-мэйл хаяг
            <input
              className="auth-input mt-2"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="block text-sm">
            Нууц үг
            <input
              className="auth-input mt-2"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <button
            className="primary-button"
            disabled={loading}
          >
            {loading ? "Нэвтэрч байна..." : "Нэвтрэх"}
          </button>
        </form>

        <p className="text-center text-sm mt-6 text-gray-500">
          Шинэ хэрэглэгч үү?{" "}
          <Link href="/register" className="font-bold text-[#293d34]">
            Бүртгүүлэх
          </Link>
        </p>
      </div>
    </main>
  );
}