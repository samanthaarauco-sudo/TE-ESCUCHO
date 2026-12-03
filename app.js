"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // rg:react
  var require_react = __commonJS({
    "rg:react"(exports, module) {
      "use strict";
      module.exports = window.React;
    }
  });

  // rg:react/jsx-runtime
  var require_jsx_runtime = __commonJS({
    "rg:react/jsx-runtime"(exports, module) {
      "use strict";
      module.exports = window.ReactJSX;
    }
  });

  // tess:tess
  var require_tess = __commonJS({
    "tess:tess"(exports, module) {
      "use strict";
      var cargar = () => new Promise((ok, fallo) => {
        if (window.Tesseract) return ok(window.Tesseract);
        const s = document.createElement("script");
        s.src = window.TE_CONFIG && window.TE_CONFIG.tesseractSrc || "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
        s.onload = () => ok(window.Tesseract);
        s.onerror = fallo;
        document.head.appendChild(s);
      });
      module.exports = { default: { recognize: async (...a) => (await cargar()).recognize(...a) } };
    }
  });

  // rg:react-dom/client
  var require_client = __commonJS({
    "rg:react-dom/client"(exports, module) {
      "use strict";
      module.exports = window.ReactDOMClient;
    }
  });

  // ../web-next/src/app/page.tsx
  var import_react = __toESM(require_react());

  // ../web-next/src/lib/voice.ts
  var currentUtterance = null;
  function pickVoice(gender, lang) {
    var _a;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;
    const es = voices.filter((v) => {
      var _a2;
      return (_a2 = v.lang) == null ? void 0 : _a2.toLowerCase().startsWith(lang.slice(0, 2));
    });
    const pool = es.length ? es : voices;
    const femaleHints = ["m\xF3nica", "monica", "elena", "luc\xEDa", "lucia", "mar\xEDa", "maria", "female", "zira", "samantha", "google espa\xF1ol", "paulina", "francisca", "marta", "sara"];
    const maleHints = ["jorge", "diego", "male", "david", "alex", "google espa\xF1ol de estados unidos", "pablo", "enrique", "raul", "ra\xFAl"];
    const hints = gender === "femenina" ? femaleHints : maleHints;
    const match = pool.find((v) => hints.some((h) => v.name.toLowerCase().includes(h)));
    return (_a = match != null ? match : pool[0]) != null ? _a : null;
  }
  function speak(text, settings, opts) {
    var _a, _b, _c;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      (_a = opts == null ? void 0 : opts.onEnd) == null ? void 0 : _a.call(opts);
      return false;
    }
    try {
      window.speechSynthesis.cancel();
      const clean = text.replace(/[*`#_>]/g, "").trim();
      if (!clean) {
        (_b = opts == null ? void 0 : opts.onEnd) == null ? void 0 : _b.call(opts);
        return true;
      }
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = settings.lang;
      u.rate = settings.rate;
      u.volume = settings.volume;
      const v = pickVoice(settings.voiceGender, settings.lang);
      if (v) {
        u.voice = v;
        u.lang = v.lang;
      }
      currentUtterance = u;
      u.onstart = () => {
        var _a2;
        return (_a2 = opts == null ? void 0 : opts.onStart) == null ? void 0 : _a2.call(opts);
      };
      u.onend = () => {
        var _a2;
        currentUtterance = null;
        (_a2 = opts == null ? void 0 : opts.onEnd) == null ? void 0 : _a2.call(opts);
      };
      u.onerror = () => {
        var _a2;
        currentUtterance = null;
        (_a2 = opts == null ? void 0 : opts.onEnd) == null ? void 0 : _a2.call(opts);
      };
      window.speechSynthesis.speak(u);
      const keepAlive = window.setInterval(() => {
        if (!window.speechSynthesis.speaking) {
          window.clearInterval(keepAlive);
          return;
        }
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      }, 1e4);
      return true;
    } catch (e) {
      (_c = opts == null ? void 0 : opts.onEnd) == null ? void 0 : _c.call(opts);
      return false;
    }
  }
  function stopSpeaking() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
      }
    }
    currentUtterance = null;
  }
  function startListening(opts) {
    if (typeof window === "undefined") return null;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      opts.onError("El reconocimiento de voz no est\xE1 disponible en este navegador. Puedes escribir tu mensaje abajo, o usar la app de Android con el plugin de voz nativo.");
      opts.onEnd();
      return null;
    }
    try {
      stopSpeaking();
      const rec = new SR();
      rec.lang = opts.lang;
      rec.interimResults = true;
      rec.continuous = opts.continuous;
      rec.maxAlternatives = 1;
      rec.onresult = (e) => {
        let interim = "", final = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) final += r[0].transcript;
          else interim += r[0].transcript;
        }
        if (final.trim()) opts.onResult(final.trim(), true);
        else if (interim.trim()) opts.onResult(interim.trim(), false);
      };
      rec.onerror = (e) => {
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          opts.onError("No tengo permiso para usar el micr\xF3fono. Act\xEDvalo en los ajustes del navegador para poder hablar conmigo.");
        } else if (e.error === "no-speech") {
          opts.onError("No escuch\xE9 nada. Estoy aqu\xED, cuando quieras h\xE1blame.");
        }
      };
      rec.onend = () => opts.onEnd();
      rec.start();
      return { stop: () => {
        var _a;
        try {
          rec.stop();
        } catch (e) {
        }
        try {
          (_a = rec.abort) == null ? void 0 : _a.call(rec);
        } catch (e) {
        }
      } };
    } catch (e) {
      opts.onError("No pude iniciar el micr\xF3fono. Puedes escribir tu mensaje abajo.");
      opts.onEnd();
      return null;
    }
  }
  function speechSupported() {
    if (typeof window === "undefined") return false;
    return "speechSynthesis" in window;
  }
  function recognitionSupported() {
    if (typeof window === "undefined") return false;
    const w = window;
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  }
  var audioCtx = null;
  function ctx() {
    if (typeof window === "undefined") return null;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") void audioCtx.resume();
      return audioCtx;
    } catch (e) {
      return null;
    }
  }
  function tone(freq, t, dur, vol, type = "sine") {
    const c = ctx();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = freq;
    const start = c.currentTime + t;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.03);
    g.gain.exponentialRampToValueAtTime(1e-4, start + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(start);
    o.stop(start + dur + 0.05);
  }
  function playSound(kind, settings) {
    if (!settings.soundOn || settings.soundVolume <= 0) return;
    const v = settings.soundVolume * 0.22;
    switch (kind) {
      case "open":
        tone(523, 0, 0.18, v);
        tone(784, 0.08, 0.28, v);
        break;
      case "confirm":
        tone(659, 0, 0.15, v);
        tone(880, 0.1, 0.25, v);
        break;
      case "listen":
        tone(440, 0, 0.2, v, "triangle");
        tone(587, 0.12, 0.3, v, "triangle");
        break;
      case "think":
        tone(392, 0, 0.18, v * 0.8, "triangle");
        tone(440, 0.14, 0.18, v * 0.8, "triangle");
        tone(523, 0.28, 0.3, v * 0.8, "triangle");
        break;
      case "alert":
        tone(220, 0, 0.22, v, "square");
        tone(220, 0.18, 0.22, v, "square");
        break;
      case "success":
        [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.3, v));
        break;
      case "back":
        tone(587, 0, 0.15, v);
        tone(440, 0.08, 0.22, v);
        break;
      case "tap":
        tone(700, 0, 0.08, v * 0.6);
        break;
    }
  }
  function buzz(pattern, settings) {
    var _a;
    if (!settings.vibration) return;
    try {
      (_a = navigator.vibrate) == null ? void 0 : _a.call(navigator, pattern);
    } catch (e) {
    }
  }
  var buzzKind = {
    confirm: (s) => buzz(35, s),
    success: (s) => buzz([40, 60, 40, 60, 90], s),
    alert: (s) => buzz([120, 70, 120, 70, 200], s),
    listen: (s) => buzz(20, s),
    back: (s) => buzz(15, s),
    obstacle: (s) => buzz([180, 80, 180, 80, 300], s)
  };

  // ../web-next/src/lib/brain.ts
  var norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  function greeting(name) {
    const h = (/* @__PURE__ */ new Date()).getHours();
    const part = h < 7 ? "Buenas noches" : h < 13 ? "Buenos d\xEDas" : h < 21 ? "Buenas tardes" : "Buenas noches";
    const who = name ? `, ${name}` : "";
    return `\xA1Hola${who}! ${part}. Soy TE ESCUCHO y estoy aqu\xED para acompa\xF1arte. Puedo leer textos, reconocer objetos y colores, ayudarte a moverte por tu casa y orientarte en la calle. \xBFQu\xE9 te gustar\xEDa hacer hoy?`;
  }
  function explainView(view) {
    var _a;
    const map = {
      read: "Has seleccionado Leer textos. Esta funci\xF3n permite fotografiar documentos con la c\xE1mara y escucharlos le\xEDdos en voz alta. \xBFQuieres comenzar?",
      objects: "Has seleccionado Reconocer objetos. Voy a ayudarte a identificar lo que tienes delante con la c\xE1mara. \xBFDeseas activar la c\xE1mara?",
      colors: "Has seleccionado Identificar colores. Apunta la c\xE1mara a una prenda u objeto y te dir\xE9 su color predominante. \xBFEmpezamos?",
      "home-space": "Has seleccionado Mi espacio seguro. Aqu\xED puedes registrar las habitaciones de tu casa, sus conexiones y puntos de referencia, y pedir indicaciones para moverte entre ellas. \xBFQuieres explorar tu mapa?",
      navigate: "Has seleccionado Orientaci\xF3n exterior. Puedo decirte d\xF3nde est\xE1s, qu\xE9 hay cerca y c\xF3mo regresar a casa. \xBFQuieres que active tu ubicaci\xF3n?",
      messages: "Has seleccionado Mensajes. Puedes dictarme un mensaje con tu voz, escucharlo antes de enviarlo y decidir si lo env\xEDo. Nada se env\xEDa sin tu confirmaci\xF3n. \xBFQu\xE9 mensaje quieres dictar?",
      learn: "Has seleccionado Aprender. Tengo audiolibros, textos educativos y consejos de tecnolog\xEDa listos para escuchar. \xBFQu\xE9 te gustar\xEDa aprender hoy?",
      history: "Has seleccionado Historial. Aqu\xED est\xE1n tus conversaciones, textos le\xEDdos y objetos reconocidos. Puedes escucharlos de nuevo o eliminarlos cuando quieras.",
      settings: "Has seleccionado Ajustes. Puedes cambiar mi voz, la velocidad, el tama\xF1o del texto, el contraste, los sonidos y las vibraciones. Dime qu\xE9 quieres ajustar.",
      chat: "Has seleccionado Conversar. Estoy aqu\xED para escucharte. Cu\xE9ntame qu\xE9 necesitas.",
      help: "Has seleccionado Ayuda. Puedo explicarte cada funci\xF3n paso a paso. Prueba a decir: quiero leer una carta, ll\xE9vame a la cocina, o qu\xE9 tengo delante."
    };
    return (_a = map[view]) != null ? _a : "Estoy aqu\xED para ayudarte. \xBFQu\xE9 necesitas hacer?";
  }
  function routeToHome(rooms, connections, from, toRaw) {
    var _a, _b, _c, _d;
    const to = rooms.find((r) => norm(r.name).includes(norm(toRaw)) || norm(toRaw).includes(norm(r.name)));
    const targetName = (_a = to == null ? void 0 : to.name) != null ? _a : toRaw;
    if (!to) {
      return `Todav\xEDa no tengo registrada una habitaci\xF3n llamada ${toRaw} en el mapa de tu casa. Puedes registrarla en Mi espacio seguro y luego te guiar\xE9 hasta all\xED paso a paso. \xBFQuieres que lo hagamos ahora?`;
    }
    const key = (a, b) => `${norm(a)}|${norm(b)}`;
    const adj = /* @__PURE__ */ new Map();
    const display = /* @__PURE__ */ new Map();
    rooms.forEach((r) => display.set(norm(r.name), r.name));
    connections.forEach((c) => {
      const a = norm(c.fromRoom), b = norm(c.toRoom);
      if (!adj.has(a)) adj.set(a, []);
      if (!adj.has(b)) adj.set(b, []);
      adj.get(a).push(b);
      adj.get(b).push(a);
    });
    const start = norm(from), goal = norm(targetName);
    if (start === goal) return `Ya est\xE1s en ${targetName}. \xBFNecesitas algo m\xE1s aqu\xED?`;
    const prev = /* @__PURE__ */ new Map([[start, null]]);
    const q = [start];
    while (q.length) {
      const cur2 = q.shift();
      if (cur2 === goal) break;
      for (const n of (_b = adj.get(cur2)) != null ? _b : []) if (!prev.has(n)) {
        prev.set(n, cur2);
        q.push(n);
      }
    }
    if (!prev.has(goal)) {
      const known = rooms.map((r) => r.name).join(", ");
      return `Est\xE1s en ${from}. Seg\xFAn el mapa registrado no hay una conexi\xF3n directa guardada hacia ${targetName}. Las habitaciones registradas son: ${known}. Cuando te muevas, describe lo que hay a tu alrededor y te ayudar\xE9 a orientarte sin darte indicaciones inciertas.`;
    }
    const path = [];
    let cur = goal;
    while (cur) {
      path.unshift((_c = display.get(cur)) != null ? _c : cur);
      cur = (_d = prev.get(cur)) != null ? _d : null;
    }
    const steps = path.slice(1).map((r, i) => `primero ${i === 0 ? "" : "despu\xE9s "}ve a ${r}`).join(", ");
    const first = path[1];
    const firstRoom = rooms.find((r) => norm(r.name) === norm(first));
    const ref = (firstRoom == null ? void 0 : firstRoom.landmarks) ? ` All\xED encontrar\xE1s como referencia: ${firstRoom.landmarks}.` : "";
    return `Est\xE1s en ${from}. Seg\xFAn el mapa de tu casa, para llegar a ${targetName} debes: ${steps}.${ref} Te acompa\xF1ar\xE9 paso a paso. Antes de avanzar, comprueba el entorno con tu bast\xF3n o gu\xEDa habitual. \xBFEst\xE1s listo para dirigirte a ${first}?`;
  }
  function exitRoute(rooms, connections, from) {
    var _a;
    const entry = (_a = rooms.find((r) => r.isEntry === 1)) != null ? _a : rooms.find((r) => norm(r.name).includes("entrada") || norm(r.roomType).includes("entrada"));
    if (!entry) return "Para guiarte a la salida necesito saber cu\xE1l es tu puerta principal. Reg\xEDstrala en Mi espacio seguro marcando la entrada principal, y te acompa\xF1ar\xE9 hasta ella con indicaciones paso a paso. \xBFQuieres registrarla ahora?";
    return routeToHome(rooms, connections, from, entry.name) + " Al llegar a la entrada, \xBFquieres continuar con la orientaci\xF3n hacia la calle?";
  }
  var LEARNING = [
    {
      id: "l1",
      title: "Primeros pasos con tu tel\xE9fono hablado",
      category: "Tecnolog\xEDa",
      minutes: 4,
      text: "Para usar tu tel\xE9fono con voz, activa primero el lector de pantalla en los ajustes de accesibilidad de Android. Despu\xE9s, cada bot\xF3n que toques te dir\xE1 qu\xE9 hace. En TE ESCUCHO no necesitas ver la pantalla: habla conmigo, escucha mis indicaciones y confirma siempre antes de cualquier acci\xF3n importante. Si algo no se entiende, di repite y lo explicar\xE9 de otra forma, con m\xE1s calma."
    },
    {
      id: "l2",
      title: "C\xF3mo leer una carta con la c\xE1mara",
      category: "Lectura",
      minutes: 3,
      text: "Coloca el documento sobre una superficie plana y estable. Aleja el tel\xE9fono unos treinta cent\xEDmetros, apunta al centro del papel y mant\xE9n pulso firme. TE ESCUCHO detectar\xE1 el texto y comenzar\xE1 a leerlo en voz alta, p\xE1rrafo a p\xE1rrafo. Puedes pausar, repetir o pedir que lea m\xE1s despacio en cualquier momento. Si la imagen no es clara, te lo dir\xE9 honestamente y volveremos a intentarlo juntos."
    },
    {
      id: "l3",
      title: "Organizar tu hogar con referencias",
      category: "Autonom\xEDa",
      minutes: 5,
      text: "Un buen mapa mental de tu casa se construye con referencias constantes. En cada habitaci\xF3n elige dos o tres puntos fijos: por ejemplo, la puerta, una mesa o una ventana. Al registrar tu hogar en TE ESCUCHO, nombra cada habitaci\xF3n y anota esas referencias. As\xED, cuando pidas indicaciones, te guiar\xE9 de referencia en referencia, sin prisas y sin afirmar nunca que un camino est\xE1 libre si no puedo comprobarlo."
    },
    {
      id: "l4",
      title: "Seguridad al salir de casa",
      category: "Orientaci\xF3n",
      minutes: 4,
      text: "TE ESCUCHO puede acompa\xF1arte con indicaciones habladas y decirte tu ubicaci\xF3n y distancias aproximadas, pero nunca sustituye a tu bast\xF3n blanco, a un perro gu\xEDa ni a tu formaci\xF3n en orientaci\xF3n y movilidad. En cruces y zonas de tr\xE1fico, detente, escucha el entorno y usa tus habilidades habituales. La tecnolog\xEDa acompa\xF1a; tu criterio siempre manda."
    },
    {
      id: "l5",
      title: "Cuento: El faro de voces",
      category: "Audiolibro",
      minutes: 6,
      text: "En un puerto peque\xF1o, donde la niebla escond\xEDa las estrellas, viv\xEDa un farero que guiaba a los barcos con su voz. Cada noche encend\xEDa la luz y, desde lo alto, llamaba por su nombre a cada embarcaci\xF3n que regresaba. Aprendi\xF3 que acompa\xF1ar no es llevar de la mano, sino estar presente, escuchar con atenci\xF3n y hablar con calma justo cuando hace falta. Su faro nunca promet\xEDa mares sin olas; promet\xEDa compa\xF1\xEDa hasta llegar a puerto."
    },
    {
      id: "l6",
      title: "Consejos para cuidar tu privacidad",
      category: "Privacidad",
      minutes: 3,
      text: "Tu voz y tus im\xE1genes son tuyas. En TE ESCUCHO la escucha continua est\xE1 apagada por defecto y solo se activa si t\xFA lo decides. Antes de enviar una foto para su an\xE1lisis, se te pedir\xE1 confirmaci\xF3n. Puedes borrar todo tu historial cuando quieras desde el apartado Historial, y revisar los permisos de c\xE1mara y micr\xF3fono en Ajustes. Si una funci\xF3n necesita internet, te lo dir\xE9 claramente antes de usarla."
    }
  ];
  function brainReply(raw, ctx2) {
    const t = norm(raw);
    const has = (...ws) => ws.some((w) => t.includes(norm(w)));
    if (!t) return { text: "Estoy aqu\xED, escuch\xE1ndote. \xBFQu\xE9 necesitas hacer hoy?" };
    if (has("detente", "detener", "silencio", "c\xE1llate", "para ya", "espera un momento")) {
      return { text: "Entendido, me detengo. Estoy aqu\xED en silencio. Cuando quieras continuar, h\xE1blame.", action: { cmd: "stop" } };
    }
    if (has("repite", "repetir", "no entend\xED", "otra vez")) {
      return { text: "Claro, lo repito con calma. Estoy aqu\xED para acompa\xF1arte. Puedes pedirme que lea un texto, que reconozca lo que tienes delante, que te gu\xEDe por tu casa o que te oriente en la calle. \xBFPor d\xF3nde empezamos?", action: { cmd: "repeat" } };
    }
    if (has("ay\xFAdame", "ayuda", "no s\xE9 qu\xE9 hacer", "estoy perdido")) {
      return { text: "No te preocupes, estoy contigo. Respira con calma. Puedo leer un documento, describir lo que hay delante de ti, guiarte a otra habitaci\xF3n de tu casa o decirte d\xF3nde est\xE1s en la calle. \xBFQu\xE9 te gustar\xEDa hacer ahora?", action: { view: "help" } };
    }
    if (has("hola", "buenos d\xEDas", "buenas tardes", "buenas noches") && t.length < 40) {
      return { text: greeting(ctx2.userName) };
    }
    if (has("gracias")) return { text: "Es un placer acompa\xF1arte. Estoy aqu\xED siempre que me necesites. \xBFNecesitas algo m\xE1s?" };
    if (has("adi\xF3s", "hasta luego", "me voy")) return { text: "Hasta pronto. Me quedo aqu\xED, en silencio, por si me necesitas. Cu\xEDdate mucho." };
    if (has("leer", "carta", "documento", "texto impreso", "escanea", "ocr")) {
      if (has("papel", "impreso", "fotograf")) return { text: "Perfecto. Vamos a usar la c\xE1mara. Te llevar\xE9 a Leer textos. Coloca el documento sobre una superficie plana, apunta al centro y pulsa Capturar. Yo leer\xE9 el resultado en voz alta. \xBFQuieres comenzar?", action: { view: "read" } };
      return { text: "\xA1Claro! \xBFLa carta est\xE1 impresa en papel o la tienes en tu celular?", action: { view: "read" } };
    }
    if (has("qu\xE9 tengo delante", "que objeto", "qu\xE9 objeto", "reconocer", "identifica", "descr\xEDbeme", "que ves", "qu\xE9 ves")) {
      return { text: "Voy a ayudarte a mirar. Te llevo a Reconocer objetos. Apunta la c\xE1mara hacia lo que quieres identificar, mant\xE9n el pulso firme y pulsa Analizar. Te describir\xE9 lo que detecte con honestidad, sin inventar nada. \xBFActivamos la c\xE1mara?", action: { view: "objects" } };
    }
    if (has("color", "colores", "qu\xE9 color", "combinaci\xF3n")) {
      return { text: "Claro. Te llevo a Identificar colores. Acerca la prenda u objeto a la c\xE1mara con buena luz y pulsa Analizar color. Te dir\xE9 el color predominante y, si detecto varios tonos, te describir\xE9 la combinaci\xF3n. \xBFEmpezamos?", action: { view: "colors" } };
    }
    if (has("quiero salir", "salir de casa", "ay\xFAdame a salir", "buscar la salida")) {
      return { text: exitRoute(ctx2.rooms, ctx2.connections, ctx2.currentRoom), action: { view: "home-space" } };
    }
    const goMatch = raw.match(/(?:ir a|llévame a|llevarme a|quiero ir a|como llego a|cómo llego a|regresar a|volver a)\s+(?:mi |la |el |tu )?([a-záéíóúñ ]{2,30})/i);
    if (goMatch && !has("casa", "calle")) {
      const dest = goMatch[1].trim();
      return { text: routeToHome(ctx2.rooms, ctx2.connections, ctx2.currentRoom, dest), action: { view: "home-space" } };
    }
    if (has("regresar a casa", "volver a casa", "quiero volver", "regreso a casa")) {
      return { text: "Vamos a regresar a casa. Te llevo a Orientaci\xF3n exterior: puedo decirte tu ubicaci\xF3n, la distancia aproximada y las indicaciones generales. Recuerda comprobar los cruces con tus habilidades habituales; el GPS es una gu\xEDa, no una garant\xEDa. \xBFQuieres que active tu ubicaci\xF3n?", action: { view: "navigate" } };
    }
    if (has("d\xF3nde estoy", "donde estoy", "mi ubicaci\xF3n", "que hay cerca", "qu\xE9 hay cerca", "cu\xE1nto falta", "cuanto falta")) {
      return { text: "Te llevo a Orientaci\xF3n exterior para consultar tu ubicaci\xF3n GPS, los lugares cercanos y las distancias. Si el GPS no tiene buena se\xF1al, te lo dir\xE9 claramente. \xBFQuieres que lo active ahora?", action: { view: "navigate" } };
    }
    if (has("casa", "hogar", "habitaci\xF3n", "habitacion", "mi espacio", "mapa de mi", "cocina", "dormitorio", "ba\xF1o", "sala")) {
      if (has("registrar", "guardar", "crear mapa", "a\xF1adir")) return { text: "Perfecto. Te llevo a Mi espacio seguro. All\xED registra cada habitaci\xF3n con su nombre, sus referencias y c\xF3mo se conecta con las dem\xE1s. Yo guardar\xE9 el mapa solo con tu confirmaci\xF3n. \xBFEmpezamos por la sala?", action: { view: "home-space" } };
      return { text: `Est\xE1s en ${ctx2.currentRoom}. En Mi espacio seguro puedo guiarte entre habitaciones seg\xFAn tu mapa, por ejemplo: ll\xE9vame a la cocina. Tambi\xE9n puedo ayudarte a salir de casa. \xBFQu\xE9 necesitas?`, action: { view: "home-space" } };
    }
    if (has("mensaje", "escribir a", "dictar", "enviar un")) {
      return { text: "Claro. Te llevo a Mensajes. Dicta tu mensaje con el micr\xF3fono o escr\xEDbelo, esc\xFAchalo, y solo lo enviaremos cuando me digas expl\xEDcitamente que s\xED. \xBFQu\xE9 quieres decir?", action: { view: "messages" } };
    }
    if (has("aprender", "audiolibro", "tutorial", "cuenta", "ense\xF1a", "escuchar un libro")) {
      return { text: "Tengo una biblioteca para ti: primeros pasos con el tel\xE9fono, c\xF3mo leer cartas con la c\xE1mara, organizar tu hogar, seguridad al salir y un audiolibro. Te llevo a Aprender. \xBFQu\xE9 te gustar\xEDa escuchar?", action: { view: "learn" } };
    }
    if (has("historial", "qu\xE9 he hecho", "que he hecho", "conversaciones anteriores")) return { text: "Te llevo al Historial. All\xED est\xE1n tus textos le\xEDdos, objetos reconocidos y conversaciones. Puedes escucharlos de nuevo o borrarlos. \xBFQuieres verlo ahora?", action: { view: "history" } };
    if (has("ajuste", "configura", "configuraci\xF3n", "voz femenina", "voz masculina", "m\xE1s despacio", "m\xE1s r\xE1pido", "habla m\xE1s", "letra m\xE1s grande", "contraste", "vibra")) {
      return { text: "Claro, ajustemos a tu gusto. Te llevo a Ajustes, donde puedes cambiar mi voz, la velocidad, el tama\xF1o del texto, el contraste, los sonidos y las vibraciones. Tambi\xE9n puedes ped\xEDrmelo por voz, por ejemplo: habla m\xE1s despacio. \xBFQu\xE9 quieres cambiar?", action: { view: "settings" } };
    }
    if (has("qu\xE9 hora", "que hora")) {
      const now = /* @__PURE__ */ new Date();
      const hh = now.getHours(), mm = String(now.getMinutes()).padStart(2, "0");
      return { text: `Son las ${hh}:${mm}. Que tengas un momento tranquilo. \xBFEn qu\xE9 puedo ayudarte?` };
    }
    if (has("qui\xE9n eres", "quien eres", "qu\xE9 eres", "que eres")) {
      return { text: "Soy TE ESCUCHO, tu asistente personal. Escucho, comprendo, pregunto y acompa\xF1o: leo documentos, reconozco objetos y colores, recuerdo el mapa de tu casa y te oriento en la calle. No sustituyo a tu bast\xF3n ni a tu perro gu\xEDa; te acompa\xF1o para que tengas m\xE1s autonom\xEDa, con calma y con verdad." };
    }
    if (has("s\xED", "vale", "de acuerdo", "claro que s\xED") && t.length < 30) {
      return { text: "Perfecto. Avanzamos con calma. Cu\xE9ntame qu\xE9 quieres hacer a continuaci\xF3n, o di ayuda si prefieres que te lea las opciones." };
    }
    if (has("no", "cancelar", "mejor no") && t.length < 30) {
      return { text: "Entendido, lo dejamos. No pasa nada. Estoy aqu\xED para otra cosa cuando quieras." };
    }
    if (t.includes("?") || has("qu\xE9 es", "que es", "c\xF3mo", "como", "por qu\xE9", "donde", "cu\xE1ndo")) {
      return { text: `Te escuch\xE9 decir: ${raw}. Quiero responderte bien, pero esa pregunta necesita un dato que ahora mismo no tengo conectado, como una b\xFAsqueda externa. Mientras tanto puedo ayudarte ya con esto: leer un texto, reconocer un objeto o color, guiarte por tu casa, orientarte en la calle, dictar un mensaje o reproducir un audiolibro. \xBFCu\xE1l de estas cosas te vendr\xEDa bien ahora?` };
    }
    return { text: `Te escuch\xE9: ${raw}. Gracias por cont\xE1rmelo. Para ayudarte mejor, \xBFquieres que lo hagamos juntos paso a paso? Puedo leer un documento, describir lo que tienes delante, guiarte a otra habitaci\xF3n, orientarte fuera de casa o dictar un mensaje. Dime por d\xF3nde empezamos, o di ayuda para escuchar las opciones.` };
  }
  var SUGGESTIONS = [
    "Quiero leer una carta",
    "\xBFQu\xE9 tengo delante?",
    "Ll\xE9vame a la cocina",
    "Quiero salir de casa",
    "\xBFDe qu\xE9 color es esto?",
    "Quiero volver a casa",
    "\xBFD\xF3nde estoy?",
    "Quiero dictar un mensaje",
    "Quiero escuchar un audiolibro",
    "Ay\xFAdame"
  ];

  // ../web-next/src/app/page.tsx
  var import_jsx_runtime = __toESM(require_jsx_runtime());
  var defaultSettings = {
    voiceGender: "femenina",
    rate: 1,
    volume: 1,
    lang: "es-ES",
    soundOn: true,
    soundVolume: 0.7,
    vibration: true,
    continuous: false,
    repeat: false,
    mode: "guiado",
    contrast: "normal",
    textSize: 2,
    reduceMotion: false,
    readButtons: true
  };
  var SEED_ROOMS = [
    { name: "Sala", roomType: "Sala", landmarks: "Puerta principal a la izquierda, sof\xE1 frente a la entrada", furniture: "Sof\xE1, mesa peque\xF1a, televisor", isEntry: 1 },
    { name: "Pasillo", roomType: "Pasillo", landmarks: "Cuadro en la pared derecha al entrar", furniture: "Perchero junto a la puerta", isEntry: 0 },
    { name: "Cocina", roomType: "Cocina", landmarks: "Fogones a la derecha, fregadero frente a la ventana", furniture: "Nevera, mesa, armarios", isEntry: 0 },
    { name: "Dormitorio", roomType: "Dormitorio", landmarks: "Cama junto a la ventana, mesita a la derecha", furniture: "Cama, armario, mesita de noche", isEntry: 0 },
    { name: "Ba\xF1o", roomType: "Ba\xF1o", landmarks: "Lavabo al entrar a la derecha", furniture: "Ducha, inodoro, lavabo", isEntry: 0 }
  ];
  var SEED_CONNS = [["Sala", "Pasillo"], ["Pasillo", "Cocina"], ["Pasillo", "Dormitorio"], ["Pasillo", "Ba\xF1o"]];
  var nowTime = () => (/* @__PURE__ */ new Date()).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  function colorName(r, g, b) {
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
    if (r > 110 && g > 60 && g < 120 && b < 90) return "marr\xF3n";
    return "un tono intermedio";
  }
  function haversine(a, b) {
    const R = 6371e3, d = (x) => x * Math.PI / 180;
    const h = Math.sin(d(b.lat - a.lat) / 2) ** 2 + Math.cos(d(a.lat)) * Math.cos(d(b.lat)) * Math.sin(d(b.lng - a.lng) / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function Logo({ size = 54, light = false }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { width: size, height: size, viewBox: "0 0 120 120", role: "img", "aria-label": "Logotipo de TE ESCUCHO: un o\xEDdo con ondas de sonido", className: "logo-glow shrink-0", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", { id: "lg1", x1: "0", y1: "0", x2: "1", y2: "1", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "0%", stopColor: "#55BDB2" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", { offset: "100%", stopColor: "#7655A6" })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "58", cy: "60", r: "52", fill: light ? "rgba(255,255,255,.14)" : "url(#lg1)", opacity: light ? 1 : 0.16 }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "58", cy: "60", r: "52", fill: "none", stroke: "url(#lg1)", strokeWidth: "3" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M78 38c-4-10-13-16-23-15C41 24 32 36 33 50c1 11 7 17 7 26 0 9 6 15 14 15 7 0 12-5 12-11", fill: "none", stroke: light ? "#fff" : "#49336D", strokeWidth: "7", strokeLinecap: "round", className: "wave-line" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M70 46c-2-6-8-9-13-8-7 1-11 7-10 14 0 6 4 9 4 15 0 5 3 8 8 8", fill: "none", stroke: "#55BDB2", strokeWidth: "6", strokeLinecap: "round", className: "wave-line", style: { animationDelay: ".35s" } }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M88 44c6 5 9 11 8 18-1 8-5 14-11 18", fill: "none", stroke: "#55BDB2", strokeWidth: "5", strokeLinecap: "round", className: "wave-line", style: { animationDelay: ".6s" } }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M95 36c9 7 13 15 12 25-1 11-6 20-14 26", fill: "none", stroke: "#7655A6", strokeWidth: "5", strokeLinecap: "round", className: "wave-line", style: { animationDelay: ".85s" } }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "58", cy: "62", r: "5", fill: "#55BDB2" })
    ] });
  }
  function CameraBox({ onCapture, activeLabel }) {
    const videoRef = (0, import_react.useRef)(null);
    const [on, setOn] = (0, import_react.useState)(false);
    const [err, setErr] = (0, import_react.useState)("");
    const streamRef = (0, import_react.useRef)(null);
    const start = async () => {
      setErr("");
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        streamRef.current = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          await videoRef.current.play().catch(() => {
          });
        }
        setOn(true);
      } catch (e) {
        setErr("No pude activar la c\xE1mara. Revisa el permiso de c\xE1mara o sube una foto desde tu galer\xEDa con el bot\xF3n de abajo.");
        setOn(false);
      }
    };
    const stop = () => {
      var _a;
      (_a = streamRef.current) == null ? void 0 : _a.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setOn(false);
    };
    (0, import_react.useEffect)(() => () => {
      var _a;
      (_a = streamRef.current) == null ? void 0 : _a.getTracks().forEach((t) => t.stop());
    }, []);
    const capture = () => {
      var _a;
      const v = videoRef.current;
      if (!v || !v.videoWidth) return;
      const c = document.createElement("canvas");
      c.width = v.videoWidth;
      c.height = v.videoHeight;
      (_a = c.getContext("2d")) == null ? void 0 : _a.drawImage(v, 0, 0);
      onCapture(c.toDataURL("image/jpeg", 0.85));
    };
    const fromFile = (f) => {
      if (!f) return;
      const r = new FileReader();
      r.onload = () => onCapture(String(r.result));
      r.readAsDataURL(f);
    };
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rounded-3xl overflow-hidden border-2 border-[#DCCCF5] bg-[#241739]", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", { ref: videoRef, playsInline: true, muted: true, "aria-label": "Vista de la c\xE1mara", className: `w-full aspect-[4/3] object-cover ${on ? "" : "hidden"}` }),
      !on && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "aspect-[4/3] grid place-items-center text-center px-6 text-[#DCCCF5]", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "text-5xl mb-2", "aria-hidden": true, children: "\u{1F4F7}" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-bold text-white", children: "C\xE1mara apagada" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-sm mt-1", children: "Al activarla se te pedir\xE1 permiso. Solo se usar\xE1 cuando t\xFA lo captures." })
      ] }) }),
      err && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { role: "alert", className: "px-4 py-2 text-sm bg-[#FFF1E6] text-[#7A3B12] font-semibold", children: err }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex flex-wrap gap-2 p-3 bg-white", children: [
        !on ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => void start(), className: "btn-primary tap px-5 flex-1", "aria-label": `Activar c\xE1mara: ${activeLabel}`, children: "\u{1F4F7} Activar c\xE1mara" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: capture, className: "btn-teal tap px-5 flex-1", "aria-label": "Capturar fotograf\xEDa ahora", children: "\u25CE Capturar foto" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: stop, className: "chip tap px-4 bg-[#EDE4F8] text-[#49336D]", "aria-label": "Apagar la c\xE1mara", children: "Apagar" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "chip tap px-4 bg-[#EDE4F8] text-[#49336D] grid place-items-center cursor-pointer", "aria-label": "Subir una foto desde la galer\xEDa", children: [
          "\u{1F5BC}\uFE0F Galer\xEDa",
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "file", accept: "image/*", className: "sr-only", onChange: (e) => {
            var _a, _b;
            return fromFile((_b = (_a = e.target.files) == null ? void 0 : _a[0]) != null ? _b : null);
          } })
        ] })
      ] })
    ] });
  }
  function analyzeImage(dataUrl) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        var _a, _b, _c, _d;
        const S = 120;
        const c = document.createElement("canvas");
        c.width = S;
        c.height = S;
        const g = c.getContext("2d", { willReadFrequently: true });
        g.drawImage(img, 0, 0, S, S);
        const d = g.getImageData(0, 0, S, S).data;
        const buckets = /* @__PURE__ */ new Map();
        let lum = 0;
        const zoneL = /* @__PURE__ */ new Map(), zoneC = /* @__PURE__ */ new Map(), zoneR = /* @__PURE__ */ new Map();
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
          const i = (y * S + x) * 4, r = d[i], gg = d[i + 1], b = d[i + 2];
          lum += (r + gg + b) / 3;
          const name = colorName(r, gg, b);
          const key = name;
          const cur = (_a = buckets.get(key)) != null ? _a : { n: 0, r: 0, gg: 0, b: 0 };
          cur.n++;
          cur.r += r;
          cur.gg += gg;
          cur.b += b;
          buckets.set(key, cur);
          const zone = x < S / 3 ? zoneL : x > 2 * S / 3 ? zoneR : zoneC;
          zone.set(name, ((_b = zone.get(name)) != null ? _b : 0) + 1);
        }
        const total = S * S;
        const palette = [...buckets.entries()].map(([name, v]) => ({
          name,
          pct: Math.round(v.n / total * 100),
          hex: `#${[v.r / v.n, v.gg / v.n, v.b / v.n].map((x) => Math.round(x).toString(16).padStart(2, "0")).join("")}`
        })).sort((a, b) => b.pct - a.pct).slice(0, 5);
        const top = (m) => {
          var _a2, _b2;
          return (_b2 = (_a2 = [...m.entries()].sort((a, b) => b[1] - a[1])[0]) == null ? void 0 : _a2[0]) != null ? _b2 : "sin datos";
        };
        const avg = lum / total;
        resolve({
          palette,
          zones: `A la izquierda predomina el ${top(zoneL)}, en el centro el ${top(zoneC)} y a la derecha el ${top(zoneR)}.`,
          brightness: avg < 60 ? "La imagen es bastante oscura; puede faltar luz. Te recomiendo acercarte a una luz o activar la linterna del entorno." : avg > 200 ? "La imagen es muy luminosa, casi sobreexpuesta; puede costar distinguir detalles." : "La iluminaci\xF3n parece adecuada para analizar la imagen.",
          dominant: (_d = (_c = palette[0]) == null ? void 0 : _c.name) != null ? _d : "sin datos"
        });
      };
      img.onerror = () => resolve({ palette: [], zones: "", brightness: "", dominant: "sin datos" });
      img.src = dataUrl;
    });
  }
  function HomePage() {
    const [view, setView] = (0, import_react.useState)("welcome");
    const [settings, setSettings] = (0, import_react.useState)(defaultSettings);
    const settingsRef = (0, import_react.useRef)(settings);
    settingsRef.current = settings;
    const [orb, setOrb] = (0, import_react.useState)("idle");
    const [userName, setUserName] = (0, import_react.useState)("");
    const [ownerKey, setOwnerKey] = (0, import_react.useState)("guest");
    const [clock, setClock] = (0, import_react.useState)("");
    const [interim, setInterim] = (0, import_react.useState)("");
    const [lastHeard, setLastHeard] = (0, import_react.useState)("");
    const [statusMsg, setStatusMsg] = (0, import_react.useState)("Estoy aqu\xED, en silencio, lista para escucharte.");
    const [micLevel, setMicLevel] = (0, import_react.useState)(0);
    const recRef = (0, import_react.useRef)(null);
    const analyserRef = (0, import_react.useRef)(null);
    const pendingListenRef = (0, import_react.useRef)(false);
    const lastAssistantRef = (0, import_react.useRef)("");
    const chatEndRef = (0, import_react.useRef)(null);
    const [chats, setChats] = (0, import_react.useState)([]);
    const [rooms, setRooms] = (0, import_react.useState)([]);
    const [conns, setConns] = (0, import_react.useState)([]);
    const [history, setHistory] = (0, import_react.useState)([]);
    const [dests, setDests] = (0, import_react.useState)([]);
    const [contacts, setContacts] = (0, import_react.useState)([]);
    const [currentRoom, setCurrentRoom] = (0, import_react.useState)("Sala");
    const [dbOnline, setDbOnline] = (0, import_react.useState)(null);
    (0, import_react.useEffect)(() => {
      const f = () => setClock((/* @__PURE__ */ new Date()).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }));
      f();
      const id = setInterval(f, 2e4);
      return () => clearInterval(id);
    }, []);
    const loadData = (0, import_react.useCallback)(async (owner) => {
      var _a, _b, _c, _d, _e, _f, _g;
      try {
        const res = await fetch(`/api/data?owner=${encodeURIComponent(owner)}`);
        const j = await res.json();
        if (!j.ok) throw new Error("offline");
        setDbOnline(true);
        setRooms((_a = j.rooms) != null ? _a : []);
        setConns((_b = j.connections) != null ? _b : []);
        setHistory((_c = j.history) != null ? _c : []);
        setDests((_d = j.destinations) != null ? _d : []);
        setContacts((_e = j.contacts) != null ? _e : []);
        setChats(((_f = j.chats) != null ? _f : []).map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          text: m.content,
          time: m.createdAt ? new Date(m.createdAt).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }) : nowTime()
        })));
        if (j.settings) setSettings((s) => __spreadValues(__spreadValues({}, s), j.settings));
        if (((_g = j.rooms) != null ? _g : []).length) setCurrentRoom(j.rooms[0].name);
        return j;
      } catch (e) {
        setDbOnline(false);
        try {
          const local = JSON.parse(localStorage.getItem("te-data") || "{}");
          if (local.rooms) setRooms(local.rooms);
          if (local.conns) setConns(local.conns);
          if (local.history) setHistory(local.history);
          if (local.settings) setSettings((s) => __spreadValues(__spreadValues({}, s), local.settings));
        } catch (e2) {
        }
        return null;
      }
    }, []);
    (0, import_react.useEffect)(() => {
      const savedOwner = localStorage.getItem("te-owner") || "guest";
      const savedName = localStorage.getItem("te-name") || "";
      setOwnerKey(savedOwner);
      setUserName(savedName);
      void loadData(savedOwner).then(async (j) => {
        var _a, _b;
        const hasRooms = j ? ((_a = j.rooms) != null ? _a : []).length > 0 : ((_b = JSON.parse(localStorage.getItem("te-data") || "{}").rooms) == null ? void 0 : _b.length) > 0;
        if (!hasRooms && !localStorage.getItem("te-seeded")) {
          localStorage.setItem("te-seeded", "1");
          const created = [];
          for (const r of SEED_ROOMS) {
            try {
              const res = await fetch("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(__spreadValues({ action: "addRoom", ownerKey: savedOwner }, r)) });
              const jj = await res.json();
              if (jj.room) created.push(jj.room);
            } catch (e) {
            }
          }
          for (const [a, b] of SEED_CONNS) {
            try {
              await fetch("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "addConnection", ownerKey: savedOwner, fromRoom: a, toRoom: b }) });
            } catch (e) {
            }
          }
          if (created.length) {
            setRooms(created);
            setCurrentRoom(created[0].name);
          } else {
            setRooms(SEED_ROOMS.map((r, i) => __spreadProps(__spreadValues({}, r), { id: -(i + 1) })));
            setConns(SEED_CONNS.map(([fromRoom, toRoom], i) => ({ id: -(i + 1), fromRoom, toRoom })));
          }
        }
      });
    }, []);
    (0, import_react.useEffect)(() => {
      try {
        localStorage.setItem("te-data", JSON.stringify({ rooms, conns, history, settings }));
      } catch (e) {
      }
    }, [rooms, conns, history, settings]);
    const apiPost = (0, import_react.useCallback)(async (body) => {
      try {
        const res = await fetch("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(__spreadValues({ ownerKey }, body)) });
        return await res.json();
      } catch (e) {
        return { ok: false };
      }
    }, [ownerKey]);
    const updateSettings = (0, import_react.useCallback)((patch, announce) => {
      setSettings((s) => {
        const next = __spreadValues(__spreadValues({}, s), patch);
        void fetch("/api/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "saveSettings", ownerKey, settings: next }) }).catch(() => {
        });
        return next;
      });
      if (announce) setStatusMsg(announce);
    }, [ownerKey]);
    const startMicLevel = (0, import_react.useCallback)(async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const ac = new AudioContext();
        const src = ac.createMediaStreamSource(stream);
        const an = ac.createAnalyser();
        an.fftSize = 256;
        src.connect(an);
        const data = new Uint8Array(an.frequencyBinCount);
        const loop = () => {
          an.getByteFrequencyData(data);
          const avg = data.reduce((a, b) => a + b, 0) / Math.max(1, data.length);
          setMicLevel(Math.min(1, avg / 90));
          analyserRef.current && (analyserRef.current.raf = requestAnimationFrame(loop));
        };
        analyserRef.current = { ctx: ac, raf: requestAnimationFrame(loop), stream };
      } catch (e) {
      }
    }, []);
    const stopMicLevel = (0, import_react.useCallback)(() => {
      if (analyserRef.current) {
        cancelAnimationFrame(analyserRef.current.raf);
        analyserRef.current.stream.getTracks().forEach((t) => t.stop());
        void analyserRef.current.ctx.close().catch(() => {
        });
        analyserRef.current = null;
        setMicLevel(0);
      }
    }, []);
    const say = (0, import_react.useCallback)((text, opts) => {
      const s = settingsRef.current;
      let finalText = text;
      if (s.mode === "experto") {
        const first = text.split(new RegExp("(?<=[.!?])\\s+"))[0];
        if (first && first.length > 25) finalText = first;
      }
      lastAssistantRef.current = finalText;
      setOrb((opts == null ? void 0 : opts.alert) ? "alert" : "speaking");
      playSound((opts == null ? void 0 : opts.alert) ? "alert" : "open", s);
      if (opts == null ? void 0 : opts.alert) buzzKind.alert(s);
      const ok = speak(finalText, s, {
        onEnd: () => {
          setOrb("idle");
          if ((opts == null ? void 0 : opts.thenListen) || s.continuous && pendingListenRef.current) {
            pendingListenRef.current = false;
            setTimeout(() => listenRef.current(), 450);
          }
        }
      });
      if (!ok) {
        setOrb("idle");
        setStatusMsg(finalText);
        if ((opts == null ? void 0 : opts.thenListen) || s.continuous && pendingListenRef.current) {
          pendingListenRef.current = false;
          setTimeout(() => listenRef.current(), 450);
        }
      }
      return finalText;
    }, []);
    const stopAll = (0, import_react.useCallback)(() => {
      var _a;
      stopSpeaking();
      (_a = recRef.current) == null ? void 0 : _a.stop();
      recRef.current = null;
      stopMicLevel();
      setOrb("idle");
      setInterim("");
      pendingListenRef.current = false;
    }, [stopMicLevel]);
    const processUserTextRef = (0, import_react.useRef)(() => {
    });
    const listenRef = (0, import_react.useRef)(() => {
    });
    const listen = (0, import_react.useCallback)(() => {
      const s = settingsRef.current;
      stopSpeaking();
      setOrb("listening");
      setInterim("");
      playSound("listen", s);
      buzzKind.listen(s);
      setStatusMsg("Te escucho. Habla cuando quieras; puedes decir detente para interrumpirme.");
      void startMicLevel();
      if (!recognitionSupported()) {
        setOrb("idle");
        stopMicLevel();
        const msg = "En este navegador el reconocimiento de voz no est\xE1 disponible. Puedes escribir tu mensaje en el cuadro de texto de Conversar, y en Android usaremos el plugin nativo de voz. Te leo lo que escribas y te respondo igual.";
        setStatusMsg(msg);
        say("Puedes escribirme tu mensaje abajo. Te leo y te respondo con la misma conversaci\xF3n.");
        return;
      }
      recRef.current = startListening({
        lang: s.lang,
        continuous: s.continuous,
        onResult: (text, isFinal) => {
          setInterim(text);
          if (isFinal) {
            setLastHeard(text);
            setTimeout(() => processUserTextRef.current(text), 250);
          }
        },
        onEnd: () => {
          stopMicLevel();
          setOrb((o) => o === "listening" ? "idle" : o);
          setInterim("");
        },
        onError: (m) => {
          setStatusMsg(m);
          setOrb("idle");
          stopMicLevel();
        }
      });
    }, [say, startMicLevel, stopMicLevel]);
    listenRef.current = listen;
    const processUserText = (0, import_react.useCallback)(async (rawText) => {
      var _a, _b;
      const text = rawText.trim();
      if (!text) return;
      const s = settingsRef.current;
      stopMicLevel();
      (_a = recRef.current) == null ? void 0 : _a.stop();
      recRef.current = null;
      setInterim("");
      const low = text.toLowerCase();
      if (/(detente|detener|silencio|cállate|callate|espera un momento)/.test(low)) {
        stopAll();
        setChats((c) => [...c, { role: "user", text, time: nowTime() }]);
        void apiPost({ action: "addChat", role: "user", content: text });
        setStatusMsg("Me detuve. Estoy aqu\xED en silencio. Cuando quieras, h\xE1blame.");
        playSound("back", s);
        return;
      }
      if (/(repite|repetir|otra vez)/.test(low) && lastAssistantRef.current) {
        say(lastAssistantRef.current, { thenListen: s.continuous });
        return;
      }
      const voiceAdjust = (patch, msg) => {
        updateSettings(patch, msg);
        setChats((c) => [...c, { role: "user", text, time: nowTime() }, { role: "assistant", text: msg, time: nowTime() }]);
        void apiPost({ action: "addChat", role: "user", content: text });
        void apiPost({ action: "addChat", role: "assistant", content: msg });
        playSound("confirm", s);
        buzzKind.confirm(s);
        setTimeout(() => say(msg, { thenListen: s.continuous }), 60);
      };
      if (/más despacio|mas despacio|habla despacio|velocidad.*menos/.test(low)) return voiceAdjust({ rate: Math.max(0.6, +(s.rate - 0.15).toFixed(2)) }, "Claro, hablo m\xE1s despacio desde ahora. \xBFMejor as\xED?");
      if (/más rápido|mas rapido|habla rápido/.test(low)) return voiceAdjust({ rate: Math.min(1.6, +(s.rate + 0.15).toFixed(2)) }, "Perfecto, un poco m\xE1s r\xE1pido. \xBFSe me entiende bien?");
      if (/voz femenina/.test(low)) return voiceAdjust({ voiceGender: "femenina" }, "Ahora uso voz femenina. \xBFTe gusta as\xED?");
      if (/voz masculina/.test(low)) return voiceAdjust({ voiceGender: "masculina" }, "Ahora uso voz masculina. \xBFTe gusta as\xED?");
      if (/letra más grande|texto más grande|aumenta.*texto/.test(low)) return voiceAdjust({ textSize: Math.min(4, s.textSize + 1) }, "He aumentado el tama\xF1o del texto. \xBFSe lee mejor ahora?");
      if (/letra más pequeña|texto más pequeño/.test(low)) return voiceAdjust({ textSize: Math.max(1, s.textSize - 1) }, "He reducido el tama\xF1o del texto.");
      if (/alto contraste/.test(low)) return voiceAdjust({ contrast: "hc-claro" }, "He activado el alto contraste claro, conservando los morados y turquesas de TE ESCUCHO.");
      if (/modo experto/.test(low)) return voiceAdjust({ mode: "experto" }, "Modo experto activado: respuestas breves y acciones r\xE1pidas.");
      if (/modo independiente/.test(low)) return voiceAdjust({ mode: "independiente" }, "Modo independiente activado: menos explicaciones, comandos directos.");
      if (/modo guiado/.test(low)) return voiceAdjust({ mode: "guiado" }, "Modo guiado activado: te explicar\xE9 cada paso con calma.");
      if (/apaga.*sonido|sin sonido|silencia.*sonidos/.test(low)) return voiceAdjust({ soundOn: false }, "Sonidos de interfaz desactivados. Mi voz sigue activa.");
      if (/activa.*sonido|enciende.*sonido/.test(low)) return voiceAdjust({ soundOn: true }, "Sonidos de interfaz activados.");
      setOrb("thinking");
      playSound("think", s);
      setChats((c) => [...c, { role: "user", text, time: nowTime() }]);
      void apiPost({ action: "addChat", role: "user", content: text });
      const ctxRooms = rooms.map((r) => ({ name: r.name, roomType: r.roomType, landmarks: r.landmarks, furniture: r.furniture, isEntry: r.isEntry }));
      let reply = brainReply(text, { rooms: ctxRooms, connections: conns, currentRoom, userName: userName || void 0 });
      try {
        const controller = new AbortController();
        const to = setTimeout(() => controller.abort(), 6e3);
        const res = await fetch("/api/chat", {
          method: "POST",
          signal: controller.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: [...chats.slice(-8).map((m) => ({ role: m.role, content: m.text })), { role: "user", content: text }],
            context: `La persona est\xE1 en ${currentRoom}. Habitaciones: ${ctxRooms.map((r) => r.name).join(", ")}. Modo: ${s.mode}.`
          })
        });
        clearTimeout(to);
        const j = await res.json();
        if (j.mode === "ai" && j.text) reply = __spreadProps(__spreadValues({}, reply), { text: j.text });
      } catch (e) {
      }
      setChats((c) => [...c, { role: "assistant", text: reply.text, time: nowTime() }]);
      void apiPost({ action: "addChat", role: "assistant", content: reply.text });
      setStatusMsg(reply.text);
      if ((_b = reply.action) == null ? void 0 : _b.view) {
        const target = reply.action.view;
        setTimeout(() => {
          setView(target);
          playSound("open", s);
          if (s.readButtons && s.mode !== "experto") {
          }
        }, 400);
      }
      setTimeout(() => say(reply.text, { thenListen: s.continuous, alert: reply.mood === "alert" }), 350);
    }, [apiPost, chats, conns, currentRoom, rooms, say, stopAll, stopMicLevel, updateSettings, userName]);
    processUserTextRef.current = processUserText;
    (0, import_react.useEffect)(() => {
      var _a;
      (_a = chatEndRef.current) == null ? void 0 : _a.scrollIntoView({ behavior: "smooth", block: "end" });
    }, [chats, interim]);
    const go = (0, import_react.useCallback)((v, announce = true) => {
      stopAll();
      setView(v);
      const s = settingsRef.current;
      playSound("open", s);
      buzzKind.confirm(s);
      if (announce && s.mode === "guiado" && v !== "home") {
        setTimeout(() => say(explainView(v)), 250);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, [say, stopAll]);
    const particles = (0, import_react.useMemo)(() => Array.from({ length: 16 }, (_, i) => ({
      left: `${i * 61 % 100}%`,
      size: 4 + i * 37 % 10,
      dur: 18 + i * 13 % 22,
      delay: -(i * 3.7)
    })), []);
    const contrastClass = settings.contrast === "hc-claro" ? "hc-light" : settings.contrast === "hc-oscuro" ? "hc-dark" : "";
    const fsClass = `fs-${settings.textSize}`;
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: `${contrastClass} ${fsClass} ${settings.reduceMotion ? "reduce-motion" : ""} min-h-screen relative`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", { href: "#contenido", className: "skip-link", children: "Saltar al contenido principal" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "te-bg", "aria-hidden": true, children: particles.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "particle", style: { left: p.left, bottom: "-20px", width: p.size, height: p.size, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s` } }, i)) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "relative z-10 mx-auto max-w-[560px] min-h-screen flex flex-col px-4 pb-28 pt-4 sm:max-w-[640px]", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", { id: "contenido", tabIndex: -1, className: "flex-1 flex flex-col outline-none", children: [
        view === "welcome" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          WelcomeView,
          {
            onStart: () => {
              setView("auth");
              playSound("open", settings);
              buzzKind.success(settings);
              setTimeout(() => say(greeting(userName || void 0)), 350);
            },
            onAccess: () => {
              setView("settings");
              setTimeout(() => say("Configuraci\xF3n de accesibilidad. Aqu\xED puedes ajustar el tama\xF1o del texto, el contraste, mi voz, la velocidad, los sonidos y las vibraciones. Todo se guarda en este dispositivo. Cuando termines, pulsa Comenzar en la pantalla de bienvenida."), 300);
            },
            onGreet: () => say(greeting(userName || void 0))
          }
        ),
        view === "auth" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          AuthView,
          {
            settings,
            say,
            stopAll,
            onDone: async (name, owner) => {
              setUserName(name);
              setOwnerKey(owner);
              localStorage.setItem("te-owner", owner);
              localStorage.setItem("te-name", name);
              await loadData(owner);
              setView("home");
              playSound("success", settings);
              buzzKind.success(settings);
              setTimeout(() => say(greeting(name)), 400);
            },
            onGuest: () => {
              const owner = `guest-${Math.random().toString(36).slice(2, 8)}`;
              if (!localStorage.getItem("te-owner")) {
                localStorage.setItem("te-owner", owner);
                setOwnerKey(owner);
              }
              setView("home");
              playSound("open", settings);
              setTimeout(() => say(greeting()), 350);
            },
            onBack: () => setView("welcome")
          }
        ),
        view !== "welcome" && view !== "auth" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            AppHeader,
            {
              userName,
              clock,
              orb,
              settings,
              onSettings: () => go("settings"),
              onHome: () => go("home", false),
              onStop: stopAll,
              dbOnline,
              onSOS: () => {
                setOrb("alert");
                playSound("alert", settings);
                buzzKind.obstacle(settings);
                say("Ayuda r\xE1pida. Estoy contigo. " + (contacts.length ? `Tu contacto de emergencia es ${contacts[0].name}, tel\xE9fono ${contacts[0].phone}. Puedes llamarle desde Ajustes o desde Orientaci\xF3n.` : "Todav\xEDa no tienes un contacto de emergencia guardado. Puedes a\xF1adir uno en Ajustes, en la secci\xF3n de contactos de emergencia."), { alert: true });
              }
            }
          ),
          view === "home" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            HomeDashboard,
            {
              userName,
              clock,
              orb,
              micLevel,
              interim,
              lastHeard,
              statusMsg,
              settings,
              onOrb: () => orb === "speaking" ? stopAll() : orb === "listening" ? stopAll() : listen(),
              onGo: (v) => go(v),
              currentRoom,
              recognitionOk: recognitionSupported(),
              speechOk: speechSupported()
            }
          ),
          view === "chat" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            ChatView,
            {
              chats,
              interim,
              orb,
              settings,
              onListen: listen,
              onStop: stopAll,
              onSend: (t) => void processUserText(t),
              onSuggest: (t) => void processUserText(t),
              onQuick: (v) => go(v),
              onToggleContinuous: () => updateSettings({ continuous: !settings.continuous }, settings.continuous ? "Conversaci\xF3n continua desactivada. Pulsar\xE1s el micr\xF3fono cuando quieras hablar." : "Conversaci\xF3n continua activada. Te escuchar\xE9 de nuevo tras cada respuesta. Puedes decir detente en cualquier momento."),
              chatEndRef,
              statusMsg
            }
          ),
          view === "read" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReadView, { settings, say, stopAll, apiPost }),
          view === "objects" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ObjectsView, { settings, say, stopAll, apiPost }),
          view === "colors" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ColorsView, { settings, say, stopAll, apiPost }),
          view === "home-space" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            HomeSpaceView,
            {
              rooms,
              conns,
              currentRoom,
              setCurrentRoom,
              settings,
              say,
              stopAll,
              apiPost,
              setRooms,
              setConns,
              contacts,
              setContacts
            }
          ),
          view === "navigate" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            NavigateView,
            {
              settings,
              say,
              stopAll,
              apiPost,
              dests,
              setDests,
              contacts,
              rooms,
              homeCoords: JSON.parse(localStorage.getItem("te-home-coords") || "null"),
              onSaveHomeCoords: (c) => localStorage.setItem("te-home-coords", JSON.stringify(c))
            }
          ),
          view === "messages" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessagesView, { settings, say, stopAll, listen, interim, apiPost }),
          view === "learn" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LearnView, { settings, say, stopAll }),
          view === "history" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            HistoryView,
            {
              history,
              setHistory,
              settings,
              say,
              stopAll,
              apiPost,
              onClearChats: async () => {
                setChats([]);
                await apiPost({ action: "clearChats" });
              }
            }
          ),
          view === "settings" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            SettingsView,
            {
              settings,
              updateSettings,
              say,
              stopAll,
              onBack: () => go(ownerKey && userName ? "home" : "welcome", false),
              hasSession: Boolean(userName),
              contacts,
              setContacts,
              apiPost,
              listen
            }
          ),
          view === "help" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HelpView, { settings, say, onGo: (v) => go(v) })
        ] })
      ] }) }),
      view !== "welcome" && view !== "auth" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", { "aria-label": "Navegaci\xF3n principal", className: "fixed bottom-0 inset-x-0 z-40", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto max-w-[560px] px-3 pb-3", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "glass rounded-[26px] px-2 py-2 flex justify-around shadow-2xl", role: "list", children: [
        ["home", "\u2302", "Inicio"],
        ["chat", "\u{1F4AC}", "Conversar"],
        ["read", "\u{1F4C4}", "Leer"],
        ["home-space", "\u{1F3E0}", "Mi hogar"],
        ["navigate", "\u{1F9ED}", "Orientar"],
        ["settings", "\u2699\uFE0F", "Ajustes"]
      ].map(([v, icon, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
        "button",
        {
          type: "button",
          onClick: () => go(v, v !== "home"),
          "aria-label": `Ir a ${label}`,
          "aria-current": view === v ? "page" : void 0,
          className: `tap flex flex-col items-center justify-center px-2 rounded-2xl min-w-[52px] ${view === v ? "bg-[#49336D] text-white shadow-lg" : "text-[#49336D]"}`,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "text-xl leading-none", "aria-hidden": true, children: icon }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "text-[11px] font-extrabold mt-0.5", children: label })
          ]
        },
        v
      )) }) }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { "aria-live": "polite", className: "sr-only", children: statusMsg })
    ] });
  }
  function AppHeader({ userName, clock, orb, settings, onSettings, onHome, onStop, dbOnline, onSOS }) {
    const stateLabel = { idle: "En reposo, escuch\xE1ndote cuando quieras", listening: "Escuchando\u2026", thinking: "Pensando\u2026", speaking: "Hablando", alert: "Alerta" }[orb];
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { className: "glass rounded-[24px] px-4 py-3 mb-4 flex items-center gap-3 card-in", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", onClick: onHome, className: "flex items-center gap-2 min-h-[52px]", "aria-label": "TE ESCUCHO, ir al inicio", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { size: 44 }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "text-left leading-tight", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "block font-black tracking-wide text-[#49336D] text-lg", children: "TE ESCUCHO" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "block text-xs font-bold text-[#7655A6]", children: "Tu mundo, sin l\xEDmites" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "ml-auto flex items-center gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "hidden sm:block text-right leading-tight mr-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "block font-extrabold text-[#49336D]", children: userName ? `Hola, ${userName.split(" ")[0]}` : "Hola" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "block text-xs text-[#7655A6] font-bold", children: [
            clock,
            " \xB7 ",
            stateLabel
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `w-3.5 h-3.5 rounded-full ${orb === "listening" ? "bg-[#55BDB2]" : orb === "speaking" ? "bg-[#7655A6]" : orb === "alert" ? "bg-orange-500" : orb === "thinking" ? "bg-[#DCCCF5] animate-pulse" : "bg-[#BCE9E4]"}`, "aria-hidden": true }),
        orb === "speaking" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: onStop, className: "chip tap px-3 bg-[#49336D] text-white text-sm", "aria-label": "Detener la voz del asistente", children: "\u23F9 Detener" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: onSOS, className: "chip tap px-3 bg-[#FDF0E2] text-[#8A4B12] border-2 border-[#F2C894] text-sm", "aria-label": "Ayuda r\xE1pida de emergencia", children: "\u{1F198} Ayuda" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: onSettings, className: "tap w-[52px] grid place-items-center rounded-2xl bg-[#EDE4F8] text-[#49336D] text-xl", "aria-label": "Abrir ajustes y accesibilidad", children: "\u2699\uFE0F" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "sr-only", children: [
          "Estado del asistente: ",
          stateLabel,
          ". Base de datos: ",
          dbOnline === null ? "comprobando" : dbOnline ? "conectada" : "sin conexi\xF3n, guardando en este dispositivo",
          ". ",
          settings.mode === "guiado" ? "Modo guiado" : settings.mode === "experto" ? "Modo experto" : "Modo independiente",
          "."
        ] })
      ] })
    ] });
  }
  function Orb({ state, level, onClick, size = 190 }) {
    const scale = state === "listening" ? 1 + level * 0.22 : state === "speaking" ? 1.06 : 1;
    const label = state === "listening" ? "Te escucho. Pulsa para detener la escucha" : state === "speaking" ? "Estoy hablando. Pulsa para interrumpirme" : state === "thinking" ? "Estoy pensando tu respuesta" : "Hablar con TE ESCUCHO. Pulsa y h\xE1blame";
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "orb-wrap", style: { width: size + 90, height: size + 90 }, "aria-hidden": false, children: [
      [0, 1, 2].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "span",
        {
          className: `orb-ring ${state === "listening" || state === "speaking" ? "ring-pulse" : ""}`,
          style: { width: size, height: size, animationDelay: `${i * 0.55}s`, opacity: state === "idle" ? 0.25 : void 0 }
        },
        i
      )),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "button",
        {
          type: "button",
          onClick,
          "aria-label": label,
          className: `orb-core ${state === "idle" ? "orb-idle" : ""} ${state === "thinking" ? "orb-thinking" : ""} ${state === "alert" ? "orb-alert" : ""}`,
          style: { width: size, height: size, transform: `scale(${scale})` },
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "flex flex-col items-center justify-center gap-1 px-4", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "text-5xl", "aria-hidden": true, children: "\u{1F399}\uFE0F" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "font-black text-lg leading-tight drop-shadow", children: state === "listening" ? "Te escucho\u2026" : state === "speaking" ? "Hablando" : state === "thinking" ? "Pensando\u2026" : state === "alert" ? "Atenci\xF3n" : "H\xE1blame" }),
            state === "listening" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "flex items-end gap-1 h-6", "aria-hidden": true, children: [0.5, 0.9, 0.65, 1, 0.7].map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "eq-bar", style: { height: `${10 + level * 22 * d + 6}px`, animationDelay: `${i * 0.12}s` } }, i)) })
          ] })
        }
      )
    ] });
  }
  function WelcomeView({ onStart, onAccess, onGreet }) {
    const [particlesOn] = (0, import_react.useState)(true);
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "flex-1 flex flex-col items-center justify-center text-center py-6", "aria-labelledby": "welcome-title", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pop-in mb-1", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { size: 118, light: true }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { id: "welcome-title", className: "text-[2.6rem] leading-none font-black tracking-wide text-white drop-shadow-lg card-in", style: { animationDelay: ".15s" }, children: "TE ESCUCHO" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[#BCE9E4] font-extrabold text-xl mt-2 card-in", style: { animationDelay: ".3s" }, children: "\u201CTu mundo, sin l\xEDmites\u201D" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-white/90 max-w-sm mt-3 card-in", style: { animationDelay: ".45s" }, children: "Tu asistente por voz que escucha, comprende, pregunta y acompa\xF1a: lee tus textos, reconoce objetos y colores, recuerda tu casa y te orienta dentro y fuera de ella." }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "img",
        {
          src: "images/bienvenida.jpg",
          alt: "Ilustraci\xF3n de una persona con discapacidad visual sonriendo mientras escucha las ondas de voz de su tel\xE9fono",
          width: 560,
          height: 340,
          className: "w-full max-w-[430px] rounded-[28px] mt-5 shadow-2xl border-4 border-white/40 object-cover aspect-[16/10] card-in",
          style: { animationDelay: ".55s" }
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[26px] p-4 mt-5 w-full max-w-[430px] text-left card-in", style: { animationDelay: ".65s" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-extrabold text-[#49336D]", children: "Puedes usar toda la app sin ver la pantalla." }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { className: "mt-1 text-[15px] space-y-1 text-[#35313D]", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "\u{1F399}\uFE0F Habla conmigo con naturalidad: pregunto, explico y confirmo." }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "\u{1F4C4} Leo documentos con la c\xE1mara y te los narro." }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "\u{1F3E0} Recuerdo el mapa de tu hogar y te gu\xEDo entre habitaciones." }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "\u{1F9ED} Te oriento en la calle y te ayudo a regresar a casa." })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "w-full max-w-[430px] mt-5 space-y-3 card-in", style: { animationDelay: ".75s" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: onStart, className: "btn-primary tap w-full text-xl py-4", "aria-label": "Comenzar a usar TE ESCUCHO", children: "Comenzar" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: onAccess, className: "btn-teal tap w-full text-lg py-3.5", "aria-label": "Configurar accesibilidad antes de empezar", children: "Configurar accesibilidad" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: onGreet, className: "chip tap w-full bg-white/15 text-white border-2 border-white/50 py-3", "aria-label": "Escuchar el saludo de bienvenida en voz alta", children: "\u{1F50A} Escuchar mi saludo" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-white/70 text-sm mt-4 max-w-sm", children: "Sin registro obligatorio. Tus datos se guardan solo con tu autorizaci\xF3n y puedes borrarlos cuando quieras." }),
      particlesOn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sr-only", children: "Animaci\xF3n de entrada: el logotipo se forma con ondas de sonido." })
    ] });
  }
  function AuthView({ onDone, onGuest, onBack, settings, say, stopAll }) {
    const [tab, setTab] = (0, import_react.useState)("register");
    const [name, setName] = (0, import_react.useState)("");
    const [email, setEmail] = (0, import_react.useState)("");
    const [password, setPassword] = (0, import_react.useState)("");
    const [msg, setMsg] = (0, import_react.useState)("");
    const [busy, setBusy] = (0, import_react.useState)(false);
    const [dictateFor, setDictateFor] = (0, import_react.useState)("");
    const dictate = (field2) => {
      setDictateFor(field2);
      if (!recognitionSupported()) {
        setMsg("El dictado por voz no est\xE1 disponible en este navegador. Escribe el campo o usa la app de Android. Tambi\xE9n puedes continuar como invitado.");
        return;
      }
      stopAll();
      startListening({
        lang: settings.lang,
        continuous: false,
        onResult: (t, isFinal) => {
          if (!isFinal) return;
          const v = field2 === "email" ? t.toLowerCase().replace(/\s+/g, "").replace("arroba", "@").replace("punto", ".") : t;
          if (field2 === "name") setName(v);
          if (field2 === "email") setEmail(v);
          if (field2 === "password") setPassword(v);
          setDictateFor("");
          setMsg(`Escuch\xE9: ${v}. Rev\xEDsalo antes de continuar.`);
          say(`He rellenado el campo con: ${v}. Rev\xEDsalo por favor.`);
        },
        onEnd: () => setDictateFor(""),
        onError: (m) => {
          setMsg(m);
          setDictateFor("");
        }
      });
    };
    const submit = async (e) => {
      e.preventDefault();
      setBusy(true);
      setMsg("");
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
      } catch (e2) {
        if (tab === "register" && name && email.includes("@")) {
          const owner = `local-${email.replace(/[^a-z0-9]/gi, "").slice(0, 18)}`;
          localStorage.setItem("te-owner", owner);
          localStorage.setItem(`te-local-${owner}`, JSON.stringify({ name, email, password }));
          setMsg("Sin conexi\xF3n con el servidor: tu cuenta se guard\xF3 en este dispositivo.");
          onDone(name, owner);
        } else setMsg("Sin conexi\xF3n. Puedes continuar como invitado y usar todas las funciones b\xE1sicas.");
      } finally {
        setBusy(false);
      }
    };
    const field = (id, label, value, set, type = "text", autoComplete = "") => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: id, className: "block font-extrabold text-[#49336D] mb-1", children: label }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id, type, value, autoComplete, onChange: (e) => set(e.target.value), className: "field flex-1", required: tab !== "recover" || id !== "f-pass" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            onClick: () => dictate(id === "f-name" ? "name" : id === "f-email" ? "email" : "password"),
            className: "chip tap px-3 bg-[#BCE9E4] text-[#205E57] shrink-0",
            "aria-label": `Dictar ${label} con tu voz`,
            children: dictateFor === (id === "f-name" ? "name" : id === "f-email" ? "email" : "password") ? "\u{1F534} Escuchando\u2026" : "\u{1F399}\uFE0F Dictar"
          }
        )
      ] })
    ] });
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "flex-1 flex flex-col py-4", "aria-labelledby": "auth-title", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: onBack, className: "chip tap self-start px-4 bg-white/15 text-white border border-white/40 mb-3", "aria-label": "Volver a la pantalla de bienvenida", children: "\u2190 Volver" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[28px] p-5 sm:p-6 card-in", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex items-center gap-3 mb-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { size: 52 }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { id: "auth-title", className: "text-2xl font-black text-[#49336D] leading-tight", children: "Bienvenido a TE ESCUCHO" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[#7655A6] font-bold text-sm", children: "Tu mundo, sin l\xEDmites" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[15px] mt-2", children: "Crear una cuenta es opcional: guarda tu mapa del hogar, tu historial y tus ajustes entre dispositivos. Tambi\xE9n puedes continuar como invitado." }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex gap-2 mt-4", role: "tablist", "aria-label": "Tipo de acceso", children: [["register", "Crear cuenta"], ["login", "Iniciar sesi\xF3n"], ["recover", "Recuperar contrase\xF1a"]].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": tab === k,
            onClick: () => {
              setTab(k);
              setMsg("");
            },
            className: `chip tap px-3 flex-1 text-sm ${tab === k ? "bg-[#49336D] text-white" : "bg-[#EDE4F8] text-[#49336D]"}`,
            children: label
          },
          k
        )) }),
        tab === "recover" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", { onSubmit: (e) => {
          e.preventDefault();
          setMsg(email.includes("@") ? `Si existe una cuenta con ${email}, recibir\xE1s las instrucciones de recuperaci\xF3n. Por seguridad no enviamos correos desde esta versi\xF3n de demostraci\xF3n: crea una nueva cuenta o contin\xFAa como invitado.` : "Escribe un correo v\xE1lido para recuperar tu contrase\xF1a.");
        }, className: "space-y-4 mt-4", children: [
          field("f-email", "Correo electr\xF3nico", email, setEmail, "email", "email"),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "submit", className: "btn-primary tap w-full py-3.5 text-lg", children: "Enviar instrucciones" })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", { onSubmit: (e) => void submit(e), className: "space-y-4 mt-4", children: [
          tab === "register" && field("f-name", "Nombre completo", name, setName, "text", "name"),
          field("f-email", "Correo electr\xF3nico", email, setEmail, "email", "email"),
          field("f-pass", "Contrase\xF1a (m\xEDnimo 4 caracteres)", password, setPassword, "password", tab === "login" ? "current-password" : "new-password"),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "submit", disabled: busy, className: "btn-primary tap w-full py-3.5 text-lg disabled:opacity-60", "aria-label": tab === "register" ? "Crear mi cuenta" : "Iniciar sesi\xF3n", children: busy ? "Un momento\u2026" : tab === "register" ? "Crear cuenta" : "Iniciar sesi\xF3n" })
        ] }),
        msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { role: "alert", className: "mt-3 rounded-2xl bg-[#EDE4F8] border-2 border-[#DCCCF5] px-4 py-3 font-bold text-[#49336D]", children: msg }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => {
          playSound("confirm", settings);
          onGuest();
        }, className: "btn-teal tap w-full py-3.5 text-lg mt-4", "aria-label": "Continuar como invitado, sin registrarse", children: "Continuar como invitado" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-sm text-[#7655A6] font-semibold mt-3 text-center", children: "Como invitado puedes usar voz, lectura, objetos, colores, tu hogar, orientaci\xF3n, mensajes y aprendizaje." })
      ] })
    ] });
  }
  var MODULES = [
    { view: "chat", icon: "\u{1F4AC}", title: "Conversar", desc: "Habla conmigo con naturalidad" },
    { view: "read", icon: "\u{1F4C4}", title: "Leer textos", desc: "Fotograf\xEDa documentos y esc\xFAchalos" },
    { view: "objects", icon: "\u{1F441}\uFE0F", title: "Reconocer objetos", desc: "Te describo lo que tienes delante" },
    { view: "colors", icon: "\u{1F3A8}", title: "Identificar colores", desc: "Prendas y objetos, con combinaciones" },
    { view: "home-space", icon: "\u{1F3E0}", title: "Mi espacio seguro", desc: "Tu hogar, habitaciones y rutas" },
    { view: "navigate", icon: "\u{1F9ED}", title: "Orientaci\xF3n exterior", desc: "Ubicaci\xF3n, cercan\xEDas y regreso a casa" },
    { view: "messages", icon: "\u2709\uFE0F", title: "Mensajes", desc: "Dicta, escucha y confirma antes de enviar" },
    { view: "learn", icon: "\u{1F3A7}", title: "Aprender", desc: "Audiolibros y consejos para tu autonom\xEDa" },
    { view: "history", icon: "\u{1F558}", title: "Historial", desc: "Tus lecturas y reconocimientos" }
  ];
  function HomeDashboard({ userName, clock, orb, micLevel, interim, lastHeard, statusMsg, settings, onOrb, onGo, currentRoom, recognitionOk, speechOk }) {
    const hour = (/* @__PURE__ */ new Date()).getHours();
    const part = hour < 7 ? "Buenas noches" : hour < 13 ? "Buenos d\xEDas" : hour < 21 ? "Buenas tardes" : "Buenas noches";
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { "aria-labelledby": "dash-title", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { id: "dash-title", className: "sr-only", children: "Panel principal de TE ESCUCHO" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass-dark rounded-[28px] px-5 pt-5 pb-3 text-center card-in", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "text-[#BCE9E4] font-extrabold", children: [
          part,
          userName ? `, ${userName.split(" ")[0]}` : "",
          " \xB7 ",
          clock
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "text-white/85 text-sm font-semibold mt-0.5", children: [
          "Est\xE1s en: ",
          currentRoom,
          " \xB7 Modo ",
          settings.mode
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex justify-center -my-2", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Orb, { state: orb, level: micLevel, onClick: onOrb, size: 176 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-white font-black text-xl -mt-3", "aria-live": "polite", children: orb === "listening" ? interim || "Te escucho\u2026 habla ahora" : "Hola, \xBFen qu\xE9 puedo ayudarte hoy?" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[#DCCCF5] font-semibold text-sm", children: orb === "listening" ? "Di \u201Cdetente\u201D para interrumpirme" : orb === "speaking" ? "Pulsa el orbe para interrumpirme" : "Presiona el orbe y habla conmigo" }),
        lastHeard && orb !== "listening" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "text-[#BCE9E4] text-sm mt-1 font-semibold", children: [
          "Escuch\xE9: \u201C",
          lastHeard,
          "\u201D"
        ] }),
        !recognitionOk && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[#FFD9C2] text-sm font-bold mt-1", children: "Este navegador no tiene dictado por voz: escribe en Conversar. En Android se usar\xE1 el plugin nativo." }),
        !speechOk && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[#FFD9C2] text-sm font-bold mt-1", children: "La voz hablada no est\xE1 disponible en este navegador; ver\xE1s mis respuestas escritas." }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "sr-only", role: "status", children: statusMsg })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "text-white font-black text-lg mt-5 mb-2 px-1", children: "Accesos directos" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "grid grid-cols-2 gap-3", children: MODULES.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
        "button",
        {
          type: "button",
          onClick: () => onGo(m.view),
          "aria-label": `${m.title}. ${m.desc}`,
          className: `glass tap rounded-[22px] p-4 text-left card-in ${m.view === "home-space" ? "col-span-2" : ""}`,
          style: { animationDelay: `${i * 0.06}s` },
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "text-3xl", "aria-hidden": true, children: m.icon }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "block font-black text-[#49336D] mt-1 leading-tight", children: m.title }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "block text-sm font-semibold text-[#7655A6] leading-snug", children: m.desc })
          ]
        },
        m.view
      )) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[24px] p-4 mt-4 card-in", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-black text-[#49336D]", children: "\u{1F4A1} Prueba a decirme:" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex flex-wrap gap-2 mt-2", children: ["Quiero leer una carta", "Ll\xE9vame a la cocina", "Quiero salir de casa", "Ay\xFAdame"].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "chip px-3 py-1.5 bg-[#EDE4F8] text-[#49336D] text-sm", "aria-hidden": true, children: s }, s)) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-sm font-semibold text-[#7655A6] mt-2", children: "Pulsa el orbe y habla, o entra en Conversar para escribirme." })
      ] })
    ] });
  }
  function ChatView({ chats, interim, orb, settings, onListen, onStop, onSend, onSuggest, onQuick, onToggleContinuous, chatEndRef, statusMsg }) {
    const [draft, setDraft] = (0, import_react.useState)("");
    const submit = (e) => {
      e.preventDefault();
      const t = draft.trim();
      if (!t) return;
      setDraft("");
      onSend(t);
    };
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { "aria-labelledby": "chat-title", className: "flex flex-col", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { id: "chat-title", className: "text-white font-black text-2xl px-1", children: "Conversar con TE ESCUCHO" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[#DCCCF5] font-semibold px-1 mb-3", children: "Habla con naturalidad. Pregunto, explico y confirmo antes de acciones importantes. Di \u201Cdetente\u201D, \u201Crepite\u201D o \u201Cay\xFAdame\u201D cuando lo necesites." }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[26px] p-4 flex flex-col gap-3 min-h-[300px] max-h-[52vh] overflow-y-auto nice-scroll", role: "log", "aria-label": "Conversaci\xF3n con TE ESCUCHO", children: [
        chats.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "text-center py-8", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { size: 72 }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-extrabold text-[#49336D] mt-2", children: "Hola, soy TE ESCUCHO." }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "text-[#7655A6] font-semibold", children: [
            "Pulsa el micr\xF3fono y cu\xE9ntame qu\xE9 necesitas,",
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
            "o escribe tu mensaje abajo."
          ] })
        ] }),
        chats.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: `max-w-[88%] rounded-[20px] px-4 py-3 ${m.role === "user" ? "self-end bg-[#49336D] text-white rounded-br-md" : "self-start bg-[#EDE4F8] text-[#35313D] rounded-bl-md border border-[#DCCCF5]"}`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "text-[11px] font-black opacity-70 mb-0.5", children: [
            m.role === "user" ? "T\xDA" : "TE ESCUCHO",
            " \xB7 ",
            m.time
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "leading-snug", children: m.text })
        ] }, i)),
        interim && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "self-end max-w-[88%] rounded-[20px] rounded-br-md px-4 py-3 bg-[#55BDB2] text-white opacity-80", "aria-live": "polite", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[11px] font-black mb-0.5", children: "ESCUCH\xC1NDOTE\u2026" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: interim })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: chatEndRef })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "sr-only", role: "status", children: statusMsg }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex flex-wrap gap-2 mt-3", "aria-label": "Sugerencias para hablar", children: SUGGESTIONS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => onSuggest(s), className: "chip tap px-3 bg-white/90 text-[#49336D] text-sm shadow", "aria-label": `Decir: ${s}`, children: s }, s)) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex items-center gap-2 mt-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            onClick: orb === "listening" ? onStop : orb === "speaking" ? onStop : onListen,
            className: `tap rounded-full w-[64px] h-[64px] shrink-0 grid place-items-center text-2xl text-white shadow-xl ${orb === "listening" ? "bg-[#55BDB2] animate-pulse" : orb === "speaking" ? "bg-[#7655A6]" : "bg-[#49336D]"}`,
            "aria-label": orb === "listening" ? "Detener la escucha" : orb === "speaking" ? "Interrumpir al asistente" : "Hablar con TE ESCUCHO",
            children: orb === "listening" || orb === "speaking" ? "\u23F9" : "\u{1F399}\uFE0F"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", { onSubmit: submit, className: "flex-1 flex gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "chat-input", className: "sr-only", children: "Escribe tu mensaje para TE ESCUCHO" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: "chat-input", value: draft, onChange: (e) => setDraft(e.target.value), placeholder: "Escribe o pulsa el micr\xF3fono\u2026", className: "field flex-1 !rounded-full" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "submit", className: "btn-primary tap px-5 !rounded-full", "aria-label": "Enviar mensaje escrito", children: "Enviar" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[22px] p-3 mt-3 flex flex-wrap items-center gap-2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            onClick: onToggleContinuous,
            "aria-pressed": settings.continuous,
            className: `chip tap px-4 ${settings.continuous ? "bg-[#55BDB2] text-white" : "bg-[#EDE4F8] text-[#49336D]"}`,
            "aria-label": `Conversaci\xF3n continua ${settings.continuous ? "activada" : "desactivada"}. Activar o desactivar`,
            children: settings.continuous ? "\u{1F504} Continua: activada" : "\u{1F504} Continua: apagada"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "text-sm font-bold text-[#7655A6]", children: "Con la continua activada te escuchar\xE9 tras cada respuesta. Di \u201Cdetente\u201D para parar." })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "text-white font-black mt-4 mb-2 px-1", children: "Acciones r\xE1pidas" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex flex-wrap gap-2", children: [["read", "\u{1F4C4} Leer un texto"], ["objects", "\u{1F441}\uFE0F Reconocer objeto"], ["home-space", "\u{1F3E0} Ir a una habitaci\xF3n"], ["navigate", "\u{1F9ED} Orientarme"], ["learn", "\u{1F3A7} Escuchar un audiolibro"]].map(([v, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => onQuick(v), className: "chip tap px-4 bg-white/90 text-[#49336D] shadow", "aria-label": l, children: l }, v)) })
    ] });
  }
  function ReadView({ settings, say, stopAll, apiPost }) {
    const [photo, setPhoto] = (0, import_react.useState)("");
    const [text, setText] = (0, import_react.useState)("");
    const [progress, setProgress] = (0, import_react.useState)(0);
    const [busy, setBusy] = (0, import_react.useState)(false);
    const [paragraphs, setParagraphs] = (0, import_react.useState)([]);
    const [pIdx, setPIdx] = (0, import_react.useState)(-1);
    const [paused, setPaused] = (0, import_react.useState)(false);
    const [rate, setRate] = (0, import_react.useState)(settings.rate);
    const [byParagraph, setByParagraph] = (0, import_react.useState)(false);
    const rateRef = (0, import_react.useRef)(rate);
    rateRef.current = rate;
    const speakText = (t) => say(t);
    const readAll = () => {
      if (!text.trim()) return;
      setPaused(false);
      setPIdx(-1);
      speakText(text);
    };
    const readParagraphs = () => {
      const ps = text.split(/\n{1,}/).map((x) => x.trim()).filter(Boolean);
      if (!ps.length) return;
      setParagraphs(ps);
      setPIdx(0);
      setPaused(false);
      say(`Lectura por p\xE1rrafos. ${ps.length} p\xE1rrafos. Primero: ${ps[0]}`, {});
    };
    const nextParagraph = () => {
      if (pIdx < 0) return readParagraphs();
      const n = pIdx + 1;
      if (n >= paragraphs.length) {
        say("Eso fue todo el documento. \xBFQuieres que lo repita desde el principio?");
        setPIdx(-1);
        return;
      }
      setPIdx(n);
      say(`P\xE1rrafo ${n + 1} de ${paragraphs.length}. ${paragraphs[n]}`);
    };
    const prevParagraph = () => {
      if (pIdx <= 0) return;
      const n = pIdx - 1;
      setPIdx(n);
      say(`P\xE1rrafo ${n + 1} de ${paragraphs.length}. ${paragraphs[n]}`);
    };
    const runOcr = async (dataUrl) => {
      setPhoto(dataUrl);
      setBusy(true);
      setProgress(0);
      setText("");
      setParagraphs([]);
      setPIdx(-1);
      say("Analizando la imagen. Esto puede tardar unos segundos la primera vez. Mant\xE9n el documento estable.");
      try {
        const { default: Tesseract } = await Promise.resolve().then(() => __toESM(require_tess()));
        const result = await Tesseract.recognize(dataUrl, "spa+eng", {
          logger: (m) => {
            if (m.status === "recognizing text") setProgress(Math.round(m.progress * 100));
          }
        });
        const out = (result.data.text || "").trim();
        setBusy(false);
        if (out.length < 12) {
          setText("");
          say("No puedo reconocer correctamente el documento. La imagen puede estar oscura o movida. \xBFQuieres intentar tomar otra fotograf\xEDa, m\xE1s cerca y con m\xE1s luz?", { alert: true });
        } else {
          setText(out);
          void apiPost({ action: "addHistory", kind: "texto le\xEDdo", title: `Documento le\xEDdo (${(/* @__PURE__ */ new Date()).toLocaleString("es-ES")})`, content: out });
          say(`He reconocido el texto. Dice: ${out.slice(0, 600)}${out.length > 600 ? "\u2026 Puedes escuchar el texto completo con el bot\xF3n Leer todo." : ""}`);
        }
      } catch (e) {
        setBusy(false);
        say("El OCR no pudo ejecutarse en este dispositivo o navegador. Puedes escribir o pegar el texto en el cuadro de edici\xF3n y te lo leer\xE9 en voz alta igualmente.", { alert: true });
      }
    };
    const sample = "Querida familia: Les escribo para contarles que ya instal\xE9 TE ESCUCHO en mi tel\xE9fono. Ahora puedo leer mis cartas, saber qu\xE9 tengo delante y moverme por la casa con m\xE1s confianza. La voz me acompa\xF1a paso a paso, me pregunta antes de actuar y nunca inventa lo que no puede ver. Un abrazo muy fuerte.";
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { "aria-labelledby": "read-title", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { id: "read-title", className: "text-white font-black text-2xl px-1", children: "Leer textos" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[#DCCCF5] font-semibold px-1 mb-3", children: "Voy a activar la c\xE1mara. Coloca el documento frente a tu tel\xE9fono, sobre una superficie plana, con buena luz. Cuando detecte el texto, te avisar\xE9 y lo leer\xE9 en voz alta." }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CameraBox, { activeLabel: "leer un documento", onCapture: (u) => void runOcr(u) }),
      photo && // eslint-disable-next-line @next/next/no-img-element
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", { src: photo, alt: "Fotograf\xEDa capturada del documento", className: "w-full rounded-[22px] mt-3 border-4 border-white/50 aspect-[16/9] object-cover" }),
      busy && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[22px] p-4 mt-3", role: "status", "aria-live": "polite", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "font-black text-[#49336D]", children: [
          "Reconociendo texto\u2026 ",
          progress,
          "%"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 rounded-full bg-[#EDE4F8] mt-2 overflow-hidden", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-full bg-gradient-to-r from-[#55BDB2] to-[#7655A6] transition-all", style: { width: `${Math.max(4, progress)}%` } }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex flex-wrap gap-2 mt-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => {
          setText(sample);
          say(`Texto de ejemplo cargado. Dice: ${sample}`);
        }, className: "chip tap px-4 bg-white text-[#49336D] shadow", "aria-label": "Cargar un texto de ejemplo para escuchar la lectura", children: "\u{1F4DD} Usar texto de ejemplo" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => say("Coloca el documento plano, a unos treinta cent\xEDmetros, apunta al centro y pulsa Capturar foto. Si la imagen sale oscura, ac\xE9rcate a una ventana o enciende una luz. Yo te avisar\xE9 si no puedo leerla."), className: "chip tap px-4 bg-white/85 text-[#49336D]", "aria-label": "Escuchar consejos para fotografiar documentos", children: "\u{1F4A1} Consejos de foto" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[26px] p-4 mt-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "ocr-text", className: "font-black text-[#49336D] block mb-1", children: "Texto reconocido (puedes editarlo)" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", { id: "ocr-text", value: text, onChange: (e) => setText(e.target.value), rows: 7, className: "field nice-scroll", placeholder: "Aqu\xED aparecer\xE1 el texto del documento. Tambi\xE9n puedes escribir o pegar un texto y pedirme que lo lea.", "aria-describedby": "ocr-help" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { id: "ocr-help", className: "text-sm font-semibold text-[#7655A6] mt-1", children: text ? `${text.length} caracteres \xB7 ${text.split(/\s+/).filter(Boolean).length} palabras` : "Todav\xEDa no hay texto. Captura una foto o usa el ejemplo." }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "grid grid-cols-2 gap-2 mt-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: readAll, disabled: !text.trim(), className: "btn-primary tap py-3 disabled:opacity-50", "aria-label": "Leer todo el texto en voz alta", children: "\u25B6 Leer todo" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => {
            stopAll();
            setPaused(true);
          }, className: "chip tap bg-[#EDE4F8] text-[#49336D] py-3", "aria-label": "Pausar la lectura", children: "\u23F8 Pausar" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => {
            if (!text.trim()) return;
            setPaused(false);
            say(text);
          }, className: "chip tap bg-[#EDE4F8] text-[#49336D] py-3", "aria-label": "Continuar la lectura", children: "\u25B6 Continuar" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: readAll, disabled: !text.trim(), className: "chip tap bg-[#EDE4F8] text-[#49336D] py-3 disabled:opacity-50", "aria-label": "Repetir la lectura desde el principio", children: "\u{1F501} Repetir" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: readParagraphs, disabled: !text.trim(), className: "chip tap bg-[#BCE9E4] text-[#205E57] py-3 disabled:opacity-50", "aria-label": "Leer por p\xE1rrafos", children: "\xB6 Leer por p\xE1rrafos" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: nextParagraph, disabled: pIdx < 0, className: "chip tap bg-[#BCE9E4] text-[#205E57] py-3 disabled:opacity-50", "aria-label": "Siguiente p\xE1rrafo", children: "Siguiente \xB6" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: prevParagraph, disabled: pIdx <= 0, className: "chip tap bg-[#EDE4F8] text-[#49336D] py-3 disabled:opacity-50", "aria-label": "P\xE1rrafo anterior", children: "\xB6 Anterior" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => {
            if (text.trim()) {
              void apiPost({ action: "addHistory", kind: "texto le\xEDdo", title: "Texto guardado manualmente", content: text });
              say("Texto guardado en tu historial.");
              playSound("success", settings);
            }
          }, disabled: !text.trim(), className: "chip tap bg-[#EDE4F8] text-[#49336D] py-3 disabled:opacity-50", "aria-label": "Guardar este texto en el historial", children: "\u{1F4BE} Guardar" })
        ] }),
        paused && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-bold text-[#7655A6] mt-2", role: "status", children: "Lectura en pausa. Pulsa Continuar cuando quieras." }),
        pIdx >= 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "font-bold text-[#49336D] mt-2", role: "status", children: [
          "P\xE1rrafo ",
          pIdx + 1,
          " de ",
          paragraphs.length
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "mt-4", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { htmlFor: "read-rate", className: "font-extrabold text-[#49336D] block", children: [
            "Velocidad de lectura: ",
            rate.toFixed(2),
            "\xD7"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: "read-rate", type: "range", min: 0.6, max: 1.6, step: 0.1, value: rate, onChange: (e) => setRate(Number(e.target.value)), className: "w-full accent-[#7655A6] h-10", "aria-label": "Velocidad de lectura" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex gap-2", children: [
            [0.8, 1, 1.25].map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", onClick: () => setRate(r), className: `chip tap px-4 ${rate === r ? "bg-[#49336D] text-white" : "bg-[#EDE4F8] text-[#49336D]"}`, "aria-label": `Velocidad ${r} veces`, children: [
              r,
              "\xD7"
            ] }, r)),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "chip tap px-3 bg-[#EDE4F8] text-[#49336D] flex items-center gap-2 cursor-pointer", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "checkbox", checked: byParagraph, onChange: (e) => setByParagraph(e.target.checked), className: "w-5 h-5 accent-[#7655A6]", "aria-label": "Leer siempre por p\xE1rrafos" }),
              " Por p\xE1rrafos"
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-sm font-semibold text-[#7655A6] mt-2", children: "La velocidad de lectura se aplica a mi voz al pulsar Leer." })
        ] })
      ] })
    ] });
  }
  function ObjectsView({ settings, say, stopAll, apiPost }) {
    const [photo, setPhoto] = (0, import_react.useState)("");
    const [desc, setDesc] = (0, import_react.useState)("");
    const [busy, setBusy] = (0, import_react.useState)(false);
    const [confirmObj, setConfirmObj] = (0, import_react.useState)("");
    const candidates = ["una silla", "una mesa", "una puerta", "una ventana", "un sof\xE1", "una cama", "un electrodom\xE9stico", "una prenda de ropa", "una persona", "un animal", "comida o un alimento", "un objeto en el suelo"];
    const analyze = async (dataUrl) => {
      setPhoto(dataUrl);
      setBusy(true);
      setDesc("");
      setConfirmObj("");
      say("Analizando la imagen. Te dir\xE9 lo que puedo distinguir y lo que no, sin inventar nada.");
      const a = await analyzeImage(dataUrl);
      setBusy(false);
      const text = `Delante de ti, la c\xE1mara capta principalmente tonos de ${a.palette.slice(0, 3).map((p) => `${p.name} (${p.pct}%)`).join(", ")}. ${a.zones} ${a.brightness} No puedo afirmar con certeza qu\xE9 objeto es solo con estos datos de color: para identificarlo mejor, dime qu\xE9 crees que tienes delante o pulsa una de las opciones de abajo, y te ayudo a describirlo.`;
      setDesc(text);
      void apiPost({ action: "addHistory", kind: "objeto reconocido", title: "An\xE1lisis de objeto con c\xE1mara", content: text });
      say(text);
    };
    const pick = (obj) => {
      setConfirmObj(obj);
      const a = desc;
      const extra = `Has indicado que podr\xEDa ser ${obj}. Con la informaci\xF3n de la imagen: ${a ? a.split("No puedo afirmar")[0] : ""} Si quieres, dime de qu\xE9 color es o d\xF3nde est\xE1 exactamente \u2014por ejemplo, a tu derecha\u2014 y lo registro en tu historial.`;
      setDesc(extra);
      void apiPost({ action: "addHistory", kind: "objeto reconocido", title: `Objeto identificado por ti: ${obj}`, content: extra });
      say(extra);
    };
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { "aria-labelledby": "obj-title", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { id: "obj-title", className: "text-white font-black text-2xl px-1", children: "Reconocer objetos" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[#DCCCF5] font-semibold px-1 mb-3", children: "Apunta la c\xE1mara a lo que quieres identificar y pulsa Capturar. Describir\xE9 colores, zonas y luz con honestidad. Si algo es incierto, te lo dir\xE9 claramente." }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CameraBox, { activeLabel: "reconocer objetos", onCapture: (u) => void analyze(u) }),
      busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "glass rounded-2xl p-4 mt-3 font-black text-[#49336D]", role: "status", children: "Analizando\u2026 mant\xE9n firme el tel\xE9fono." }),
      photo && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", { src: photo, alt: "Fotograf\xEDa capturada para reconocer objetos", className: "w-full rounded-[22px] mt-3 border-4 border-white/50 aspect-[16/9] object-cover" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[24px] p-4 mt-3", role: "status", "aria-live": "polite", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-black text-[#49336D]", children: "Mi descripci\xF3n" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "mt-1 leading-snug", children: desc || "Pulsa Capturar foto para analizar la imagen." }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex flex-wrap gap-2 mt-3", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => desc && say(desc), className: "chip tap px-4 bg-[#49336D] text-white", "aria-label": "Repetir la descripci\xF3n", children: "\u{1F50A} Repetir" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => {
              stopAll();
            }, className: "chip tap px-4 bg-[#EDE4F8] text-[#49336D]", "aria-label": "Detener la voz", children: "\u23F9 Detener" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[24px] p-4 mt-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-black text-[#49336D]", children: "\xBFQu\xE9 crees que es? T\xF3calo y lo describimos juntos:" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex flex-wrap gap-2 mt-2", children: candidates.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "button",
            {
              type: "button",
              onClick: () => pick(c),
              "aria-pressed": confirmObj === c,
              className: `chip tap px-3 text-sm ${confirmObj === c ? "bg-[#55BDB2] text-white" : "bg-[#EDE4F8] text-[#49336D]"}`,
              "aria-label": `Es ${c}`,
              children: c
            },
            c
          )) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-sm font-semibold text-[#7655A6] mt-2", children: "Tambi\xE9n puedes preguntarme por voz: \u201C\xBFQu\xE9 tengo delante?\u201D, \u201C\xBFDe qu\xE9 color es?\u201D o \u201CDescr\xEDbeme lo que ves\u201D." })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[24px] p-4 mt-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-black text-[#49336D]", children: "\u26A0\uFE0F Con honestidad" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[15px] mt-1", children: "Esta versi\xF3n analiza color, luz y zonas de la imagen desde el dispositivo. Para un reconocimiento autom\xE1tico de objetos por IA se necesita el servicio visual del backend (ver Ajustes \u2192 IA) o el modelo en el APK. Nunca afirmar\xE9 que un camino est\xE1 libre sin evidencia suficiente." })
      ] })
    ] });
  }
  function ColorsView({ settings, say, stopAll, apiPost }) {
    var _a;
    const [photo, setPhoto] = (0, import_react.useState)("");
    const [result, setResult] = (0, import_react.useState)(null);
    const [busy, setBusy] = (0, import_react.useState)(false);
    const analyze = async (dataUrl) => {
      setPhoto(dataUrl);
      setBusy(true);
      setResult(null);
      say("Analizando los colores de la imagen.");
      const a = await analyzeImage(dataUrl);
      setBusy(false);
      setResult(a);
      const text = `El color predominante parece ser ${a.dominant}. La paleta detectada es: ${a.palette.map((p) => `${p.name}, ${p.pct}%`).join("; ")}. ${a.zones} ${a.brightness}`;
      void apiPost({ action: "addHistory", kind: "color identificado", title: `Color predominante: ${a.dominant}`, content: text });
      say(text);
    };
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { "aria-labelledby": "col-title", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { id: "col-title", className: "text-white font-black text-2xl px-1", children: "Identificar colores" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[#DCCCF5] font-semibold px-1 mb-3", children: "Acerca la prenda u objeto a la c\xE1mara con buena luz y pulsa Capturar. Te dir\xE9 el color predominante y las combinaciones que detecte." }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CameraBox, { activeLabel: "identificar colores", onCapture: (u) => void analyze(u) }),
      busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "glass rounded-2xl p-4 mt-3 font-black text-[#49336D]", role: "status", children: "Analizando colores\u2026" }),
      photo && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", { src: photo, alt: "Fotograf\xEDa capturada para identificar colores", className: "w-full rounded-[22px] mt-3 border-4 border-white/50 aspect-[16/9] object-cover" }),
        result && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[24px] p-4 mt-3", role: "status", "aria-live": "polite", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "font-black text-[#49336D] text-lg", children: [
            "Color predominante: ",
            (_a = result.palette[0]) == null ? void 0 : _a.name
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "mt-1", children: [
            result.zones,
            " ",
            result.brightness
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "grid grid-cols-2 gap-2 mt-3", children: result.palette.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "button",
            {
              type: "button",
              onClick: () => say(`Este tono es ${p.name}, con un ${p.pct} por ciento de la imagen.`),
              className: "tap rounded-2xl p-3 text-left border-2 border-white shadow",
              style: { background: p.hex },
              "aria-label": `Color ${p.name}, ${p.pct} por ciento. Pulsa para escucharlo`,
              children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "font-black bg-white/85 rounded-lg px-2 py-0.5 inline-block", children: [
                p.name,
                " \xB7 ",
                p.pct,
                "%"
              ] })
            },
            p.name + p.hex
          )) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "text-sm font-semibold text-[#7655A6] mt-2", children: [
            "Combinaci\xF3n principal: ",
            result.palette.slice(0, 2).map((p) => p.name).join(" con "),
            ". Pulsa cada color para escucharlo."
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex gap-2 mt-3", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => {
              var _a2;
              return result && say(`El color predominante es ${(_a2 = result.palette[0]) == null ? void 0 : _a2.name}. La paleta es: ${result.palette.map((p) => `${p.name}, ${p.pct}%`).join(", ")}.`);
            }, className: "chip tap px-4 bg-[#49336D] text-white", "aria-label": "Repetir los colores", children: "\u{1F50A} Repetir" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => stopAll(), className: "chip tap px-4 bg-[#EDE4F8] text-[#49336D]", "aria-label": "Detener la voz", children: "\u23F9 Detener" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[24px] p-4 mt-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-black text-[#49336D]", children: "Consejos para prendas" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { className: "list-disc pl-5 mt-1 text-[15px] space-y-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Usa luz natural si puedes; la luz amarilla altera los colores." }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Extiende la prenda sobre una superficie clara y contrasta el fondo." }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Si detecto varios tonos, te describir\xE9 la combinaci\xF3n, por ejemplo: \u201Cazul con detalles blancos\u201D." })
        ] })
      ] })
    ] });
  }
  function HomeSpaceView({ rooms, conns, currentRoom, setCurrentRoom, settings, say, stopAll, apiPost, setRooms, setConns, contacts, setContacts }) {
    const [rName, setRName] = (0, import_react.useState)("");
    const [rType, setRType] = (0, import_react.useState)("Sala");
    const [rLand, setRLand] = (0, import_react.useState)("");
    const [rFurn, setRFurn] = (0, import_react.useState)("");
    const [rEntry, setREntry] = (0, import_react.useState)(false);
    const [fromR, setFromR] = (0, import_react.useState)("Sala");
    const [toR, setToR] = (0, import_react.useState)("Pasillo");
    const [dest, setDest] = (0, import_react.useState)("Cocina");
    const [routeText, setRouteText] = (0, import_react.useState)("");
    const [explore, setExplore] = (0, import_react.useState)("");
    const [cName, setCName] = (0, import_react.useState)("");
    const [cPhone, setCPhone] = (0, import_react.useState)("");
    const [cRel, setCRel] = (0, import_react.useState)("");
    const [msg, setMsg] = (0, import_react.useState)("");
    const ctxRooms = rooms.map((r) => ({ name: r.name, roomType: r.roomType, landmarks: r.landmarks, furniture: r.furniture, isEntry: r.isEntry }));
    const addRoom = async (e) => {
      e.preventDefault();
      if (!rName.trim()) return;
      const payload = { name: rName.trim(), roomType: rType, landmarks: rLand, furniture: rFurn, isEntry: rEntry };
      const res = await apiPost(__spreadValues({ action: "addRoom" }, payload));
      if (res.room) setRooms((rs) => [...rs, res.room]);
      else setRooms((rs) => [...rs, __spreadProps(__spreadValues({}, payload), { isEntry: payload.isEntry ? 1 : 0, id: Date.now() })]);
      setMsg(`Habitaci\xF3n ${payload.name} registrada.`);
      say(`He guardado ${payload.name} como tu ${rType.toLowerCase()}. \xBFQuieres registrar otra habitaci\xF3n o conectar esta con otra?`);
      setRName("");
      setRLand("");
      setRFurn("");
      setREntry(false);
    };
    const delRoom = async (room) => {
      await apiPost({ action: "deleteRoom", id: room.id });
      setRooms((rs) => rs.filter((r) => r.id !== room.id));
      setConns((cs) => cs.filter((c) => c.fromRoom !== room.name && c.toRoom !== room.name));
      say(`He eliminado ${room.name} del mapa.`);
    };
    const addConn = async () => {
      if (fromR === toR) {
        setMsg("Elige dos habitaciones distintas para conectarlas.");
        return;
      }
      const res = await apiPost({ action: "addConnection", fromRoom: fromR, toRoom: toR });
      setConns((cs) => [...cs, { id: res.ok ? Date.now() : Date.now(), fromRoom: fromR, toRoom: toR }]);
      say(`Conect\xE9 ${fromR} con ${toR}. Ya puedo guiarte entre ellas seg\xFAn tu mapa.`);
      setMsg(`${fromR} \u2194 ${toR} conectado.`);
    };
    const delConn = async (c) => {
      await apiPost({ action: "deleteConnection", id: c.id });
      setConns((cs) => cs.filter((x) => x.id !== c.id));
    };
    const askRoute = () => {
      const t = routeToHome(ctxRooms, conns, currentRoom, dest);
      setRouteText(t);
      say(t);
    };
    const askExit = () => {
      const t = exitRoute(ctxRooms, conns, currentRoom);
      setRouteText(t);
      say(t);
    };
    const explorePhoto = async (dataUrl) => {
      say("Exploro el entorno con la c\xE1mara. Un momento.");
      const a = await analyzeImage(dataUrl);
      const t = `Est\xE1s en ${currentRoom}. En la imagen predominan tonos de ${a.palette.slice(0, 3).map((p) => p.name).join(", ")}. ${a.zones} ${a.brightness} ${a.brightness.includes("oscura") ? "Con poca luz no puedo descartar obst\xE1culos: avanza con tu bast\xF3n o gu\xEDa habitual." : "Si notas algo inesperado, detente y verifica el espacio antes de continuar. \xBFQuieres que exploremos un poco m\xE1s esta habitaci\xF3n?"}`;
      setExplore(t);
      say(t);
      void apiPost({ action: "addHistory", kind: "exploraci\xF3n del hogar", title: `Exploraci\xF3n en ${currentRoom}`, content: t });
    };
    const pos = (0, import_react.useMemo)(() => {
      const m = /* @__PURE__ */ new Map();
      rooms.forEach((r, i) => {
        const ang = i / Math.max(1, rooms.length) * Math.PI * 2 - Math.PI / 2;
        m.set(r.name, { x: 160 + Math.cos(ang) * 105, y: 110 + Math.sin(ang) * 72 });
      });
      return m;
    }, [rooms]);
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { "aria-labelledby": "home-title", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { id: "home-title", className: "text-white font-black text-2xl px-1", children: "Mi espacio seguro" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[#DCCCF5] font-semibold px-1 mb-3", children: "Tu mapa personal del hogar: habitaciones, conexiones y referencias. Solo se guarda lo que t\xFA registras. Nunca prometo un camino libre sin evidencia suficiente." }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[26px] p-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "cur-room", className: "font-black text-[#49336D] block mb-1", children: "\xBFEn qu\xE9 habitaci\xF3n est\xE1s ahora?" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", { id: "cur-room", value: currentRoom, onChange: (e) => {
          setCurrentRoom(e.target.value);
          say(`Perfecto, est\xE1s en ${e.target.value}. Desde aqu\xED puedo guiarte. \xBFA d\xF3nde quieres ir?`);
        }, className: "field", "aria-label": "Habitaci\xF3n actual", children: rooms.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", { value: r.name, children: [
          r.name,
          r.isEntry ? " (entrada principal)" : ""
        ] }, r.id)) }),
        rooms.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { viewBox: "0 0 320 220", className: "w-full mt-3 rounded-[20px] bg-[#EDE4F8]", role: "img", "aria-label": `Mapa de tu casa: ${rooms.map((r) => r.name).join(", ")}. Conexiones: ${conns.map((c) => `${c.fromRoom} con ${c.toRoom}`).join(", ")}`, children: [
          conns.map((c) => {
            const a = pos.get(c.fromRoom), b = pos.get(c.toRoom);
            if (!a || !b) return null;
            return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: "#55BDB2", strokeWidth: "3", strokeDasharray: "6 4" }, c.id);
          }),
          rooms.map((r) => {
            const p = pos.get(r.name);
            const cur = r.name === currentRoom;
            return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: p.x, cy: p.y, r: cur ? 21 : 17, fill: cur ? "#55BDB2" : "#7655A6", stroke: "#fff", strokeWidth: "3" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", { x: p.x, y: p.y + 4, textAnchor: "middle", fontSize: "11", fontWeight: "800", fill: "#fff", children: r.name.slice(0, 9) }),
              r.isEntry === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", { x: p.x, y: p.y - 24, textAnchor: "middle", fontSize: "11", fontWeight: "800", fill: "#49336D", children: "\u{1F6AA} Entrada" })
            ] }, r.id);
          })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-sm font-bold text-[#7655A6] mt-1", children: "\u25CF Tu posici\xF3n actual \xB7 \u{1F6AA} entrada principal \xB7 l\xEDneas = conexiones registradas" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "grid grid-cols-2 gap-2 mt-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: askExit, className: "btn-primary tap py-3 px-3", "aria-label": "Ay\xFAdame a salir de casa: buscar la ruta a la puerta principal", children: "\u{1F6AA} Ay\xFAdame a salir" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => say("Detente un momento y comprueba tu entorno con tu bast\xF3n o gu\xEDa. No afirmar\xE9 que el camino est\xE1 libre si no puedo comprobarlo. Si hay un posible obst\xE1culo, retrocede y verifica con calma."), className: "chip tap bg-[#FDF0E2] text-[#8A4B12] border-2 border-[#F2C894] py-3 px-3", "aria-label": "Comprobar obst\xE1culos antes de avanzar", children: "\u26A0\uFE0F Comprobar obst\xE1culos" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "mt-4", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "dest-room", className: "font-extrabold text-[#49336D] block mb-1", children: "\xBFA d\xF3nde quieres ir?" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", { id: "dest-room", value: dest, onChange: (e) => setDest(e.target.value), className: "field flex-1", "aria-label": "Habitaci\xF3n de destino", children: rooms.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: r.name, children: r.name }, r.id)) }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: askRoute, className: "btn-teal tap px-4 shrink-0", "aria-label": `Guiarme desde ${currentRoom} hasta ${dest}`, children: "Guiarme" })
          ] }),
          routeText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-3 rounded-2xl bg-[#EDE4F8] border-2 border-[#DCCCF5] p-3 font-semibold", role: "status", "aria-live": "polite", children: routeText })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[26px] p-4 mt-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "font-black text-[#49336D] text-lg", children: "Explorar con la c\xE1mara" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "text-[15px] font-semibold text-[#7655A6]", children: [
          "Describe lo que observa ahora mismo en ",
          currentRoom,
          ". No se guardan im\xE1genes: solo la descripci\xF3n, si t\xFA la guardas en el historial."
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-2", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CameraBox, { activeLabel: "explorar la habitaci\xF3n", onCapture: (u) => void explorePhoto(u) }) }),
        explore && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "mt-3 font-semibold rounded-2xl bg-[#EDE4F8] p-3", role: "status", children: explore })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", { onSubmit: (e) => void addRoom(e), className: "glass rounded-[26px] p-4 mt-3 space-y-3", "aria-label": "Registrar una habitaci\xF3n", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "font-black text-[#49336D] text-lg", children: "Registrar habitaci\xF3n" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "rn", className: "font-extrabold text-[#49336D] block mb-1", children: "Nombre (ejemplo: Cocina)" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: "rn", value: rName, onChange: (e) => setRName(e.target.value), className: "field", required: true, placeholder: "Nombre de la habitaci\xF3n" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "rt", className: "font-extrabold text-[#49336D] block mb-1", children: "Tipo de espacio" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", { id: "rt", value: rType, onChange: (e) => setRType(e.target.value), className: "field", children: ["Sala", "Cocina", "Dormitorio", "Ba\xF1o", "Pasillo", "Comedor", "Entrada", "Escaleras", "Otra"].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: t }, t)) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "rl", className: "font-extrabold text-[#49336D] block mb-1", children: "Puntos de referencia" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: "rl", value: rLand, onChange: (e) => setRLand(e.target.value), className: "field", placeholder: "Ej.: fogones a la derecha, fregadero frente a la ventana" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "rf", className: "font-extrabold text-[#49336D] block mb-1", children: "Muebles importantes" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: "rf", value: rFurn, onChange: (e) => setRFurn(e.target.value), className: "field", placeholder: "Ej.: nevera, mesa, armarios" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "chip tap px-4 bg-[#EDE4F8] text-[#49336D] flex items-center gap-2 cursor-pointer w-fit", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "checkbox", checked: rEntry, onChange: (e) => setREntry(e.target.checked), className: "w-5 h-5 accent-[#7655A6]", "aria-label": "Marcar como entrada principal de la casa" }),
          "Es la entrada principal \u{1F6AA}"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "submit", className: "btn-primary tap w-full py-3", "aria-label": "Guardar esta habitaci\xF3n en mi mapa", children: "Guardar habitaci\xF3n" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[26px] p-4 mt-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "font-black text-[#49336D] text-lg", children: "Conectar habitaciones" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex items-center gap-2 mt-2 flex-wrap", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", { value: fromR, onChange: (e) => setFromR(e.target.value), className: "field flex-1 min-w-[120px]", "aria-label": "Primera habitaci\xF3n de la conexi\xF3n", children: rooms.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: r.name }, r.id)) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { "aria-hidden": true, className: "font-black text-[#55BDB2]", children: "\u2194" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", { value: toR, onChange: (e) => setToR(e.target.value), className: "field flex-1 min-w-[120px]", "aria-label": "Segunda habitaci\xF3n de la conexi\xF3n", children: rooms.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: r.name }, r.id)) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => void addConn(), className: "btn-teal tap px-4", "aria-label": "Conectar estas habitaciones", children: "Conectar" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { className: "mt-3 space-y-2", children: [
          conns.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { className: "flex items-center gap-2 bg-[#EDE4F8] rounded-2xl px-3 py-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "font-bold flex-1", children: [
              c.fromRoom,
              " \u2194 ",
              c.toRoom
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => void delConn(c), className: "chip tap px-3 bg-white text-red-700", "aria-label": `Eliminar conexi\xF3n entre ${c.fromRoom} y ${c.toRoom}`, children: "Eliminar" })
          ] }, c.id)),
          conns.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { className: "font-semibold text-[#7655A6]", children: "A\xFAn no hay conexiones. Conecta la sala con el pasillo, por ejemplo." })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[26px] p-4 mt-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { className: "font-black text-[#49336D] text-lg", children: [
          "Tus habitaciones (",
          rooms.length,
          ")"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { className: "space-y-2 mt-2", children: rooms.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { className: "bg-white/80 border-2 border-[#DCCCF5] rounded-2xl p-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "font-black text-[#49336D]", children: [
            r.name,
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "text-[#7655A6] font-bold text-sm", children: [
              "\xB7 ",
              r.roomType,
              r.isEntry ? " \xB7 \u{1F6AA} Entrada principal" : "",
              r.name === currentRoom ? " \xB7 \u{1F4CD} Est\xE1s aqu\xED" : ""
            ] })
          ] }),
          r.landmarks && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "text-sm font-semibold", children: [
            "Referencias: ",
            r.landmarks
          ] }),
          r.furniture && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "text-sm font-semibold", children: [
            "Muebles: ",
            r.furniture
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex gap-2 mt-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => {
              setCurrentRoom(r.name);
              say(`Ahora est\xE1s en ${r.name}. ${r.landmarks ? `Referencias: ${r.landmarks}.` : ""}`);
            }, className: "chip tap px-3 bg-[#BCE9E4] text-[#205E57] text-sm", "aria-label": `Estoy en ${r.name}`, children: "Estoy aqu\xED" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => {
              const t = r.landmarks ? `En ${r.name} ${r.landmarks}.` : `En ${r.name} no has guardado referencias todav\xEDa.`;
              say(t);
              setMsg(t);
            }, className: "chip tap px-3 bg-[#EDE4F8] text-[#49336D] text-sm", "aria-label": `Escuchar referencias de ${r.name}`, children: "\u{1F50A} Referencias" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => void delRoom(r), className: "chip tap px-3 bg-white text-red-700 text-sm", "aria-label": `Eliminar ${r.name} del mapa`, children: "Eliminar" })
          ] })
        ] }, r.id)) }),
        msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { role: "status", className: "mt-2 font-bold text-[#49336D]", children: msg })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[26px] p-4 mt-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "font-black text-[#49336D] text-lg", children: "\u{1F198} Contactos de emergencia" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { className: "space-y-2 mt-2", children: contacts.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { className: "flex items-center gap-2 bg-[#FFF7EE] border-2 border-[#F2C894] rounded-2xl px-3 py-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "flex-1 font-bold", children: [
            c.name,
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "text-sm text-[#7655A6]", children: [
              c.relation,
              " \xB7 ",
              c.phone
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", { href: `tel:${c.phone.replace(/\s+/g, "")}`, className: "chip tap px-3 bg-[#49336D] text-white grid place-items-center", "aria-label": `Llamar a ${c.name} al ${c.phone}`, children: "Llamar" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: async () => {
            await apiPost({ action: "deleteContact", id: c.id });
            setContacts((cs) => cs.filter((x) => x.id !== c.id));
          }, className: "chip tap px-3 bg-white text-red-700", "aria-label": `Eliminar contacto ${c.name}`, children: "\u2715" })
        ] }, c.id)) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", { onSubmit: async (e) => {
          e.preventDefault();
          if (!cName || !cPhone) return;
          await apiPost({ action: "addContact", name: cName, phone: cPhone, relation: cRel });
          setContacts((cs) => [...cs, { id: Date.now(), name: cName, phone: cPhone, relation: cRel }]);
          say(`Contacto de emergencia guardado: ${cName}, ${cPhone}.`);
          setCName("");
          setCPhone("");
          setCRel("");
        }, className: "space-y-2 mt-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "cn", className: "sr-only", children: "Nombre del contacto de emergencia" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: "cn", value: cName, onChange: (e) => setCName(e.target.value), placeholder: "Nombre", className: "field", required: true }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "cp", className: "sr-only", children: "Tel\xE9fono del contacto" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: "cp", value: cPhone, onChange: (e) => setCPhone(e.target.value), placeholder: "Tel\xE9fono", className: "field", type: "tel", required: true }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "cr", className: "sr-only", children: "Relaci\xF3n con el contacto" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: "cr", value: cRel, onChange: (e) => setCRel(e.target.value), placeholder: "Relaci\xF3n (hija, vecino\u2026)", className: "field" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "submit", className: "btn-primary tap w-full py-3", "aria-label": "Guardar contacto de emergencia", children: "Guardar contacto" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rounded-[24px] p-4 mt-3 bg-[#49336D] text-white border-2 border-[#DCCCF5]/50", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-black", children: "\u{1F6E1}\uFE0F Seguridad siempre primero" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-sm mt-1 text-white/90", children: "TE ESCUCHO acompa\xF1a, pero nunca sustituye tu bast\xF3n blanco, tu perro gu\xEDa ni tu formaci\xF3n en orientaci\xF3n y movilidad. La c\xE1mara no garantiza distancias precisas ni detecta todos los obst\xE1culos. Ante la duda: detente, verifica y pide ayuda." }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => stopAll(), className: "chip tap px-4 bg-white text-[#49336D] mt-2", "aria-label": "Detener la voz", children: "\u23F9 Detener voz" })
      ] })
    ] });
  }
  function NavigateView({ settings, say, stopAll, apiPost, dests, setDests, contacts, rooms, homeCoords, onSaveHomeCoords }) {
    const [pos, setPos] = (0, import_react.useState)(null);
    const [err, setErr] = (0, import_react.useState)("");
    const [watching, setWatching] = (0, import_react.useState)(false);
    const watchRef = (0, import_react.useRef)(null);
    const [dName, setDName] = (0, import_react.useState)("");
    const [dDetail, setDDetail] = (0, import_react.useState)("");
    const [placeName, setPlaceName] = (0, import_react.useState)("");
    const [msg, setMsg] = (0, import_react.useState)("");
    const onPos = (0, import_react.useCallback)((p) => {
      setPos({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy });
      setErr("");
    }, []);
    const onErr = (0, import_react.useCallback)(() => setErr("No pude obtener tu ubicaci\xF3n. Revisa el permiso de ubicaci\xF3n y que el GPS est\xE9 activado. Te lo digo claramente en lugar de inventar datos."), []);
    const startWatch = () => {
      if (!("geolocation" in navigator)) {
        setErr("Este dispositivo no ofrece geolocalizaci\xF3n. En Android se usar\xE1 el GPS nativo con Cordova.");
        return;
      }
      navigator.geolocation.getCurrentPosition(onPos, onErr, { enableHighAccuracy: true, timeout: 15e3 });
      watchRef.current = navigator.geolocation.watchPosition(onPos, onErr, { enableHighAccuracy: true, timeout: 2e4, maximumAge: 5e3 });
      setWatching(true);
      say("Activando tu ubicaci\xF3n. Te dir\xE9 d\xF3nde est\xE1s, con la precisi\xF3n del GPS en este momento.");
    };
    const stopWatch = () => {
      if (watchRef.current !== null) navigator.geolocation.clearWatch(watchRef.current);
      watchRef.current = null;
      setWatching(false);
      say("Ubicaci\xF3n en vivo detenida. Tu posici\xF3n ya no se actualiza.");
    };
    (0, import_react.useEffect)(() => () => {
      if (watchRef.current !== null) navigator.geolocation.clearWatch(watchRef.current);
    }, []);
    const distHome = pos && homeCoords ? haversine(pos, homeCoords) : null;
    const fmtDist = (m) => m < 1e3 ? `${Math.round(m)} metros` : `${(m / 1e3).toFixed(1)} kil\xF3metros`;
    const shareLoc = async () => {
      var _a;
      if (!pos) {
        say("Primero activa tu ubicaci\xF3n para poder compartirla.");
        return;
      }
      const text = `Estoy en TE ESCUCHO. Mi ubicaci\xF3n aproximada es latitud ${pos.lat.toFixed(5)}, longitud ${pos.lng.toFixed(5)} (precisi\xF3n \xB1${Math.round(pos.acc)} m). Mapa: https://maps.google.com/?q=${pos.lat},${pos.lng}`;
      if (navigator.share) {
        try {
          await navigator.share({ title: "Mi ubicaci\xF3n \u2014 TE ESCUCHO", text });
          say("Ubicaci\xF3n compartida. \xBFNecesitas algo m\xE1s?");
        } catch (e) {
        }
      } else {
        await ((_a = navigator.clipboard) == null ? void 0 : _a.writeText(text).catch(() => {
        }));
        setMsg("Ubicaci\xF3n copiada al portapapeles. P\xE9gala en tu aplicaci\xF3n de mensajes favorita.");
        say("Ubicaci\xF3n copiada. P\xE9gala donde quieras enviarla.");
      }
    };
    const nearbyLinks = pos ? [
      ["Farmacia", `https://www.google.com/maps/search/farmacia/@${pos.lat},${pos.lng},15z`],
      ["Supermercado", `https://www.google.com/maps/search/supermercado/@${pos.lat},${pos.lng},15z`],
      ["Hospital / salud", `https://www.google.com/maps/search/hospital/@${pos.lat},${pos.lng},15z`],
      ["Parada de transporte", `https://www.google.com/maps/search/parada+autobus/@${pos.lat},${pos.lng},15z`],
      ["Cafeter\xEDa", `https://www.google.com/maps/search/cafeteria/@${pos.lat},${pos.lng},15z`]
    ] : [];
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { "aria-labelledby": "nav-title", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { id: "nav-title", className: "text-white font-black text-2xl px-1", children: "Orientaci\xF3n exterior" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[#DCCCF5] font-semibold px-1 mb-3", children: "GPS, lugares cercanos, distancias y regreso a casa, siempre con voz. El GPS orienta, pero no garantiza cruces seguros: usa tus habilidades y tu bast\xF3n o perro gu\xEDa." }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[26px] p-4", children: [
        !watching ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: startWatch, className: "btn-primary tap w-full py-3.5 text-lg", "aria-label": "Activar mi ubicaci\xF3n GPS", children: "\u{1F4CD} Activar mi ubicaci\xF3n" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: stopWatch, className: "chip tap w-full py-3.5 bg-[#FDF0E2] text-[#8A4B12] border-2 border-[#F2C894] font-black", "aria-label": "Detener la ubicaci\xF3n en vivo", children: "\u23F9 Detener ubicaci\xF3n en vivo" }),
        err && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { role: "alert", className: "mt-3 rounded-2xl bg-[#FFF1E6] border-2 border-[#F2C894] px-4 py-3 font-bold text-[#7A3B12]", children: err }),
        pos ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "mt-3", role: "status", "aria-live": "polite", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-black text-[#49336D] text-lg", children: "Est\xE1s aproximadamente aqu\xED" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "font-semibold", children: [
            "Latitud ",
            pos.lat.toFixed(5),
            " \xB7 Longitud ",
            pos.lng.toFixed(5),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
            "Precisi\xF3n del GPS: \xB1",
            Math.round(pos.acc),
            " metros ",
            pos.acc > 65 ? "(se\xF1al d\xE9bil: las distancias son orientativas)" : "(buena se\xF1al)"
          ] }),
          distHome !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "font-black text-[#205E57] mt-1", children: [
            "Tu casa est\xE1 a unos ",
            fmtDist(distHome),
            " en l\xEDnea recta."
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex flex-wrap gap-2 mt-3", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => say(`Est\xE1s en las coordenadas ${pos.lat.toFixed(4)}, ${pos.lng.toFixed(4)}, con una precisi\xF3n de ${Math.round(pos.acc)} metros.${distHome !== null ? ` Tu casa est\xE1 a unos ${fmtDist(distHome)}.` : ""}`), className: "chip tap px-4 bg-[#49336D] text-white", "aria-label": "Escuchar d\xF3nde estoy", children: "\u{1F50A} \xBFD\xF3nde estoy?" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => {
              onSaveHomeCoords({ lat: pos.lat, lng: pos.lng });
              say("Ubicaci\xF3n de casa guardada en este dispositivo. Podr\xE9 decirte la distancia aproximada para regresar.");
              setMsg("\u{1F3E0} Casa guardada en este dispositivo.");
            }, className: "chip tap px-4 bg-[#BCE9E4] text-[#205E57]", "aria-label": "Guardar esta ubicaci\xF3n como mi casa", children: "\u{1F3E0} Guardar como mi casa" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => void shareLoc(), className: "chip tap px-4 bg-[#EDE4F8] text-[#49336D]", "aria-label": "Compartir mi ubicaci\xF3n con un contacto", children: "\u2197 Compartir ubicaci\xF3n" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", { href: `https://www.google.com/maps/dir/?api=1&destination=${homeCoords ? `${homeCoords.lat},${homeCoords.lng}` : ""}`, target: "_blank", rel: "noreferrer", className: "chip tap px-4 bg-white text-[#49336D] grid place-items-center border-2 border-[#DCCCF5]", "aria-label": "Abrir indicaciones de regreso a casa en Google Maps", children: "\u{1F5FA}\uFE0F Ruta a casa (Maps)" })
          ] }),
          msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-bold text-[#49336D] mt-2", role: "status", children: msg })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-semibold text-[#7655A6] mt-3", children: "Sin ubicaci\xF3n activa todav\xEDa. Al activarla ver\xE1s tu posici\xF3n, la precisi\xF3n y la distancia a casa." })
      ] }),
      pos && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[26px] p-4 mt-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "font-black text-[#49336D] text-lg", children: "Lugares cercanos" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-sm font-semibold text-[#7655A6]", children: "Se abren en tu aplicaci\xF3n de mapas. Escucha antes de salir: cruces, veh\xEDculos y sem\xE1foros exigen tu atenci\xF3n habitual." }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex flex-wrap gap-2 mt-2", children: nearbyLinks.map(([label, url]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", { href: url, target: "_blank", rel: "noreferrer", className: "chip tap px-4 bg-[#EDE4F8] text-[#49336D] grid place-items-center", "aria-label": `Buscar ${label} cerca de m\xED en el mapa`, children: [
          "\u{1F4CD} ",
          label
        ] }, label)) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", { onSubmit: (e) => {
          e.preventDefault();
          if (!placeName.trim() || !pos) return;
          const url = `https://www.google.com/maps/search/${encodeURIComponent(placeName)}/@${pos.lat},${pos.lng},15z`;
          window.open(url, "_blank");
          say(`Buscando ${placeName} cerca de ti en el mapa.`);
        }, className: "flex gap-2 mt-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "place", className: "sr-only", children: "Buscar un lugar cerca" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: "place", value: placeName, onChange: (e) => setPlaceName(e.target.value), placeholder: "Buscar un lugar: biblioteca, banco\u2026", className: "field flex-1" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "submit", className: "btn-teal tap px-4 shrink-0", "aria-label": "Buscar este lugar en el mapa", children: "Buscar" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[26px] p-4 mt-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "font-black text-[#49336D] text-lg", children: "\u201CQuiero regresar a casa\u201D" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[15px] font-semibold mt-1", children: homeCoords ? `Tu casa est\xE1 guardada. ${pos && distHome !== null ? `Est\xE1s a unos ${fmtDist(distHome)}. ` : ""}Te acompa\xF1o con indicaciones generales y puedo repetirlas cuando quieras. En cada cruce, detente y comprueba con tus habilidades.` : "Todav\xEDa no has guardado la ubicaci\xF3n de tu casa. Cuando est\xE9s en casa, activa tu ubicaci\xF3n y pulsa \u201CGuardar como mi casa\u201D. Mientras tanto, dentro de casa puedo guiarte hasta la puerta principal con Mi espacio seguro." }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex flex-wrap gap-2 mt-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => {
            if (!homeCoords) {
              say("Para regresar necesito la ubicaci\xF3n de tu casa. Activa tu ubicaci\xF3n estando en casa y gu\xE1rdala con el bot\xF3n Guardar como mi casa.");
              return;
            }
            say(pos && distHome !== null ? `Vamos a casa. Est\xE1s a unos ${fmtDist(distHome)} en l\xEDnea recta. Sigue tu ruta habitual con atenci\xF3n en los cruces. Preg\xFAntame cu\xE1nto falta cuando quieras y te actualizo la distancia.` : "Vamos a casa. Activa tu ubicaci\xF3n para que pueda decirte la distancia aproximada y actualizarla durante el trayecto.");
          }, className: "btn-primary tap px-4 py-3", "aria-label": "Iniciar regreso a casa con indicaciones habladas", children: "\u{1F3E0} Regresar a casa" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => {
            if (pos && distHome !== null) say(`Faltan aproximadamente ${fmtDist(distHome)} en l\xEDnea recta. El GPS no mide desv\xEDos ni cruces: avanza con calma y comprueba cada paso.`);
            else say("Activa tu ubicaci\xF3n y guarda tu casa para poder decirte cu\xE1nto falta.");
          }, className: "chip tap px-4 bg-[#EDE4F8] text-[#49336D]", "aria-label": "Preguntar cu\xE1nto falta para llegar a casa", children: "\xBFCu\xE1nto falta?" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => say("\xBFEst\xE1s listo para continuar? \xBFNecesitas que repita la indicaci\xF3n? \xBFQuieres saber d\xF3nde est\xE1s o prefieres regresar? Dime detente en cualquier momento para pausar."), className: "chip tap px-4 bg-[#EDE4F8] text-[#49336D]", "aria-label": "Escuchar opciones de acompa\xF1amiento durante el trayecto", children: "Durante el trayecto" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[26px] p-4 mt-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "font-black text-[#49336D] text-lg", children: "Destinos guardados" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { className: "space-y-2 mt-2", children: [
          dests.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { className: "flex items-center gap-2 bg-[#EDE4F8] rounded-2xl px-3 py-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "flex-1 font-bold", children: [
              d.name,
              d.detail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "block text-sm font-semibold text-[#7655A6]", children: d.detail })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => say(`Tu destino ${d.name}. ${d.detail || ""} Puedo abrirlo en tu aplicaci\xF3n de mapas cuando quieras.`), className: "chip tap px-3 bg-white text-[#49336D]", "aria-label": `Escuchar indicaciones para ${d.name}`, children: "\u{1F50A} Ir" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: async () => {
              await apiPost({ action: "deleteDestination", id: d.id });
              setDests((ds) => ds.filter((x) => x.id !== d.id));
            }, className: "chip tap px-3 bg-white text-red-700", "aria-label": `Eliminar destino ${d.name}`, children: "\u2715" })
          ] }, d.id)),
          dests.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { className: "font-semibold text-[#7655A6]", children: "Sin destinos guardados todav\xEDa." })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", { onSubmit: async (e) => {
          e.preventDefault();
          if (!dName.trim()) return;
          await apiPost({ action: "addDestination", name: dName, detail: dDetail });
          setDests((ds) => [...ds, { id: Date.now(), name: dName, detail: dDetail }]);
          say(`Destino ${dName} guardado.`);
          setDName("");
          setDDetail("");
        }, className: "space-y-2 mt-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "dn", className: "sr-only", children: "Nombre del destino" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: "dn", value: dName, onChange: (e) => setDName(e.target.value), placeholder: "Nombre: Centro de salud, casa de Mar\xEDa\u2026", className: "field", required: true }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "dd", className: "sr-only", children: "Detalle o direcci\xF3n del destino" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: "dd", value: dDetail, onChange: (e) => setDDetail(e.target.value), placeholder: "Detalle o direcci\xF3n (opcional)", className: "field" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "submit", className: "btn-primary tap w-full py-3", "aria-label": "Guardar este destino", children: "Guardar destino" })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rounded-[24px] p-4 mt-3 bg-[#49336D] text-white border-2 border-[#DCCCF5]/50", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-black", children: "\u26A0\uFE0F L\xEDmites honestos del GPS" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-sm mt-1 text-white/90", children: "El GPS no garantiza cruces seguros ni rutas accesibles para personas ciegas. No sustituye bast\xF3n, perro gu\xEDa ni formaci\xF3n en orientaci\xF3n y movilidad. En zonas de tr\xE1fico, sem\xE1foros o escaleras, detente y usa tus habilidades habituales." }),
        contacts[0] && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", { href: `tel:${contacts[0].phone.replace(/\s+/g, "")}`, className: "chip tap px-4 bg-white text-[#49336D] inline-grid place-items-center mt-2", "aria-label": `Llamar a mi contacto de emergencia ${contacts[0].name}`, children: [
          "\u{1F198} Llamar a ",
          contacts[0].name
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => stopAll(), className: "chip tap px-4 bg-white/15 text-white border border-white/40 mt-2 ml-2", "aria-label": "Detener la voz", children: "\u23F9 Detener" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "sr-only", children: [
        "Habitaciones registradas: ",
        rooms.map((r) => r.name).join(", ")
      ] })
    ] });
  }
  function MessagesView({ settings, say, stopAll, listen, interim, apiPost }) {
    const [to, setTo] = (0, import_react.useState)("");
    const [body, setBody] = (0, import_react.useState)("");
    const [confirming, setConfirming] = (0, import_react.useState)(false);
    const [sent, setSent] = (0, import_react.useState)("");
    const [dictating, setDictating] = (0, import_react.useState)(false);
    const dictate = () => {
      setDictating(true);
      if (!recognitionSupported()) {
        setDictating(false);
        say("El dictado no est\xE1 disponible en este navegador. Escribe el mensaje en el cuadro de texto.");
        return;
      }
      stopAll();
      startListening({
        lang: settings.lang,
        continuous: false,
        onResult: (t, isFinal) => {
          if (isFinal) {
            setBody((b) => b ? `${b} ${t}` : t);
            setDictating(false);
            say(`Dict\xE9: ${t}. \xBFQuieres dictar algo m\xE1s o lo escuchamos completo?`);
          }
        },
        onEnd: () => setDictating(false),
        onError: (m) => {
          setDictating(false);
          say(m);
        }
      });
    };
    const doSend = async () => {
      const text = `Para ${to || "mi contacto"}: ${body}`;
      if (navigator.share) {
        try {
          await navigator.share({ title: "Mensaje de TE ESCUCHO", text: body });
        } catch (e) {
        }
      }
      setSent(`Mensaje confirmado para ${to || "tu contacto"}: \u201C${body}\u201D. En esta versi\xF3n se comparte con el men\xFA nativo de Android (WhatsApp, SMS, correo\u2026). Nada se envi\xF3 sin tu confirmaci\xF3n.`);
      void apiPost({ action: "addHistory", kind: "mensaje", title: `Mensaje para ${to || "contacto"}`, content: body });
      playSound("success", settings);
      buzzKind.success(settings);
      say(`Mensaje enviado a trav\xE9s del men\xFA compartir. \xBFQuieres dictar otro mensaje?`, {});
      setConfirming(false);
    };
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { "aria-labelledby": "msg-title", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { id: "msg-title", className: "text-white font-black text-2xl px-1", children: "Mensajes" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[#DCCCF5] font-semibold px-1 mb-3", children: "Dicta tu mensaje con tu voz, esc\xFAchalo completo y confirma antes de enviar. Nunca env\xEDo nada sin tu autorizaci\xF3n." }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[26px] p-4 space-y-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "m-to", className: "font-extrabold text-[#49336D] block mb-1", children: "\xBFPara qui\xE9n es?" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: "m-to", value: to, onChange: (e) => setTo(e.target.value), className: "field", placeholder: "Nombre del contacto (ej.: Mar\xEDa)" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "m-body", className: "font-extrabold text-[#49336D] block mb-1", children: "Tu mensaje" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", { id: "m-body", value: body, onChange: (e) => setBody(e.target.value), rows: 4, className: "field", placeholder: "Dicta con el micr\xF3fono o escribe aqu\xED tu mensaje\u2026", "aria-describedby": "m-hint" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { id: "m-hint", className: "text-sm font-semibold text-[#7655A6] mt-1", children: dictating ? `Escuchando\u2026 ${interim}` : `${body.length} caracteres. Esc\xFAchalo antes de enviarlo.` })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "grid grid-cols-2 gap-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: dictate, className: `tap rounded-[20px] font-black text-white shadow ${dictating ? "bg-[#55BDB2] animate-pulse" : "bg-[#49336D]"}`, "aria-label": "Dictar el mensaje con tu voz", children: dictating ? "\u{1F534} Escuchando\u2026" : "\u{1F399}\uFE0F Dictar mensaje" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => body.trim() && say(`Tu mensaje para ${to || "tu contacto"} dice: ${body}`), disabled: !body.trim(), className: "btn-teal tap disabled:opacity-50", "aria-label": "Escuchar el mensaje en voz alta", children: "\u{1F50A} Escuchar mensaje" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: async () => {
            var _a;
            await ((_a = navigator.clipboard) == null ? void 0 : _a.writeText(body).catch(() => {
            }));
            say("Mensaje copiado al portapapeles.");
          }, disabled: !body.trim(), className: "chip tap bg-[#EDE4F8] text-[#49336D] disabled:opacity-50", "aria-label": "Copiar el mensaje", children: "\u{1F4CB} Copiar" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => {
            setBody("");
            setSent("");
          }, className: "chip tap bg-white text-red-700 border-2 border-[#DCCCF5] disabled:opacity-50", "aria-label": "Borrar el mensaje", children: "\u{1F5D1}\uFE0F Borrar" })
        ] }),
        !confirming ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", disabled: !body.trim(), onClick: () => {
          setConfirming(true);
          say(`\xBFQuieres que env\xEDe este mensaje? Dice: ${body}`);
        }, className: "btn-primary tap w-full py-3.5 text-lg disabled:opacity-50", "aria-label": "Revisar y confirmar el env\xEDo del mensaje", children: "Enviar mensaje\u2026" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "rounded-[22px] bg-[#49336D] text-white p-4", role: "alertdialog", "aria-label": "Confirmar env\xEDo del mensaje", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-black text-lg", children: "\xBFQuieres que env\xEDe este mensaje?" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "mt-1 text-white/90", children: [
            "\u201C",
            body,
            "\u201D",
            to ? ` \u2014 para ${to}` : ""
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex gap-2 mt-3", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => void doSend(), className: "btn-teal tap px-5 flex-1", "aria-label": "S\xED, enviar el mensaje ahora", children: "S\xED, enviar" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => {
              setConfirming(false);
              say("Env\xEDo cancelado. Tu mensaje sigue aqu\xED por si quieres editarlo.");
            }, className: "chip tap px-5 bg-white text-[#49336D]", "aria-label": "No, cancelar el env\xEDo", children: "No, cancelar" })
          ] })
        ] }),
        sent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "rounded-2xl bg-[#E6F7F4] border-2 border-[#BCE9E4] px-4 py-3 font-bold text-[#205E57]", role: "status", children: sent }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-sm font-semibold text-[#7655A6]", children: "El env\xEDo usa el men\xFA nativo de tu tel\xE9fono: WhatsApp, SMS, correo u otras apps. Tambi\xE9n puedes hablarme: pulsa el micr\xF3fono del panel principal y dicta tu mensaje aqu\xED." }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: listen, className: "chip tap px-4 bg-[#EDE4F8] text-[#49336D]", "aria-label": "Hablar con TE ESCUCHO para dictar", children: "\u{1F399}\uFE0F Hablar con TE ESCUCHO" })
      ] })
    ] });
  }
  function LearnView({ settings, say, stopAll }) {
    const [current, setCurrent] = (0, import_react.useState)(null);
    const [cat, setCat] = (0, import_react.useState)("Todo");
    const cats = ["Todo", ...Array.from(new Set(LEARNING.map((l) => l.category)))];
    const list = LEARNING.filter((l) => cat === "Todo" || l.category === cat);
    const play = (id) => {
      const item = LEARNING.find((l) => l.id === id);
      setCurrent(id);
      playSound("open", settings);
      say(`${item.title}. ${item.text}`);
    };
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { "aria-labelledby": "learn-title", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { id: "learn-title", className: "text-white font-black text-2xl px-1", children: "Aprender y escuchar" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[#DCCCF5] font-semibold px-1 mb-3", children: "Audiolibros, textos educativos y consejos narrados. Pulsa reproducir y escucha conmigo." }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex flex-wrap gap-2 mb-3", role: "group", "aria-label": "Filtrar por categor\xEDa", children: cats.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => setCat(c), "aria-pressed": cat === c, className: `chip tap px-4 ${cat === c ? "bg-[#55BDB2] text-white" : "bg-white/90 text-[#49336D]"}`, children: c }, c)) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "space-y-3", children: list.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", { className: "glass rounded-[24px] p-4 card-in", style: { animationDelay: `${i * 0.07}s` }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "text-xs font-black tracking-wide text-[#55BDB2]", children: [
          l.category.toUpperCase(),
          " \xB7 ",
          l.minutes,
          " MIN DE ESCUCHA"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "font-black text-[#49336D] text-lg leading-snug mt-0.5", children: l.title }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[15px] mt-1 line-clamp-3", children: l.text }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex flex-wrap gap-2 mt-3", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => play(l.id), className: "btn-primary tap px-4 py-2.5", "aria-label": `Reproducir: ${l.title}`, children: current === l.id ? "\u{1F50A} Reproduciendo\u2026" : "\u25B6 Reproducir" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => play(l.id), className: "chip tap px-4 bg-[#EDE4F8] text-[#49336D]", "aria-label": `Repetir desde el principio: ${l.title}`, children: "\u{1F501} Repetir" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => {
            stopAll();
            setCurrent(null);
          }, className: "chip tap px-4 bg-white text-[#49336D] border-2 border-[#DCCCF5]", "aria-label": "Pausar la reproducci\xF3n", children: "\u23F8 Pausar" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => say(l.text.slice(0, 220) + "\u2026"), className: "chip tap px-4 bg-[#BCE9E4] text-[#205E57]", "aria-label": `Escuchar resumen de: ${l.title}`, children: "Resumen" })
        ] })
      ] }, l.id)) })
    ] });
  }
  function HistoryView({ history, setHistory, settings, say, stopAll, apiPost, onClearChats }) {
    const [filter, setFilter] = (0, import_react.useState)("Todo");
    const kinds = ["Todo", ...Array.from(new Set(history.map((h) => h.kind)))];
    const list = history.filter((h) => filter === "Todo" || h.kind === filter);
    const remove = async (h) => {
      await apiPost({ action: "deleteHistory", id: h.id });
      setHistory((hs) => hs.filter((x) => x.id !== h.id));
      say(`He eliminado ${h.title} del historial.`);
    };
    const clearAll = async () => {
      await apiPost({ action: "clearHistory" });
      setHistory([]);
      say("Historial eliminado. Tu espacio est\xE1 limpio.");
      playSound("success", settings);
    };
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { "aria-labelledby": "hist-title", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { id: "hist-title", className: "text-white font-black text-2xl px-1", children: "Historial" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[#DCCCF5] font-semibold px-1 mb-3", children: "Tus conversaciones, textos le\xEDdos y objetos reconocidos. Puedes escucharlos de nuevo o eliminarlos cuando quieras." }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex flex-wrap gap-2 mb-3", role: "group", "aria-label": "Filtrar historial", children: kinds.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => setFilter(k), "aria-pressed": filter === k, className: `chip tap px-4 ${filter === k ? "bg-[#55BDB2] text-white" : "bg-white/90 text-[#49336D]"}`, children: k }, k)) }),
      list.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[26px] p-6 text-center", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-4xl", "aria-hidden": true, children: "\u{1F558}" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-black text-[#49336D] mt-2", children: "Todav\xEDa no hay registros aqu\xED." }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-semibold text-[#7655A6]", children: "Cuando leas un texto o reconozcas un objeto, quedar\xE1 guardado para escucharlo de nuevo." })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { className: "space-y-3", children: list.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { className: "glass rounded-[22px] p-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "text-xs font-black text-[#55BDB2]", children: [
          h.kind.toUpperCase(),
          h.createdAt ? ` \xB7 ${new Date(h.createdAt).toLocaleString("es-ES")}` : ""
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-black text-[#49336D] mt-0.5", children: h.title }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[15px] mt-1 line-clamp-3", children: h.content }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex flex-wrap gap-2 mt-2", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => say(`${h.title}. ${h.content}`), className: "chip tap px-4 bg-[#49336D] text-white", "aria-label": `Escuchar de nuevo: ${h.title}`, children: "\u{1F50A} Escuchar" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => void remove(h), className: "chip tap px-4 bg-white text-red-700 border-2 border-[#DCCCF5]", "aria-label": `Eliminar del historial: ${h.title}`, children: "\u{1F5D1}\uFE0F Eliminar" })
        ] })
      ] }, h.id)) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex flex-wrap gap-2 mt-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => void clearAll(), disabled: !history.length, className: "chip tap px-4 bg-[#FDF0E2] text-[#8A4B12] border-2 border-[#F2C894] disabled:opacity-50", "aria-label": "Borrar todo el historial", children: "\u{1F5D1}\uFE0F Borrar todo el historial" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: async () => {
          await onClearChats();
          say("Conversaciones anteriores eliminadas.");
        }, className: "chip tap px-4 bg-white/90 text-[#49336D]", "aria-label": "Borrar las conversaciones guardadas", children: "Borrar conversaciones" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => stopAll(), className: "chip tap px-4 bg-white/90 text-[#49336D]", "aria-label": "Detener la voz", children: "\u23F9 Detener voz" })
      ] })
    ] });
  }
  function HelpView({ settings, say, onGo }) {
    const items = [
      ["chat", "\u{1F4AC} Conversar", "Habla con naturalidad: pregunto, explico y confirmo. Di detente, repite o ay\xFAdame en cualquier momento."],
      ["read", "\u{1F4C4} Leer textos", "Fotograf\xEDa un documento con buena luz y esc\xFAchalo le\xEDdo, por p\xE1rrafos si quieres."],
      ["objects", "\u{1F441}\uFE0F Reconocer objetos", "Apunta la c\xE1mara y te describo lo que detecto, con honestidad sobre lo incierto."],
      ["colors", "\u{1F3A8} Colores", "Te digo el color predominante y las combinaciones de prendas y objetos."],
      ["home-space", "\u{1F3E0} Mi espacio seguro", "Registra tu casa habitaci\xF3n por habitaci\xF3n y pide: ll\xE9vame a la cocina, o ay\xFAdame a salir."],
      ["navigate", "\u{1F9ED} Orientaci\xF3n exterior", "Tu ubicaci\xF3n, lugares cercanos, distancias y regreso a casa con voz."],
      ["messages", "\u2709\uFE0F Mensajes", "Dicta, escucha y confirma. Nada se env\xEDa sin tu s\xED."],
      ["learn", "\u{1F3A7} Aprender", "Audiolibros y consejos narrados para tu autonom\xEDa."],
      ["settings", "\u2699\uFE0F Ajustes", "Mi voz, velocidad, texto, contraste, sonidos, vibraciones y privacidad."]
    ];
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { "aria-labelledby": "help-title", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { id: "help-title", className: "text-white font-black text-2xl px-1", children: "Ayuda" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[#DCCCF5] font-semibold px-1 mb-3", children: "Estoy contigo. Esto es lo que puedo hacer hoy, explicado con calma." }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => say("Puedes decirme: quiero leer una carta; qu\xE9 tengo delante; ll\xE9vame a la cocina; quiero salir de casa; quiero volver a casa; d\xF3nde estoy; quiero dictar un mensaje; o simplemente ay\xFAdame. Te responder\xE9 preguntando lo que falte y confirmando antes de actuar."), className: "btn-primary tap w-full py-3.5 mb-3", "aria-label": "Escuchar ejemplos de lo que puedes decirme", children: "\u{1F50A} Escuchar ejemplos de voz" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "space-y-3", children: items.map(([v, t, d]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[22px] p-4 flex items-center gap-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex-1", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-black text-[#49336D]", children: t }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[15px] font-semibold", children: d })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => onGo(v), className: "chip tap px-4 bg-[#49336D] text-white shrink-0", "aria-label": `Ir a ${t}`, children: "Ir" })
      ] }, v)) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "text-white/80 text-sm font-semibold mt-3 px-1", children: [
        "Modo actual: ",
        settings.mode,
        ". C\xE1mbialo en Ajustes o dime: modo guiado, modo independiente o modo experto."
      ] })
    ] });
  }
  function SettingsView({ settings, updateSettings, say, stopAll, onBack, hasSession, contacts, setContacts, apiPost, listen }) {
    const [cName, setCName] = (0, import_react.useState)("");
    const [cPhone, setCPhone] = (0, import_react.useState)("");
    const [permMsg, setPermMsg] = (0, import_react.useState)("");
    const [voices, setVoices] = (0, import_react.useState)([]);
    (0, import_react.useEffect)(() => {
      if (!("speechSynthesis" in window)) return;
      const load = () => setVoices(window.speechSynthesis.getVoices().filter((v) => {
        var _a;
        return (_a = v.lang) == null ? void 0 : _a.toLowerCase().startsWith("es");
      }));
      load();
      window.speechSynthesis.onvoiceschanged = load;
      return () => {
        window.speechSynthesis.onvoiceschanged = null;
      };
    }, []);
    const askPerm = async (kind) => {
      setPermMsg("");
      try {
        if (kind === "mic") {
          const s = await navigator.mediaDevices.getUserMedia({ audio: true });
          s.getTracks().forEach((t) => t.stop());
          setPermMsg("\u2705 Micr\xF3fono permitido. Ya puedes hablar conmigo.");
          say("Micr\xF3fono permitido. Pulsa el orbe y h\xE1blame cuando quieras.");
        }
        if (kind === "camera") {
          const s = await navigator.mediaDevices.getUserMedia({ video: true });
          s.getTracks().forEach((t) => t.stop());
          setPermMsg("\u2705 C\xE1mara permitida. Solo se activar\xE1 cuando captures una foto.");
          say("C\xE1mara permitida.");
        }
        if (kind === "location") {
          navigator.geolocation.getCurrentPosition(() => {
            setPermMsg("\u2705 Ubicaci\xF3n permitida.");
            say("Ubicaci\xF3n permitida. Te oriento en la calle cuando lo necesites.");
          }, () => setPermMsg("\u274C La ubicaci\xF3n no se concedi\xF3. Act\xEDvala en los ajustes del navegador o del tel\xE9fono."), { timeout: 8e3 });
        }
      } catch (e) {
        setPermMsg("\u274C No se concedi\xF3 el permiso. Revisa los ajustes del navegador o del tel\xE9fono.");
        say("No se concedi\xF3 el permiso. Puedes revisarlo en los ajustes de tu tel\xE9fono.");
      }
    };
    const toggle = (key, label) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "button",
      {
        type: "button",
        "aria-pressed": Boolean(settings[key]),
        onClick: () => {
          const v = !settings[key];
          updateSettings({ [key]: v });
          say(`${label} ${v ? "activado" : "desactivado"}.`);
        },
        className: `chip tap px-4 ${settings[key] ? "bg-[#55BDB2] text-white" : "bg-[#EDE4F8] text-[#49336D]"}`,
        "aria-label": `${label}: ${settings[key] ? "activado" : "desactivado"}. Pulsa para cambiar`,
        children: [
          label,
          ": ",
          settings[key] ? "S\xED" : "No"
        ]
      }
    );
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { "aria-labelledby": "set-title", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex items-center gap-2 mb-3", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { id: "set-title", className: "text-white font-black text-2xl px-1 flex-1", children: "Ajustes y accesibilidad" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: onBack, className: "chip tap px-4 bg-white text-[#49336D] shadow", "aria-label": hasSession ? "Volver al inicio" : "Volver a la bienvenida", children: hasSession ? "\u2302 Inicio" : "\u2190 Bienvenida" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[#DCCCF5] font-semibold px-1 mb-3", children: "Todo se guarda autom\xE1ticamente en este dispositivo y en tu cuenta si iniciaste sesi\xF3n. Tambi\xE9n puedes ped\xEDrmelo por voz: \u201Chabla m\xE1s despacio\u201D, \u201Cletra m\xE1s grande\u201D, \u201Cmodo experto\u201D\u2026" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "glass rounded-[26px] p-4 space-y-4", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "font-black text-[#49336D] text-lg", children: "\u{1F399}\uFE0F Mi voz" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex flex-wrap gap-2 mt-2", role: "group", "aria-label": "Tipo de voz", children: ["femenina", "masculina"].map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "button",
            {
              type: "button",
              "aria-pressed": settings.voiceGender === g,
              onClick: () => updateSettings({ voiceGender: g }, `Voz ${g} seleccionada.`),
              className: `chip tap px-4 capitalize ${settings.voiceGender === g ? "bg-[#49336D] text-white" : "bg-[#EDE4F8] text-[#49336D]"}`,
              "aria-label": `Usar voz ${g}`,
              children: [
                "Voz ",
                g
              ]
            },
            g
          )) }),
          voices.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "mt-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "voice-pick", className: "font-bold text-sm", children: "Voz del sistema (si est\xE1 disponible)" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", { id: "voice-pick", className: "field mt-1", "aria-label": "Elegir la voz del sistema", defaultValue: "", onChange: (e) => {
              if (e.target.value) say(`Prueba de voz: ${e.target.value}`);
            }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "", children: "Autom\xE1tica en espa\xF1ol" }),
              voices.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: v.name, children: v.name }, v.name))
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { htmlFor: "rate", className: "font-extrabold text-[#49336D] block mt-3", children: [
            "Velocidad al hablar: ",
            settings.rate.toFixed(2),
            "\xD7"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: "rate", type: "range", min: 0.6, max: 1.6, step: 0.05, value: settings.rate, onChange: (e) => updateSettings({ rate: Number(e.target.value) }), className: "w-full accent-[#7655A6] h-10", "aria-label": "Velocidad de la voz del asistente" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { htmlFor: "vol", className: "font-extrabold text-[#49336D] block mt-1", children: [
            "Volumen de mi voz: ",
            Math.round(settings.volume * 100),
            "%"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: "vol", type: "range", min: 0, max: 1, step: 0.05, value: settings.volume, onChange: (e) => updateSettings({ volume: Number(e.target.value) }), className: "w-full accent-[#7655A6] h-10", "aria-label": "Volumen de la voz del asistente" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "lang", className: "font-extrabold text-[#49336D] block mt-1 mb-1", children: "Idioma" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", { id: "lang", value: settings.lang, onChange: (e) => updateSettings({ lang: e.target.value }, "Idioma cambiado."), className: "field", "aria-label": "Idioma de la voz", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "es-ES", children: "Espa\xF1ol (Espa\xF1a)" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "es-MX", children: "Espa\xF1ol (M\xE9xico)" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "es-419", children: "Espa\xF1ol (Latinoam\xE9rica)" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "en-US", children: "English (US)" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex flex-wrap gap-2 mt-3", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => say("Hola, soy TE ESCUCHO. As\xED suena mi voz con tus ajustes actuales. Tu mundo, sin l\xEDmites."), className: "btn-primary tap px-4 py-2.5", "aria-label": "Escuchar una prueba de mi voz", children: "\u{1F50A} Probar mi voz" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => {
              stopAll();
            }, className: "chip tap px-4 bg-[#EDE4F8] text-[#49336D]", "aria-label": "Detener la voz", children: "\u23F9 Detener" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: listen, className: "chip tap px-4 bg-[#BCE9E4] text-[#205E57]", "aria-label": "Probar el micr\xF3fono habl\xE1ndome", children: "\u{1F399}\uFE0F Probar micr\xF3fono" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "font-black text-[#49336D] text-lg", children: "\u{1F9ED} Modo de uso" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "grid grid-cols-3 gap-2 mt-2", role: "group", "aria-label": "Modo de uso de la aplicaci\xF3n", children: [["guiado", "Guiado", "Te explico cada paso"], ["independiente", "Independiente", "Menos explicaciones"], ["experto", "Experto", "Respuestas breves"]].map(([m, t, d]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "button",
            {
              type: "button",
              "aria-pressed": settings.mode === m,
              onClick: () => {
                updateSettings({ mode: m });
                say(`Modo ${t} activado. ${d}.`);
              },
              className: `tap rounded-[18px] p-3 ${settings.mode === m ? "bg-[#49336D] text-white" : "bg-[#EDE4F8] text-[#49336D]"}`,
              "aria-label": `Modo ${t}: ${d}`,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "block font-black text-sm", children: t }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "block text-xs font-semibold opacity-85", children: d })
              ]
            },
            m
          )) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "font-black text-[#49336D] text-lg", children: "\u{1F441}\uFE0F Visi\xF3n y lectura" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "tsize", className: "font-extrabold text-[#49336D] block mt-2", children: "Tama\xF1o del texto" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: "tsize", type: "range", min: 1, max: 4, step: 1, value: settings.textSize, onChange: (e) => updateSettings({ textSize: Number(e.target.value) }), className: "w-full accent-[#7655A6] h-10", "aria-label": "Tama\xF1o del texto en la pantalla" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "font-bold text-sm", "aria-live": "polite", children: [
            "Tama\xF1o actual: ",
            ["", "Normal", "Grande", "Muy grande", "Enorme"][settings.textSize],
            ". As\xED se ve el texto."
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-extrabold text-[#49336D] mt-3 mb-1", children: "Contraste" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex flex-wrap gap-2", role: "group", "aria-label": "Tema de contraste", children: [["normal", "Normal (morado y crema)"], ["hc-claro", "Alto contraste claro"], ["hc-oscuro", "Alto contraste oscuro"]].map(([c, t]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "button",
            {
              type: "button",
              "aria-pressed": settings.contrast === c,
              onClick: () => updateSettings({ contrast: c }, `Tema ${t} activado.`),
              className: `chip tap px-4 ${settings.contrast === c ? "bg-[#49336D] text-white" : "bg-[#EDE4F8] text-[#49336D]"}`,
              "aria-label": `Tema de contraste: ${t}`,
              children: t
            },
            c
          )) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex flex-wrap gap-2 mt-3", children: [
            toggle("readButtons", "Leer botones al tocar"),
            toggle("reduceMotion", "Reducir movimiento")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-sm font-semibold text-[#7655A6] mt-1", children: "Con \u201Creducir movimiento\u201D las animaciones complejas se sustituyen por transiciones simples, tambi\xE9n si tu tel\xE9fono lo pide." })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "font-black text-[#49336D] text-lg", children: "\u{1F50A} Sonidos y vibraci\xF3n" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex flex-wrap gap-2 mt-2", children: [
            toggle("soundOn", "Sonidos de la interfaz"),
            toggle("vibration", "Vibraciones")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { htmlFor: "svol", className: "font-extrabold text-[#49336D] block mt-3", children: [
            "Volumen de sonidos: ",
            Math.round(settings.soundVolume * 100),
            "%"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: "svol", type: "range", min: 0, max: 1, step: 0.1, value: settings.soundVolume, onChange: (e) => updateSettings({ soundVolume: Number(e.target.value) }), className: "w-full accent-[#7655A6] h-10", "aria-label": "Volumen de los sonidos de interfaz" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-sm font-semibold text-[#7655A6]", children: "Cada estado tiene su sonido: abrir, escuchar, confirmar, alerta y \xE9xito. Las vibraciones distinguen confirmaci\xF3n, error y obst\xE1culo." })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "font-black text-[#49336D] text-lg", children: "\u{1F399}\uFE0F Conversaci\xF3n" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex flex-wrap gap-2 mt-2", children: [
            toggle("continuous", "Escucha continua"),
            toggle("repeat", "Repetir confirmaciones")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-sm font-semibold text-[#7655A6] mt-1", children: "La escucha continua est\xE1 apagada por defecto, por tu privacidad. Al activarla, tras cada respuesta te escuchar\xE9 de nuevo. Di \u201Cdetente\u201D para parar en cualquier momento." })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "font-black text-[#49336D] text-lg", children: "\u{1F510} Permisos y privacidad" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex flex-wrap gap-2 mt-2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => void askPerm("mic"), className: "chip tap px-4 bg-[#BCE9E4] text-[#205E57]", "aria-label": "Permitir el uso del micr\xF3fono", children: "\u{1F399}\uFE0F Micr\xF3fono" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => void askPerm("camera"), className: "chip tap px-4 bg-[#BCE9E4] text-[#205E57]", "aria-label": "Permitir el uso de la c\xE1mara", children: "\u{1F4F7} C\xE1mara" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => void askPerm("location"), className: "chip tap px-4 bg-[#BCE9E4] text-[#205E57]", "aria-label": "Permitir el uso de la ubicaci\xF3n", children: "\u{1F4CD} Ubicaci\xF3n" })
          ] }),
          permMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "font-bold mt-2", role: "status", children: permMsg }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { className: "list-disc pl-5 mt-2 text-[15px] space-y-1 font-semibold", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "El micr\xF3fono solo escucha cuando pulsas el orbe o activas la conversaci\xF3n continua." }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "La c\xE1mara solo captura cuando t\xFA pulsas Capturar. No se guardan im\xE1genes del hogar sin tu autorizaci\xF3n." }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "La ubicaci\xF3n solo se activa en Orientaci\xF3n exterior y puedes detenerla cuando quieras." }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Funciones locales (conversaci\xF3n b\xE1sica, colores, mapa del hogar) funcionan sin internet. El OCR y la IA avanzada pueden necesitar conexi\xF3n; te aviso antes." }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Puedes borrar tu historial y tus conversaciones desde el Historial." })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "font-black text-[#49336D] text-lg", children: "\u{1F198} Contacto de emergencia" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { className: "space-y-1 mt-1 font-semibold", children: [
            contacts.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { className: "flex items-center gap-2 bg-[#FFF7EE] border-2 border-[#F2C894] rounded-2xl px-3 py-2", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "flex-1", children: [
                c.name,
                " \xB7 ",
                c.phone
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: async () => {
                await apiPost({ action: "deleteContact", id: c.id });
                setContacts((cs) => cs.filter((x) => x.id !== c.id));
              }, className: "chip tap px-3 bg-white text-red-700", "aria-label": `Eliminar contacto ${c.name}`, children: "\u2715" })
            ] }, c.id)),
            contacts.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { className: "text-[#7655A6]", children: "Sin contacto guardado. A\xF1ade uno para la ayuda r\xE1pida." })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", { onSubmit: async (e) => {
            e.preventDefault();
            if (!cName || !cPhone) return;
            await apiPost({ action: "addContact", name: cName, phone: cPhone, relation: "Emergencia" });
            setContacts((cs) => [...cs, { id: Date.now(), name: cName, phone: cPhone, relation: "Emergencia" }]);
            say("Contacto de emergencia guardado.");
            setCName("");
            setCPhone("");
          }, className: "flex gap-2 mt-2 flex-wrap", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "scn", className: "sr-only", children: "Nombre del contacto de emergencia" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: "scn", value: cName, onChange: (e) => setCName(e.target.value), placeholder: "Nombre", className: "field flex-1 min-w-[130px]", required: true }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: "scp", className: "sr-only", children: "Tel\xE9fono del contacto de emergencia" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: "scp", value: cPhone, onChange: (e) => setCPhone(e.target.value), placeholder: "Tel\xE9fono", type: "tel", className: "field flex-1 min-w-[130px]", required: true }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "submit", className: "btn-primary tap px-4", "aria-label": "Guardar contacto de emergencia", children: "Guardar" })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "font-black text-[#49336D] text-lg", children: "\u{1F916} Inteligencia artificial y Cordova" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[15px] font-semibold mt-1", children: "El cerebro conversacional local funciona sin internet. Si se configura una clave de IA en el servidor (nunca en la app), las respuestas se enriquecen autom\xE1ticamente. Para Android con Apache Cordova, esta misma interfaz se empaqueta con los plugins de voz, c\xE1mara, GPS y vibraci\xF3n documentados en la gu\xEDa del proyecto (config.xml incluido)." }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: () => say("Uso mi cerebro local sin conexi\xF3n para conversar, leer textos con OCR en el dispositivo, identificar colores, recordar tu mapa del hogar y orientarte con GPS. La IA avanzada del servidor es opcional y siempre se te avisar\xE1."), className: "chip tap px-4 bg-[#EDE4F8] text-[#49336D] mt-2", "aria-label": "Escuchar c\xF3mo funciona la inteligencia artificial en TE ESCUCHO", children: "\u{1F50A} Escuchar c\xF3mo funciona" })
        ] })
      ] })
    ] });
  }

  // ../web-next/src/app/main.tsx
  var import_client = __toESM(require_client());
  var import_jsx_runtime2 = __toESM(require_jsx_runtime());
  (0, import_client.createRoot)(document.getElementById("root")).render(/* @__PURE__ */ (0, import_jsx_runtime2.jsx)(HomePage, {}));
})();
