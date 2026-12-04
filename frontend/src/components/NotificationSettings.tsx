"use client";

import { useEffect, useState } from "react";

import {
  Bell,
  BellOff,
  Loader2,
  Send,
} from "lucide-react";

import api from "@/lib/api";
import { toast } from "sonner";

function convertPublicKey(base64String: string) {
  const padding = "=".repeat(
    (4 - (base64String.length % 4)) % 4
  );

  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const raw = window.atob(base64);

  return Uint8Array.from(
    raw,
    (character) => character.charCodeAt(0)
  );
}

export default function NotificationSettings() {
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    async function initialize() {
      const available =
        "serviceWorker" in navigator &&
        "PushManager" in window &&
        "Notification" in window;

      setSupported(available);

      if (!available) {
        setLoading(false);
        return;
      }

      try {
        const registration =
          await navigator.serviceWorker.getRegistration();

        const subscription =
          await registration?.pushManager.getSubscription();

        setEnabled(
          !!subscription &&
          Notification.permission === "granted"
        );
      } catch {
        toast.error("Мэдэгдлийн тохиргоо шалгаж чадсангүй");
      } finally {
        setLoading(false);
      }
    }

    initialize();
  }, []);

  async function enableNotifications() {
    if (busy) return;

    setBusy(true);

    try {
      const permission =
        await Notification.requestPermission();

      if (permission !== "granted") {
        toast.error("Мэдэгдлийн зөвшөөрөл олгогдоогүй");
        return;
      }

      await navigator.serviceWorker.register("/sw.js");

      const registration =
        await navigator.serviceWorker.ready;

      const response = await api.get(
        "/notifications/public-key"
      );

      const publicKey = convertPublicKey(
        response.data.public_key
      );

      let subscription =
        await registration.pushManager.getSubscription();

      if (!subscription) {
        subscription =
          await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: publicKey,
          });
      }

      await api.post(
        "/notifications/subscribe",
        subscription.toJSON()
      );

      setEnabled(true);

      toast.success("Мэдэгдэл амжилттай аслаа");
    } catch (error) {
      console.error(error);
      toast.error("Мэдэгдэл асаахад алдаа гарлаа");
    } finally {
      setBusy(false);
    }
  }

  async function disableNotifications() {
    if (busy) return;

    setBusy(true);

    try {
      const registration =
        await navigator.serviceWorker.getRegistration();

      const subscription =
        await registration?.pushManager.getSubscription();

      if (subscription) {
        await api.post(
          "/notifications/unsubscribe",
          {
            endpoint: subscription.endpoint,
          }
        );

        await subscription.unsubscribe();
      }

      setEnabled(false);

      toast.success("Мэдэгдэл унтарлаа");
    } catch {
      toast.error("Мэдэгдэл унтраахад алдаа гарлаа");
    } finally {
      setBusy(false);
    }
  }

  async function sendTest() {
    if (busy) return;

    setBusy(true);

    try {
      await api.post("/notifications/test");

      toast.success("Туршилтын мэдэгдэл илгээгдлээ");
    } catch {
      toast.error("Мэдэгдэл илгээж чадсангүй");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="bg-white rounded-3xl p-5 mb-6">

      <div className="flex items-center gap-3">

        <div className="bg-[#e8ece3] rounded-xl p-3">
          {enabled ? (
            <Bell size={24} />
          ) : (
            <BellOff size={24} />
          )}
        </div>

        <div className="flex-1">

          <h2 className="font-bold">
            Мэдэгдлийн тохиргоо
          </h2>

          <p className="text-xs text-gray-500 mt-1">
            Өрхийн нөөцийн сануулга
          </p>

        </div>

        {loading ? (
          <Loader2
            size={20}
            className="animate-spin"
          />
        ) : (
          <button
            role="switch"
            aria-label="Мэдэгдэл"
            aria-checked={enabled}
            disabled={!supported || busy}
            onClick={
              enabled
                ? disableNotifications
                : enableNotifications
            }
            className={`relative w-12 h-7 rounded-full transition-colors disabled:opacity-50 ${
              enabled
                ? "bg-[#293d34]"
                : "bg-gray-300"
            }`}
          >
            <span
              className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                enabled
                  ? "translate-x-5"
                  : "translate-x-0"
              }`}
            />
          </button>
        )}

      </div>

      {!loading && !supported && (
        <div className="bg-amber-50 text-amber-700 rounded-xl p-4 mt-4 text-sm">
          Таны browser push notification дэмжихгүй
          байна. Chrome ашиглах эсвэл iPhone дээр
          AHUI-г Home Screen-д суулгана уу.
        </div>
      )}

      <div className="bg-[#f8f5ee] rounded-xl p-4 mt-5">

        <p className="text-sm font-medium">
          Нөөцийн ухаалаг сануулга
        </p>

        <p className="text-xs text-gray-500 mt-2">
          Бүтээгдэхүүний нөөц багасах болон
          дуусах үед мэдэгдэл авах тохиргоо.
        </p>

        <p className="text-xs mt-3 font-bold">
          Төлөв: {enabled ? "Идэвхтэй" : "Идэвхгүй"}
        </p>

      </div>

      {enabled && (
        <button
          disabled={busy}
          onClick={sendTest}
          className="secondary-button mt-4 flex items-center justify-center gap-2"
        >
          {busy ? (
            <Loader2
              size={18}
              className="animate-spin"
            />
          ) : (
            <Send size={18} />
          )}

          Туршилтын мэдэгдэл илгээх
        </button>
      )}

      <p className="text-xs text-gray-400 mt-4">
        Мэдэгдлийн зөвшөөрөл төхөөрөмж бүрд тусдаа байна.
      </p>

    </section>
  );
}