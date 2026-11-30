"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Cue = "start" | "submit" | "reveal" | "next";

/** One user-unlocked audio context for the entire game, including async reveals. */
export function useGameAudio() {
  const context = useRef<AudioContext | null>(null);
  const master = useRef<GainNode | null>(null);
  const enabledRef = useRef(true);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    try {
      enabledRef.current = localStorage.getItem("techillion-sound") !== "off";
    } catch { /* Storage can be unavailable in private browsing. */ }
    setEnabled(enabledRef.current);
    return () => {
      void context.current?.close().catch(() => {});
      context.current = null;
      master.current = null;
    };
  }, []);

  const play = useCallback((cue: Cue, tier = 0) => {
    if (!enabledRef.current) return;
    try {
      const Audio = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Audio) return;
      if (!context.current) {
        context.current = new Audio();
        master.current = context.current.createGain();
        master.current.gain.value = 0.06;
        master.current.connect(context.current.destination);
      }
      const audio = context.current;
      const output = master.current!;
      if (audio.state === "suspended") void audio.resume().catch(() => {});
      const base = 196 * 2 ** (tier / 6);
      const notes = cue === "start" ? [440, 330, 220, 110]
        : cue === "submit" ? [440, 660]
        : cue === "next" ? [330, 220, 165]
        : tier === 0 ? [196, 147]
        : [base, base * 1.25, base * 1.5, base * 2];
      const delay = 0;
      notes.forEach((frequency, index) => {
        const oscillator = audio.createOscillator();
        const envelope = audio.createGain();
        const at = audio.currentTime + delay + index * 0.085;
        const duration = index === notes.length - 1 ? 0.24 : 0.1;
        oscillator.type = cue === "reveal" ? "triangle" : "square";
        oscillator.frequency.setValueAtTime(frequency, at);
        envelope.gain.setValueAtTime(0, at);
        envelope.gain.linearRampToValueAtTime(0.65, at + 0.008);
        envelope.gain.exponentialRampToValueAtTime(0.001, at + duration);
        oscillator.connect(envelope).connect(output);
        oscillator.start(at);
        oscillator.stop(at + duration + 0.02);
        oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
      });
    } catch { /* Blocked audio must never interrupt gameplay. */ }
  }, []);

  const toggle = useCallback(() => {
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);
    if (master.current && context.current) {
      master.current.gain.setValueAtTime(next ? 0.06 : 0, context.current.currentTime);
    }
    try { localStorage.setItem("techillion-sound", next ? "on" : "off"); } catch {}
    if (next) play("submit");
  }, [play]);

  return { enabled, toggle, play };
}
