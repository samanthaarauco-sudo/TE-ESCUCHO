/* TE ESCUCHO — Motor de voz, sonido y vibración
   Web Speech API en web/PWA; en Android/Cordova se complementa con plugins
   nativos (cordova-plugin-speech-recognition / TTS) documentados en CORDOVA.md */

interface SRResultItem { transcript: string }
interface SRResult extends ArrayLike<SRResultItem> { isFinal: boolean }
interface SREvent { resultIndex: number; results: ArrayLike<SRResult> }
interface SRErrorEvent { error: string }
interface SpeechRecognitionLike {
  lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number;
  onresult: ((e: SREvent) => void) | null;
  onerror: ((e: SRErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void; stop: () => void; abort?: () => void;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export type OrbState = "idle" | "listening" | "thinking" | "speaking" | "alert";

export interface VoiceSettings {
  voiceGender: "femenina" | "masculina";
  rate: number; // 0.6 - 1.6
  volume: number; // 0 - 1
  lang: string;
  soundOn: boolean;
  soundVolume: number; // 0 - 1
  vibration: boolean;
  continuous: boolean;
  repeat: boolean;
}

export const defaultVoice: VoiceSettings = {
  voiceGender: "femenina",
  rate: 1,
  volume: 1,
  lang: "es-ES",
  soundOn: true,
  soundVolume: 0.7,
  vibration: true,
  continuous: false,
  repeat: false,
};

/* ---------- Síntesis de voz (el asistente habla) ---------- */
let currentUtterance: SpeechSynthesisUtterance | null = null;

export function pickVoice(gender: "femenina" | "masculina", lang: string): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const es = voices.filter((v) => v.lang?.toLowerCase().startsWith(lang.slice(0, 2)));
  const pool = es.length ? es : voices;
  const femaleHints = ["mónica", "monica", "elena", "lucía", "lucia", "maría", "maria", "female", "zira", "samantha", "google español", "paulina", "francisca", "marta", "sara"];
  const maleHints = ["jorge", "diego", "male", "david", "alex", "google español de estados unidos", "pablo", "enrique", "raul", "raúl"];
  const hints = gender === "femenina" ? femaleHints : maleHints;
  const match = pool.find((v) => hints.some((h) => v.name.toLowerCase().includes(h)));
  return match ?? pool[0] ?? null;
}

export function speak(
  text: string,
  settings: VoiceSettings,
  opts?: { onStart?: () => void; onEnd?: () => void }
): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    opts?.onEnd?.();
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const clean = text.replace(/[*`#_>]/g, "").trim();
    if (!clean) { opts?.onEnd?.(); return true; }
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = settings.lang;
    u.rate = settings.rate;
    u.volume = settings.volume;
    const v = pickVoice(settings.voiceGender, settings.lang);
    if (v) { u.voice = v; u.lang = v.lang; }
    currentUtterance = u;
    u.onstart = () => opts?.onStart?.();
    u.onend = () => { currentUtterance = null; opts?.onEnd?.(); };
    u.onerror = () => { currentUtterance = null; opts?.onEnd?.(); };
    window.speechSynthesis.speak(u);
    // Chrome pausa síntesis largas: empujón periódico
    const keepAlive = window.setInterval(() => {
      if (!window.speechSynthesis.speaking) { window.clearInterval(keepAlive); return; }
      window.speechSynthesis.pause(); window.speechSynthesis.resume();
    }, 10000);
    return true;
  } catch {
    opts?.onEnd?.();
    return false;
  }
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try { window.speechSynthesis.cancel(); } catch { /* noop */ }
  }
  currentUtterance = null;
}

/* ---------- Reconocimiento de voz (el usuario habla) ---------- */
export interface RecognitionHandle {
  stop: () => void;
}

export function startListening(opts: {
  lang: string;
  continuous: boolean;
  onResult: (text: string, isFinal: boolean) => void;
  onEnd: () => void;
  onError: (msg: string) => void;
}): RecognitionHandle | null {
  if (typeof window === "undefined") return null;
  const SR = (window as unknown as Record<string, unknown>).SpeechRecognition ||
    (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
  if (!SR) {
    opts.onError("El reconocimiento de voz no está disponible en este navegador. Puedes escribir tu mensaje abajo, o usar la app de Android con el plugin de voz nativo.");
    opts.onEnd();
    return null;
  }
  try {
    stopSpeaking();
    const rec = new (SR as SpeechRecognitionCtor)();
    rec.lang = opts.lang;
    rec.interimResults = true;
    rec.continuous = opts.continuous;
    rec.maxAlternatives = 1;
    rec.onresult = (e: SREvent) => {
      let interim = "", final = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) final += r[0].transcript;
        else interim += r[0].transcript;
      }
      if (final.trim()) opts.onResult(final.trim(), true);
      else if (interim.trim()) opts.onResult(interim.trim(), false);
    };
    rec.onerror = (e: SRErrorEvent) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        opts.onError("No tengo permiso para usar el micrófono. Actívalo en los ajustes del navegador para poder hablar conmigo.");
      } else if (e.error === "no-speech") {
        opts.onError("No escuché nada. Estoy aquí, cuando quieras háblame.");
      }
    };
    rec.onend = () => opts.onEnd();
    rec.start();
    return { stop: () => { try { rec.stop(); } catch { /* noop */ } try { rec.abort?.(); } catch { /* noop */ } } };
  } catch {
    opts.onError("No pude iniciar el micrófono. Puedes escribir tu mensaje abajo.");
    opts.onEnd();
    return null;
  }
}

export function speechSupported(): boolean {
  if (typeof window === "undefined") return false;
  return "speechSynthesis" in window;
}
export function recognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

/* ---------- Diseño sonoro: tonos suaves por estado ---------- */
let audioCtx: AudioContext | null = null;
function ctx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || (window as unknown as Record<string, typeof AudioContext>).webkitAudioContext)();
    if (audioCtx.state === "suspended") void audioCtx.resume();
    return audioCtx;
  } catch { return null; }
}

function tone(freq: number, t: number, dur: number, vol: number, type: OscillatorType = "sine") {
  const c = ctx(); if (!c) return;
  const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.value = freq;
  const start = c.currentTime + t;
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(vol, start + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g); g.connect(c.destination);
  o.start(start); o.stop(start + dur + 0.05);
}

export type SoundKind = "open" | "confirm" | "listen" | "think" | "alert" | "success" | "back" | "tap";

export function playSound(kind: SoundKind, settings: VoiceSettings) {
  if (!settings.soundOn || settings.soundVolume <= 0) return;
  const v = settings.soundVolume * 0.22;
  switch (kind) {
    case "open": tone(523, 0, .18, v); tone(784, .08, .28, v); break;
    case "confirm": tone(659, 0, .15, v); tone(880, .1, .25, v); break;
    case "listen": tone(440, 0, .2, v, "triangle"); tone(587, .12, .3, v, "triangle"); break;
    case "think": tone(392, 0, .18, v * .8, "triangle"); tone(440, .14, .18, v * .8, "triangle"); tone(523, .28, .3, v * .8, "triangle"); break;
    case "alert": tone(220, 0, .22, v, "square"); tone(220, .18, .22, v, "square"); break;
    case "success": [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .3, v)); break;
    case "back": tone(587, 0, .15, v); tone(440, .08, .22, v); break;
    case "tap": tone(700, 0, .08, v * .6); break;
  }
}

/* ---------- Vibración háptica diferenciada ---------- */
export function buzz(pattern: number | number[], settings: VoiceSettings) {
  if (!settings.vibration) return;
  try { navigator.vibrate?.(pattern); } catch { /* noop */ }
}
export const buzzKind = {
  confirm: (s: VoiceSettings) => buzz(35, s),
  success: (s: VoiceSettings) => buzz([40, 60, 40, 60, 90], s),
  alert: (s: VoiceSettings) => buzz([120, 70, 120, 70, 200], s),
  listen: (s: VoiceSettings) => buzz(20, s),
  back: (s: VoiceSettings) => buzz(15, s),
  obstacle: (s: VoiceSettings) => buzz([180, 80, 180, 80, 300], s),
};
