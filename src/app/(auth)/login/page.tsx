"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { mockUsersList, type MockUserProfile } from "@/data/mock-users";
import { ROLE_LABEL, ROLE_COLOR } from "@/lib/permissions";
import { cn } from "@/lib/utils";

function UserCard({
  profile,
  selected,
  onSelect,
}: {
  profile: MockUserProfile;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-all",
        selected
          ? "border-[#44C8F5]/50 bg-[#44C8F5]/5 ring-1 ring-[#44C8F5]/30"
          : "border-[#28282C] bg-[#202022] hover:border-[#3D3D40] hover:bg-[#28282C]"
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold",
          selected ? "bg-[#44C8F5] text-[#0C0C0E]" : "bg-[#28282C] text-[#B0B0CC]"
        )}
      >
        {profile.initials}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-[13px] font-semibold text-[#F0F0F5]">{profile.name}</p>
          <span className={cn("text-[10px] font-semibold uppercase tracking-wide", ROLE_COLOR[profile.role])}>
            {ROLE_LABEL[profile.role]}
          </span>
        </div>
        <p className="text-[11px] text-[#555566]">{profile.email}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="text-[10px] text-[#3D3D40] font-medium">{profile.scopeLabel}</span>
          <span className="text-[10px] text-[#3D3D40]">·</span>
          <span className="text-[10px] text-[#8888AA]">{profile.description}</span>
        </div>
      </div>

      {/* Radio indicator */}
      <div
        className={cn(
          "h-4 w-4 shrink-0 rounded-full border-2 transition-all",
          selected ? "border-[#44C8F5] bg-[#44C8F5]" : "border-[#28282C]"
        )}
      />
    </button>
  );
}

export default function LoginPage() {
  const user = useAuthStore((s) => s.user);
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const loginAs = useAuthStore((s) => s.loginAs);
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (hasHydrated && user) {
      router.replace("/dashboard");
    }
  }, [hasHydrated, user, router]);

  if (!hasHydrated) return null;

  function handleLogin() {
    if (!selected) return;
    loginAs(selected);
    router.replace("/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0C0C0E] p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="mb-8 text-center">
          <span
            style={{ fontFamily: "var(--font-bebas)" }}
            className="text-5xl tracking-widest text-[#44C8F5]"
          >
            SHAPE
          </span>
          <p className="mt-1 text-sm text-[#555566]">Backoffice</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-[#28282C] bg-[#1C1C1F] p-6">
          <h1 className="mb-1 text-xl font-semibold text-[#F0F0F5]">Ingresar a Shape</h1>
          <p className="mb-5 text-sm text-[#8888AA]">Seleccioná una cuenta para continuar</p>

          <div className="mb-5 flex flex-col gap-2.5">
            {mockUsersList.map((profile) => (
              <UserCard
                key={profile.id}
                profile={profile}
                selected={selected === profile.key}
                onSelect={() => setSelected(profile.key)}
              />
            ))}
          </div>

          <button
            onClick={handleLogin}
            disabled={!selected}
            className={cn(
              "flex h-10 w-full items-center justify-center rounded-xl text-sm font-semibold transition-colors",
              selected
                ? "cursor-pointer bg-[#44C8F5] text-[#0C0C0E] hover:bg-[#44C8F5]/90"
                : "cursor-not-allowed bg-[#202022] text-[#555566]"
            )}
          >
            Ingresar
          </button>
        </div>

        <p className="mt-4 text-center text-xs text-[#555566]">
          Entorno demo — Sin datos reales · Shape v0.1.0
        </p>
      </div>
    </div>
  );
}
