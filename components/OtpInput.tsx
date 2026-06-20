"use client";
import { useRef } from "react";

export default function OtpInput({ onComplete }: { onComplete: (code: string) => void }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const collect = () => refs.current.map((r) => r?.value ?? "").join("");

  return (
    <>
      <div className="dock-label">Enter OTP</div>
      <div className="otp">
        {Array.from({ length: 6 }).map((_, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="tel"
            inputMode="numeric"
            maxLength={1}
            onChange={(e) => {
              e.target.value = e.target.value.replace(/\D/g, "");
              if (e.target.value && i < 5) refs.current[i + 1]?.focus();
              const code = collect();
              if (code.length === 6) onComplete(code);
            }}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !e.currentTarget.value && i > 0)
                refs.current[i - 1]?.focus();
            }}
          />
        ))}
      </div>
    </>
  );
}
