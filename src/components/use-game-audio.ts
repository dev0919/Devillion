"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Cue = "start" | "submit" | "reject" | "reveal" | "next" | "tick";

type AudioWindow = Window & typeof globalThis & {
  webkitAudioContext?: typeof AudioContext;
};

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

    const onVisibilityChange = () => {
      const audio = context.current;
      if (!audio) return;
      if (document.hidden && audio.state === "running") void audio.suspend().catch(() => {});
      if (!document.hidden && enabledRef.current && audio.state === "suspended") void audio.resume().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      void context.current?.close().catch(() => {});
      context.current = null;
      master.current = null;
    };
  }, []);

  const play = useCallback((cue: Cue, tier = 0) => {
    if (!enabledRef.current || document.hidden) return;
    try {
      const Audio = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
      if (!Audio) return;
      if (!context.current) {
        context.current = new Audio();
        master.current = context.current.createGain();
        master.current.gain.value = 0.34;
        master.current.connect(context.current.destination);
      }
      const audio = context.current;
      const output = master.current!;
      if (audio.state === "suspended") void audio.resume().catch(() => {});
      const now = audio.currentTime;

      const tone = (from: number, duration: number, options: {
        to?: number;
        delay?: number;
        volume?: number;
        type?: OscillatorType;
        lowpass?: number;
        highpass?: number;
      } = {}) => {
        const at = now + (options.delay ?? 0);
        const oscillator = audio.createOscillator();
        const envelope = audio.createGain();
        const attack = 0.004;
        oscillator.type = options.type ?? "sine";
        oscillator.frequency.setValueAtTime(from, at);
        if (options.to) oscillator.frequency.exponentialRampToValueAtTime(options.to, at + duration);
        envelope.gain.setValueAtTime(0, at);
        envelope.gain.linearRampToValueAtTime(options.volume ?? 0.16, at + attack);
        envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration + attack);
        let outputNode: AudioNode = oscillator;
        if (options.lowpass) {
          const filter = audio.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(options.lowpass, at);
          outputNode.connect(filter);
          outputNode = filter;
        }
        if (options.highpass) {
          const filter = audio.createBiquadFilter();
          filter.type = "highpass";
          filter.frequency.value = options.highpass;
          outputNode.connect(filter);
          outputNode = filter;
        }
        outputNode.connect(envelope).connect(output);
        oscillator.start(at);
        oscillator.stop(at + duration + 0.03);
        oscillator.onended = () => {
          oscillator.disconnect();
          envelope.disconnect();
        };
      };

      const noise = (duration: number, options: {
        delay?: number;
        volume?: number;
        lowpass?: number;
        sweep?: number;
        highpass?: number;
      } = {}) => {
        const at = now + (options.delay ?? 0);
        const source = audio.createBufferSource();
        const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * (duration + 0.08)), audio.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
        source.buffer = buffer;
        const envelope = audio.createGain();
        envelope.gain.setValueAtTime(0, at);
        envelope.gain.linearRampToValueAtTime(options.volume ?? 0.1, at + 0.004);
        envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration + 0.01);
        let outputNode: AudioNode = source;
        if (options.lowpass || options.sweep) {
          const filter = audio.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(options.lowpass ?? 1200, at);
          if (options.sweep) filter.frequency.exponentialRampToValueAtTime(options.sweep, at + duration);
          outputNode.connect(filter);
          outputNode = filter;
        }
        if (options.highpass) {
          const filter = audio.createBiquadFilter();
          filter.type = "highpass";
          filter.frequency.value = options.highpass;
          outputNode.connect(filter);
          outputNode = filter;
        }
        outputNode.connect(envelope).connect(output);
        source.start(at);
        source.stop(at + duration + 0.06);
        source.onended = () => {
          source.disconnect();
          envelope.disconnect();
        };
      };

      if (cue === "start") {
        noise(1.1, { lowpass: 2000, sweep: 240, volume: 0.09 });
        tone(110, 1.2, { to: 48, volume: 0.2 });
        tone(784, 0.5, { type: "triangle", lowpass: 3000, volume: 0.08 });
        tone(523, 0.75, { type: "triangle", lowpass: 3000, volume: 0.08, delay: 0.22 });
      } else if (cue === "submit") {
        tone(1150, 0.16, { volume: 0.16 });
      } else if (cue === "reject") {
        noise(0.22, { lowpass: 420, volume: 0.12 });
        tone(150, 0.36, { to: 62, lowpass: 700, volume: 0.16 });
      } else if (cue === "tick") {
        tone(880, 0.07, { volume: 0.13 });
        tone(880, 0.05, { volume: 0.06, delay: 0.12 });
      } else if (cue === "next") {
        tone(1150, 0.16, { volume: 0.08 });
        tone(300, 1.3, { to: 60, volume: 0.08 });
      } else {
        if (tier <= 0) {
          tone(220, 0.7, { to: 52, volume: 0.13 });
          noise(0.5, { lowpass: 400, volume: 0.06, delay: 0.05 });
        } else if (tier === 1) {
          tone(140, 0.25, { to: 70, lowpass: 600, volume: 0.16 });
          noise(0.14, { lowpass: 500, volume: 0.05 });
        } else if (tier < 5) {
          tone(80, 0.6, { to: 45, volume: 0.18 });
          noise(0.7, { lowpass: 900, sweep: 200, volume: 0.08, delay: 0.02 });
          tone(523, 0.4, { type: "triangle", volume: 0.06, delay: 0.15 });
        } else {
          tone(60, 1.2, { to: 40, volume: 0.18 });
          [784, 988, 1175, 1568].forEach((frequency, index) => {
            tone(frequency, 0.7, { type: "triangle", lowpass: 3000, volume: 0.08, delay: index * 0.13 });
          });
          noise(1.4, { lowpass: 2500, highpass: 1200, volume: 0.025, delay: 0.3 });
        }
      }
    } catch { /* Blocked audio must never interrupt gameplay. */ }
  }, []);

  const toggle = useCallback(() => {
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);
    if (master.current && context.current) {
      master.current.gain.setTargetAtTime(next ? 0.34 : 0, context.current.currentTime, 0.02);
    }
    try { localStorage.setItem("techillion-sound", next ? "on" : "off"); } catch {}
    if (next) play("submit");
  }, [play]);

  return { enabled, toggle, play };
}
