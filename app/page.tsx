"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import PMMayorsFloater from "@/components/PMMayorsFloater";

type Status = "idle" | "running" | "paused";

interface TimerState {
  peopleCount: number | "";
  hourlyRate: number | "";
  elapsedSeconds: number;
  status: Status;
  lastStartTimestamp: number | null;
}

const STORAGE_KEY = "meeting-cost-timer-state";

const initialState: TimerState = {
  peopleCount: "",
  hourlyRate: "",
  elapsedSeconds: 0,
  status: "idle",
  lastStartTimestamp: null,
};

function formatTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.floor(totalSeconds % 60);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

function formatCost(cost: number): string {
  return `NT$ ${cost.toLocaleString("zh-TW", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function calcCost(elapsedSeconds: number, hourlyRate: number, peopleCount: number): number {
  return (elapsedSeconds / 3600) * hourlyRate * peopleCount;
}

export default function Home() {
  const [state, setState] = useState<TimerState>(initialState);
  const [hydrated, setHydrated] = useState(false);
  const [displaySeconds, setDisplaySeconds] = useState(0);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Hydrate from localStorage on mount ──
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved: TimerState = JSON.parse(raw);
        if (saved.status === "running" && saved.lastStartTimestamp) {
          const extra = Math.floor((Date.now() - saved.lastStartTimestamp) / 1000);
          setState(saved);
          setDisplaySeconds(saved.elapsedSeconds + extra);
        } else if (saved.status === "paused") {
          setState(saved);
          setDisplaySeconds(saved.elapsedSeconds);
        } else {
          setState(initialState);
          setDisplaySeconds(0);
        }
      }
    } catch {
      // corrupted storage — fall back to clean state
      setState(initialState);
    } finally {
      setHydrated(true);
    }
  }, []);

  // ── Persist to localStorage whenever state changes (after hydration) ──
  useEffect(() => {
    if (!hydrated) return;
    if (state.status === "idle") {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }, [state, hydrated]);

  // ── Tick every second while running ──
  useEffect(() => {
    if (state.status === "running") {
      tickRef.current = setInterval(() => {
        setDisplaySeconds((prev) => prev + 1);
      }, 1000);
    } else if (tickRef.current) {
      clearInterval(tickRef.current);
      tickRef.current = null;
    }
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [state.status]);

  const canStart =
    state.peopleCount !== "" &&
    Number(state.peopleCount) >= 1 &&
    state.hourlyRate !== "" &&
    Number(state.hourlyRate) >= 0;

  const handleStart = useCallback(() => {
    if (!canStart) return;
    setState((prev) => ({
      ...prev,
      status: "running",
      lastStartTimestamp: Date.now(),
      elapsedSeconds: displaySeconds,
    }));
  }, [canStart, displaySeconds]);

  const handlePause = useCallback(() => {
    setState((prev) => ({
      ...prev,
      status: "paused",
      elapsedSeconds: displaySeconds,
      lastStartTimestamp: null,
    }));
  }, [displaySeconds]);

  const handleEnd = useCallback(() => {
    setState(initialState);
    setDisplaySeconds(0);
  }, []);

  const peopleNum = Number(state.peopleCount) || 0;
  const rateNum = Number(state.hourlyRate) || 0;
  const cost = calcCost(displaySeconds, rateNum, peopleNum);
  const fieldsLocked = state.status !== "idle";

  if (!hydrated) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="mono" style={{ color: "var(--text-dim)", letterSpacing: 3 }}>
          LOADING...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden">
      {/* Ambient glow orbs */}
      <div
        style={{
          position: "absolute",
          top: "10%",
          left: "8%",
          width: 280,
          height: 280,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(0,200,255,0.07) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "10%",
          right: "6%",
          width: 240,
          height: 240,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(0,230,118,0.06) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <div style={{ width: "100%", maxWidth: 480 }} className="relative">
        {/* Title */}
        <div className="text-center" style={{ marginBottom: 28 }}>
          <h1
            className="bebas glow-blue"
            style={{ fontSize: "clamp(1.8rem, 6vw, 2.5rem)", letterSpacing: 6, color: "var(--text)" }}
          >
            會議成本計時器
          </h1>
          <p className="mono" style={{ fontSize: "0.65rem", letterSpacing: 3, color: "var(--text-dim)", marginTop: 6 }}>
            MEETING COST TIMER
          </p>
        </div>

        {/* Status indicator */}
        <div className="flex items-center justify-center" style={{ gap: 8, marginBottom: 20 }}>
          <span className={`status-dot ${state.status}`} />
          <span className="mono" style={{ fontSize: "0.7rem", letterSpacing: 2, color: "var(--text-dim)" }}>
            {state.status === "running" ? "會議進行中" : state.status === "paused" ? "已暫停" : "尚未開始"}
          </span>
        </div>

        {/* Main display card */}
        <div className="neon-card" style={{ padding: "32px 24px", textAlign: "center", marginBottom: 24 }}>
          <p className="mono" style={{ fontSize: "0.65rem", letterSpacing: 3, color: "var(--text-dim)", marginBottom: 8 }}>
            累積成本 · ACCUMULATED COST
          </p>
          <p
            className={`bebas ${state.status === "running" ? "cost-running glow-green" : "glow-green"}`}
            style={{
              fontSize: "clamp(2.4rem, 12vw, 4rem)",
              color: "var(--neon-green)",
              lineHeight: 1.1,
              wordBreak: "break-word",
            }}
          >
            {formatCost(cost)}
          </p>

          <div className="divider-neon" style={{ margin: "20px 0" }} />

          <p className="mono" style={{ fontSize: "0.65rem", letterSpacing: 3, color: "var(--text-dim)", marginBottom: 8 }}>
            累積時間 · ELAPSED TIME
          </p>
          <p className="bebas" style={{ fontSize: "clamp(1.8rem, 7vw, 2.6rem)", color: "var(--neon-blue)", letterSpacing: 2 }}>
            {formatTime(displaySeconds)}
          </p>
        </div>

        {/* Setup card */}
        <div className="neon-card" style={{ padding: "24px", marginBottom: 24 }}>
          <div className="flex flex-col" style={{ gap: 16 }}>
            <div>
              <label className="mono" style={{ fontSize: "0.65rem", letterSpacing: 2, color: "var(--text-dim)", display: "block", marginBottom: 6 }}>
                參與人數 · PEOPLE
              </label>
              <input
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                className="input-neon"
                placeholder="例如 5"
                value={state.peopleCount}
                disabled={fieldsLocked}
                onChange={(e) => {
                  const v = e.target.value;
                  setState((prev) => ({
                    ...prev,
                    peopleCount: v === "" ? "" : Math.max(1, Number(v)),
                  }));
                }}
                style={fieldsLocked ? { opacity: 0.5, cursor: "not-allowed" } : undefined}
              />
            </div>
            <div>
              <label className="mono" style={{ fontSize: "0.65rem", letterSpacing: 2, color: "var(--text-dim)", display: "block", marginBottom: 6 }}>
                平均時薪 · HOURLY RATE (NT$)
              </label>
              <input
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                className="input-neon"
                placeholder="例如 800"
                value={state.hourlyRate}
                disabled={fieldsLocked}
                onChange={(e) => {
                  const v = e.target.value;
                  setState((prev) => ({
                    ...prev,
                    hourlyRate: v === "" ? "" : Math.max(0, Number(v)),
                  }));
                }}
                style={fieldsLocked ? { opacity: 0.5, cursor: "not-allowed" } : undefined}
              />
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center" style={{ gap: 14, flexWrap: "wrap" }}>
          {state.status !== "running" ? (
            <button
              className="btn-neon btn-neon-green"
              disabled={!canStart}
              onClick={handleStart}
              style={!canStart ? { opacity: 0.35, cursor: "not-allowed" } : undefined}
            >
              {state.status === "paused" ? "▶ 繼續" : "▶ 開始"}
            </button>
          ) : (
            <button className="btn-neon" onClick={handlePause}>
              ❙❙ 暫停
            </button>
          )}
          <button
            className="btn-neon btn-neon-pink"
            onClick={handleEnd}
            disabled={state.status === "idle"}
            style={state.status === "idle" ? { opacity: 0.35, cursor: "not-allowed" } : undefined}
          >
            ■ 結束
          </button>
        </div>

        <p className="mono text-center" style={{ fontSize: "0.6rem", letterSpacing: 1, color: "var(--text-dim)", marginTop: 24, opacity: 0.7 }}>
          成本 = (累積秒數 ÷ 3600) × 時薪 × 人數
        </p>
      </div>

      <PMMayorsFloater />
    </main>
  );
}
