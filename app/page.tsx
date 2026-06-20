"use client";
import { useEffect, useRef, useState } from "react";
import type { ChatMsg, Step, StudentResult } from "@/types";
import TypingDots from "@/components/TypingDots";
import OtpInput from "@/components/OtpInput";
import MarksCard from "@/components/MarksCard";

const BOT = (
  <svg viewBox="0 0 24 24" fill="none" stroke="#F4A124" strokeWidth={2}>
    <rect x="4" y="8" width="16" height="11" rx="3" />
    <path d="M12 8V4M9 4h6" />
    <circle cx="9" cy="13.5" r="1.3" fill="#F4A124" stroke="none" />
    <circle cx="15" cy="13.5" r="1.3" fill="#F4A124" stroke="none" />
  </svg>
);

let idc = 0;
const uid = () => `m${idc++}`;

export default function Page() {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [typing, setTyping] = useState(false);
  const [step, setStep] = useState<Step>("intro");
  const [reg, setReg] = useState("");
  const [mobile, setMobile] = useState("");
  const [error, setError] = useState("");
  const chatRef = useRef<HTMLDivElement>(null);

  const progress = { intro: 1, reg: 1, mobile: 2, otp: 3, fetching: 4, done: 4 }[step];

  useEffect(() => {
    chatRef.current?.scrollTo({ top: 1e9, behavior: "smooth" });
  }, [messages, typing]);

  type MsgInput =
    | { from: "bot" | "me"; kind: "text"; html: string; hint?: string }
    | { from: "bot"; kind: "card"; result: StudentResult; mobileTail: string };

  const push = (m: MsgInput) =>
    setMessages((x) => [...x, { ...m, id: uid() } as ChatMsg]);
  const me = (html: string) => push({ from: "me", kind: "text", html });

  const bot = (html: string, hint?: string, delay = 850) =>
    new Promise<void>((res) => {
      setTyping(true);
      setTimeout(() => {
        setTyping(false);
        push({ from: "bot", kind: "text", html, hint });
        res();
      }, delay);
    });

  useEffect(() => {
    (async () => {
      await bot(
        "Hi! I'm <b>Phala</b> 🌼 — I'll help you check your Karnataka 2nd PUC result. It takes about a minute, and your details stay private.",
        undefined,
        700
      );
      await bot(
        "First, what's your <b>PUC registration number</b>? You'll find it on your hall ticket."
      );
      setStep("reg");
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submitReg(v: string) {
    if (v.trim().length < 6) {
      setError("Enter your full registration number.");
      return;
    }
    setReg(v.toUpperCase());
    me(v.toUpperCase());
    setError("");
    setStep("intro");
    await bot(
      "Got it. Now your <b>registered mobile number</b> — I'll send a one-time password to confirm it's you."
    );
    setStep("mobile");
  }

  async function submitMobile(v: string) {
    if (!/^[6-9]\d{9}$/.test(v)) {
      setError("Enter a valid 10-digit number.");
      return;
    }
    setMobile(v);
    me("+91 " + v);
    setError("");
    setStep("intro");
    const r = await fetch("/api/otp/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ regNo: reg, mobile: v }),
    }).then((x) => x.json());
    if (r.error) {
      await bot(r.error);
      setStep("mobile");
      return;
    }
    await bot(
      `A 6-digit code is on its way to <b>+91 ••••${v.slice(-4)}</b>. Enter it below to unlock your result.`
    );
    setStep("otp");
  }

  async function submitOtp(code: string) {
    setError("");
    const r = await fetch("/api/otp/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ regNo: reg, mobile, otp: code }),
    }).then((x) => x.json());
    if (r.error) {
      setError(r.error);
      await bot(r.error);
      return;
    }

    me("🔒 OTP entered");
    setStep("fetching");
    await bot("Verified ✓ Pulling your marks card from the board server…", undefined, 650);
    setTyping(true);
    const res = await fetch("/api/result", { method: "POST" }).then((x) => x.json());
    setTimeout(async () => {
      setTyping(false);
      if (res.error) {
        await bot(res.error);
        return;
      }
      const result = res.result as StudentResult;
      push({ from: "bot", kind: "card", result, mobileTail: mobile.slice(-4) });
      const first = result.name.split(" ")[0];
      const total = result.subjects.reduce((a, s) => a + s.marks, 0);
      const max = result.subjects.reduce((a, s) => a + s.max, 0);
      const pct = ((total / max) * 100).toFixed(2);
      await bot(
        `Congratulations, ${first}! 🎉 You've passed with <b>${pct}%</b>. Wishing you the very best for what's next.`
      );
      setStep("done");
    }, 1200);
  }

  return (
    <div className="app">
      <header className="top">
        <div className="top-row">
          <div className="seal">ಕ</div>
          <div>
            <h1 className="font-display">Karnataka PUE · Results</h1>
            <div className="kn font-kn">ಪದವಿ ಪೂರ್ವ ಶಿಕ್ಷಣ ಫಲಿತಾಂಶ ೨೦೨೬</div>
          </div>
          <div className="secure">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4}>
              <rect x="4" y="10" width="16" height="11" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            </svg>
            <b>Secure</b>
          </div>
        </div>
        <div className="progress">
          {[1, 2, 3, 4].map((n) => (
            <i key={n} className={n <= progress ? "on" : ""} />
          ))}
        </div>
      </header>

      <main className="chat" ref={chatRef}>
        {messages.map((m) =>
          m.kind === "card" ? (
            <MarksCard key={m.id} r={m.result} mobileTail={m.mobileTail} />
          ) : (
            <div key={m.id} className={`row ${m.from}`}>
              {m.from === "bot" && <div className="ava">{BOT}</div>}
              <div className="bubble">
                <span dangerouslySetInnerHTML={{ __html: m.html }} />
                {m.hint && (
                  <div
                    className="hint"
                    dangerouslySetInnerHTML={{ __html: "💡 " + m.hint }}
                  />
                )}
              </div>
            </div>
          )
        )}
        {typing && (
          <div className="row bot">
            <div className="ava">{BOT}</div>
            <div className="bubble" style={{ padding: 0 }}>
              <TypingDots />
            </div>
          </div>
        )}
      </main>

      <div className="dock">
        {step === "reg" && (
          <TextDock
            label="Registration number"
            placeholder="e.g. U2026MNG04821"
            onSend={submitReg}
            error={error}
          />
        )}
        {step === "mobile" && (
          <TextDock
            label="Mobile number"
            placeholder="10-digit number"
            prefix="+91"
            numeric
            onSend={submitMobile}
            error={error}
          />
        )}
        {step === "otp" && <OtpInput onComplete={submitOtp} />}
        {step === "done" && (
          <>
            <button
              className="btn font-display"
              onClick={() => alert("PDF download — wire up @react-pdf/renderer for production")}
            >
              Download marks card (PDF)
            </button>
            <button
              className="btn ghost font-display"
              style={{ marginTop: 9 }}
              onClick={() => location.reload()}
            >
              Check another result
            </button>
          </>
        )}
        {error && step !== "reg" && step !== "mobile" && (
          <p style={{ color: "var(--crimson)", fontSize: 12, marginTop: 8 }}>{error}</p>
        )}
      </div>
    </div>
  );
}

function TextDock({
  label,
  placeholder,
  prefix,
  numeric,
  onSend,
  error,
}: {
  label: string;
  placeholder: string;
  prefix?: string;
  numeric?: boolean;
  onSend: (v: string) => void;
  error?: string;
}) {
  const [v, setV] = useState("");
  return (
    <>
      <div className="dock-label">{label}</div>
      <div className="field">
        {prefix ? (
          <div className="pfx">
            <span>{prefix}</span>
            <input
              value={v}
              inputMode={numeric ? "numeric" : "text"}
              placeholder={placeholder}
              onChange={(e) =>
                setV(numeric ? e.target.value.replace(/\D/g, "") : e.target.value)
              }
              onKeyDown={(e) => e.key === "Enter" && onSend(v)}
              className={error ? "bad" : ""}
              maxLength={10}
            />
          </div>
        ) : (
          <input
            value={v}
            placeholder={placeholder}
            onChange={(e) => setV(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onSend(v)}
            className={error ? "bad" : ""}
            maxLength={16}
          />
        )}
        <button className="send" onClick={() => onSend(v)}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 12 14-7-5 14-3-6-6-1z" />
          </svg>
        </button>
      </div>
      {error && (
        <p style={{ color: "var(--crimson)", fontSize: 12, marginTop: 8 }}>{error}</p>
      )}
    </>
  );
}
