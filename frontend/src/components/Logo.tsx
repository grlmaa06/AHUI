import Image from "next/image";

interface LogoProps {
  size?: number;
}

export default function Logo({
  size = 120,
}: LogoProps) {
  return (
    <div className="flex justify-center items-center">
      <Image
        src="/icons/logo.png"
        alt="AHUI Smart Living"
        width={size}
        height={size}
        priority
        className="rounded-[26%] shadow-lg object-contain"
      />
    </div>
  );
}