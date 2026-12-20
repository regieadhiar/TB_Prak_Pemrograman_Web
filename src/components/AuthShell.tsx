"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Brand } from "@/components/ui";
import { cn } from "@/lib/utils";

type AuthStats = {
  questions: number;
  contributors: number;
  courses: number;
};

function CheckIcon() {
  return (
    <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-white/12">
      <svg aria-hidden="true" viewBox="0 0 12 12" fill="none" className="h-3 w-3 text-[#A5F3FC]">
        <path d="M2.5 6.2l2.2 2.2 4.8-4.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function AuthShell({ stats, children }: { stats: AuthStats; children: ReactNode }) {
  const pathname = usePathname();
  const isRegister = pathname === "/register";

  const headline = isRegister ? "Mulai dari pertanyaan pertama." : "Diskusi kuliah yang tidak tenggelam.";
  const mobileSub = isRegister ? "Daftar dengan email kampus, gratis." : "Masuk untuk bertanya dan menjawab.";
  const description = isRegister
    ? "Daftar dengan email kampus, lalu bertanya, menjawab, dan memberi upvote. Semua diskusi tersimpan rapi per mata kuliah."
    : "Setiap pertanyaan tersimpan, berlabel mata kuliah, dan mudah dicari kembali. Jawaban terbaik selalu di urutan atas.";
  const bullets = isRegister
    ? ["Gratis untuk mahasiswa", "Reputasi dari upvote & jawaban diterima", "Akses panel moderasi untuk admin"]
    : ["Pertanyaan tersimpan, berlabel, dan bisa dicari", "Jawaban terbaik lewat upvote komunitas", "Tandai satu jawaban sebagai diterima"];

  return (
    <div className="flex min-h-screen flex-col bg-card lg:flex-row">
      <aside className="relative hidden w-[760px] shrink-0 overflow-hidden bg-[linear-gradient(143.42deg,#1E1B4B_0%,#3730A3_55%,#4F46E5_100%)] px-[72px] py-16 text-white lg:flex lg:flex-col">
        <div aria-hidden="true" className="pointer-events-none absolute -top-[190px] left-[300px] h-[360px] w-[360px] rounded-full bg-[#22D3EE]/8" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-[140px] top-[700px] h-[460px] w-[460px] rounded-full bg-[#A78BFA]/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -top-[60px] left-[320px] h-[300px] w-[300px] rounded-full border-[1.5px] border-white/12" />

        <Brand variant="auth" light className="relative self-start" />

        <div className="relative mt-[150px] max-w-[560px]">
          <h1 className="text-[42px] leading-[50px] font-bold tracking-[-1.2px] text-white">{headline}</h1>
          <p className="mt-6 max-w-[500px] text-[15px] leading-[23px] text-[#C7D2FE]">{description}</p>

          <ul className="mt-9 space-y-[20px]">
            {bullets.map((item) => (
              <li key={item} className="flex items-center gap-3 text-[13.5px] leading-5 text-[#E0E7FF]">
                <CheckIcon />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mt-auto flex gap-12 pt-16">
          <div className="min-w-[130px]">
            <p className="text-[26px] font-bold tracking-[-0.5px] text-white">{stats.questions}</p>
            <p className="mt-1.5 text-[11.5px] text-[#A5B4FC]">pertanyaan</p>
          </div>
          <div className="min-w-[130px]">
            <p className="text-[26px] font-bold tracking-[-0.5px] text-white">{stats.contributors}</p>
            <p className="mt-1.5 text-[11.5px] text-[#A5B4FC]">kontributor</p>
          </div>
          <div className="min-w-[130px]">
            <p className="text-[26px] font-bold tracking-[-0.5px] text-white">{stats.courses}</p>
            <p className="mt-1.5 text-[11.5px] text-[#A5B4FC]">mata kuliah</p>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col bg-card">
        <div
          className={cn(
            "relative shrink-0 overflow-hidden bg-[linear-gradient(143.42deg,#1E1B4B_0%,#3730A3_55%,#4F46E5_100%)] px-6 text-white lg:hidden",
            isRegister ? "pt-7 pb-8" : "pt-8 pb-10"
          )}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-[70px] size-[260px] rounded-full bg-[#22D3EE]/8"
          />
          <Brand variant="auth" light className="relative" />
          <div className={cn("relative max-w-[330px]", isRegister ? "mt-[70px]" : "mt-[86px]")}>
            <h1
              className={cn(
                "font-bold text-white",
                isRegister
                  ? "text-[24px] leading-[30px] tracking-[-0.5px]"
                  : "text-[26px] leading-[33px] tracking-[-0.6px]"
              )}
            >
              {headline}
            </h1>
            <p
              className={cn(
                "mt-3 leading-[18px] text-[#C7D2FE]",
                isRegister ? "text-[12px]" : "text-[12.5px]"
              )}
            >
              {mobileSub}
            </p>
          </div>
        </div>

        <div className="flex flex-1 flex-col items-center px-6 pt-8 pb-10 sm:px-8 lg:justify-center lg:px-8 lg:py-10">
          <div className="w-full max-w-[440px]">{children}</div>
        </div>
      </div>
    </div>
  );
}
