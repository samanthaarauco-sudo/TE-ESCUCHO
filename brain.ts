/* TE ESCUCHO — Cerebro conversacional local (funciona sin internet).
   Comprende intenciones, mantiene contexto, pregunta y confirma.
   Si hay backend con IA configurado, la conversación se enriquece vía /api/chat. */

export type ViewKey =
  | "welcome" | "auth" | "home" | "chat" | "read" | "objects" | "colors"
  | "home-space" | "navigate" | "messages" | "learn" | "history" | "settings" | "help";

export interface BrainReply {
  text: string;
  action?: { view?: ViewKey; speakOptions?: string[]; confirm?: string; cmd?: string };
  mood?: "idle" | "alert" | "thinking";
}

export interface RoomLite { name: string; roomType: string; landmarks?: string | null; furniture?: string | null; isEntry?: number }

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

export function greeting(name?: string): string {
  const h = new Date().getHours();
  const part = h < 7 ? "Buenas noches" : h < 13 ? "Buenos días" : h < 21 ? "Buenas tardes" : "Buenas noches";
  const who = name ? `, ${name}` : "";
  return `¡Hola${who}! ${part}. Soy TE ESCUCHO y estoy aquí para acompañarte. Puedo leer textos, reconocer objetos y colores, ayudarte a moverte por tu casa y orientarte en la calle. ¿Qué te gustaría hacer hoy?`;
}

export function explainView(view: ViewKey): string {
  const map: Partial<Record<ViewKey, string>> = {
    read: "Has seleccionado Leer textos. Esta función permite fotografiar documentos con la cámara y escucharlos leídos en voz alta. ¿Quieres comenzar?",
    objects: "Has seleccionado Reconocer objetos. Voy a ayudarte a identificar lo que tienes delante con la cámara. ¿Deseas activar la cámara?",
    colors: "Has seleccionado Identificar colores. Apunta la cámara a una prenda u objeto y te diré su color predominante. ¿Empezamos?",
    "home-space": "Has seleccionado Mi espacio seguro. Aquí puedes registrar las habitaciones de tu casa, sus conexiones y puntos de referencia, y pedir indicaciones para moverte entre ellas. ¿Quieres explorar tu mapa?",
    navigate: "Has seleccionado Orientación exterior. Puedo decirte dónde estás, qué hay cerca y cómo regresar a casa. ¿Quieres que active tu ubicación?",
    messages: "Has seleccionado Mensajes. Puedes dictarme un mensaje con tu voz, escucharlo antes de enviarlo y decidir si lo envío. Nada se envía sin tu confirmación. ¿Qué mensaje quieres dictar?",
    learn: "Has seleccionado Aprender. Tengo audiolibros, textos educativos y consejos de tecnología listos para escuchar. ¿Qué te gustaría aprender hoy?",
    history: "Has seleccionado Historial. Aquí están tus conversaciones, textos leídos y objetos reconocidos. Puedes escucharlos de nuevo o eliminarlos cuando quieras.",
    settings: "Has seleccionado Ajustes. Puedes cambiar mi voz, la velocidad, el tamaño del texto, el contraste, los sonidos y las vibraciones. Dime qué quieres ajustar.",
    chat: "Has seleccionado Conversar. Estoy aquí para escucharte. Cuéntame qué necesitas.",
    help: "Has seleccionado Ayuda. Puedo explicarte cada función paso a paso. Prueba a decir: quiero leer una carta, llévame a la cocina, o qué tengo delante.",
  };
  return map[view] ?? "Estoy aquí para ayudarte. ¿Qué necesitas hacer?";
}

export function routeToHome(rooms: RoomLite[], connections: { fromRoom: string; toRoom: string }[], from: string, toRaw: string): string {
  const to = rooms.find((r) => norm(r.name).includes(norm(toRaw)) || norm(toRaw).includes(norm(r.name)));
  const targetName = to?.name ?? toRaw;
  if (!to) {
    return `Todavía no tengo registrada una habitación llamada ${toRaw} en el mapa de tu casa. Puedes registrarla en Mi espacio seguro y luego te guiaré hasta allí paso a paso. ¿Quieres que lo hagamos ahora?`;
  }
  const key = (a: string, b: string) => `${norm(a)}|${norm(b)}`;
  const adj = new Map<string, string[]>();
  const display = new Map<string, string>();
  rooms.forEach((r) => display.set(norm(r.name), r.name));
  connections.forEach((c) => {
    const a = norm(c.fromRoom), b = norm(c.toRoom);
    if (!adj.has(a)) adj.set(a, []); if (!adj.has(b)) adj.set(b, []);
    adj.get(a)!.push(b); adj.get(b)!.push(a);
  });
  const start = norm(from), goal = norm(targetName);
  if (start === goal) return `Ya estás en ${targetName}. ¿Necesitas algo más aquí?`;
  const prev = new Map<string, string | null>([[start, null]]);
  const q = [start];
  while (q.length) {
    const cur = q.shift()!;
    if (cur === goal) break;
    for (const n of adj.get(cur) ?? []) if (!prev.has(n)) { prev.set(n, cur); q.push(n); }
  }
  if (!prev.has(goal)) {
    const known = rooms.map((r) => r.name).join(", ");
    return `Estás en ${from}. Según el mapa registrado no hay una conexión directa guardada hacia ${targetName}. Las habitaciones registradas son: ${known}. Cuando te muevas, describe lo que hay a tu alrededor y te ayudaré a orientarte sin darte indicaciones inciertas.`;
  }
  const path: string[] = []; let cur: string | null = goal;
  while (cur) { path.unshift(display.get(cur) ?? cur); cur = prev.get(cur) ?? null; }
  const steps = path.slice(1).map((r, i) => `primero ${i === 0 ? "" : "después "}ve a ${r}`).join(", ");
  const first = path[1];
  const firstRoom = rooms.find((r) => norm(r.name) === norm(first));
  const ref = firstRoom?.landmarks ? ` Allí encontrarás como referencia: ${firstRoom.landmarks}.` : "";
  return `Estás en ${from}. Según el mapa de tu casa, para llegar a ${targetName} debes: ${steps}.${ref} Te acompañaré paso a paso. Antes de avanzar, comprueba el entorno con tu bastón o guía habitual. ¿Estás listo para dirigirte a ${first}?`;
}

export function exitRoute(rooms: RoomLite[], connections: { fromRoom: string; toRoom: string }[], from: string): string {
  const entry = rooms.find((r) => r.isEntry === 1) ?? rooms.find((r) => norm(r.name).includes("entrada") || norm(r.roomType).includes("entrada"));
  if (!entry) return "Para guiarte a la salida necesito saber cuál es tu puerta principal. Regístrala en Mi espacio seguro marcando la entrada principal, y te acompañaré hasta ella con indicaciones paso a paso. ¿Quieres registrarla ahora?";
  return routeToHome(rooms, connections, from, entry.name) + " Al llegar a la entrada, ¿quieres continuar con la orientación hacia la calle?";
}

export const LEARNING: { id: string; title: string; category: string; minutes: number; text: string }[] = [
  {
    id: "l1", title: "Primeros pasos con tu teléfono hablado", category: "Tecnología", minutes: 4,
    text: "Para usar tu teléfono con voz, activa primero el lector de pantalla en los ajustes de accesibilidad de Android. Después, cada botón que toques te dirá qué hace. En TE ESCUCHO no necesitas ver la pantalla: habla conmigo, escucha mis indicaciones y confirma siempre antes de cualquier acción importante. Si algo no se entiende, di repite y lo explicaré de otra forma, con más calma.",
  },
  {
    id: "l2", title: "Cómo leer una carta con la cámara", category: "Lectura", minutes: 3,
    text: "Coloca el documento sobre una superficie plana y estable. Aleja el teléfono unos treinta centímetros, apunta al centro del papel y mantén pulso firme. TE ESCUCHO detectará el texto y comenzará a leerlo en voz alta, párrafo a párrafo. Puedes pausar, repetir o pedir que lea más despacio en cualquier momento. Si la imagen no es clara, te lo diré honestamente y volveremos a intentarlo juntos.",
  },
  {
    id: "l3", title: "Organizar tu hogar con referencias", category: "Autonomía", minutes: 5,
    text: "Un buen mapa mental de tu casa se construye con referencias constantes. En cada habitación elige dos o tres puntos fijos: por ejemplo, la puerta, una mesa o una ventana. Al registrar tu hogar en TE ESCUCHO, nombra cada habitación y anota esas referencias. Así, cuando pidas indicaciones, te guiaré de referencia en referencia, sin prisas y sin afirmar nunca que un camino está libre si no puedo comprobarlo.",
  },
  {
    id: "l4", title: "Seguridad al salir de casa", category: "Orientación", minutes: 4,
    text: "TE ESCUCHO puede acompañarte con indicaciones habladas y decirte tu ubicación y distancias aproximadas, pero nunca sustituye a tu bastón blanco, a un perro guía ni a tu formación en orientación y movilidad. En cruces y zonas de tráfico, detente, escucha el entorno y usa tus habilidades habituales. La tecnología acompaña; tu criterio siempre manda.",
  },
  {
    id: "l5", title: "Cuento: El faro de voces", category: "Audiolibro", minutes: 6,
    text: "En un puerto pequeño, donde la niebla escondía las estrellas, vivía un farero que guiaba a los barcos con su voz. Cada noche encendía la luz y, desde lo alto, llamaba por su nombre a cada embarcación que regresaba. Aprendió que acompañar no es llevar de la mano, sino estar presente, escuchar con atención y hablar con calma justo cuando hace falta. Su faro nunca prometía mares sin olas; prometía compañía hasta llegar a puerto.",
  },
  {
    id: "l6", title: "Consejos para cuidar tu privacidad", category: "Privacidad", minutes: 3,
    text: "Tu voz y tus imágenes son tuyas. En TE ESCUCHO la escucha continua está apagada por defecto y solo se activa si tú lo decides. Antes de enviar una foto para su análisis, se te pedirá confirmación. Puedes borrar todo tu historial cuando quieras desde el apartado Historial, y revisar los permisos de cámara y micrófono en Ajustes. Si una función necesita internet, te lo diré claramente antes de usarla.",
  },
];

export function brainReply(raw: string, ctx: { rooms: RoomLite[]; connections: { fromRoom: string; toRoom: string }[]; currentRoom: string; userName?: string }): BrainReply {
  const t = norm(raw);
  const has = (...ws: string[]) => ws.some((w) => t.includes(norm(w)));

  if (!t) return { text: "Estoy aquí, escuchándote. ¿Qué necesitas hacer hoy?" };

  if (has("detente", "detener", "silencio", "cállate", "para ya", "espera un momento")) {
    return { text: "Entendido, me detengo. Estoy aquí en silencio. Cuando quieras continuar, háblame.", action: { cmd: "stop" } };
  }
  if (has("repite", "repetir", "no entendí", "otra vez")) {
    return { text: "Claro, lo repito con calma. Estoy aquí para acompañarte. Puedes pedirme que lea un texto, que reconozca lo que tienes delante, que te guíe por tu casa o que te oriente en la calle. ¿Por dónde empezamos?", action: { cmd: "repeat" } };
  }
  if (has("ayúdame", "ayuda", "no sé qué hacer", "estoy perdido")) {
    return { text: "No te preocupes, estoy contigo. Respira con calma. Puedo leer un documento, describir lo que hay delante de ti, guiarte a otra habitación de tu casa o decirte dónde estás en la calle. ¿Qué te gustaría hacer ahora?", action: { view: "help" } };
  }
  if (has("hola", "buenos días", "buenas tardes", "buenas noches") && t.length < 40) {
    return { text: greeting(ctx.userName) };
  }
  if (has("gracias")) return { text: "Es un placer acompañarte. Estoy aquí siempre que me necesites. ¿Necesitas algo más?" };
  if (has("adiós", "hasta luego", "me voy")) return { text: "Hasta pronto. Me quedo aquí, en silencio, por si me necesitas. Cuídate mucho." };

  // Lectura
  if (has("leer", "carta", "documento", "texto impreso", "escanea", "ocr")) {
    if (has("papel", "impreso", "fotograf")) return { text: "Perfecto. Vamos a usar la cámara. Te llevaré a Leer textos. Coloca el documento sobre una superficie plana, apunta al centro y pulsa Capturar. Yo leeré el resultado en voz alta. ¿Quieres comenzar?", action: { view: "read" } };
    return { text: "¡Claro! ¿La carta está impresa en papel o la tienes en tu celular?", action: { view: "read" } };
  }
  // Objetos
  if (has("qué tengo delante", "que objeto", "qué objeto", "reconocer", "identifica", "descríbeme", "que ves", "qué ves")) {
    return { text: "Voy a ayudarte a mirar. Te llevo a Reconocer objetos. Apunta la cámara hacia lo que quieres identificar, mantén el pulso firme y pulsa Analizar. Te describiré lo que detecte con honestidad, sin inventar nada. ¿Activamos la cámara?", action: { view: "objects" } };
  }
  // Colores
  if (has("color", "colores", "qué color", "combinación")) {
    return { text: "Claro. Te llevo a Identificar colores. Acerca la prenda u objeto a la cámara con buena luz y pulsa Analizar color. Te diré el color predominante y, si detecto varios tonos, te describiré la combinación. ¿Empezamos?", action: { view: "colors" } };
  }
  // Hogar: salir / llegar / ir a
  if (has("quiero salir", "salir de casa", "ayúdame a salir", "buscar la salida")) {
    return { text: exitRoute(ctx.rooms, ctx.connections, ctx.currentRoom), action: { view: "home-space" } };
  }
  const goMatch = raw.match(/(?:ir a|llévame a|llevarme a|quiero ir a|como llego a|cómo llego a|regresar a|volver a)\s+(?:mi |la |el |tu )?([a-záéíóúñ ]{2,30})/i);
  if (goMatch && !has("casa", "calle")) {
    const dest = goMatch[1].trim();
    return { text: routeToHome(ctx.rooms, ctx.connections, ctx.currentRoom, dest), action: { view: "home-space" } };
  }
  if (has("regresar a casa", "volver a casa", "quiero volver", "regreso a casa")) {
    return { text: "Vamos a regresar a casa. Te llevo a Orientación exterior: puedo decirte tu ubicación, la distancia aproximada y las indicaciones generales. Recuerda comprobar los cruces con tus habilidades habituales; el GPS es una guía, no una garantía. ¿Quieres que active tu ubicación?", action: { view: "navigate" } };
  }
  if (has("dónde estoy", "donde estoy", "mi ubicación", "que hay cerca", "qué hay cerca", "cuánto falta", "cuanto falta")) {
    return { text: "Te llevo a Orientación exterior para consultar tu ubicación GPS, los lugares cercanos y las distancias. Si el GPS no tiene buena señal, te lo diré claramente. ¿Quieres que lo active ahora?", action: { view: "navigate" } };
  }
  if (has("casa", "hogar", "habitación", "habitacion", "mi espacio", "mapa de mi", "cocina", "dormitorio", "baño", "sala")) {
    if (has("registrar", "guardar", "crear mapa", "añadir")) return { text: "Perfecto. Te llevo a Mi espacio seguro. Allí registra cada habitación con su nombre, sus referencias y cómo se conecta con las demás. Yo guardaré el mapa solo con tu confirmación. ¿Empezamos por la sala?", action: { view: "home-space" } };
    return { text: `Estás en ${ctx.currentRoom}. En Mi espacio seguro puedo guiarte entre habitaciones según tu mapa, por ejemplo: llévame a la cocina. También puedo ayudarte a salir de casa. ¿Qué necesitas?`, action: { view: "home-space" } };
  }
  // Mensajes
  if (has("mensaje", "escribir a", "dictar", "enviar un")) {
    return { text: "Claro. Te llevo a Mensajes. Dicta tu mensaje con el micrófono o escríbelo, escúchalo, y solo lo enviaremos cuando me digas explícitamente que sí. ¿Qué quieres decir?", action: { view: "messages" } };
  }
  // Aprender
  if (has("aprender", "audiolibro", "tutorial", "cuenta", "enseña", "escuchar un libro")) {
    return { text: "Tengo una biblioteca para ti: primeros pasos con el teléfono, cómo leer cartas con la cámara, organizar tu hogar, seguridad al salir y un audiolibro. Te llevo a Aprender. ¿Qué te gustaría escuchar?", action: { view: "learn" } };
  }
  // Historial / ajustes / hora
  if (has("historial", "qué he hecho", "que he hecho", "conversaciones anteriores")) return { text: "Te llevo al Historial. Allí están tus textos leídos, objetos reconocidos y conversaciones. Puedes escucharlos de nuevo o borrarlos. ¿Quieres verlo ahora?", action: { view: "history" } };
  if (has("ajuste", "configura", "configuración", "voz femenina", "voz masculina", "más despacio", "más rápido", "habla más", "letra más grande", "contraste", "vibra")) {
    return { text: "Claro, ajustemos a tu gusto. Te llevo a Ajustes, donde puedes cambiar mi voz, la velocidad, el tamaño del texto, el contraste, los sonidos y las vibraciones. También puedes pedírmelo por voz, por ejemplo: habla más despacio. ¿Qué quieres cambiar?", action: { view: "settings" } };
  }
  if (has("qué hora", "que hora")) {
    const now = new Date();
    const hh = now.getHours(), mm = String(now.getMinutes()).padStart(2, "0");
    return { text: `Son las ${hh}:${mm}. Que tengas un momento tranquilo. ¿En qué puedo ayudarte?` };
  }
  if (has("quién eres", "quien eres", "qué eres", "que eres")) {
    return { text: "Soy TE ESCUCHO, tu asistente personal. Escucho, comprendo, pregunto y acompaño: leo documentos, reconozco objetos y colores, recuerdo el mapa de tu casa y te oriento en la calle. No sustituyo a tu bastón ni a tu perro guía; te acompaño para que tengas más autonomía, con calma y con verdad." };
  }
  if (has("sí", "vale", "de acuerdo", "claro que sí") && t.length < 30) {
    return { text: "Perfecto. Avanzamos con calma. Cuéntame qué quieres hacer a continuación, o di ayuda si prefieres que te lea las opciones." };
  }
  if (has("no", "cancelar", "mejor no") && t.length < 30) {
    return { text: "Entendido, lo dejamos. No pasa nada. Estoy aquí para otra cosa cuando quieras." };
  }
  // Preguntas abiertas / fallback conclarificación
  if (t.includes("?") || has("qué es", "que es", "cómo", "como", "por qué", "donde", "cuándo")) {
    return { text: `Te escuché decir: ${raw}. Quiero responderte bien, pero esa pregunta necesita un dato que ahora mismo no tengo conectado, como una búsqueda externa. Mientras tanto puedo ayudarte ya con esto: leer un texto, reconocer un objeto o color, guiarte por tu casa, orientarte en la calle, dictar un mensaje o reproducir un audiolibro. ¿Cuál de estas cosas te vendría bien ahora?` };
  }
  return { text: `Te escuché: ${raw}. Gracias por contármelo. Para ayudarte mejor, ¿quieres que lo hagamos juntos paso a paso? Puedo leer un documento, describir lo que tienes delante, guiarte a otra habitación, orientarte fuera de casa o dictar un mensaje. Dime por dónde empezamos, o di ayuda para escuchar las opciones.` };
}

export const SUGGESTIONS = [
  "Quiero leer una carta",
  "¿Qué tengo delante?",
  "Llévame a la cocina",
  "Quiero salir de casa",
  "¿De qué color es esto?",
  "Quiero volver a casa",
  "¿Dónde estoy?",
  "Quiero dictar un mensaje",
  "Quiero escuchar un audiolibro",
  "Ayúdame",
];
