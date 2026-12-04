import Link from "next/link";
import Logo from "@/components/Logo";
import { Sparkles, House, Wallet, Bell } from "lucide-react";

export default function Home() {
  return (
    <main className="auth-page">
      <div className="w-full max-w-md text-center">

        <div className="mb-6 flex justify-center">
          <Logo />
        </div>

        <div className="inline-flex items-center gap-2
                        rounded-full bg-[#e8ece3] px-4 py-2
                        text-sm mb-6">
          <Sparkles size={16} />
          AI-powered smart living
        </div>

        <h1 className="text-3xl font-bold leading-tight">
          Таны ахуйн
          <br />
          ухаалаг туслах
        </h1>

        <p className="mt-4 text-gray-500 leading-relaxed">
          Өрхийн хэрэглээ, худалдан авалт,
          төсвөө нэг дор ухаалгаар удирдаарай.
        </p>

        <div className="grid grid-cols-3 gap-3 my-8">
          {[
            { icon: House, name: "Өрхийн нөөц" },
            { icon: Wallet, name: "Төсөв" },
            { icon: Bell, name: "Сануулга" },
          ].map(({ icon: Icon, name }) => (
            <div
              key={name}
              className="bg-white rounded-2xl p-4
                         flex flex-col items-center gap-3"
            >
              <Icon size={25} />
              <span className="text-xs">{name}</span>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <Link href="/register"
                className="primary-button block">
            Эхлэх
          </Link>

          <Link href="/login"
                className="secondary-button block">
            Нэвтрэх
          </Link>
        </div>

        <p className="mt-8 text-xs text-gray-400">
          Smart living. Simple everyday.
        </p>

      </div>
    </main>
  );
}