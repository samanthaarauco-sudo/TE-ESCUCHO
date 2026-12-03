"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  speak, stopSpeaking, startListening, playSound, buzzKind, buzz, recognitionSupported, speechSupported,
  type VoiceSettings, type OrbState, type RecognitionHandle,
} from "@/lib/voice";
import { brainReply, greeting, explainView, routeToHome, exitRoute, LEARNING, SUGGESTIONS, type ViewKey, type RoomLite } from "@/lib/brain";

/* ============ Tipos ============ */
interface Room { id: number; name: string; roomType: string; landmarks?: string | null; furniture?: string | null; isEntry?: number }
interface Conn { id: number; fromRoom: string; toRoom: string; description?: string | null }
interface Hist { id: number; kind: string; title: string; content: string; createdAt?: string }
interface Dest { id: number; name: string; detail?: string | null }
interface Contact { id: number; name: string; phone: string; relation?: string | null }
interface ChatMsg { role: "user" | "assistant"; text: string; time: string }
interface FullSettings extends VoiceSettings { mode: string; contrast: string; textSize: number; reduceMotion: boolean; readButtons: boolean }

const defaultSettings: FullSettings = {
  voiceGender: "femenina", rate: 1, volume: 1, lang: "es-ES", soundOn: true, soundVolume: 0.7,
  vibration: true, continuous: false, repeat: false, mode: "guiado", contrast: "normal", textSize: 2, reduceMotion: false, readButtons: true,
};

const SEED_ROOMS: Omit<Room, "id">[] = [
  { name: "Sala", roomType: "Sala", landmarks: "Puerta principal a la izquierda, sofá frente a la entrada", furniture: "Sofá, mesa pequeña, televisor", isEntry: 1 },
  { name: "Pasillo", roomType: "Pasillo", landmarks: "Cuadro en la pared derecha al entrar", furniture: "Perchero junto a la puerta", isEntry: 0 },
  { name: "Cocina", roomType: "Cocina", landmarks: "Fogones a la derecha, fregadero frente a la ventana", furniture: "Nevera, mesa, armarios", isEntry: 0 },
  { name: "Dormitorio", roomType: "Dormitorio", landmarks: "Cama junto a la ventana, mesita a la derecha", furniture: "Cama, armario, mesita de noche", isEntry: 0 },
  { name: "Baño", roomType: "Baño", landmarks: "Lavabo al entrar a la derecha", furniture: "Ducha, inodoro, lavabo", isEntry: 0 },
];
const SEED_CONNS: [string, string][] = [["Sala", "Pasillo"], ["Pasillo", "Cocina"], ["Pasillo", "Dormitorio"], ["Pasillo", "Baño"]];

/* ============ Utilidades ============ */
const nowTime = () => new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
function colorName(r: number, g: number, b: number): string {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  if (mx < 45) return "negro";
  if (mx > 230 && mn > 210) return "blanco";
  if (mx - mn < 22) return mx > 150 ? "gris claro" : "gris oscuro";
  if (r > 170 && g < 110 && b < 110) return "rojo";
  if (r > 200 && g > 120 && g < 190 && b < 110) return "naranja";
  if (r > 200 && g > 190 && b < 140) return "amarillo";
  if (g > 120 && r < 140 && b < 140) return "verde";
  if (b > 130 && r < 130 && g > 120) return "turquesa";
  if (b > 120 && r > 90 && r < 170 && g < 130) return "azul";
  if (r > 120 && b > 120 && g < 130) return "morado o lila";
  if (r > 160 && g > 90 && g < 160 && b > 90 && b < 160) return "rosa";
  if (r > 110 && g > 60 && g < 120 && b < 90) return "marrón";
  return "un tono intermedio";
}
function haversine(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000, d = (x: number) => (x * Math.PI) / 180;
  const h = Math.sin(d(b.lat - a.lat) / 2) ** 2 + Math.cos(d(a.lat)) * Math.cos(d(b.lat)) * Math.sin(d(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/* ============ Logotipo TE ESCUCHO (oído + ondas) ============ */
function Logo({ size = 54, light = false }: { size?: number; light?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="Logotipo de TE ESCUCHO: un oído con ondas de sonido" className="logo-glow shrink-0">
      <defs>
        <linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#55BDB2" /><stop offset="100%" stopColor="#7655A6" />
        </linearGradient>
      </defs>
      <circle cx="58" cy="60" r="52" fill={light ? "rgba(255,255,255,.14)" : "url(#lg1)"} opacity={light ? 1 : 0.16} />
      <circle cx="58" cy="60" r="52" fill="none" stroke="url(#lg1)" strokeWidth="3" />
      <path d="M78 38c-4-10-13-16-23-15C41 24 32 36 33 50c1 11 7 17 7 26 0 9 6 15 14 15 7 0 12-5 12-11" fill="none" stroke={light ? "#fff" : "#49336D"} strokeWidth="7" strokeLinecap="round" className="wave-line" />
      <path d="M70 46c-2-6-8-9-13-8-7 1-11 7-10 14 0 6 4 9 4 15 0 5 3 8 8 8" fill="none" stroke="#55BDB2" strokeWidth="6" strokeLinecap="round" className="wave-line" style={{ animationDelay: ".35s" }} />
      <path d="M88 44c6 5 9 11 8 18-1 8-5 14-11 18" fill="none" stroke="#55BDB2" strokeWidth="5" strokeLinecap="round" className="wave-line" style={{ animationDelay: ".6s" }} />
      <path d="M95 36c9 7 13 15 12 25-1 11-6 20-14 26" fill="none" stroke="#7655A6" strokeWidth="5" strokeLinecap="round" className="wave-line" style={{ animationDelay: ".85s" }} />
      <circle cx="58" cy="62" r="5" fill="#55BDB2" />
    </svg>
  );
}

/* ============ Cámara reutilizable ============ */
function CameraBox({ onCapture, activeLabel }: { onCapture: (dataUrl: string) => void; activeLabel: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const [err, setErr] = useState("");
  const streamRef = useRef<MediaStream | null>(null);

  const start = async () => {
    setErr("");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      streamRef.current = s;
      if (videoRef.current) { videoRef.current.srcObject = s; await videoRef.current.play().catch(() => {}); }
      setOn(true);
    } catch {
      setErr("No pude activar la cámara. Revisa el permiso de cámara o sube una foto desde tu galería con el botón de abajo.");
      setOn(false);
    }
  };
  const stop = () => { streamRef.current?.getTracks().forEach((t) => t.stop()); streamRef.current = null; setOn(false); };
  useEffect(() => () => { streamRef.current?.getTracks().forEach((t) => t.stop()); }, []);

  const capture = () => {
    const v = videoRef.current; if (!v || !v.videoWidth) return;
    const c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d")?.drawImage(v, 0, 0);
    onCapture(c.toDataURL("image/jpeg", 0.85));
  };
  const fromFile = (f: File | null) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => onCapture(String(r.result));
    r.readAsDataURL(f);
  };

  return (
    <div className="rounded-3xl overflow-hidden border-2 border-[#DCCCF5] bg-[#241739]">
      <video ref={videoRef} playsInline muted aria-label="Vista de la cámara" className={`w-full aspect-[4/3] object-cover ${on ? "" : "hidden"}`} />
      {!on && (
        <div className="aspect-[4/3] grid place-items-center text-center px-6 text-[#DCCCF5]">
          <div>
            <div className="text-5xl mb-2" aria-hidden>📷</div>
            <p className="font-bold text-white">Cámara apagada</p>
            <p className="text-sm mt-1">Al activarla se te pedirá permiso. Solo se usará cuando tú lo captures.</p>
          </div>
        </div>
      )}
      {err && <p role="alert" className="px-4 py-2 text-sm bg-[#FFF1E6] text-[#7A3B12] font-semibold">{err}</p>}
      <div className="flex flex-wrap gap-2 p-3 bg-white">
        {!on ? (
          <button type="button" onClick={() => void start()} className="btn-primary tap px-5 flex-1" aria-label={`Activar cámara: ${activeLabel}`}>📷 Activar cámara</button>
        ) : (
          <>
            <button type="button" onClick={capture} className="btn-teal tap px-5 flex-1" aria-label="Capturar fotografía ahora">◎ Capturar foto</button>
            <button type="button" onClick={stop} className="chip tap px-4 bg-[#EDE4F8] text-[#49336D]" aria-label="Apagar la cámara">Apagar</button>
          </>
        )}
        <label className="chip tap px-4 bg-[#EDE4F8] text-[#49336D] grid place-items-center cursor-pointer" aria-label="Subir una foto desde la galería">
          🖼️ Galería
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => fromFile(e.target.files?.[0] ?? null)} />
        </label>
      </div>
    </div>
  );
}

/* Analiza una imagen: colores dominantes por zonas y brillo (honesto, sin inventar objetos) */
function analyzeImage(dataUrl: string): Promise<{ palette: { name: string; hex: string; pct: number }[]; zones: string; brightness: string; dominant: string }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const S = 120;
      const c = document.createElement("canvas"); c.width = S; c.height = S;
      const g = c.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(img, 0, 0, S, S);
      const d = g.getImageData(0, 0, S, S).data;
      const buckets = new Map<string, { n: number; r: number; gg: number; b: number }>();
      let lum = 0;
      const zoneL = new Map<string, number>(), zoneC = new Map<string, number>(), zoneR = new Map<string, number>();
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const i = (y * S + x) * 4, r = d[i], gg = d[i + 1], b = d[i + 2];
        lum += (r + gg + b) / 3;
        const name = colorName(r, gg, b);
        const key = name;
        const cur = buckets.get(key) ?? { n: 0, r: 0, gg: 0, b: 0 };
        cur.n++; cur.r += r; cur.gg += gg; cur.b += b; buckets.set(key, cur);
        const zone = x < S / 3 ? zoneL : x > (2 * S) / 3 ? zoneR : zoneC;
        zone.set(name, (zone.get(name) ?? 0) + 1);
      }
      const total = S * S;
      const palette = [...buckets.entries()].map(([name, v]) => ({
        name, pct: Math.round((v.n / total) * 100),
        hex: `#${[v.r / v.n, v.gg / v.n, v.b / v.n].map((x) => Math.round(x).toString(16).padStart(2, "0")).join("")}`,
      })).sort((a, b) => b.pct - a.pct).slice(0, 5);
      const top = (m: Map<string, number>) => [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "sin datos";
      const avg = lum / total;
      resolve({
        palette,
        zones: `A la izquierda predomina el ${top(zoneL)}, en el centro el ${top(zoneC)} y a la derecha el ${top(zoneR)}.`,
        brightness: avg < 60 ? "La imagen es bastante oscura; puede faltar luz. Te recomiendo acercarte a una luz o activar la linterna del entorno." : avg > 200 ? "La imagen es muy luminosa, casi sobreexpuesta; puede costar distinguir detalles." : "La iluminación parece adecuada para analizar la imagen.",
        dominant: palette[0]?.name ?? "sin datos",
      });
    };
    img.onerror = () => resolve({ palette: [], zones: "", brightness: "", dominant: "sin datos" });
    img.src = dataUrl;
  });
}

/* ============ Página principal ============ */
export default function HomePage() {
  const [view, setView] = useState<ViewKey>("welcome");
  const [settings, setSettings] = useState<FullSettings>(defaultSettings);
  const settingsRef = useRef(settings); settingsRef.current = settings;
  const [orb, setOrb] = useState<OrbState>("idle");
  const [userName, setUserName] = useState("");
  const [ownerKey, setOwnerKey] = useState("guest");
  const [clock, setClock] = useState("");
  const [interim, setInterim] = useState("");
  const [lastHeard, setLastHeard] = useState("");
  const [statusMsg, setStatusMsg] = useState("Estoy aquí, en silencio, lista para escucharte.");
  const [micLevel, setMicLevel] = useState(0);
  const recRef = useRef<RecognitionHandle | null>(null);
  const analyserRef = useRef<{ ctx: AudioContext; raf: number; stream: MediaStream } | null>(null);
  const pendingListenRef = useRef(false);
  const lastAssistantRef = useRef("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [chats, setChats] = useState<ChatMsg[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [conns, setConns] = useState<Conn[]>([]);
  const [history, setHistory] = useState<Hist[]>([]);
  const [dests, setDests] = useState<Dest[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [currentRoom, setCurrentRoom] = useState("Sala");
  const [dbOnline, setDbOnline] = useState<boolean | null>(null);

  /* Reloj */
  useEffect(() => {
    const f = () => setClock(new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }));
    f(); const id = setInterval(f, 20000); return () => clearInterval(id);
  }, []);

  /* Cargar datos guardados */
  const loadData = useCallback(async (owner: string) => {
    try {
      const res = await fetch(`/api/data?owner=${encodeURIComponent(owner)}`);
      const j = await res.json();
      if (!j.ok) throw new Error("offline");
      setDbOnline(true);
      setRooms(j.rooms ?? []); setConns(j.connections ?? []); setHistory(j.history ?? []);
      setDests(j.destinations ?? []); setContacts(j.contacts ?? []);
      setChats((j.chats ?? []).map((m: { role: string; content: string; createdAt?: string }) => ({
        role: m.role === "assistant" ? "assistant" : "user", text: m.content,
        time: m.createdAt ? new Date(m.createdAt).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }) : nowTime(),
      })));
      if (j.settings) setSettings((s) => ({ ...s, ...j.settings }));
      if ((j.rooms ?? []).length) setCurrentRoom(j.rooms[0].name);
      return j;
    } catch {
      setDbOnline(false);
      try {
        const local = JSON.parse(localStorage.getItem("te-data") || "{}");
        if (local.rooms) setRooms(local.rooms);
        if (local.conns) setConns(local.conns);
        if (local.history) setHistory(local.history);
        if (local.settings) setSettings((s) => ({ ...s, ...local.settings }));
      } catch { /* noop */ }
      return null;
    }
  }, []);

  useEffect(() => {
    const savedOwner = localStorage.getItem("te-owner") || "guest";
    const savedName = localStorage.getItem("te-name") || "";
    setOwnerKey(savedOwner); setUserName(savedName);
    void loadData(savedOwner).then(async (j) => {
      const hasRooms = j ? (j.rooms ?? []).length > 0 : JSON.parse(localStorage.getItem("te-data") || "{}").rooms?.length > 0;
      if (!hasRooms && !localStorage.getItem("te-seeded")) {
        localStorage.setItem("te-seeded", "1");
        const created: Room[] = [];
        for (const r of SEED_ROOMS) {
          try {
            const res = await fetch("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "addRoom", ownerKey: savedOwner, ...r }) });
            const jj = await res.json();
            if (jj.room) created.push(jj.room);
          } catch { /* noop */ }
        }
        for (const [a, b] of SEED_CONNS) {
          try { await fetch("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "addConnection", ownerKey: savedOwner, fromRoom: a, toRoom: b }) }); } catch { /* noop */ }
        }
        if (created.length) { setRooms(created); setCurrentRoom(created[0].name); }
        else { setRooms(SEED_ROOMS.map((r, i) => ({ ...r, id: -(i + 1) }))); setConns(SEED_CONNS.map(([fromRoom, toRoom], i) => ({ id: -(i + 1), fromRoom, toRoom }))); }
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try { localStorage.setItem("te-data", JSON.stringify({ rooms, conns, history, settings })); } catch { /* noop */ }
  }, [rooms, conns, history, settings]);

  const apiPost = useCallback(async (body: Record<string, unknown>) => {
    try {
      const res = await fetch("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ownerKey, ...body }) });
      return await res.json();
    } catch { return { ok: false }; }
  }, [ownerKey]);

  const updateSettings = useCallback((patch: Partial<FullSettings>, announce?: string) => {
    setSettings((s) => {
      const next = { ...s, ...patch };
      void fetch("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "saveSettings", ownerKey, settings: next }) }).catch(() => {});
      return next;
    });
    if (announce) setStatusMsg(announce);
  }, [ownerKey]);

  /* ---------- Nivel de micrófono real para el orbe ---------- */
  const startMicLevel = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ac = new AudioContext();
      const src = ac.createMediaStreamSource(stream);
      const an = ac.createAnalyser(); an.fftSize = 256;
      src.connect(an);
      const data = new Uint8Array(an.frequencyBinCount);
      const loop = () => {
        an.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / Math.max(1, data.length);
        setMicLevel(Math.min(1, avg / 90));
        analyserRef.current && (analyserRef.current.raf = requestAnimationFrame(loop));
      };
      analyserRef.current = { ctx: ac, raf: requestAnimationFrame(loop), stream };
    } catch { /* sin permiso: el orbe usa animación CSS */ }
  }, []);
  const stopMicLevel = useCallback(() => {
    if (analyserRef.current) {
      cancelAnimationFrame(analyserRef.current.raf);
      analyserRef.current.stream.getTracks().forEach((t) => t.stop());
      void analyserRef.current.ctx.close().catch(() => {});
      analyserRef.current = null;
      setMicLevel(0);
    }
  }, []);

  /* ---------- Hablar (con modo experto = más breve) ---------- */
  const say = useCallback((text: string, opts?: { thenListen?: boolean; alert?: boolean }) => {
    const s = settingsRef.current;
    let finalText = text;
    if (s.mode === "experto") {
      const first = text.split(/(?<=[.!?])\s+/)[0];
      if (first && first.length > 25) finalText = first;
    }
    lastAssistantRef.current = finalText;
    setOrb(opts?.alert ? "alert" : "speaking");
    playSound(opts?.alert ? "alert" : "open", s);
    if (opts?.alert) buzzKind.alert(s);
    const ok = speak(finalText, s, {
      onEnd: () => {
        setOrb("idle");
        if (opts?.thenListen || (s.continuous && pendingListenRef.current)) {
          pendingListenRef.current = false;
          setTimeout(() => listenRef.current(), 450);
        }
      },
    });
    if (!ok) {
      setOrb("idle");
      setStatusMsg(finalText);
      if (opts?.thenListen || (s.continuous && pendingListenRef.current)) { pendingListenRef.current = false; setTimeout(() => listenRef.current(), 450); }
    }
    return finalText;
  }, []);

  const stopAll = useCallback(() => {
    stopSpeaking();
    recRef.current?.stop(); recRef.current = null;
    stopMicLevel();
    setOrb("idle"); setInterim("");
    pendingListenRef.current = false;
  }, [stopMicLevel]);

  /* ---------- Escuchar al usuario ---------- */
  const processUserTextRef = useRef<(text: string) => void>(() => {});
  const listenRef = useRef<() => void>(() => {});

  const listen = useCallback(() => {
    const s = settingsRef.current;
    stopSpeaking();
    setOrb("listening"); setInterim("");
    playSound("listen", s); buzzKind.listen(s);
    setStatusMsg("Te escucho. Habla cuando quieras; puedes decir detente para interrumpirme.");
    void startMicLevel();
    if (!recognitionSupported()) {
      setOrb("idle"); stopMicLevel();
      const msg = "En este navegador el reconocimiento de voz no está disponible. Puedes escribir tu mensaje en el cuadro de texto de Conversar, y en Android usaremos el plugin nativo de voz. Te leo lo que escribas y te respondo igual.";
      setStatusMsg(msg);
      say("Puedes escribirme tu mensaje abajo. Te leo y te respondo con la misma conversación.");
      return;
    }
    recRef.current = startListening({
      lang: s.lang, continuous: s.continuous,
      onResult: (text, isFinal) => {
        setInterim(text);
        if (isFinal) { setLastHeard(text); setTimeout(() => processUserTextRef.current(text), 250); }
      },
      onEnd: () => { stopMicLevel(); setOrb((o) => (o === "listening" ? "idle" : o)); setInterim(""); },
      onError: (m) => { setStatusMsg(m); setOrb("idle"); stopMicLevel(); },
    });
  }, [say, startMicLevel, stopMicLevel]);
  listenRef.current = listen;

  /* ---------- Procesar lo que dice el usuario ---------- */
  const processUserText = useCallback(async (rawText: string) => {
    const text = rawText.trim(); if (!text) return;
    const s = settingsRef.current;
    stopMicLevel();
    recRef.current?.stop(); recRef.current = null;
    setInterim("");
    const low = text.toLowerCase();

    // Interrupciones en cualquier momento
    if (/(detente|detener|silencio|cállate|callate|espera un momento)/.test(low)) {
      stopAll();
      setChats((c) => [...c, { role: "user", text, time: nowTime() }]);
      void apiPost({ action: "addChat", role: "user", content: text });
      setStatusMsg("Me detuve. Estoy aquí en silencio. Cuando quieras, háblame.");
      playSound("back", s);
      return;
    }
    if (/(repite|repetir|otra vez)/.test(low) && lastAssistantRef.current) {
      say(lastAssistantRef.current, { thenListen: s.continuous });
      return;
    }

    // Ajustes por voz
    const voiceAdjust = (patch: Partial<FullSettings>, msg: string) => {
      updateSettings(patch, msg);
      setChats((c) => [...c, { role: "user", text, time: nowTime() }, { role: "assistant", text: msg, time: nowTime() }]);
      void apiPost({ action: "addChat", role: "user", content: text });
      void apiPost({ action: "addChat", role: "assistant", content: msg });
      playSound("confirm", s); buzzKind.confirm(s);
      setTimeout(() => say(msg, { thenListen: s.continuous }), 60);
    };
    if (/más despacio|mas despacio|habla despacio|velocidad.*menos/.test(low)) return voiceAdjust({ rate: Math.max(0.6, +(s.rate - 0.15).toFixed(2)) }, "Claro, hablo más despacio desde ahora. ¿Mejor así?");
    if (/más rápido|mas rapido|habla rápido/.test(low)) return voiceAdjust({ rate: Math.min(1.6, +(s.rate + 0.15).toFixed(2)) }, "Perfecto, un poco más rápido. ¿Se me entiende bien?");
    if (/voz femenina/.test(low)) return voiceAdjust({ voiceGender: "femenina" }, "Ahora uso voz femenina. ¿Te gusta así?");
    if (/voz masculina/.test(low)) return voiceAdjust({ voiceGender: "masculina" }, "Ahora uso voz masculina. ¿Te gusta así?");
    if (/letra más grande|texto más grande|aumenta.*texto/.test(low)) return voiceAdjust({ textSize: Math.min(4, s.textSize + 1) }, "He aumentado el tamaño del texto. ¿Se lee mejor ahora?");
    if (/letra más pequeña|texto más pequeño/.test(low)) return voiceAdjust({ textSize: Math.max(1, s.textSize - 1) }, "He reducido el tamaño del texto.");
    if (/alto contraste/.test(low)) return voiceAdjust({ contrast: "hc-claro" }, "He activado el alto contraste claro, conservando los morados y turquesas de TE ESCUCHO.");
    if (/modo experto/.test(low)) return voiceAdjust({ mode: "experto" }, "Modo experto activado: respuestas breves y acciones rápidas.");
    if (/modo independiente/.test(low)) return voiceAdjust({ mode: "independiente" }, "Modo independiente activado: menos explicaciones, comandos directos.");
    if (/modo guiado/.test(low)) return voiceAdjust({ mode: "guiado" }, "Modo guiado activado: te explicaré cada paso con calma.");
    if (/apaga.*sonido|sin sonido|silencia.*sonidos/.test(low)) return voiceAdjust({ soundOn: false }, "Sonidos de interfaz desactivados. Mi voz sigue activa.");
    if (/activa.*sonido|enciende.*sonido/.test(low)) return voiceAdjust({ soundOn: true }, "Sonidos de interfaz activados.");

    setOrb("thinking"); playSound("think", s);
    setChats((c) => [...c, { role: "user", text, time: nowTime() }]);
    void apiPost({ action: "addChat", role: "user", content: text });

    const ctxRooms: RoomLite[] = rooms.map((r) => ({ name: r.name, roomType: r.roomType, landmarks: r.landmarks, furniture: r.furniture, isEntry: r.isEntry }));
    let reply = brainReply(text, { rooms: ctxRooms, connections: conns, currentRoom, userName: userName || undefined });

    // Intentar enriquecer con backend de IA (si está configurado)
    try {
      const controller = new AbortController();
      const to = setTimeout(() => controller.abort(), 6000);
      const res = await fetch("/api/chat", {
        method: "POST", signal: controller.signal, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chats.slice(-8).map((m) => ({ role: m.role, content: m.text })), { role: "user", content: text }],
          context: `La persona está en ${currentRoom}. Habitaciones: ${ctxRooms.map((r) => r.name).join(", ")}. Modo: ${s.mode}.`,
        }),
      });
      clearTimeout(to);
      const j = await res.json();
      if (j.mode === "ai" && j.text) reply = { ...reply, text: j.text };
    } catch { /* cerebro local */ }

    setChats((c) => [...c, { role: "assistant", text: reply.text, time: nowTime() }]);
    void apiPost({ action: "addChat", role: "assistant", content: reply.text });
    setStatusMsg(reply.text);

    if (reply.action?.view) {
      const target = reply.action.view;
      setTimeout(() => {
        setView(target);
        playSound("open", s);
        if (s.readButtons && s.mode !== "experto") {
          // La explicación de la pantalla ya va en la respuesta; solo sonido extra
        }
      }, 400);
    }
    setTimeout(() => say(reply.text, { thenListen: s.continuous, alert: reply.mood === "alert" }), 350);
  }, [apiPost, chats, conns, currentRoom, rooms, say, stopAll, stopMicLevel, updateSettings, userName]);
  processUserTextRef.current = processUserText;

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [chats, interim]);

  /* ---------- Navegación entre pantallas ---------- */
  const go = useCallback((v: ViewKey, announce = true) => {
    stopAll();
    setView(v);
    const s = settingsRef.current;
    playSound("open", s); buzzKind.confirm(s);
    if (announce && s.mode === "guiado" && v !== "home") {
      setTimeout(() => say(explainView(v)), 250);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [say, stopAll]);

  const particles = useMemo(() => Array.from({ length: 16 }, (_, i) => ({
    left: `${(i * 61) % 100}%`, size: 4 + ((i * 37) % 10), dur: 18 + ((i * 13) % 22), delay: -(i * 3.7),
  })), []);

  const contrastClass = settings.contrast === "hc-claro" ? "hc-light" : settings.contrast === "hc-oscuro" ? "hc-dark" : "";
  const fsClass = `fs-${settings.textSize}`;

  /* ============ Render de vistas ============ */
  return (
    <div className={`${contrastClass} ${fsClass} ${settings.reduceMotion ? "reduce-motion" : ""} min-h-screen relative`}>
      <a href="#contenido" className="skip-link">Saltar al contenido principal</a>
      <div className="te-bg" aria-hidden>
        {particles.map((p, i) => (
          <span key={i} className="particle" style={{ left: p.left, bottom: "-20px", width: p.size, height: p.size, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s` }} />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-[560px] min-h-screen flex flex-col px-4 pb-28 pt-4 sm:max-w-[640px]">
        <main id="contenido" tabIndex={-1} className="flex-1 flex flex-col outline-none">
          {view === "welcome" && (
            <WelcomeView
              onStart={() => { setView("auth"); playSound("open", settings); buzzKind.success(settings); setTimeout(() => say(greeting(userName || undefined)), 350); }}
              onAccess={() => { setView("settings"); setTimeout(() => say("Configuración de accesibilidad. Aquí puedes ajustar el tamaño del texto, el contraste, mi voz, la velocidad, los sonidos y las vibraciones. Todo se guarda en este dispositivo. Cuando termines, pulsa Comenzar en la pantalla de bienvenida."), 300); }}
              onGreet={() => say(greeting(userName || undefined))}
            />
          )}

          {view === "auth" && (
            <AuthView
              settings={settings} say={say} stopAll={stopAll}
              onDone={async (name, owner) => {
                setUserName(name); setOwnerKey(owner);
                localStorage.setItem("te-owner", owner); localStorage.setItem("te-name", name);
                await loadData(owner);
                setView("home");
                playSound("success", settings); buzzKind.success(settings);
                setTimeout(() => say(greeting(name)), 400);
              }}
              onGuest={() => {
                const owner = `guest-${Math.random().toString(36).slice(2, 8)}`;
                if (!localStorage.getItem("te-owner")) { localStorage.setItem("te-owner", owner); setOwnerKey(owner); }
                setView("home"); playSound("open", settings);
                setTimeout(() => say(greeting()), 350);
              }}
              onBack={() => setView("welcome")}
            />
          )}

          {view !== "welcome" && view !== "auth" && (
            <>
              <AppHeader
                userName={userName} clock={clock} orb={orb} settings={settings}
                onSettings={() => go("settings")} onHome={() => go("home", false)} onStop={stopAll} dbOnline={dbOnline}
                onSOS={() => { setOrb("alert"); playSound("alert", settings); buzzKind.obstacle(settings); say("Ayuda rápida. Estoy contigo. " + (contacts.length ? `Tu contacto de emergencia es ${contacts[0].name}, teléfono ${contacts[0].phone}. Puedes llamarle desde Ajustes o desde Orientación.` : "Todavía no tienes un contacto de emergencia guardado. Puedes añadir uno en Ajustes, en la sección de contactos de emergencia."), { alert: true }); }}
              />
              {view === "home" && (
                <HomeDashboard
                  userName={userName} clock={clock} orb={orb} micLevel={micLevel} interim={interim} lastHeard={lastHeard} statusMsg={statusMsg}
                  settings={settings} onOrb={() => (orb === "speaking" ? stopAll() : orb === "listening" ? stopAll() : listen())}
                  onGo={(v) => go(v)} currentRoom={currentRoom} recognitionOk={recognitionSupported()} speechOk={speechSupported()}
                />
              )}
              {view === "chat" && (
                <ChatView
                  chats={chats} interim={interim} orb={orb} settings={settings}
                  onListen={listen} onStop={stopAll} onSend={(t) => void processUserText(t)}
                  onSuggest={(t) => void processUserText(t)} onQuick={(v) => go(v)}
                  onToggleContinuous={() => updateSettings({ continuous: !settings.continuous }, settings.continuous ? "Conversación continua desactivada. Pulsarás el micrófono cuando quieras hablar." : "Conversación continua activada. Te escucharé de nuevo tras cada respuesta. Puedes decir detente en cualquier momento.")}
                  chatEndRef={chatEndRef} statusMsg={statusMsg}
                />
              )}
              {view === "read" && <ReadView settings={settings} say={say} stopAll={stopAll} apiPost={apiPost} />}
              {view === "objects" && <ObjectsView settings={settings} say={say} stopAll={stopAll} apiPost={apiPost} />}
              {view === "colors" && <ColorsView settings={settings} say={say} stopAll={stopAll} apiPost={apiPost} />}
              {view === "home-space" && (
                <HomeSpaceView
                  rooms={rooms} conns={conns} currentRoom={currentRoom} setCurrentRoom={setCurrentRoom}
                  settings={settings} say={say} stopAll={stopAll} apiPost={apiPost}
                  setRooms={setRooms} setConns={setConns} contacts={contacts} setContacts={setContacts}
                />
              )}
              {view === "navigate" && (
                <NavigateView
                  settings={settings} say={say} stopAll={stopAll} apiPost={apiPost}
                  dests={dests} setDests={setDests} contacts={contacts} rooms={rooms}
                  homeCoords={JSON.parse(localStorage.getItem("te-home-coords") || "null")}
                  onSaveHomeCoords={(c) => localStorage.setItem("te-home-coords", JSON.stringify(c))}
                />
              )}
              {view === "messages" && <MessagesView settings={settings} say={say} stopAll={stopAll} listen={listen} interim={interim} apiPost={apiPost} />}
              {view === "learn" && <LearnView settings={settings} say={say} stopAll={stopAll} />}
              {view === "history" && (
                <HistoryView history={history} setHistory={setHistory} settings={settings} say={say} stopAll={stopAll} apiPost={apiPost}
                  onClearChats={async () => { setChats([]); await apiPost({ action: "clearChats" }); }} />
              )}
              {view === "settings" && (
                <SettingsView settings={settings} updateSettings={updateSettings} say={say} stopAll={stopAll}
                  onBack={() => go(ownerKey && userName ? "home" : "welcome", false)} hasSession={Boolean(userName)}
                  contacts={contacts} setContacts={setContacts} apiPost={apiPost} listen={listen} />
              )}
              {view === "help" && (
                <HelpView settings={settings} say={say} onGo={(v) => go(v)} />
              )}
            </>
          )}
        </main>
      </div>

      {/* Barra inferior de navegación (solo dentro de la app) */}
      {view !== "welcome" && view !== "auth" && (
        <nav aria-label="Navegación principal" className="fixed bottom-0 inset-x-0 z-40">
          <div className="mx-auto max-w-[560px] px-3 pb-3">
            <div className="glass rounded-[26px] px-2 py-2 flex justify-around shadow-2xl" role="list">
              {([
                ["home", "⌂", "Inicio"], ["chat", "💬", "Conversar"], ["read", "📄", "Leer"],
                ["home-space", "🏠", "Mi hogar"], ["navigate", "🧭", "Orientar"], ["settings", "⚙️", "Ajustes"],
              ] as [ViewKey, string, string][]).map(([v, icon, label]) => (
                <button key={v} type="button" onClick={() => go(v, v !== "home")} aria-label={`Ir a ${label}`} aria-current={view === v ? "page" : undefined}
                  className={`tap flex flex-col items-center justify-center px-2 rounded-2xl min-w-[52px] ${view === v ? "bg-[#49336D] text-white shadow-lg" : "text-[#49336D]"}`}>
                  <span className="text-xl leading-none" aria-hidden>{icon}</span>
                  <span className="text-[11px] font-extrabold mt-0.5">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </nav>
      )}
      <div aria-live="polite" className="sr-only">{statusMsg}</div>
    </div>
  );
}

/* ============ Cabecera ============ */
function AppHeader({ userName, clock, orb, settings, onSettings, onHome, onStop, dbOnline, onSOS }: {
  userName: string; clock: string; orb: OrbState; settings: FullSettings;
  onSettings: () => void; onHome: () => void; onStop: () => void; dbOnline: boolean | null; onSOS: () => void;
}) {
  const stateLabel = { idle: "En reposo, escuchándote cuando quieras", listening: "Escuchando…", thinking: "Pensando…", speaking: "Hablando", alert: "Alerta" }[orb];
  return (
    <header className="glass rounded-[24px] px-4 py-3 mb-4 flex items-center gap-3 card-in">
      <button type="button" onClick={onHome} className="flex items-center gap-2 min-h-[52px]" aria-label="TE ESCUCHO, ir al inicio">
        <Logo size={44} />
        <span className="text-left leading-tight">
          <span className="block font-black tracking-wide text-[#49336D] text-lg">TE ESCUCHO</span>
          <span className="block text-xs font-bold text-[#7655A6]">Tu mundo, sin límites</span>
        </span>
      </button>
      <div className="ml-auto flex items-center gap-2">
        <span className="hidden sm:block text-right leading-tight mr-1">
          <span className="block font-extrabold text-[#49336D]">{userName ? `Hola, ${userName.split(" ")[0]}` : "Hola"}</span>
          <span className="block text-xs text-[#7655A6] font-bold">{clock} · {stateLabel}</span>
        </span>
        <span className={`w-3.5 h-3.5 rounded-full ${orb === "listening" ? "bg-[#55BDB2]" : orb === "speaking" ? "bg-[#7655A6]" : orb === "alert" ? "bg-orange-500" : orb === "thinking" ? "bg-[#DCCCF5] animate-pulse" : "bg-[#BCE9E4]"}`} aria-hidden />
        {orb === "speaking" && (
          <button type="button" onClick={onStop} className="chip tap px-3 bg-[#49336D] text-white text-sm" aria-label="Detener la voz del asistente">⏹ Detener</button>
        )}
        <button type="button" onClick={onSOS} className="chip tap px-3 bg-[#FDF0E2] text-[#8A4B12] border-2 border-[#F2C894] text-sm" aria-label="Ayuda rápida de emergencia">🆘 Ayuda</button>
        <button type="button" onClick={onSettings} className="tap w-[52px] grid place-items-center rounded-2xl bg-[#EDE4F8] text-[#49336D] text-xl" aria-label="Abrir ajustes y accesibilidad">⚙️</button>
        <span className="sr-only">Estado del asistente: {stateLabel}. Base de datos: {dbOnline === null ? "comprobando" : dbOnline ? "conectada" : "sin conexión, guardando en este dispositivo"}. {settings.mode === "guiado" ? "Modo guiado" : settings.mode === "experto" ? "Modo experto" : "Modo independiente"}.</span>
      </div>
    </header>
  );
}

/* ============ Orbe del asistente ============ */
function Orb({ state, level, onClick, size = 190 }: { state: OrbState; level: number; onClick: () => void; size?: number }) {
  const scale = state === "listening" ? 1 + level * 0.22 : state === "speaking" ? 1.06 : 1;
  const label = state === "listening" ? "Te escucho. Pulsa para detener la escucha" : state === "speaking" ? "Estoy hablando. Pulsa para interrumpirme" : state === "thinking" ? "Estoy pensando tu respuesta" : "Hablar con TE ESCUCHO. Pulsa y háblame";
  return (
    <div className="orb-wrap" style={{ width: size + 90, height: size + 90 }} aria-hidden={false}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={`orb-ring ${state === "listening" || state === "speaking" ? "ring-pulse" : ""}`}
          style={{ width: size, height: size, animationDelay: `${i * 0.55}s`, opacity: state === "idle" ? 0.25 : undefined }} />
      ))}
      <button type="button" onClick={onClick} aria-label={label}
        className={`orb-core ${state === "idle" ? "orb-idle" : ""} ${state === "thinking" ? "orb-thinking" : ""} ${state === "alert" ? "orb-alert" : ""}`}
        style={{ width: size, height: size, transform: `scale(${scale})` }}>
        <span className="flex flex-col items-center justify-center gap-1 px-4">
          <span className="text-5xl" aria-hidden>🎙️</span>
          <span className="font-black text-lg leading-tight drop-shadow">
            {state === "listening" ? "Te escucho…" : state === "speaking" ? "Hablando" : state === "thinking" ? "Pensando…" : state === "alert" ? "Atención" : "Háblame"}
          </span>
          {state === "listening" && (
            <span className="flex items-end gap-1 h-6" aria-hidden>
              {[0.5, 0.9, 0.65, 1, 0.7].map((d, i) => (
                <span key={i} className="eq-bar" style={{ height: `${10 + level * 22 * d + 6}px`, animationDelay: `${i * 0.12}s` }} />
              ))}
            </span>
          )}
        </span>
      </button>
    </div>
  );
}

/* ============ Bienvenida cinematográfica ============ */
function WelcomeView({ onStart, onAccess, onGreet }: { onStart: () => void; onAccess: () => void; onGreet: () => void }) {
  const [particlesOn] = useState(true);
  return (
    <section className="flex-1 flex flex-col items-center justify-center text-center py-6" aria-labelledby="welcome-title">
      <div className="pop-in mb-1"><Logo size={118} light /></div>
      <h1 id="welcome-title" className="text-[2.6rem] leading-none font-black tracking-wide text-white drop-shadow-lg card-in" style={{ animationDelay: ".15s" }}>TE ESCUCHO</h1>
      <p className="text-[#BCE9E4] font-extrabold text-xl mt-2 card-in" style={{ animationDelay: ".3s" }}>“Tu mundo, sin límites”</p>
      <p className="text-white/90 max-w-sm mt-3 card-in" style={{ animationDelay: ".45s" }}>
        Tu asistente por voz que escucha, comprende, pregunta y acompaña: lee tus textos, reconoce objetos y colores, recuerda tu casa y te orienta dentro y fuera de ella.
      </p>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/bienvenida.jpg" alt="Ilustración de una persona con discapacidad visual sonriendo mientras escucha las ondas de voz de su teléfono" width={560} height={340}
        className="w-full max-w-[430px] rounded-[28px] mt-5 shadow-2xl border-4 border-white/40 object-cover aspect-[16/10] card-in" style={{ animationDelay: ".55s" }} />

      <div className="glass rounded-[26px] p-4 mt-5 w-full max-w-[430px] text-left card-in" style={{ animationDelay: ".65s" }}>
        <p className="font-extrabold text-[#49336D]">Puedes usar toda la app sin ver la pantalla.</p>
        <ul className="mt-1 text-[15px] space-y-1 text-[#35313D]">
          <li>🎙️ Habla conmigo con naturalidad: pregunto, explico y confirmo.</li>
          <li>📄 Leo documentos con la cámara y te los narro.</li>
          <li>🏠 Recuerdo el mapa de tu hogar y te guío entre habitaciones.</li>
          <li>🧭 Te oriento en la calle y te ayudo a regresar a casa.</li>
        </ul>
      </div>

      <div className="w-full max-w-[430px] mt-5 space-y-3 card-in" style={{ animationDelay: ".75s" }}>
        <button type="button" onClick={onStart} className="btn-primary tap w-full text-xl py-4" aria-label="Comenzar a usar TE ESCUCHO">Comenzar</button>
        <button type="button" onClick={onAccess} className="btn-teal tap w-full text-lg py-3.5" aria-label="Configurar accesibilidad antes de empezar">Configurar accesibilidad</button>
        <button type="button" onClick={onGreet} className="chip tap w-full bg-white/15 text-white border-2 border-white/50 py-3" aria-label="Escuchar el saludo de bienvenida en voz alta">
          🔊 Escuchar mi saludo
        </button>
      </div>
      <p className="text-white/70 text-sm mt-4 max-w-sm">Sin registro obligatorio. Tus datos se guardan solo con tu autorización y puedes borrarlos cuando quieras.</p>
      {particlesOn && <span className="sr-only">Animación de entrada: el logotipo se forma con ondas de sonido.</span>}
    </section>
  );
}

/* ============ Acceso: crear cuenta / iniciar / recuperar / invitado ============ */
function AuthView({ onDone, onGuest, onBack, settings, say, stopAll }: {
  onDone: (name: string, owner: string) => void; onGuest: () => void; onBack: () => void;
  settings: FullSettings; say: (t: string) => string; stopAll: () => void;
}) {
  const [tab, setTab] = useState<"register" | "login" | "recover">("register");
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const [dictateFor, setDictateFor] = useState("");

  const dictate = (field: "name" | "email" | "password") => {
    setDictateFor(field);
    if (!recognitionSupported()) { setMsg("El dictado por voz no está disponible en este navegador. Escribe el campo o usa la app de Android. También puedes continuar como invitado."); return; }
    stopAll();
    startListening({
      lang: settings.lang, continuous: false,
      onResult: (t, isFinal) => {
        if (!isFinal) return;
        const v = field === "email" ? t.toLowerCase().replace(/\s+/g, "").replace("arroba", "@").replace("punto", ".") : t;
        if (field === "name") setName(v); if (field === "email") setEmail(v); if (field === "password") setPassword(v);
        setDictateFor(""); setMsg(`Escuché: ${v}. Revísalo antes de continuar.`);
        say(`He rellenado el campo con: ${v}. Revísalo por favor.`);
      },
      onEnd: () => setDictateFor(""),
      onError: (m) => { setMsg(m); setDictateFor(""); },
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setMsg("");
    try {
      const action = tab === "register" ? "register" : "login";
      const res = await fetch("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, name, email, password }) });
      const j = await res.json();
      if (j.ok && j.user) {
        const owner = `user-${j.user.id}`;
        localStorage.setItem("te-owner", owner);
        onDone(j.user.name, owner);
      } else {
        setMsg(j.error || "No se pudo completar. Puedes continuar como invitado.");
        say(j.error || "No se pudo completar. Puedes continuar como invitado si lo prefieres.");
      }
    } catch {
      // Sin conexión: crear cuenta local en este dispositivo
      if (tab === "register" && name && email.includes("@")) {
        const owner = `local-${email.replace(/[^a-z0-9]/gi, "").slice(0, 18)}`;
        localStorage.setItem("te-owner", owner);
        localStorage.setItem(`te-local-${owner}`, JSON.stringify({ name, email, password }));
        setMsg("Sin conexión con el servidor: tu cuenta se guardó en este dispositivo.");
        onDone(name, owner);
      } else setMsg("Sin conexión. Puedes continuar como invitado y usar todas las funciones básicas.");
    } finally { setBusy(false); }
  };

  const field = (id: string, label: string, value: string, set: (v: string) => void, type = "text", autoComplete = "") => (
    <div>
      <label htmlFor={id} className="block font-extrabold text-[#49336D] mb-1">{label}</label>
      <div className="flex gap-2">
        <input id={id} type={type} value={value} autoComplete={autoComplete} onChange={(e) => set(e.target.value)} className="field flex-1" required={tab !== "recover" || id !== "f-pass"} />
        <button type="button" onClick={() => dictate(id === "f-name" ? "name" : id === "f-email" ? "email" : "password")}
          className="chip tap px-3 bg-[#BCE9E4] text-[#205E57] shrink-0" aria-label={`Dictar ${label} con tu voz`}>
          {dictateFor === (id === "f-name" ? "name" : id === "f-email" ? "email" : "password") ? "🔴 Escuchando…" : "🎙️ Dictar"}
        </button>
      </div>
    </div>
  );

  return (
    <section className="flex-1 flex flex-col py-4" aria-labelledby="auth-title">
      <button type="button" onClick={onBack} className="chip tap self-start px-4 bg-white/15 text-white border border-white/40 mb-3" aria-label="Volver a la pantalla de bienvenida">← Volver</button>
      <div className="glass rounded-[28px] p-5 sm:p-6 card-in">
        <div className="flex items-center gap-3 mb-1">
          <Logo size={52} />
          <div>
            <h1 id="auth-title" className="text-2xl font-black text-[#49336D] leading-tight">Bienvenido a TE ESCUCHO</h1>
            <p className="text-[#7655A6] font-bold text-sm">Tu mundo, sin límites</p>
          </div>
        </div>
        <p className="text-[15px] mt-2">Crear una cuenta es opcional: guarda tu mapa del hogar, tu historial y tus ajustes entre dispositivos. También puedes continuar como invitado.</p>

        <div className="flex gap-2 mt-4" role="tablist" aria-label="Tipo de acceso">
          {([["register", "Crear cuenta"], ["login", "Iniciar sesión"], ["recover", "Recuperar contraseña"]] as const).map(([k, label]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setMsg(""); }}
              className={`chip tap px-3 flex-1 text-sm ${tab === k ? "bg-[#49336D] text-white" : "bg-[#EDE4F8] text-[#49336D]"}`}>{label}</button>
          ))}
        </div>

        {tab === "recover" ? (
          <form onSubmit={(e) => { e.preventDefault(); setMsg(email.includes("@") ? `Si existe una cuenta con ${email}, recibirás las instrucciones de recuperación. Por seguridad no enviamos correos desde esta versión de demostración: crea una nueva cuenta o continúa como invitado.` : "Escribe un correo válido para recuperar tu contraseña."); }} className="space-y-4 mt-4">
            {field("f-email", "Correo electrónico", email, setEmail, "email", "email")}
            <button type="submit" className="btn-primary tap w-full py-3.5 text-lg">Enviar instrucciones</button>
          </form>
        ) : (
          <form onSubmit={(e) => void submit(e)} className="space-y-4 mt-4">
            {tab === "register" && field("f-name", "Nombre completo", name, setName, "text", "name")}
            {field("f-email", "Correo electrónico", email, setEmail, "email", "email")}
            {field("f-pass", "Contraseña (mínimo 4 caracteres)", password, setPassword, "password", tab === "login" ? "current-password" : "new-password")}
            <button type="submit" disabled={busy} className="btn-primary tap w-full py-3.5 text-lg disabled:opacity-60" aria-label={tab === "register" ? "Crear mi cuenta" : "Iniciar sesión"}>
              {busy ? "Un momento…" : tab === "register" ? "Crear cuenta" : "Iniciar sesión"}
            </button>
          </form>
        )}

        {msg && <p role="alert" className="mt-3 rounded-2xl bg-[#EDE4F8] border-2 border-[#DCCCF5] px-4 py-3 font-bold text-[#49336D]">{msg}</p>}

        <button type="button" onClick={() => { playSound("confirm", settings); onGuest(); }} className="btn-teal tap w-full py-3.5 text-lg mt-4" aria-label="Continuar como invitado, sin registrarse">
          Continuar como invitado
        </button>
        <p className="text-sm text-[#7655A6] font-semibold mt-3 text-center">Como invitado puedes usar voz, lectura, objetos, colores, tu hogar, orientación, mensajes y aprendizaje.</p>
      </div>
    </section>
  );
}

/* ============ Panel principal ============ */
const MODULES: { view: ViewKey; icon: string; title: string; desc: string }[] = [
  { view: "chat", icon: "💬", title: "Conversar", desc: "Habla conmigo con naturalidad" },
  { view: "read", icon: "📄", title: "Leer textos", desc: "Fotografía documentos y escúchalos" },
  { view: "objects", icon: "👁️", title: "Reconocer objetos", desc: "Te describo lo que tienes delante" },
  { view: "colors", icon: "🎨", title: "Identificar colores", desc: "Prendas y objetos, con combinaciones" },
  { view: "home-space", icon: "🏠", title: "Mi espacio seguro", desc: "Tu hogar, habitaciones y rutas" },
  { view: "navigate", icon: "🧭", title: "Orientación exterior", desc: "Ubicación, cercanías y regreso a casa" },
  { view: "messages", icon: "✉️", title: "Mensajes", desc: "Dicta, escucha y confirma antes de enviar" },
  { view: "learn", icon: "🎧", title: "Aprender", desc: "Audiolibros y consejos para tu autonomía" },
  { view: "history", icon: "🕘", title: "Historial", desc: "Tus lecturas y reconocimientos" },
];

function HomeDashboard({ userName, clock, orb, micLevel, interim, lastHeard, statusMsg, settings, onOrb, onGo, currentRoom, recognitionOk, speechOk }: {
  userName: string; clock: string; orb: OrbState; micLevel: number; interim: string; lastHeard: string; statusMsg: string;
  settings: FullSettings; onOrb: () => void; onGo: (v: ViewKey) => void; currentRoom: string; recognitionOk: boolean; speechOk: boolean;
}) {
  const hour = new Date().getHours();
  const part = hour < 7 ? "Buenas noches" : hour < 13 ? "Buenos días" : hour < 21 ? "Buenas tardes" : "Buenas noches";
  return (
    <section aria-labelledby="dash-title">
      <h1 id="dash-title" className="sr-only">Panel principal de TE ESCUCHO</h1>
      <div className="glass-dark rounded-[28px] px-5 pt-5 pb-3 text-center card-in">
        <p className="text-[#BCE9E4] font-extrabold">{part}{userName ? `, ${userName.split(" ")[0]}` : ""} · {clock}</p>
        <p className="text-white/85 text-sm font-semibold mt-0.5">Estás en: {currentRoom} · Modo {settings.mode}</p>
        <div className="flex justify-center -my-2">
          <Orb state={orb} level={micLevel} onClick={onOrb} size={176} />
        </div>
        <p className="text-white font-black text-xl -mt-3" aria-live="polite">
          {orb === "listening" ? (interim || "Te escucho… habla ahora") : "Hola, ¿en qué puedo ayudarte hoy?"}
        </p>
        <p className="text-[#DCCCF5] font-semibold text-sm">
          {orb === "listening" ? "Di “detente” para interrumpirme" : orb === "speaking" ? "Pulsa el orbe para interrumpirme" : "Presiona el orbe y habla conmigo"}
        </p>
        {lastHeard && orb !== "listening" && <p className="text-[#BCE9E4] text-sm mt-1 font-semibold">Escuché: “{lastHeard}”</p>}
        {!recognitionOk && <p className="text-[#FFD9C2] text-sm font-bold mt-1">Este navegador no tiene dictado por voz: escribe en Conversar. En Android se usará el plugin nativo.</p>}
        {!speechOk && <p className="text-[#FFD9C2] text-sm font-bold mt-1">La voz hablada no está disponible en este navegador; verás mis respuestas escritas.</p>}
        <p className="sr-only" role="status">{statusMsg}</p>
      </div>

      <h2 className="text-white font-black text-lg mt-5 mb-2 px-1">Accesos directos</h2>
      <div className="grid grid-cols-2 gap-3">
        {MODULES.map((m, i) => (
          <button key={m.view} type="button" onClick={() => onGo(m.view)} aria-label={`${m.title}. ${m.desc}`}
            className={`glass tap rounded-[22px] p-4 text-left card-in ${m.view === "home-space" ? "col-span-2" : ""}`} style={{ animationDelay: `${i * 0.06}s` }}>
            <span className="text-3xl" aria-hidden>{m.icon}</span>
            <span className="block font-black text-[#49336D] mt-1 leading-tight">{m.title}</span>
            <span className="block text-sm font-semibold text-[#7655A6] leading-snug">{m.desc}</span>
          </button>
        ))}
      </div>

      <div className="glass rounded-[24px] p-4 mt-4 card-in">
        <p className="font-black text-[#49336D]">💡 Prueba a decirme:</p>
        <div className="flex flex-wrap gap-2 mt-2">
          {["Quiero leer una carta", "Llévame a la cocina", "Quiero salir de casa", "Ayúdame"].map((s) => (
            <span key={s} className="chip px-3 py-1.5 bg-[#EDE4F8] text-[#49336D] text-sm" aria-hidden>{s}</span>
          ))}
        </div>
        <p className="text-sm font-semibold text-[#7655A6] mt-2">Pulsa el orbe y habla, o entra en Conversar para escribirme.</p>
      </div>
    </section>
  );
}

/* ============ Conversar ============ */
function ChatView({ chats, interim, orb, settings, onListen, onStop, onSend, onSuggest, onQuick, onToggleContinuous, chatEndRef, statusMsg }: {
  chats: ChatMsg[]; interim: string; orb: OrbState; settings: FullSettings;
  onListen: () => void; onStop: () => void; onSend: (t: string) => void; onSuggest: (t: string) => void;
  onQuick: (v: ViewKey) => void; onToggleContinuous: () => void; chatEndRef: React.RefObject<HTMLDivElement | null>; statusMsg: string;
}) {
  const [draft, setDraft] = useState("");
  const submit = (e: React.FormEvent) => { e.preventDefault(); const t = draft.trim(); if (!t) return; setDraft(""); onSend(t); };
  return (
    <section aria-labelledby="chat-title" className="flex flex-col">
      <h1 id="chat-title" className="text-white font-black text-2xl px-1">Conversar con TE ESCUCHO</h1>
      <p className="text-[#DCCCF5] font-semibold px-1 mb-3">Habla con naturalidad. Pregunto, explico y confirmo antes de acciones importantes. Di “detente”, “repite” o “ayúdame” cuando lo necesites.</p>

      <div className="glass rounded-[26px] p-4 flex flex-col gap-3 min-h-[300px] max-h-[52vh] overflow-y-auto nice-scroll" role="log" aria-label="Conversación con TE ESCUCHO">
        {chats.length === 0 && (
          <div className="text-center py-8">
            <Logo size={72} />
            <p className="font-extrabold text-[#49336D] mt-2">Hola, soy TE ESCUCHO.</p>
            <p className="text-[#7655A6] font-semibold">Pulsa el micrófono y cuéntame qué necesitas,<br />o escribe tu mensaje abajo.</p>
          </div>
        )}
        {chats.map((m, i) => (
          <div key={i} className={`max-w-[88%] rounded-[20px] px-4 py-3 ${m.role === "user" ? "self-end bg-[#49336D] text-white rounded-br-md" : "self-start bg-[#EDE4F8] text-[#35313D] rounded-bl-md border border-[#DCCCF5]"}`}>
            <p className="text-[11px] font-black opacity-70 mb-0.5">{m.role === "user" ? "TÚ" : "TE ESCUCHO"} · {m.time}</p>
            <p className="leading-snug">{m.text}</p>
          </div>
        ))}
        {interim && (
          <div className="self-end max-w-[88%] rounded-[20px] rounded-br-md px-4 py-3 bg-[#55BDB2] text-white opacity-80" aria-live="polite">
            <p className="text-[11px] font-black mb-0.5">ESCUCHÁNDOTE…</p><p>{interim}</p>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>
      <p className="sr-only" role="status">{statusMsg}</p>

      <div className="flex flex-wrap gap-2 mt-3" aria-label="Sugerencias para hablar">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" onClick={() => onSuggest(s)} className="chip tap px-3 bg-white/90 text-[#49336D] text-sm shadow" aria-label={`Decir: ${s}`}>{s}</button>
        ))}
      </div>

      <div className="flex items-center gap-2 mt-3">
        <button type="button" onClick={orb === "listening" ? onStop : orb === "speaking" ? onStop : onListen}
          className={`tap rounded-full w-[64px] h-[64px] shrink-0 grid place-items-center text-2xl text-white shadow-xl ${orb === "listening" ? "bg-[#55BDB2] animate-pulse" : orb === "speaking" ? "bg-[#7655A6]" : "bg-[#49336D]"}`}
          aria-label={orb === "listening" ? "Detener la escucha" : orb === "speaking" ? "Interrumpir al asistente" : "Hablar con TE ESCUCHO"}>
          {orb === "listening" || orb === "speaking" ? "⏹" : "🎙️"}
        </button>
        <form onSubmit={submit} className="flex-1 flex gap-2">
          <label htmlFor="chat-input" className="sr-only">Escribe tu mensaje para TE ESCUCHO</label>
          <input id="chat-input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Escribe o pulsa el micrófono…" className="field flex-1 !rounded-full" />
          <button type="submit" className="btn-primary tap px-5 !rounded-full" aria-label="Enviar mensaje escrito">Enviar</button>
        </form>
      </div>

      <div className="glass rounded-[22px] p-3 mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={onToggleContinuous} aria-pressed={settings.continuous}
          className={`chip tap px-4 ${settings.continuous ? "bg-[#55BDB2] text-white" : "bg-[#EDE4F8] text-[#49336D]"}`}
          aria-label={`Conversación continua ${settings.continuous ? "activada" : "desactivada"}. Activar o desactivar`}>
          {settings.continuous ? "🔄 Continua: activada" : "🔄 Continua: apagada"}
        </button>
        <span className="text-sm font-bold text-[#7655A6]">Con la continua activada te escucharé tras cada respuesta. Di “detente” para parar.</span>
      </div>

      <h2 className="text-white font-black mt-4 mb-2 px-1">Acciones rápidas</h2>
      <div className="flex flex-wrap gap-2">
        {([["read", "📄 Leer un texto"], ["objects", "👁️ Reconocer objeto"], ["home-space", "🏠 Ir a una habitación"], ["navigate", "🧭 Orientarme"], ["learn", "🎧 Escuchar un audiolibro"]] as [ViewKey, string][]).map(([v, l]) => (
          <button key={v} type="button" onClick={() => onQuick(v)} className="chip tap px-4 bg-white/90 text-[#49336D] shadow" aria-label={l}>{l}</button>
        ))}
      </div>
    </section>
  );
}

/* ============ Leer textos (OCR real con Tesseract.js) ============ */
function ReadView({ settings, say, stopAll, apiPost }: {
  settings: FullSettings; say: (t: string, o?: { thenListen?: boolean; alert?: boolean }) => string; stopAll: () => void;
  apiPost: (b: Record<string, unknown>) => Promise<{ ok: boolean }>;
}) {
  const [photo, setPhoto] = useState(""); const [text, setText] = useState("");
  const [progress, setProgress] = useState(0); const [busy, setBusy] = useState(false);
  const [paragraphs, setParagraphs] = useState<string[]>([]); const [pIdx, setPIdx] = useState(-1);
  const [paused, setPaused] = useState(false); const [rate, setRate] = useState(settings.rate);
  const [byParagraph, setByParagraph] = useState(false);
  const rateRef = useRef(rate); rateRef.current = rate;

  const speakText = (t: string) => say(t);
  const readAll = () => { if (!text.trim()) return; setPaused(false); setPIdx(-1); speakText(text); };
  const readParagraphs = () => {
    const ps = text.split(/\n{1,}/).map((x) => x.trim()).filter(Boolean);
    if (!ps.length) return;
    setParagraphs(ps); setPIdx(0); setPaused(false);
    say(`Lectura por párrafos. ${ps.length} párrafos. Primero: ${ps[0]}`, {});
  };
  const nextParagraph = () => {
    if (pIdx < 0) return readParagraphs();
    const n = pIdx + 1;
    if (n >= paragraphs.length) { say("Eso fue todo el documento. ¿Quieres que lo repita desde el principio?"); setPIdx(-1); return; }
    setPIdx(n); say(`Párrafo ${n + 1} de ${paragraphs.length}. ${paragraphs[n]}`);
  };
  const prevParagraph = () => {
    if (pIdx <= 0) return;
    const n = pIdx - 1; setPIdx(n); say(`Párrafo ${n + 1} de ${paragraphs.length}. ${paragraphs[n]}`);
  };

  const runOcr = async (dataUrl: string) => {
    setPhoto(dataUrl); setBusy(true); setProgress(0); setText(""); setParagraphs([]); setPIdx(-1);
    say("Analizando la imagen. Esto puede tardar unos segundos la primera vez. Mantén el documento estable.");
    try {
      const { default: Tesseract } = await import("tesseract.js");
      const result = await Tesseract.recognize(dataUrl, "spa+eng", {
        logger: (m) => { if (m.status === "recognizing text") setProgress(Math.round(m.progress * 100)); },
      });
      const out = (result.data.text || "").trim();
      setBusy(false);
      if (out.length < 12) {
        setText("");
        say("No puedo reconocer correctamente el documento. La imagen puede estar oscura o movida. ¿Quieres intentar tomar otra fotografía, más cerca y con más luz?", { alert: true });
      } else {
        setText(out);
        void apiPost({ action: "addHistory", kind: "texto leído", title: `Documento leído (${new Date().toLocaleString("es-ES")})`, content: out });
        say(`He reconocido el texto. Dice: ${out.slice(0, 600)}${out.length > 600 ? "… Puedes escuchar el texto completo con el botón Leer todo." : ""}`);
      }
    } catch {
      setBusy(false);
      say("El OCR no pudo ejecutarse en este dispositivo o navegador. Puedes escribir o pegar el texto en el cuadro de edición y te lo leeré en voz alta igualmente.", { alert: true });
    }
  };

  const sample = "Querida familia: Les escribo para contarles que ya instalé TE ESCUCHO en mi teléfono. Ahora puedo leer mis cartas, saber qué tengo delante y moverme por la casa con más confianza. La voz me acompaña paso a paso, me pregunta antes de actuar y nunca inventa lo que no puede ver. Un abrazo muy fuerte.";

  return (
    <section aria-labelledby="read-title">
      <h1 id="read-title" className="text-white font-black text-2xl px-1">Leer textos</h1>
      <p className="text-[#DCCCF5] font-semibold px-1 mb-3">Voy a activar la cámara. Coloca el documento frente a tu teléfono, sobre una superficie plana, con buena luz. Cuando detecte el texto, te avisaré y lo leeré en voz alta.</p>

      <CameraBox activeLabel="leer un documento" onCapture={(u) => void runOcr(u)} />

      {photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="Fotografía capturada del documento" className="w-full rounded-[22px] mt-3 border-4 border-white/50 aspect-[16/9] object-cover" />
      )}
      {busy && (
        <div className="glass rounded-[22px] p-4 mt-3" role="status" aria-live="polite">
          <p className="font-black text-[#49336D]">Reconociendo texto… {progress}%</p>
          <div className="h-4 rounded-full bg-[#EDE4F8] mt-2 overflow-hidden"><div className="h-full bg-gradient-to-r from-[#55BDB2] to-[#7655A6] transition-all" style={{ width: `${Math.max(4, progress)}%` }} /></div>
        </div>
      )}

      <div className="flex flex-wrap gap-2 mt-3">
        <button type="button" onClick={() => { setText(sample); say(`Texto de ejemplo cargado. Dice: ${sample}`); }} className="chip tap px-4 bg-white text-[#49336D] shadow" aria-label="Cargar un texto de ejemplo para escuchar la lectura">📝 Usar texto de ejemplo</button>
        <button type="button" onClick={() => say("Coloca el documento plano, a unos treinta centímetros, apunta al centro y pulsa Capturar foto. Si la imagen sale oscura, acércate a una ventana o enciende una luz. Yo te avisaré si no puedo leerla.")} className="chip tap px-4 bg-white/85 text-[#49336D]" aria-label="Escuchar consejos para fotografiar documentos">💡 Consejos de foto</button>
      </div>

      <div className="glass rounded-[26px] p-4 mt-3">
        <label htmlFor="ocr-text" className="font-black text-[#49336D] block mb-1">Texto reconocido (puedes editarlo)</label>
        <textarea id="ocr-text" value={text} onChange={(e) => setText(e.target.value)} rows={7} className="field nice-scroll" placeholder="Aquí aparecerá el texto del documento. También puedes escribir o pegar un texto y pedirme que lo lea." aria-describedby="ocr-help" />
        <p id="ocr-help" className="text-sm font-semibold text-[#7655A6] mt-1">{text ? `${text.length} caracteres · ${text.split(/\s+/).filter(Boolean).length} palabras` : "Todavía no hay texto. Captura una foto o usa el ejemplo."}</p>

        <div className="grid grid-cols-2 gap-2 mt-3">
          <button type="button" onClick={readAll} disabled={!text.trim()} className="btn-primary tap py-3 disabled:opacity-50" aria-label="Leer todo el texto en voz alta">▶ Leer todo</button>
          <button type="button" onClick={() => { stopAll(); setPaused(true); }} className="chip tap bg-[#EDE4F8] text-[#49336D] py-3" aria-label="Pausar la lectura">⏸ Pausar</button>
          <button type="button" onClick={() => { if (!text.trim()) return; setPaused(false); say(text); }} className="chip tap bg-[#EDE4F8] text-[#49336D] py-3" aria-label="Continuar la lectura">▶ Continuar</button>
          <button type="button" onClick={readAll} disabled={!text.trim()} className="chip tap bg-[#EDE4F8] text-[#49336D] py-3 disabled:opacity-50" aria-label="Repetir la lectura desde el principio">🔁 Repetir</button>
          <button type="button" onClick={readParagraphs} disabled={!text.trim()} className="chip tap bg-[#BCE9E4] text-[#205E57] py-3 disabled:opacity-50" aria-label="Leer por párrafos">¶ Leer por párrafos</button>
          <button type="button" onClick={nextParagraph} disabled={pIdx < 0} className="chip tap bg-[#BCE9E4] text-[#205E57] py-3 disabled:opacity-50" aria-label="Siguiente párrafo">Siguiente ¶</button>
          <button type="button" onClick={prevParagraph} disabled={pIdx <= 0} className="chip tap bg-[#EDE4F8] text-[#49336D] py-3 disabled:opacity-50" aria-label="Párrafo anterior">¶ Anterior</button>
          <button type="button" onClick={() => { if (text.trim()) { void apiPost({ action: "addHistory", kind: "texto leído", title: "Texto guardado manualmente", content: text }); say("Texto guardado en tu historial."); playSound("success", settings); } }} disabled={!text.trim()} className="chip tap bg-[#EDE4F8] text-[#49336D] py-3 disabled:opacity-50" aria-label="Guardar este texto en el historial">💾 Guardar</button>
        </div>
        {paused && <p className="font-bold text-[#7655A6] mt-2" role="status">Lectura en pausa. Pulsa Continuar cuando quieras.</p>}
        {pIdx >= 0 && <p className="font-bold text-[#49336D] mt-2" role="status">Párrafo {pIdx + 1} de {paragraphs.length}</p>}

        <div className="mt-4">
          <label htmlFor="read-rate" className="font-extrabold text-[#49336D] block">Velocidad de lectura: {rate.toFixed(2)}×</label>
          <input id="read-rate" type="range" min={0.6} max={1.6} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full accent-[#7655A6] h-10" aria-label="Velocidad de lectura" />
          <div className="flex gap-2">
            {[0.8, 1, 1.25].map((r) => (
              <button key={r} type="button" onClick={() => setRate(r)} className={`chip tap px-4 ${rate === r ? "bg-[#49336D] text-white" : "bg-[#EDE4F8] text-[#49336D]"}`} aria-label={`Velocidad ${r} veces`}>{r}×</button>
            ))}
            <label className="chip tap px-3 bg-[#EDE4F8] text-[#49336D] flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={byParagraph} onChange={(e) => setByParagraph(e.target.checked)} className="w-5 h-5 accent-[#7655A6]" aria-label="Leer siempre por párrafos" /> Por párrafos
            </label>
          </div>
          <p className="text-sm font-semibold text-[#7655A6] mt-2">La velocidad de lectura se aplica a mi voz al pulsar Leer.</p>
        </div>
      </div>
    </section>
  );
}

/* ============ Reconocer objetos ============ */
function ObjectsView({ settings, say, stopAll, apiPost }: {
  settings: FullSettings; say: (t: string, o?: { thenListen?: boolean; alert?: boolean }) => string; stopAll: () => void;
  apiPost: (b: Record<string, unknown>) => Promise<{ ok: boolean }>;
}) {
  const [photo, setPhoto] = useState(""); const [desc, setDesc] = useState("");
  const [busy, setBusy] = useState(false); const [confirmObj, setConfirmObj] = useState("");
  const candidates = ["una silla", "una mesa", "una puerta", "una ventana", "un sofá", "una cama", "un electrodoméstico", "una prenda de ropa", "una persona", "un animal", "comida o un alimento", "un objeto en el suelo"];

  const analyze = async (dataUrl: string) => {
    setPhoto(dataUrl); setBusy(true); setDesc(""); setConfirmObj("");
    say("Analizando la imagen. Te diré lo que puedo distinguir y lo que no, sin inventar nada.");
    const a = await analyzeImage(dataUrl);
    setBusy(false);
    const text = `Delante de ti, la cámara capta principalmente tonos de ${a.palette.slice(0, 3).map((p) => `${p.name} (${p.pct}%)`).join(", ")}. ${a.zones} ${a.brightness} No puedo afirmar con certeza qué objeto es solo con estos datos de color: para identificarlo mejor, dime qué crees que tienes delante o pulsa una de las opciones de abajo, y te ayudo a describirlo.`;
    setDesc(text);
    void apiPost({ action: "addHistory", kind: "objeto reconocido", title: "Análisis de objeto con cámara", content: text });
    say(text);
  };

  const pick = (obj: string) => {
    setConfirmObj(obj);
    const a = desc;
    const extra = `Has indicado que podría ser ${obj}. Con la información de la imagen: ${a ? a.split("No puedo afirmar")[0] : ""} Si quieres, dime de qué color es o dónde está exactamente —por ejemplo, a tu derecha— y lo registro en tu historial.`;
    setDesc(extra);
    void apiPost({ action: "addHistory", kind: "objeto reconocido", title: `Objeto identificado por ti: ${obj}`, content: extra });
    say(extra);
  };

  return (
    <section aria-labelledby="obj-title">
      <h1 id="obj-title" className="text-white font-black text-2xl px-1">Reconocer objetos</h1>
      <p className="text-[#DCCCF5] font-semibold px-1 mb-3">Apunta la cámara a lo que quieres identificar y pulsa Capturar. Describiré colores, zonas y luz con honestidad. Si algo es incierto, te lo diré claramente.</p>
      <CameraBox activeLabel="reconocer objetos" onCapture={(u) => void analyze(u)} />
      {busy && <p className="glass rounded-2xl p-4 mt-3 font-black text-[#49336D]" role="status">Analizando… mantén firme el teléfono.</p>}
      {photo && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="Fotografía capturada para reconocer objetos" className="w-full rounded-[22px] mt-3 border-4 border-white/50 aspect-[16/9] object-cover" />
          <div className="glass rounded-[24px] p-4 mt-3" role="status" aria-live="polite">
            <p className="font-black text-[#49336D]">Mi descripción</p>
            <p className="mt-1 leading-snug">{desc || "Pulsa Capturar foto para analizar la imagen."}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <button type="button" onClick={() => desc && say(desc)} className="chip tap px-4 bg-[#49336D] text-white" aria-label="Repetir la descripción">🔊 Repetir</button>
              <button type="button" onClick={() => { stopAll(); }} className="chip tap px-4 bg-[#EDE4F8] text-[#49336D]" aria-label="Detener la voz">⏹ Detener</button>
            </div>
          </div>
          <div className="glass rounded-[24px] p-4 mt-3">
            <p className="font-black text-[#49336D]">¿Qué crees que es? Tócalo y lo describimos juntos:</p>
            <div className="flex flex-wrap gap-2 mt-2">
              {candidates.map((c) => (
                <button key={c} type="button" onClick={() => pick(c)} aria-pressed={confirmObj === c}
                  className={`chip tap px-3 text-sm ${confirmObj === c ? "bg-[#55BDB2] text-white" : "bg-[#EDE4F8] text-[#49336D]"}`}
                  aria-label={`Es ${c}`}>{c}</button>
              ))}
            </div>
            <p className="text-sm font-semibold text-[#7655A6] mt-2">También puedes preguntarme por voz: “¿Qué tengo delante?”, “¿De qué color es?” o “Descríbeme lo que ves”.</p>
          </div>
        </>
      )}
      <div className="glass rounded-[24px] p-4 mt-3">
        <p className="font-black text-[#49336D]">⚠️ Con honestidad</p>
        <p className="text-[15px] mt-1">Esta versión analiza color, luz y zonas de la imagen desde el dispositivo. Para un reconocimiento automático de objetos por IA se necesita el servicio visual del backend (ver Ajustes → IA) o el modelo en el APK. Nunca afirmaré que un camino está libre sin evidencia suficiente.</p>
      </div>
    </section>
  );
}

/* ============ Identificar colores ============ */
function ColorsView({ settings, say, stopAll, apiPost }: {
  settings: FullSettings; say: (t: string, o?: { thenListen?: boolean; alert?: boolean }) => string; stopAll: () => void;
  apiPost: (b: Record<string, unknown>) => Promise<{ ok: boolean }>;
}) {
  const [photo, setPhoto] = useState("");
  const [result, setResult] = useState<{ palette: { name: string; hex: string; pct: number }[]; zones: string; brightness: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const analyze = async (dataUrl: string) => {
    setPhoto(dataUrl); setBusy(true); setResult(null);
    say("Analizando los colores de la imagen.");
    const a = await analyzeImage(dataUrl);
    setBusy(false); setResult(a);
    const text = `El color predominante parece ser ${a.dominant}. La paleta detectada es: ${a.palette.map((p) => `${p.name}, ${p.pct}%`).join("; ")}. ${a.zones} ${a.brightness}`;
    void apiPost({ action: "addHistory", kind: "color identificado", title: `Color predominante: ${a.dominant}`, content: text });
    say(text);
  };

  return (
    <section aria-labelledby="col-title">
      <h1 id="col-title" className="text-white font-black text-2xl px-1">Identificar colores</h1>
      <p className="text-[#DCCCF5] font-semibold px-1 mb-3">Acerca la prenda u objeto a la cámara con buena luz y pulsa Capturar. Te diré el color predominante y las combinaciones que detecte.</p>
      <CameraBox activeLabel="identificar colores" onCapture={(u) => void analyze(u)} />
      {busy && <p className="glass rounded-2xl p-4 mt-3 font-black text-[#49336D]" role="status">Analizando colores…</p>}
      {photo && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="Fotografía capturada para identificar colores" className="w-full rounded-[22px] mt-3 border-4 border-white/50 aspect-[16/9] object-cover" />
          {result && (
            <div className="glass rounded-[24px] p-4 mt-3" role="status" aria-live="polite">
              <p className="font-black text-[#49336D] text-lg">Color predominante: {result.palette[0]?.name}</p>
              <p className="mt-1">{result.zones} {result.brightness}</p>
              <div className="grid grid-cols-2 gap-2 mt-3">
                {result.palette.map((p) => (
                  <button key={p.name + p.hex} type="button" onClick={() => say(`Este tono es ${p.name}, con un ${p.pct} por ciento de la imagen.`)}
                    className="tap rounded-2xl p-3 text-left border-2 border-white shadow" style={{ background: p.hex }}
                    aria-label={`Color ${p.name}, ${p.pct} por ciento. Pulsa para escucharlo`}>
                    <span className="font-black bg-white/85 rounded-lg px-2 py-0.5 inline-block">{p.name} · {p.pct}%</span>
                  </button>
                ))}
              </div>
              <p className="text-sm font-semibold text-[#7655A6] mt-2">Combinación principal: {result.palette.slice(0, 2).map((p) => p.name).join(" con ")}. Pulsa cada color para escucharlo.</p>
              <div className="flex gap-2 mt-3">
                <button type="button" onClick={() => result && say(`El color predominante es ${result.palette[0]?.name}. La paleta es: ${result.palette.map((p) => `${p.name}, ${p.pct}%`).join(", ")}.`)} className="chip tap px-4 bg-[#49336D] text-white" aria-label="Repetir los colores">🔊 Repetir</button>
                <button type="button" onClick={() => stopAll()} className="chip tap px-4 bg-[#EDE4F8] text-[#49336D]" aria-label="Detener la voz">⏹ Detener</button>
              </div>
            </div>
          )}
        </>
      )}
      <div className="glass rounded-[24px] p-4 mt-3">
        <p className="font-black text-[#49336D]">Consejos para prendas</p>
        <ul className="list-disc pl-5 mt-1 text-[15px] space-y-1">
          <li>Usa luz natural si puedes; la luz amarilla altera los colores.</li>
          <li>Extiende la prenda sobre una superficie clara y contrasta el fondo.</li>
          <li>Si detecto varios tonos, te describiré la combinación, por ejemplo: “azul con detalles blancos”.</li>
        </ul>
      </div>
    </section>
  );
}

/* ============ Mi espacio seguro: mapa del hogar ============ */
function HomeSpaceView({ rooms, conns, currentRoom, setCurrentRoom, settings, say, stopAll, apiPost, setRooms, setConns, contacts, setContacts }: {
  rooms: Room[]; conns: Conn[]; currentRoom: string; setCurrentRoom: (r: string) => void;
  settings: FullSettings; say: (t: string, o?: { thenListen?: boolean; alert?: boolean }) => string; stopAll: () => void;
  apiPost: (b: Record<string, unknown>) => Promise<{ ok: boolean; room?: Room }>;
  setRooms: React.Dispatch<React.SetStateAction<Room[]>>; setConns: React.Dispatch<React.SetStateAction<Conn[]>>;
  contacts: Contact[]; setContacts: React.Dispatch<React.SetStateAction<Contact[]>>;
}) {
  const [rName, setRName] = useState(""); const [rType, setRType] = useState("Sala");
  const [rLand, setRLand] = useState(""); const [rFurn, setRFurn] = useState(""); const [rEntry, setREntry] = useState(false);
  const [fromR, setFromR] = useState("Sala"); const [toR, setToR] = useState("Pasillo");
  const [dest, setDest] = useState("Cocina"); const [routeText, setRouteText] = useState("");
  const [explore, setExplore] = useState("");
  const [cName, setCName] = useState(""); const [cPhone, setCPhone] = useState(""); const [cRel, setCRel] = useState("");
  const [msg, setMsg] = useState("");

  const ctxRooms: RoomLite[] = rooms.map((r) => ({ name: r.name, roomType: r.roomType, landmarks: r.landmarks, furniture: r.furniture, isEntry: r.isEntry }));

  const addRoom = async (e: React.FormEvent) => {
    e.preventDefault(); if (!rName.trim()) return;
    const payload = { name: rName.trim(), roomType: rType, landmarks: rLand, furniture: rFurn, isEntry: rEntry };
    const res = await apiPost({ action: "addRoom", ...payload });
    if (res.room) setRooms((rs) => [...rs, res.room!]);
    else setRooms((rs) => [...rs, { ...payload, isEntry: payload.isEntry ? 1 : 0, id: Date.now() }]);
    setMsg(`Habitación ${payload.name} registrada.`); say(`He guardado ${payload.name} como tu ${rType.toLowerCase()}. ¿Quieres registrar otra habitación o conectar esta con otra?`);
    setRName(""); setRLand(""); setRFurn(""); setREntry(false);
  };
  const delRoom = async (room: Room) => {
    await apiPost({ action: "deleteRoom", id: room.id });
    setRooms((rs) => rs.filter((r) => r.id !== room.id));
    setConns((cs) => cs.filter((c) => c.fromRoom !== room.name && c.toRoom !== room.name));
    say(`He eliminado ${room.name} del mapa.`);
  };
  const addConn = async () => {
    if (fromR === toR) { setMsg("Elige dos habitaciones distintas para conectarlas."); return; }
    const res = await apiPost({ action: "addConnection", fromRoom: fromR, toRoom: toR });
    setConns((cs) => [...cs, { id: res.ok ? Date.now() : Date.now(), fromRoom: fromR, toRoom: toR }]);
    say(`Conecté ${fromR} con ${toR}. Ya puedo guiarte entre ellas según tu mapa.`);
    setMsg(`${fromR} ↔ ${toR} conectado.`);
  };
  const delConn = async (c: Conn) => { await apiPost({ action: "deleteConnection", id: c.id }); setConns((cs) => cs.filter((x) => x.id !== c.id)); };

  const askRoute = () => {
    const t = routeToHome(ctxRooms, conns, currentRoom, dest);
    setRouteText(t); say(t);
  };
  const askExit = () => {
    const t = exitRoute(ctxRooms, conns, currentRoom);
    setRouteText(t); say(t);
  };
  const explorePhoto = async (dataUrl: string) => {
    say("Exploro el entorno con la cámara. Un momento.");
    const a = await analyzeImage(dataUrl);
    const t = `Estás en ${currentRoom}. En la imagen predominan tonos de ${a.palette.slice(0, 3).map((p) => p.name).join(", ")}. ${a.zones} ${a.brightness} ${a.brightness.includes("oscura") ? "Con poca luz no puedo descartar obstáculos: avanza con tu bastón o guía habitual." : "Si notas algo inesperado, detente y verifica el espacio antes de continuar. ¿Quieres que exploremos un poco más esta habitación?"}`;
    setExplore(t); say(t);
    void apiPost({ action: "addHistory", kind: "exploración del hogar", title: `Exploración en ${currentRoom}`, content: t });
  };

  // Mapa visual SVG simple (grafo)
  const pos = useMemo(() => {
    const m = new Map<string, { x: number; y: number }>();
    rooms.forEach((r, i) => {
      const ang = (i / Math.max(1, rooms.length)) * Math.PI * 2 - Math.PI / 2;
      m.set(r.name, { x: 160 + Math.cos(ang) * 105, y: 110 + Math.sin(ang) * 72 });
    });
    return m;
  }, [rooms]);

  return (
    <section aria-labelledby="home-title">
      <h1 id="home-title" className="text-white font-black text-2xl px-1">Mi espacio seguro</h1>
      <p className="text-[#DCCCF5] font-semibold px-1 mb-3">Tu mapa personal del hogar: habitaciones, conexiones y referencias. Solo se guarda lo que tú registras. Nunca prometo un camino libre sin evidencia suficiente.</p>

      <div className="glass rounded-[26px] p-4">
        <label htmlFor="cur-room" className="font-black text-[#49336D] block mb-1">¿En qué habitación estás ahora?</label>
        <select id="cur-room" value={currentRoom} onChange={(e) => { setCurrentRoom(e.target.value); say(`Perfecto, estás en ${e.target.value}. Desde aquí puedo guiarte. ¿A dónde quieres ir?`); }} className="field" aria-label="Habitación actual">
          {rooms.map((r) => <option key={r.id} value={r.name}>{r.name}{r.isEntry ? " (entrada principal)" : ""}</option>)}
        </select>

        {rooms.length > 0 && (
          <svg viewBox="0 0 320 220" className="w-full mt-3 rounded-[20px] bg-[#EDE4F8]" role="img" aria-label={`Mapa de tu casa: ${rooms.map((r) => r.name).join(", ")}. Conexiones: ${conns.map((c) => `${c.fromRoom} con ${c.toRoom}`).join(", ")}`}>
            {conns.map((c) => {
              const a = pos.get(c.fromRoom), b = pos.get(c.toRoom); if (!a || !b) return null;
              return <line key={c.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#55BDB2" strokeWidth="3" strokeDasharray="6 4" />;
            })}
            {rooms.map((r) => {
              const p = pos.get(r.name)!; const cur = r.name === currentRoom;
              return (
                <g key={r.id}>
                  <circle cx={p.x} cy={p.y} r={cur ? 21 : 17} fill={cur ? "#55BDB2" : "#7655A6"} stroke="#fff" strokeWidth="3" />
                  <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">{r.name.slice(0, 9)}</text>
                  {r.isEntry === 1 && <text x={p.x} y={p.y - 24} textAnchor="middle" fontSize="11" fontWeight="800" fill="#49336D">🚪 Entrada</text>}
                </g>
              );
            })}
          </svg>
        )}
        <p className="text-sm font-bold text-[#7655A6] mt-1">● Tu posición actual · 🚪 entrada principal · líneas = conexiones registradas</p>

        <div className="grid grid-cols-2 gap-2 mt-3">
          <button type="button" onClick={askExit} className="btn-primary tap py-3 px-3" aria-label="Ayúdame a salir de casa: buscar la ruta a la puerta principal">🚪 Ayúdame a salir</button>
          <button type="button" onClick={() => say("Detente un momento y comprueba tu entorno con tu bastón o guía. No afirmaré que el camino está libre si no puedo comprobarlo. Si hay un posible obstáculo, retrocede y verifica con calma.")} className="chip tap bg-[#FDF0E2] text-[#8A4B12] border-2 border-[#F2C894] py-3 px-3" aria-label="Comprobar obstáculos antes de avanzar">⚠️ Comprobar obstáculos</button>
        </div>

        <div className="mt-4">
          <label htmlFor="dest-room" className="font-extrabold text-[#49336D] block mb-1">¿A dónde quieres ir?</label>
          <div className="flex gap-2">
            <select id="dest-room" value={dest} onChange={(e) => setDest(e.target.value)} className="field flex-1" aria-label="Habitación de destino">
              {rooms.map((r) => <option key={r.id} value={r.name}>{r.name}</option>)}
            </select>
            <button type="button" onClick={askRoute} className="btn-teal tap px-4 shrink-0" aria-label={`Guiarme desde ${currentRoom} hasta ${dest}`}>Guiarme</button>
          </div>
          {routeText && <div className="mt-3 rounded-2xl bg-[#EDE4F8] border-2 border-[#DCCCF5] p-3 font-semibold" role="status" aria-live="polite">{routeText}</div>}
        </div>
      </div>

      <div className="glass rounded-[26px] p-4 mt-3">
        <h2 className="font-black text-[#49336D] text-lg">Explorar con la cámara</h2>
        <p className="text-[15px] font-semibold text-[#7655A6]">Describe lo que observa ahora mismo en {currentRoom}. No se guardan imágenes: solo la descripción, si tú la guardas en el historial.</p>
        <div className="mt-2"><CameraBox activeLabel="explorar la habitación" onCapture={(u) => void explorePhoto(u)} /></div>
        {explore && <p className="mt-3 font-semibold rounded-2xl bg-[#EDE4F8] p-3" role="status">{explore}</p>}
      </div>

      <form onSubmit={(e) => void addRoom(e)} className="glass rounded-[26px] p-4 mt-3 space-y-3" aria-label="Registrar una habitación">
        <h2 className="font-black text-[#49336D] text-lg">Registrar habitación</h2>
        <div>
          <label htmlFor="rn" className="font-extrabold text-[#49336D] block mb-1">Nombre (ejemplo: Cocina)</label>
          <input id="rn" value={rName} onChange={(e) => setRName(e.target.value)} className="field" required placeholder="Nombre de la habitación" />
        </div>
        <div>
          <label htmlFor="rt" className="font-extrabold text-[#49336D] block mb-1">Tipo de espacio</label>
          <select id="rt" value={rType} onChange={(e) => setRType(e.target.value)} className="field">
            {["Sala", "Cocina", "Dormitorio", "Baño", "Pasillo", "Comedor", "Entrada", "Escaleras", "Otra"].map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="rl" className="font-extrabold text-[#49336D] block mb-1">Puntos de referencia</label>
          <input id="rl" value={rLand} onChange={(e) => setRLand(e.target.value)} className="field" placeholder="Ej.: fogones a la derecha, fregadero frente a la ventana" />
        </div>
        <div>
          <label htmlFor="rf" className="font-extrabold text-[#49336D] block mb-1">Muebles importantes</label>
          <input id="rf" value={rFurn} onChange={(e) => setRFurn(e.target.value)} className="field" placeholder="Ej.: nevera, mesa, armarios" />
        </div>
        <label className="chip tap px-4 bg-[#EDE4F8] text-[#49336D] flex items-center gap-2 cursor-pointer w-fit">
          <input type="checkbox" checked={rEntry} onChange={(e) => setREntry(e.target.checked)} className="w-5 h-5 accent-[#7655A6]" aria-label="Marcar como entrada principal de la casa" />
          Es la entrada principal 🚪
        </label>
        <button type="submit" className="btn-primary tap w-full py-3" aria-label="Guardar esta habitación en mi mapa">Guardar habitación</button>
      </form>

      <div className="glass rounded-[26px] p-4 mt-3">
        <h2 className="font-black text-[#49336D] text-lg">Conectar habitaciones</h2>
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          <select value={fromR} onChange={(e) => setFromR(e.target.value)} className="field flex-1 min-w-[120px]" aria-label="Primera habitación de la conexión">{rooms.map((r) => <option key={r.id}>{r.name}</option>)}</select>
          <span aria-hidden className="font-black text-[#55BDB2]">↔</span>
          <select value={toR} onChange={(e) => setToR(e.target.value)} className="field flex-1 min-w-[120px]" aria-label="Segunda habitación de la conexión">{rooms.map((r) => <option key={r.id}>{r.name}</option>)}</select>
          <button type="button" onClick={() => void addConn()} className="btn-teal tap px-4" aria-label="Conectar estas habitaciones">Conectar</button>
        </div>
        <ul className="mt-3 space-y-2">
          {conns.map((c) => (
            <li key={c.id} className="flex items-center gap-2 bg-[#EDE4F8] rounded-2xl px-3 py-2">
              <span className="font-bold flex-1">{c.fromRoom} ↔ {c.toRoom}</span>
              <button type="button" onClick={() => void delConn(c)} className="chip tap px-3 bg-white text-red-700" aria-label={`Eliminar conexión entre ${c.fromRoom} y ${c.toRoom}`}>Eliminar</button>
            </li>
          ))}
          {conns.length === 0 && <li className="font-semibold text-[#7655A6]">Aún no hay conexiones. Conecta la sala con el pasillo, por ejemplo.</li>}
        </ul>
      </div>

      <div className="glass rounded-[26px] p-4 mt-3">
        <h2 className="font-black text-[#49336D] text-lg">Tus habitaciones ({rooms.length})</h2>
        <ul className="space-y-2 mt-2">
          {rooms.map((r) => (
            <li key={r.id} className="bg-white/80 border-2 border-[#DCCCF5] rounded-2xl p-3">
              <p className="font-black text-[#49336D]">{r.name} <span className="text-[#7655A6] font-bold text-sm">· {r.roomType}{r.isEntry ? " · 🚪 Entrada principal" : ""}{r.name === currentRoom ? " · 📍 Estás aquí" : ""}</span></p>
              {r.landmarks && <p className="text-sm font-semibold">Referencias: {r.landmarks}</p>}
              {r.furniture && <p className="text-sm font-semibold">Muebles: {r.furniture}</p>}
              <div className="flex gap-2 mt-2">
                <button type="button" onClick={() => { setCurrentRoom(r.name); say(`Ahora estás en ${r.name}. ${r.landmarks ? `Referencias: ${r.landmarks}.` : ""}`); }} className="chip tap px-3 bg-[#BCE9E4] text-[#205E57] text-sm" aria-label={`Estoy en ${r.name}`}>Estoy aquí</button>
                <button type="button" onClick={() => { const t = r.landmarks ? `En ${r.name} ${r.landmarks}.` : `En ${r.name} no has guardado referencias todavía.`; say(t); setMsg(t); }} className="chip tap px-3 bg-[#EDE4F8] text-[#49336D] text-sm" aria-label={`Escuchar referencias de ${r.name}`}>🔊 Referencias</button>
                <button type="button" onClick={() => void delRoom(r)} className="chip tap px-3 bg-white text-red-700 text-sm" aria-label={`Eliminar ${r.name} del mapa`}>Eliminar</button>
              </div>
            </li>
          ))}
        </ul>
        {msg && <p role="status" className="mt-2 font-bold text-[#49336D]">{msg}</p>}
      </div>

      <div className="glass rounded-[26px] p-4 mt-3">
        <h2 className="font-black text-[#49336D] text-lg">🆘 Contactos de emergencia</h2>
        <ul className="space-y-2 mt-2">
          {contacts.map((c) => (
            <li key={c.id} className="flex items-center gap-2 bg-[#FFF7EE] border-2 border-[#F2C894] rounded-2xl px-3 py-2">
              <span className="flex-1 font-bold">{c.name} <span className="text-sm text-[#7655A6]">{c.relation} · {c.phone}</span></span>
              <a href={`tel:${c.phone.replace(/\s+/g, "")}`} className="chip tap px-3 bg-[#49336D] text-white grid place-items-center" aria-label={`Llamar a ${c.name} al ${c.phone}`}>Llamar</a>
              <button type="button" onClick={async () => { await apiPost({ action: "deleteContact", id: c.id }); setContacts((cs) => cs.filter((x) => x.id !== c.id)); }} className="chip tap px-3 bg-white text-red-700" aria-label={`Eliminar contacto ${c.name}`}>✕</button>
            </li>
          ))}
        </ul>
        <form onSubmit={async (e) => { e.preventDefault(); if (!cName || !cPhone) return; await apiPost({ action: "addContact", name: cName, phone: cPhone, relation: cRel }); setContacts((cs) => [...cs, { id: Date.now(), name: cName, phone: cPhone, relation: cRel }]); say(`Contacto de emergencia guardado: ${cName}, ${cPhone}.`); setCName(""); setCPhone(""); setCRel(""); }} className="space-y-2 mt-3">
          <label htmlFor="cn" className="sr-only">Nombre del contacto de emergencia</label>
          <input id="cn" value={cName} onChange={(e) => setCName(e.target.value)} placeholder="Nombre" className="field" required />
          <label htmlFor="cp" className="sr-only">Teléfono del contacto</label>
          <input id="cp" value={cPhone} onChange={(e) => setCPhone(e.target.value)} placeholder="Teléfono" className="field" type="tel" required />
          <label htmlFor="cr" className="sr-only">Relación con el contacto</label>
          <input id="cr" value={cRel} onChange={(e) => setCRel(e.target.value)} placeholder="Relación (hija, vecino…)" className="field" />
          <button type="submit" className="btn-primary tap w-full py-3" aria-label="Guardar contacto de emergencia">Guardar contacto</button>
        </form>
      </div>

      <div className="rounded-[24px] p-4 mt-3 bg-[#49336D] text-white border-2 border-[#DCCCF5]/50">
        <p className="font-black">🛡️ Seguridad siempre primero</p>
        <p className="text-sm mt-1 text-white/90">TE ESCUCHO acompaña, pero nunca sustituye tu bastón blanco, tu perro guía ni tu formación en orientación y movilidad. La cámara no garantiza distancias precisas ni detecta todos los obstáculos. Ante la duda: detente, verifica y pide ayuda.</p>
        <button type="button" onClick={() => stopAll()} className="chip tap px-4 bg-white text-[#49336D] mt-2" aria-label="Detener la voz">⏹ Detener voz</button>
      </div>
    </section>
  );
}

/* ============ Orientación exterior ============ */
function NavigateView({ settings, say, stopAll, apiPost, dests, setDests, contacts, rooms, homeCoords, onSaveHomeCoords }: {
  settings: FullSettings; say: (t: string, o?: { thenListen?: boolean; alert?: boolean }) => string; stopAll: () => void;
  apiPost: (b: Record<string, unknown>) => Promise<{ ok: boolean }>;
  dests: Dest[]; setDests: React.Dispatch<React.SetStateAction<Dest[]>>; contacts: Contact[]; rooms: Room[];
  homeCoords: { lat: number; lng: number } | null; onSaveHomeCoords: (c: { lat: number; lng: number }) => void;
}) {
  const [pos, setPos] = useState<{ lat: number; lng: number; acc: number } | null>(null);
  const [err, setErr] = useState(""); const [watching, setWatching] = useState(false);
  const watchRef = useRef<number | null>(null);
  const [dName, setDName] = useState(""); const [dDetail, setDDetail] = useState("");
  const [placeName, setPlaceName] = useState(""); const [msg, setMsg] = useState("");

  const onPos = useCallback((p: GeolocationPosition) => {
    setPos({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy });
    setErr("");
  }, []);
  const onErr = useCallback(() => setErr("No pude obtener tu ubicación. Revisa el permiso de ubicación y que el GPS esté activado. Te lo digo claramente en lugar de inventar datos."), []);

  const startWatch = () => {
    if (!("geolocation" in navigator)) { setErr("Este dispositivo no ofrece geolocalización. En Android se usará el GPS nativo con Cordova."); return; }
    navigator.geolocation.getCurrentPosition(onPos, onErr, { enableHighAccuracy: true, timeout: 15000 });
    watchRef.current = navigator.geolocation.watchPosition(onPos, onErr, { enableHighAccuracy: true, timeout: 20000, maximumAge: 5000 });
    setWatching(true);
    say("Activando tu ubicación. Te diré dónde estás, con la precisión del GPS en este momento.");
  };
  const stopWatch = () => { if (watchRef.current !== null) navigator.geolocation.clearWatch(watchRef.current); watchRef.current = null; setWatching(false); say("Ubicación en vivo detenida. Tu posición ya no se actualiza."); };
  useEffect(() => () => { if (watchRef.current !== null) navigator.geolocation.clearWatch(watchRef.current); }, []);

  const distHome = pos && homeCoords ? haversine(pos, homeCoords) : null;
  const fmtDist = (m: number) => (m < 1000 ? `${Math.round(m)} metros` : `${(m / 1000).toFixed(1)} kilómetros`);

  const shareLoc = async () => {
    if (!pos) { say("Primero activa tu ubicación para poder compartirla."); return; }
    const text = `Estoy en TE ESCUCHO. Mi ubicación aproximada es latitud ${pos.lat.toFixed(5)}, longitud ${pos.lng.toFixed(5)} (precisión ±${Math.round(pos.acc)} m). Mapa: https://maps.google.com/?q=${pos.lat},${pos.lng}`;
    if (navigator.share) { try { await navigator.share({ title: "Mi ubicación — TE ESCUCHO", text }); say("Ubicación compartida. ¿Necesitas algo más?"); } catch { /* cancelado */ } }
    else { await navigator.clipboard?.writeText(text).catch(() => {}); setMsg("Ubicación copiada al portapapeles. Pégala en tu aplicación de mensajes favorita."); say("Ubicación copiada. Pégala donde quieras enviarla."); }
  };

  const nearbyLinks = pos ? [
    ["Farmacia", `https://www.google.com/maps/search/farmacia/@${pos.lat},${pos.lng},15z`],
    ["Supermercado", `https://www.google.com/maps/search/supermercado/@${pos.lat},${pos.lng},15z`],
    ["Hospital / salud", `https://www.google.com/maps/search/hospital/@${pos.lat},${pos.lng},15z`],
    ["Parada de transporte", `https://www.google.com/maps/search/parada+autobus/@${pos.lat},${pos.lng},15z`],
    ["Cafetería", `https://www.google.com/maps/search/cafeteria/@${pos.lat},${pos.lng},15z`],
  ] as [string, string][] : [];

  return (
    <section aria-labelledby="nav-title">
      <h1 id="nav-title" className="text-white font-black text-2xl px-1">Orientación exterior</h1>
      <p className="text-[#DCCCF5] font-semibold px-1 mb-3">GPS, lugares cercanos, distancias y regreso a casa, siempre con voz. El GPS orienta, pero no garantiza cruces seguros: usa tus habilidades y tu bastón o perro guía.</p>

      <div className="glass rounded-[26px] p-4">
        {!watching ? (
          <button type="button" onClick={startWatch} className="btn-primary tap w-full py-3.5 text-lg" aria-label="Activar mi ubicación GPS">📍 Activar mi ubicación</button>
        ) : (
          <button type="button" onClick={stopWatch} className="chip tap w-full py-3.5 bg-[#FDF0E2] text-[#8A4B12] border-2 border-[#F2C894] font-black" aria-label="Detener la ubicación en vivo">⏹ Detener ubicación en vivo</button>
        )}
        {err && <p role="alert" className="mt-3 rounded-2xl bg-[#FFF1E6] border-2 border-[#F2C894] px-4 py-3 font-bold text-[#7A3B12]">{err}</p>}
        {pos ? (
          <div className="mt-3" role="status" aria-live="polite">
            <p className="font-black text-[#49336D] text-lg">Estás aproximadamente aquí</p>
            <p className="font-semibold">Latitud {pos.lat.toFixed(5)} · Longitud {pos.lng.toFixed(5)}<br />Precisión del GPS: ±{Math.round(pos.acc)} metros {pos.acc > 65 ? "(señal débil: las distancias son orientativas)" : "(buena señal)"}</p>
            {distHome !== null && <p className="font-black text-[#205E57] mt-1">Tu casa está a unos {fmtDist(distHome)} en línea recta.</p>}
            <div className="flex flex-wrap gap-2 mt-3">
              <button type="button" onClick={() => say(`Estás en las coordenadas ${pos.lat.toFixed(4)}, ${pos.lng.toFixed(4)}, con una precisión de ${Math.round(pos.acc)} metros.${distHome !== null ? ` Tu casa está a unos ${fmtDist(distHome)}.` : ""}`)} className="chip tap px-4 bg-[#49336D] text-white" aria-label="Escuchar dónde estoy">🔊 ¿Dónde estoy?</button>
              <button type="button" onClick={() => { onSaveHomeCoords({ lat: pos.lat, lng: pos.lng }); say("Ubicación de casa guardada en este dispositivo. Podré decirte la distancia aproximada para regresar."); setMsg("🏠 Casa guardada en este dispositivo."); }} className="chip tap px-4 bg-[#BCE9E4] text-[#205E57]" aria-label="Guardar esta ubicación como mi casa">🏠 Guardar como mi casa</button>
              <button type="button" onClick={() => void shareLoc()} className="chip tap px-4 bg-[#EDE4F8] text-[#49336D]" aria-label="Compartir mi ubicación con un contacto">↗ Compartir ubicación</button>
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${homeCoords ? `${homeCoords.lat},${homeCoords.lng}` : ""}`} target="_blank" rel="noreferrer" className="chip tap px-4 bg-white text-[#49336D] grid place-items-center border-2 border-[#DCCCF5]" aria-label="Abrir indicaciones de regreso a casa en Google Maps">🗺️ Ruta a casa (Maps)</a>
            </div>
            {msg && <p className="font-bold text-[#49336D] mt-2" role="status">{msg}</p>}
          </div>
        ) : (
          <p className="font-semibold text-[#7655A6] mt-3">Sin ubicación activa todavía. Al activarla verás tu posición, la precisión y la distancia a casa.</p>
        )}
      </div>

      {pos && (
        <div className="glass rounded-[26px] p-4 mt-3">
          <h2 className="font-black text-[#49336D] text-lg">Lugares cercanos</h2>
          <p className="text-sm font-semibold text-[#7655A6]">Se abren en tu aplicación de mapas. Escucha antes de salir: cruces, vehículos y semáforos exigen tu atención habitual.</p>
          <div className="flex flex-wrap gap-2 mt-2">
            {nearbyLinks.map(([label, url]) => (
              <a key={label} href={url} target="_blank" rel="noreferrer" className="chip tap px-4 bg-[#EDE4F8] text-[#49336D] grid place-items-center" aria-label={`Buscar ${label} cerca de mí en el mapa`}>📍 {label}</a>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); if (!placeName.trim() || !pos) return; const url = `https://www.google.com/maps/search/${encodeURIComponent(placeName)}/@${pos.lat},${pos.lng},15z`; window.open(url, "_blank"); say(`Buscando ${placeName} cerca de ti en el mapa.`); }} className="flex gap-2 mt-3">
            <label htmlFor="place" className="sr-only">Buscar un lugar cerca</label>
            <input id="place" value={placeName} onChange={(e) => setPlaceName(e.target.value)} placeholder="Buscar un lugar: biblioteca, banco…" className="field flex-1" />
            <button type="submit" className="btn-teal tap px-4 shrink-0" aria-label="Buscar este lugar en el mapa">Buscar</button>
          </form>
        </div>
      )}

      <div className="glass rounded-[26px] p-4 mt-3">
        <h2 className="font-black text-[#49336D] text-lg">“Quiero regresar a casa”</h2>
        <p className="text-[15px] font-semibold mt-1">
          {homeCoords ? `Tu casa está guardada. ${pos && distHome !== null ? `Estás a unos ${fmtDist(distHome)}. ` : ""}Te acompaño con indicaciones generales y puedo repetirlas cuando quieras. En cada cruce, detente y comprueba con tus habilidades.` : "Todavía no has guardado la ubicación de tu casa. Cuando estés en casa, activa tu ubicación y pulsa “Guardar como mi casa”. Mientras tanto, dentro de casa puedo guiarte hasta la puerta principal con Mi espacio seguro."}
        </p>
        <div className="flex flex-wrap gap-2 mt-2">
          <button type="button" onClick={() => { if (!homeCoords) { say("Para regresar necesito la ubicación de tu casa. Activa tu ubicación estando en casa y guárdala con el botón Guardar como mi casa."); return; } say(pos && distHome !== null ? `Vamos a casa. Estás a unos ${fmtDist(distHome)} en línea recta. Sigue tu ruta habitual con atención en los cruces. Pregúntame cuánto falta cuando quieras y te actualizo la distancia.` : "Vamos a casa. Activa tu ubicación para que pueda decirte la distancia aproximada y actualizarla durante el trayecto."); }} className="btn-primary tap px-4 py-3" aria-label="Iniciar regreso a casa con indicaciones habladas">🏠 Regresar a casa</button>
          <button type="button" onClick={() => { if (pos && distHome !== null) say(`Faltan aproximadamente ${fmtDist(distHome)} en línea recta. El GPS no mide desvíos ni cruces: avanza con calma y comprueba cada paso.`); else say("Activa tu ubicación y guarda tu casa para poder decirte cuánto falta."); }} className="chip tap px-4 bg-[#EDE4F8] text-[#49336D]" aria-label="Preguntar cuánto falta para llegar a casa">¿Cuánto falta?</button>
          <button type="button" onClick={() => say("¿Estás listo para continuar? ¿Necesitas que repita la indicación? ¿Quieres saber dónde estás o prefieres regresar? Dime detente en cualquier momento para pausar.")} className="chip tap px-4 bg-[#EDE4F8] text-[#49336D]" aria-label="Escuchar opciones de acompañamiento durante el trayecto">Durante el trayecto</button>
        </div>
      </div>

      <div className="glass rounded-[26px] p-4 mt-3">
        <h2 className="font-black text-[#49336D] text-lg">Destinos guardados</h2>
        <ul className="space-y-2 mt-2">
          {dests.map((d) => (
            <li key={d.id} className="flex items-center gap-2 bg-[#EDE4F8] rounded-2xl px-3 py-2">
              <span className="flex-1 font-bold">{d.name}{d.detail && <span className="block text-sm font-semibold text-[#7655A6]">{d.detail}</span>}</span>
              <button type="button" onClick={() => say(`Tu destino ${d.name}. ${d.detail || ""} Puedo abrirlo en tu aplicación de mapas cuando quieras.`)} className="chip tap px-3 bg-white text-[#49336D]" aria-label={`Escuchar indicaciones para ${d.name}`}>🔊 Ir</button>
              <button type="button" onClick={async () => { await apiPost({ action: "deleteDestination", id: d.id }); setDests((ds) => ds.filter((x) => x.id !== d.id)); }} className="chip tap px-3 bg-white text-red-700" aria-label={`Eliminar destino ${d.name}`}>✕</button>
            </li>
          ))}
          {dests.length === 0 && <li className="font-semibold text-[#7655A6]">Sin destinos guardados todavía.</li>}
        </ul>
        <form onSubmit={async (e) => { e.preventDefault(); if (!dName.trim()) return; await apiPost({ action: "addDestination", name: dName, detail: dDetail }); setDests((ds) => [...ds, { id: Date.now(), name: dName, detail: dDetail }]); say(`Destino ${dName} guardado.`); setDName(""); setDDetail(""); }} className="space-y-2 mt-3">
          <label htmlFor="dn" className="sr-only">Nombre del destino</label>
          <input id="dn" value={dName} onChange={(e) => setDName(e.target.value)} placeholder="Nombre: Centro de salud, casa de María…" className="field" required />
          <label htmlFor="dd" className="sr-only">Detalle o dirección del destino</label>
          <input id="dd" value={dDetail} onChange={(e) => setDDetail(e.target.value)} placeholder="Detalle o dirección (opcional)" className="field" />
          <button type="submit" className="btn-primary tap w-full py-3" aria-label="Guardar este destino">Guardar destino</button>
        </form>
      </div>

      <div className="rounded-[24px] p-4 mt-3 bg-[#49336D] text-white border-2 border-[#DCCCF5]/50">
        <p className="font-black">⚠️ Límites honestos del GPS</p>
        <p className="text-sm mt-1 text-white/90">El GPS no garantiza cruces seguros ni rutas accesibles para personas ciegas. No sustituye bastón, perro guía ni formación en orientación y movilidad. En zonas de tráfico, semáforos o escaleras, detente y usa tus habilidades habituales.</p>
        {contacts[0] && <a href={`tel:${contacts[0].phone.replace(/\s+/g, "")}`} className="chip tap px-4 bg-white text-[#49336D] inline-grid place-items-center mt-2" aria-label={`Llamar a mi contacto de emergencia ${contacts[0].name}`}>🆘 Llamar a {contacts[0].name}</a>}
        <button type="button" onClick={() => stopAll()} className="chip tap px-4 bg-white/15 text-white border border-white/40 mt-2 ml-2" aria-label="Detener la voz">⏹ Detener</button>
      </div>
      <p className="sr-only">Habitaciones registradas: {rooms.map((r) => r.name).join(", ")}</p>
    </section>
  );
}

/* ============ Mensajes ============ */
function MessagesView({ settings, say, stopAll, listen, interim, apiPost }: {
  settings: FullSettings; say: (t: string, o?: { thenListen?: boolean; alert?: boolean }) => string; stopAll: () => void;
  listen: () => void; interim: string; apiPost: (b: Record<string, unknown>) => Promise<{ ok: boolean }>;
}) {
  const [to, setTo] = useState(""); const [body, setBody] = useState("");
  const [confirming, setConfirming] = useState(false); const [sent, setSent] = useState("");
  const [dictating, setDictating] = useState(false);

  const dictate = () => {
    setDictating(true);
    if (!recognitionSupported()) { setDictating(false); say("El dictado no está disponible en este navegador. Escribe el mensaje en el cuadro de texto."); return; }
    stopAll();
    startListening({
      lang: settings.lang, continuous: false,
      onResult: (t, isFinal) => { if (isFinal) { setBody((b) => (b ? `${b} ${t}` : t)); setDictating(false); say(`Dicté: ${t}. ¿Quieres dictar algo más o lo escuchamos completo?`); } },
      onEnd: () => setDictating(false),
      onError: (m) => { setDictating(false); say(m); },
    });
  };

  const doSend = async () => {
    const text = `Para ${to || "mi contacto"}: ${body}`;
    if (navigator.share) {
      try { await navigator.share({ title: "Mensaje de TE ESCUCHO", text: body }); } catch { /* cancelado */ }
    }
    setSent(`Mensaje confirmado para ${to || "tu contacto"}: “${body}”. En esta versión se comparte con el menú nativo de Android (WhatsApp, SMS, correo…). Nada se envió sin tu confirmación.`);
    void apiPost({ action: "addHistory", kind: "mensaje", title: `Mensaje para ${to || "contacto"}`, content: body });
    playSound("success", settings); buzzKind.success(settings);
    say(`Mensaje enviado a través del menú compartir. ¿Quieres dictar otro mensaje?`, {});
    setConfirming(false);
  };

  return (
    <section aria-labelledby="msg-title">
      <h1 id="msg-title" className="text-white font-black text-2xl px-1">Mensajes</h1>
      <p className="text-[#DCCCF5] font-semibold px-1 mb-3">Dicta tu mensaje con tu voz, escúchalo completo y confirma antes de enviar. Nunca envío nada sin tu autorización.</p>

      <div className="glass rounded-[26px] p-4 space-y-3">
        <div>
          <label htmlFor="m-to" className="font-extrabold text-[#49336D] block mb-1">¿Para quién es?</label>
          <input id="m-to" value={to} onChange={(e) => setTo(e.target.value)} className="field" placeholder="Nombre del contacto (ej.: María)" />
        </div>
        <div>
          <label htmlFor="m-body" className="font-extrabold text-[#49336D] block mb-1">Tu mensaje</label>
          <textarea id="m-body" value={body} onChange={(e) => setBody(e.target.value)} rows={4} className="field" placeholder="Dicta con el micrófono o escribe aquí tu mensaje…" aria-describedby="m-hint" />
          <p id="m-hint" className="text-sm font-semibold text-[#7655A6] mt-1">{dictating ? `Escuchando… ${interim}` : `${body.length} caracteres. Escúchalo antes de enviarlo.`}</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={dictate} className={`tap rounded-[20px] font-black text-white shadow ${dictating ? "bg-[#55BDB2] animate-pulse" : "bg-[#49336D]"}`} aria-label="Dictar el mensaje con tu voz">{dictating ? "🔴 Escuchando…" : "🎙️ Dictar mensaje"}</button>
          <button type="button" onClick={() => body.trim() && say(`Tu mensaje para ${to || "tu contacto"} dice: ${body}`)} disabled={!body.trim()} className="btn-teal tap disabled:opacity-50" aria-label="Escuchar el mensaje en voz alta">🔊 Escuchar mensaje</button>
          <button type="button" onClick={async () => { await navigator.clipboard?.writeText(body).catch(() => {}); say("Mensaje copiado al portapapeles."); }} disabled={!body.trim()} className="chip tap bg-[#EDE4F8] text-[#49336D] disabled:opacity-50" aria-label="Copiar el mensaje">📋 Copiar</button>
          <button type="button" onClick={() => { setBody(""); setSent(""); }} className="chip tap bg-white text-red-700 border-2 border-[#DCCCF5] disabled:opacity-50" aria-label="Borrar el mensaje">🗑️ Borrar</button>
        </div>

        {!confirming ? (
          <button type="button" disabled={!body.trim()} onClick={() => { setConfirming(true); say(`¿Quieres que envíe este mensaje? Dice: ${body}`); }} className="btn-primary tap w-full py-3.5 text-lg disabled:opacity-50" aria-label="Revisar y confirmar el envío del mensaje">Enviar mensaje…</button>
        ) : (
          <div className="rounded-[22px] bg-[#49336D] text-white p-4" role="alertdialog" aria-label="Confirmar envío del mensaje">
            <p className="font-black text-lg">¿Quieres que envíe este mensaje?</p>
            <p className="mt-1 text-white/90">“{body}”{to ? ` — para ${to}` : ""}</p>
            <div className="flex gap-2 mt-3">
              <button type="button" onClick={() => void doSend()} className="btn-teal tap px-5 flex-1" aria-label="Sí, enviar el mensaje ahora">Sí, enviar</button>
              <button type="button" onClick={() => { setConfirming(false); say("Envío cancelado. Tu mensaje sigue aquí por si quieres editarlo."); }} className="chip tap px-5 bg-white text-[#49336D]" aria-label="No, cancelar el envío">No, cancelar</button>
            </div>
          </div>
        )}
        {sent && <p className="rounded-2xl bg-[#E6F7F4] border-2 border-[#BCE9E4] px-4 py-3 font-bold text-[#205E57]" role="status">{sent}</p>}
        <p className="text-sm font-semibold text-[#7655A6]">El envío usa el menú nativo de tu teléfono: WhatsApp, SMS, correo u otras apps. También puedes hablarme: pulsa el micrófono del panel principal y dicta tu mensaje aquí.</p>
        <button type="button" onClick={listen} className="chip tap px-4 bg-[#EDE4F8] text-[#49336D]" aria-label="Hablar con TE ESCUCHO para dictar">🎙️ Hablar con TE ESCUCHO</button>
      </div>
    </section>
  );
}

/* ============ Aprender ============ */
function LearnView({ settings, say, stopAll }: { settings: FullSettings; say: (t: string, o?: { thenListen?: boolean; alert?: boolean }) => string; stopAll: () => void }) {
  const [current, setCurrent] = useState<string | null>(null);
  const [cat, setCat] = useState("Todo");
  const cats = ["Todo", ...Array.from(new Set(LEARNING.map((l) => l.category)))];
  const list = LEARNING.filter((l) => cat === "Todo" || l.category === cat);

  const play = (id: string) => {
    const item = LEARNING.find((l) => l.id === id)!;
    setCurrent(id);
    playSound("open", settings);
    say(`${item.title}. ${item.text}`);
  };

  return (
    <section aria-labelledby="learn-title">
      <h1 id="learn-title" className="text-white font-black text-2xl px-1">Aprender y escuchar</h1>
      <p className="text-[#DCCCF5] font-semibold px-1 mb-3">Audiolibros, textos educativos y consejos narrados. Pulsa reproducir y escucha conmigo.</p>
      <div className="flex flex-wrap gap-2 mb-3" role="group" aria-label="Filtrar por categoría">
        {cats.map((c) => (
          <button key={c} type="button" onClick={() => setCat(c)} aria-pressed={cat === c} className={`chip tap px-4 ${cat === c ? "bg-[#55BDB2] text-white" : "bg-white/90 text-[#49336D]"}`}>{c}</button>
        ))}
      </div>
      <div className="space-y-3">
        {list.map((l, i) => (
          <article key={l.id} className="glass rounded-[24px] p-4 card-in" style={{ animationDelay: `${i * 0.07}s` }}>
            <p className="text-xs font-black tracking-wide text-[#55BDB2]">{l.category.toUpperCase()} · {l.minutes} MIN DE ESCUCHA</p>
            <h2 className="font-black text-[#49336D] text-lg leading-snug mt-0.5">{l.title}</h2>
            <p className="text-[15px] mt-1 line-clamp-3">{l.text}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <button type="button" onClick={() => play(l.id)} className="btn-primary tap px-4 py-2.5" aria-label={`Reproducir: ${l.title}`}>{current === l.id ? "🔊 Reproduciendo…" : "▶ Reproducir"}</button>
              <button type="button" onClick={() => play(l.id)} className="chip tap px-4 bg-[#EDE4F8] text-[#49336D]" aria-label={`Repetir desde el principio: ${l.title}`}>🔁 Repetir</button>
              <button type="button" onClick={() => { stopAll(); setCurrent(null); }} className="chip tap px-4 bg-white text-[#49336D] border-2 border-[#DCCCF5]" aria-label="Pausar la reproducción">⏸ Pausar</button>
              <button type="button" onClick={() => say(l.text.slice(0, 220) + "…")} className="chip tap px-4 bg-[#BCE9E4] text-[#205E57]" aria-label={`Escuchar resumen de: ${l.title}`}>Resumen</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ============ Historial ============ */
function HistoryView({ history, setHistory, settings, say, stopAll, apiPost, onClearChats }: {
  history: Hist[]; setHistory: React.Dispatch<React.SetStateAction<Hist[]>>; settings: FullSettings;
  say: (t: string, o?: { thenListen?: boolean; alert?: boolean }) => string; stopAll: () => void;
  apiPost: (b: Record<string, unknown>) => Promise<{ ok: boolean }>; onClearChats: () => Promise<void>;
}) {
  const [filter, setFilter] = useState("Todo");
  const kinds = ["Todo", ...Array.from(new Set(history.map((h) => h.kind)))];
  const list = history.filter((h) => filter === "Todo" || h.kind === filter);

  const remove = async (h: Hist) => { await apiPost({ action: "deleteHistory", id: h.id }); setHistory((hs) => hs.filter((x) => x.id !== h.id)); say(`He eliminado ${h.title} del historial.`); };
  const clearAll = async () => { await apiPost({ action: "clearHistory" }); setHistory([]); say("Historial eliminado. Tu espacio está limpio."); playSound("success", settings); };

  return (
    <section aria-labelledby="hist-title">
      <h1 id="hist-title" className="text-white font-black text-2xl px-1">Historial</h1>
      <p className="text-[#DCCCF5] font-semibold px-1 mb-3">Tus conversaciones, textos leídos y objetos reconocidos. Puedes escucharlos de nuevo o eliminarlos cuando quieras.</p>
      <div className="flex flex-wrap gap-2 mb-3" role="group" aria-label="Filtrar historial">
        {kinds.map((k) => (
          <button key={k} type="button" onClick={() => setFilter(k)} aria-pressed={filter === k} className={`chip tap px-4 ${filter === k ? "bg-[#55BDB2] text-white" : "bg-white/90 text-[#49336D]"}`}>{k}</button>
        ))}
      </div>
      {list.length === 0 ? (
        <div className="glass rounded-[26px] p-6 text-center">
          <p className="text-4xl" aria-hidden>🕘</p>
          <p className="font-black text-[#49336D] mt-2">Todavía no hay registros aquí.</p>
          <p className="font-semibold text-[#7655A6]">Cuando leas un texto o reconozcas un objeto, quedará guardado para escucharlo de nuevo.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {list.map((h) => (
            <li key={h.id} className="glass rounded-[22px] p-4">
              <p className="text-xs font-black text-[#55BDB2]">{h.kind.toUpperCase()}{h.createdAt ? ` · ${new Date(h.createdAt).toLocaleString("es-ES")}` : ""}</p>
              <p className="font-black text-[#49336D] mt-0.5">{h.title}</p>
              <p className="text-[15px] mt-1 line-clamp-3">{h.content}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                <button type="button" onClick={() => say(`${h.title}. ${h.content}`)} className="chip tap px-4 bg-[#49336D] text-white" aria-label={`Escuchar de nuevo: ${h.title}`}>🔊 Escuchar</button>
                <button type="button" onClick={() => void remove(h)} className="chip tap px-4 bg-white text-red-700 border-2 border-[#DCCCF5]" aria-label={`Eliminar del historial: ${h.title}`}>🗑️ Eliminar</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-2 mt-4">
        <button type="button" onClick={() => void clearAll()} disabled={!history.length} className="chip tap px-4 bg-[#FDF0E2] text-[#8A4B12] border-2 border-[#F2C894] disabled:opacity-50" aria-label="Borrar todo el historial">🗑️ Borrar todo el historial</button>
        <button type="button" onClick={async () => { await onClearChats(); say("Conversaciones anteriores eliminadas."); }} className="chip tap px-4 bg-white/90 text-[#49336D]" aria-label="Borrar las conversaciones guardadas">Borrar conversaciones</button>
        <button type="button" onClick={() => stopAll()} className="chip tap px-4 bg-white/90 text-[#49336D]" aria-label="Detener la voz">⏹ Detener voz</button>
      </div>
    </section>
  );
}

/* ============ Ayuda ============ */
function HelpView({ settings, say, onGo }: { settings: FullSettings; say: (t: string) => string; onGo: (v: ViewKey) => void }) {
  const items: [ViewKey, string, string][] = [
    ["chat", "💬 Conversar", "Habla con naturalidad: pregunto, explico y confirmo. Di detente, repite o ayúdame en cualquier momento."],
    ["read", "📄 Leer textos", "Fotografía un documento con buena luz y escúchalo leído, por párrafos si quieres."],
    ["objects", "👁️ Reconocer objetos", "Apunta la cámara y te describo lo que detecto, con honestidad sobre lo incierto."],
    ["colors", "🎨 Colores", "Te digo el color predominante y las combinaciones de prendas y objetos."],
    ["home-space", "🏠 Mi espacio seguro", "Registra tu casa habitación por habitación y pide: llévame a la cocina, o ayúdame a salir."],
    ["navigate", "🧭 Orientación exterior", "Tu ubicación, lugares cercanos, distancias y regreso a casa con voz."],
    ["messages", "✉️ Mensajes", "Dicta, escucha y confirma. Nada se envía sin tu sí."],
    ["learn", "🎧 Aprender", "Audiolibros y consejos narrados para tu autonomía."],
    ["settings", "⚙️ Ajustes", "Mi voz, velocidad, texto, contraste, sonidos, vibraciones y privacidad."],
  ];
  return (
    <section aria-labelledby="help-title">
      <h1 id="help-title" className="text-white font-black text-2xl px-1">Ayuda</h1>
      <p className="text-[#DCCCF5] font-semibold px-1 mb-3">Estoy contigo. Esto es lo que puedo hacer hoy, explicado con calma.</p>
      <button type="button" onClick={() => say("Puedes decirme: quiero leer una carta; qué tengo delante; llévame a la cocina; quiero salir de casa; quiero volver a casa; dónde estoy; quiero dictar un mensaje; o simplemente ayúdame. Te responderé preguntando lo que falte y confirmando antes de actuar.")} className="btn-primary tap w-full py-3.5 mb-3" aria-label="Escuchar ejemplos de lo que puedes decirme">🔊 Escuchar ejemplos de voz</button>
      <div className="space-y-3">
        {items.map(([v, t, d]) => (
          <div key={v} className="glass rounded-[22px] p-4 flex items-center gap-3">
            <div className="flex-1">
              <p className="font-black text-[#49336D]">{t}</p>
              <p className="text-[15px] font-semibold">{d}</p>
            </div>
            <button type="button" onClick={() => onGo(v)} className="chip tap px-4 bg-[#49336D] text-white shrink-0" aria-label={`Ir a ${t}`}>Ir</button>
          </div>
        ))}
      </div>
      <p className="text-white/80 text-sm font-semibold mt-3 px-1">Modo actual: {settings.mode}. Cámbialo en Ajustes o dime: modo guiado, modo independiente o modo experto.</p>
    </section>
  );
}

/* ============ Ajustes ============ */
function SettingsView({ settings, updateSettings, say, stopAll, onBack, hasSession, contacts, setContacts, apiPost, listen }: {
  settings: FullSettings; updateSettings: (p: Partial<FullSettings>, a?: string) => void;
  say: (t: string, o?: { thenListen?: boolean; alert?: boolean }) => string; stopAll: () => void;
  onBack: () => void; hasSession: boolean; contacts: Contact[]; setContacts: React.Dispatch<React.SetStateAction<Contact[]>>;
  apiPost: (b: Record<string, unknown>) => Promise<{ ok: boolean }>; listen: () => void;
}) {
  const [cName, setCName] = useState(""); const [cPhone, setCPhone] = useState("");
  const [permMsg, setPermMsg] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const load = () => setVoices(window.speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith("es")));
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, []);

  const askPerm = async (kind: "mic" | "camera" | "location") => {
    setPermMsg("");
    try {
      if (kind === "mic") { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); s.getTracks().forEach((t) => t.stop()); setPermMsg("✅ Micrófono permitido. Ya puedes hablar conmigo."); say("Micrófono permitido. Pulsa el orbe y háblame cuando quieras."); }
      if (kind === "camera") { const s = await navigator.mediaDevices.getUserMedia({ video: true }); s.getTracks().forEach((t) => t.stop()); setPermMsg("✅ Cámara permitida. Solo se activará cuando captures una foto."); say("Cámara permitida."); }
      if (kind === "location") {
        navigator.geolocation.getCurrentPosition(() => { setPermMsg("✅ Ubicación permitida."); say("Ubicación permitida. Te oriento en la calle cuando lo necesites."); }, () => setPermMsg("❌ La ubicación no se concedió. Actívala en los ajustes del navegador o del teléfono."), { timeout: 8000 });
      }
    } catch { setPermMsg("❌ No se concedió el permiso. Revisa los ajustes del navegador o del teléfono."); say("No se concedió el permiso. Puedes revisarlo en los ajustes de tu teléfono."); }
  };

  const toggle = (key: keyof FullSettings, label: string) => (
    <button type="button" aria-pressed={Boolean(settings[key])} onClick={() => { const v = !settings[key]; updateSettings({ [key]: v } as Partial<FullSettings>); say(`${label} ${v ? "activado" : "desactivado"}.`); }}
      className={`chip tap px-4 ${settings[key] ? "bg-[#55BDB2] text-white" : "bg-[#EDE4F8] text-[#49336D]"}`} aria-label={`${label}: ${settings[key] ? "activado" : "desactivado"}. Pulsa para cambiar`}>
      {label}: {settings[key] ? "Sí" : "No"}
    </button>
  );

  return (
    <section aria-labelledby="set-title">
      <div className="flex items-center gap-2 mb-3">
        <h1 id="set-title" className="text-white font-black text-2xl px-1 flex-1">Ajustes y accesibilidad</h1>
        <button type="button" onClick={onBack} className="chip tap px-4 bg-white text-[#49336D] shadow" aria-label={hasSession ? "Volver al inicio" : "Volver a la bienvenida"}>{hasSession ? "⌂ Inicio" : "← Bienvenida"}</button>
      </div>
      <p className="text-[#DCCCF5] font-semibold px-1 mb-3">Todo se guarda automáticamente en este dispositivo y en tu cuenta si iniciaste sesión. También puedes pedírmelo por voz: “habla más despacio”, “letra más grande”, “modo experto”…</p>

      <div className="glass rounded-[26px] p-4 space-y-4">
        <div>
          <h2 className="font-black text-[#49336D] text-lg">🎙️ Mi voz</h2>
          <div className="flex flex-wrap gap-2 mt-2" role="group" aria-label="Tipo de voz">
            {(["femenina", "masculina"] as const).map((g) => (
              <button key={g} type="button" aria-pressed={settings.voiceGender === g} onClick={() => updateSettings({ voiceGender: g }, `Voz ${g} seleccionada.`)}
                className={`chip tap px-4 capitalize ${settings.voiceGender === g ? "bg-[#49336D] text-white" : "bg-[#EDE4F8] text-[#49336D]"}`} aria-label={`Usar voz ${g}`}>Voz {g}</button>
            ))}
          </div>
          {voices.length > 0 && (
            <div className="mt-2">
              <label htmlFor="voice-pick" className="font-bold text-sm">Voz del sistema (si está disponible)</label>
              <select id="voice-pick" className="field mt-1" aria-label="Elegir la voz del sistema" defaultValue="" onChange={(e) => { if (e.target.value) say(`Prueba de voz: ${e.target.value}`); }}>
                <option value="">Automática en español</option>
                {voices.map((v) => <option key={v.name} value={v.name}>{v.name}</option>)}
              </select>
            </div>
          )}
          <label htmlFor="rate" className="font-extrabold text-[#49336D] block mt-3">Velocidad al hablar: {settings.rate.toFixed(2)}×</label>
          <input id="rate" type="range" min={0.6} max={1.6} step={0.05} value={settings.rate} onChange={(e) => updateSettings({ rate: Number(e.target.value) })} className="w-full accent-[#7655A6] h-10" aria-label="Velocidad de la voz del asistente" />
          <label htmlFor="vol" className="font-extrabold text-[#49336D] block mt-1">Volumen de mi voz: {Math.round(settings.volume * 100)}%</label>
          <input id="vol" type="range" min={0} max={1} step={0.05} value={settings.volume} onChange={(e) => updateSettings({ volume: Number(e.target.value) })} className="w-full accent-[#7655A6] h-10" aria-label="Volumen de la voz del asistente" />
          <label htmlFor="lang" className="font-extrabold text-[#49336D] block mt-1 mb-1">Idioma</label>
          <select id="lang" value={settings.lang} onChange={(e) => updateSettings({ lang: e.target.value }, "Idioma cambiado.")} className="field" aria-label="Idioma de la voz">
            <option value="es-ES">Español (España)</option><option value="es-MX">Español (México)</option><option value="es-419">Español (Latinoamérica)</option><option value="en-US">English (US)</option>
          </select>
          <div className="flex flex-wrap gap-2 mt-3">
            <button type="button" onClick={() => say("Hola, soy TE ESCUCHO. Así suena mi voz con tus ajustes actuales. Tu mundo, sin límites.")} className="btn-primary tap px-4 py-2.5" aria-label="Escuchar una prueba de mi voz">🔊 Probar mi voz</button>
            <button type="button" onClick={() => { stopAll(); }} className="chip tap px-4 bg-[#EDE4F8] text-[#49336D]" aria-label="Detener la voz">⏹ Detener</button>
            <button type="button" onClick={listen} className="chip tap px-4 bg-[#BCE9E4] text-[#205E57]" aria-label="Probar el micrófono hablándome">🎙️ Probar micrófono</button>
          </div>
        </div>

        <div>
          <h2 className="font-black text-[#49336D] text-lg">🧭 Modo de uso</h2>
          <div className="grid grid-cols-3 gap-2 mt-2" role="group" aria-label="Modo de uso de la aplicación">
            {([["guiado", "Guiado", "Te explico cada paso"], ["independiente", "Independiente", "Menos explicaciones"], ["experto", "Experto", "Respuestas breves"]] as const).map(([m, t, d]) => (
              <button key={m} type="button" aria-pressed={settings.mode === m} onClick={() => { updateSettings({ mode: m }); say(`Modo ${t} activado. ${d}.`); }}
                className={`tap rounded-[18px] p-3 ${settings.mode === m ? "bg-[#49336D] text-white" : "bg-[#EDE4F8] text-[#49336D]"}`} aria-label={`Modo ${t}: ${d}`}>
                <span className="block font-black text-sm">{t}</span><span className="block text-xs font-semibold opacity-85">{d}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-black text-[#49336D] text-lg">👁️ Visión y lectura</h2>
          <label htmlFor="tsize" className="font-extrabold text-[#49336D] block mt-2">Tamaño del texto</label>
          <input id="tsize" type="range" min={1} max={4} step={1} value={settings.textSize} onChange={(e) => updateSettings({ textSize: Number(e.target.value) })} className="w-full accent-[#7655A6] h-10" aria-label="Tamaño del texto en la pantalla" />
          <p className="font-bold text-sm" aria-live="polite">Tamaño actual: {["", "Normal", "Grande", "Muy grande", "Enorme"][settings.textSize]}. Así se ve el texto.</p>
          <p className="font-extrabold text-[#49336D] mt-3 mb-1">Contraste</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Tema de contraste">
            {([["normal", "Normal (morado y crema)"], ["hc-claro", "Alto contraste claro"], ["hc-oscuro", "Alto contraste oscuro"]] as const).map(([c, t]) => (
              <button key={c} type="button" aria-pressed={settings.contrast === c} onClick={() => updateSettings({ contrast: c }, `Tema ${t} activado.`)}
                className={`chip tap px-4 ${settings.contrast === c ? "bg-[#49336D] text-white" : "bg-[#EDE4F8] text-[#49336D]"}`} aria-label={`Tema de contraste: ${t}`}>{t}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            {toggle("readButtons", "Leer botones al tocar")}
            {toggle("reduceMotion", "Reducir movimiento")}
          </div>
          <p className="text-sm font-semibold text-[#7655A6] mt-1">Con “reducir movimiento” las animaciones complejas se sustituyen por transiciones simples, también si tu teléfono lo pide.</p>
        </div>

        <div>
          <h2 className="font-black text-[#49336D] text-lg">🔊 Sonidos y vibración</h2>
          <div className="flex flex-wrap gap-2 mt-2">
            {toggle("soundOn", "Sonidos de la interfaz")}
            {toggle("vibration", "Vibraciones")}
          </div>
          <label htmlFor="svol" className="font-extrabold text-[#49336D] block mt-3">Volumen de sonidos: {Math.round(settings.soundVolume * 100)}%</label>
          <input id="svol" type="range" min={0} max={1} step={0.1} value={settings.soundVolume} onChange={(e) => updateSettings({ soundVolume: Number(e.target.value) })} className="w-full accent-[#7655A6] h-10" aria-label="Volumen de los sonidos de interfaz" />
          <p className="text-sm font-semibold text-[#7655A6]">Cada estado tiene su sonido: abrir, escuchar, confirmar, alerta y éxito. Las vibraciones distinguen confirmación, error y obstáculo.</p>
        </div>

        <div>
          <h2 className="font-black text-[#49336D] text-lg">🎙️ Conversación</h2>
          <div className="flex flex-wrap gap-2 mt-2">
            {toggle("continuous", "Escucha continua")}
            {toggle("repeat", "Repetir confirmaciones")}
          </div>
          <p className="text-sm font-semibold text-[#7655A6] mt-1">La escucha continua está apagada por defecto, por tu privacidad. Al activarla, tras cada respuesta te escucharé de nuevo. Di “detente” para parar en cualquier momento.</p>
        </div>

        <div>
          <h2 className="font-black text-[#49336D] text-lg">🔐 Permisos y privacidad</h2>
          <div className="flex flex-wrap gap-2 mt-2">
            <button type="button" onClick={() => void askPerm("mic")} className="chip tap px-4 bg-[#BCE9E4] text-[#205E57]" aria-label="Permitir el uso del micrófono">🎙️ Micrófono</button>
            <button type="button" onClick={() => void askPerm("camera")} className="chip tap px-4 bg-[#BCE9E4] text-[#205E57]" aria-label="Permitir el uso de la cámara">📷 Cámara</button>
            <button type="button" onClick={() => void askPerm("location")} className="chip tap px-4 bg-[#BCE9E4] text-[#205E57]" aria-label="Permitir el uso de la ubicación">📍 Ubicación</button>
          </div>
          {permMsg && <p className="font-bold mt-2" role="status">{permMsg}</p>}
          <ul className="list-disc pl-5 mt-2 text-[15px] space-y-1 font-semibold">
            <li>El micrófono solo escucha cuando pulsas el orbe o activas la conversación continua.</li>
            <li>La cámara solo captura cuando tú pulsas Capturar. No se guardan imágenes del hogar sin tu autorización.</li>
            <li>La ubicación solo se activa en Orientación exterior y puedes detenerla cuando quieras.</li>
            <li>Funciones locales (conversación básica, colores, mapa del hogar) funcionan sin internet. El OCR y la IA avanzada pueden necesitar conexión; te aviso antes.</li>
            <li>Puedes borrar tu historial y tus conversaciones desde el Historial.</li>
          </ul>
        </div>

        <div>
          <h2 className="font-black text-[#49336D] text-lg">🆘 Contacto de emergencia</h2>
          <ul className="space-y-1 mt-1 font-semibold">
            {contacts.map((c) => (
              <li key={c.id} className="flex items-center gap-2 bg-[#FFF7EE] border-2 border-[#F2C894] rounded-2xl px-3 py-2">
                <span className="flex-1">{c.name} · {c.phone}</span>
                <button type="button" onClick={async () => { await apiPost({ action: "deleteContact", id: c.id }); setContacts((cs) => cs.filter((x) => x.id !== c.id)); }} className="chip tap px-3 bg-white text-red-700" aria-label={`Eliminar contacto ${c.name}`}>✕</button>
              </li>
            ))}
            {contacts.length === 0 && <li className="text-[#7655A6]">Sin contacto guardado. Añade uno para la ayuda rápida.</li>}
          </ul>
          <form onSubmit={async (e) => { e.preventDefault(); if (!cName || !cPhone) return; await apiPost({ action: "addContact", name: cName, phone: cPhone, relation: "Emergencia" }); setContacts((cs) => [...cs, { id: Date.now(), name: cName, phone: cPhone, relation: "Emergencia" }]); say("Contacto de emergencia guardado."); setCName(""); setCPhone(""); }} className="flex gap-2 mt-2 flex-wrap">
            <label htmlFor="scn" className="sr-only">Nombre del contacto de emergencia</label>
            <input id="scn" value={cName} onChange={(e) => setCName(e.target.value)} placeholder="Nombre" className="field flex-1 min-w-[130px]" required />
            <label htmlFor="scp" className="sr-only">Teléfono del contacto de emergencia</label>
            <input id="scp" value={cPhone} onChange={(e) => setCPhone(e.target.value)} placeholder="Teléfono" type="tel" className="field flex-1 min-w-[130px]" required />
            <button type="submit" className="btn-primary tap px-4" aria-label="Guardar contacto de emergencia">Guardar</button>
          </form>
        </div>

        <div>
          <h2 className="font-black text-[#49336D] text-lg">🤖 Inteligencia artificial y Cordova</h2>
          <p className="text-[15px] font-semibold mt-1">
            El cerebro conversacional local funciona sin internet. Si se configura una clave de IA en el servidor (nunca en la app), las respuestas se enriquecen automáticamente. Para Android con Apache Cordova, esta misma interfaz se empaqueta con los plugins de voz, cámara, GPS y vibración documentados en la guía del proyecto (config.xml incluido).
          </p>
          <button type="button" onClick={() => say("Uso mi cerebro local sin conexión para conversar, leer textos con OCR en el dispositivo, identificar colores, recordar tu mapa del hogar y orientarte con GPS. La IA avanzada del servidor es opcional y siempre se te avisará.")} className="chip tap px-4 bg-[#EDE4F8] text-[#49336D] mt-2" aria-label="Escuchar cómo funciona la inteligencia artificial en TE ESCUCHO">🔊 Escuchar cómo funciona</button>
        </div>
      </div>
    </section>
  );
}
