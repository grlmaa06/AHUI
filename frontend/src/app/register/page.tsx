"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/Logo";
import api from "@/lib/api";
import { toast } from "sonner";

export default function Register() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post("/users/register", {
        name,
        email,
        password,
      });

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

      toast.success("Амжилттай бүртгүүллээ!");
      router.push("/onboarding");

    } catch {
      toast.error("Бүртгүүлэхэд алдаа гарлаа. Мэдээллээ шалгана уу.");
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
          Тавтай морил
        </h1>

        <p className="text-gray-500 mt-2 mb-6">
          Ухаалаг ахуйгаа өнөөдрөөс эхлүүлээрэй.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm">
            Таны нэр
            <input
              className="auth-input mt-2"
              placeholder="Нэр"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>

          <label className="block text-sm">
            И-мэйл хаяг
            <input
              className="auth-input mt-2"
              type="email"
              placeholder="example@gmail.com"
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
              placeholder="Хамгийн багадаа 8 тэмдэгт"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <button
            className="primary-button mt-2"
            disabled={loading}
          >
            {loading ? "Түр хүлээнэ үү..." : "Бүртгүүлэх"}
          </button>
        </form>

        <p className="text-center text-sm mt-6 text-gray-500">
          Бүртгэлтэй юу?{" "}
          <Link href="/login" className="font-bold text-[#293d34]">
            Нэвтрэх
          </Link>
        </p>
      </div>
    </main>
  );
}