"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Users,
  UserPlus,
  Copy,
  Crown,
  Trash2,
  ArrowLeft,
  Loader2,
  KeyRound,
} from "lucide-react";

import api from "@/lib/api";
import BottomNav from "@/components/BottomNav";
import { toast } from "sonner";

interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function FamilyPage() {
  const router = useRouter();

  const [householdId, setHouseholdId] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [userId, setUserId] = useState("");

  const [inviteCode, setInviteCode] = useState("");
  const [joinCode, setJoinCode] = useState("");

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function loadMembers(id: string) {
    const response = await api.get("/family/members", {
      params: { household_id: id },
    });

    setMembers(response.data.members);
  }

  useEffect(() => {
    async function initialize() {
      const token = localStorage.getItem("access_token");
      const id = localStorage.getItem("household_id");
      const savedUser = localStorage.getItem("user");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        if (savedUser) {
          setUserId(JSON.parse(savedUser).id);
        }

        if (id) {
          setHouseholdId(id);
          await loadMembers(id);
        }
      } catch {
        setError(true);
        toast.error("Гишүүдийн мэдээлэл татаж чадсангүй");
      } finally {
        setLoading(false);
      }
    }

    initialize();
  }, [router]);

  const isOwner = members.some(
    (member) =>
      member.id === userId &&
      member.role === "owner"
  );

  async function createInvitation() {
    if (busy) return;

    setBusy(true);

    try {
      const response = await api.post(
        "/family/invite",
        null,
        {
          params: {
            household_id: householdId,
          },
        }
      );

      setInviteCode(response.data.code);

      toast.success("Урилгын код үүслээ");
    } catch {
      toast.error("Урилга үүсгэж чадсангүй");
    } finally {
      setBusy(false);
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(inviteCode);

      toast.success("Код хуулагдлаа");
    } catch {
      toast.error("Кодыг гараар хуулна уу");
    }
  }

  async function joinHousehold() {
    if (busy) return;

    if (!joinCode.trim()) {
      toast.error("Урилгын код оруулна уу");
      return;
    }

    setBusy(true);

    try {
      const response = await api.post(
        "/family/join",
        {
          code: joinCode.trim(),
        }
      );

      localStorage.setItem(
        "household_id",
        response.data.household_id
      );

      toast.success("Өрхөд амжилттай нэгдлээ");

      router.push("/dashboard");
    } catch {
      toast.error(
        "Урилгын код буруу эсвэл хугацаа дууссан байна"
      );
    } finally {
      setBusy(false);
    }
  }

  async function removeMember(member: Member) {
    if (busy) return;

    const confirmed = window.confirm(
      `${member.name}-ийг өрхөөс хасах уу?`
    );

    if (!confirmed) return;

    setBusy(true);

    try {
      await api.delete(
        `/family/members/${member.id}`,
        {
          params: {
            household_id: householdId,
          },
        }
      );

      await loadMembers(householdId);

      toast.success("Гишүүн хасагдлаа");
    } catch {
      toast.error("Гишүүн хасахад алдаа гарлаа");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <main className="auth-page">
        <Loader2 className="animate-spin mr-3" />
        Мэдээлэл ачаалж байна...
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-5 py-8 pb-28">

      <button
        onClick={() =>
          router.push(
            householdId ? "/settings" : "/onboarding"
          )
        }
        className="flex items-center gap-2 text-sm mb-5"
      >
        <ArrowLeft size={18} />
        Буцах
      </button>

      <header className="mb-6">

        <p className="text-xs font-bold tracking-widest text-[#b28a4d]">
          AHUI FAMILY
        </p>

        <h1 className="text-2xl font-bold mt-2">
          Миний гэр бүл
        </h1>

        <p className="text-sm text-gray-500 mt-2">
          Өрхийн хэрэглээгээ хамтдаа удирдаарай.
        </p>

      </header>

      {error && (
        <div className="bg-amber-50 rounded-xl p-4 mb-5">

          <p className="text-sm">
            Одоогийн өрхийн мэдээлэл татагдсангүй.
          </p>

          <button
            onClick={() => router.push("/onboarding")}
            className="secondary-button mt-3"
          >
            Өрх сонгох
          </button>

        </div>
      )}

      {householdId && !error && (
        <>
          <section className="bg-[#293d34] text-white rounded-3xl p-6 mb-6">

            <Users size={32} />

            <p className="text-4xl font-bold mt-4">
              {members.length}
            </p>

            <p className="text-sm text-[#c9d4c6] mt-2">
              AHUI-д холбогдсон гишүүд
            </p>

          </section>

          <section className="bg-white rounded-3xl p-5 mb-6">

            <h2 className="font-bold mb-5">
              Өрхийн гишүүд
            </h2>

            <div className="space-y-4">

              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-3"
                >

                  <div className="w-12 h-12 shrink-0 rounded-full bg-[#e8ece3] flex items-center justify-center font-bold text-lg">

                    {member.name.charAt(0).toUpperCase()}

                  </div>

                  <div className="flex-1 min-w-0">

                    <p className="font-medium">
                      {member.name}

                      {member.id === userId && (
                        <span className="text-xs text-gray-400 ml-2">
                          (Та)
                        </span>
                      )}
                    </p>

                    <p className="text-xs text-gray-500 break-all">
                      {member.email}
                    </p>

                    <p className="text-xs mt-1">
                      {member.role === "owner"
                        ? "Өрхийн эзэмшигч"
                        : "Гишүүн"}
                    </p>

                  </div>

                  {member.role === "owner" ? (
                    <Crown
                      size={21}
                      className="text-[#b28a4d]"
                    />
                  ) : isOwner ? (
                    <button
                      disabled={busy}
                      onClick={() => removeMember(member)}
                      className="text-red-400"
                      aria-label="Гишүүн хасах"
                    >
                      <Trash2 size={19} />
                    </button>
                  ) : null}

                </div>
              ))}

            </div>

          </section>
        </>
      )}

      {isOwner && (
        <section className="bg-white rounded-3xl p-5 mb-6">

          <div className="flex items-center gap-3">

            <div className="bg-[#e8ece3] rounded-xl p-3">
              <UserPlus size={24} />
            </div>

            <div>
              <h2 className="font-bold">
                Гишүүн урих
              </h2>

              <p className="text-xs text-gray-500 mt-1">
                Гэр бүлийн гишүүндээ код илгээгээрэй.
              </p>
            </div>

          </div>

          {inviteCode && (
            <div className="bg-[#f8f5ee] rounded-2xl p-4 mt-5">

              <p className="text-xs text-gray-500">
                УРИЛГЫН КОД
              </p>

              <p className="text-lg font-bold break-all mt-3">
                {inviteCode}
              </p>

              <button
                onClick={copyCode}
                className="secondary-button mt-4 flex items-center justify-center gap-2"
              >
                <Copy size={17} />
                Код хуулах
              </button>

              <p className="text-xs text-gray-500 mt-3">
                24 цагийн хүчинтэй, нэг удаа ашиглана.
              </p>

            </div>
          )}

          <button
            disabled={busy}
            onClick={createInvitation}
            className="primary-button mt-5"
          >
            {busy
              ? "Түр хүлээнэ үү..."
              : "Урилгын код үүсгэх"}
          </button>

        </section>
      )}

      <section className="bg-white rounded-3xl p-5 mb-6">

        <div className="flex items-center gap-3 mb-5">

          <div className="bg-[#e8ece3] rounded-xl p-3">
            <KeyRound size={23} />
          </div>

          <div>
            <h2 className="font-bold">
              Өрхөд нэгдэх
            </h2>

            <p className="text-xs text-gray-500 mt-1">
              Хүлээн авсан урилгын кодоо оруулна уу.
            </p>
          </div>

        </div>

        <input
          className="auth-input"
          placeholder="Урилгын код"
          value={joinCode}
          onChange={(e) => setJoinCode(e.target.value)}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
        />

        <button
          disabled={busy || !joinCode.trim()}
          onClick={joinHousehold}
          className="primary-button mt-4 disabled:opacity-50"
        >
          Өрхөд нэгдэх
        </button>

      </section>

      {householdId && <BottomNav />}

    </main>
  );
}