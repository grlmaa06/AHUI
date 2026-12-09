import Image from "next/image";

export default function Logo() {
  return (
    <div className="flex items-center justify-center">
      <Image
        src="/logo.png"
        alt="AHUI"
        width={140}
        height={140}
        className="rounded-3xl object-contain"
        priority
      />
    </div>
  );
}