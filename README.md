# TE ESCUCHO — Tu mundo, sin límites

Aplicación móvil inteligente de asistencia, orientación y acompañamiento por voz para personas ciegas y con discapacidad visual. **Escucha, comprende, pregunta, explica, confirma y acompaña** — no es un simple lanzador de comandos.

## Qué incluye esta entrega

### Experiencia y diseño premium
- Identidad morado/lavanda/turquesa/crema (`#49336D`, `#7655A6`, `#DCCCF5`, `#EDE4F8`, `#55BDB2`, `#BCE9E4`, `#FFF7EE`, `#35313D`), glassmorphism, fondo vivo con partículas.
- Logotipo original (oído + ondas de sonido) en bienvenida, cabecera y accesos, con animación de entrada por trazos.
- **Orbe central reactivo al audio real** (AnalyserNode del micrófono): reposo (respira), escuchando (se expande con tu volumen), pensando (brillo), hablando (pulsa) y alerta (cambia y vibra).
- Diseño sonoro propio con WebAudio (abrir, escuchar, pensar, confirmar, alerta, éxito, volver) y vibraciones diferenciadas (confirmación, éxito, alerta, obstáculo). Todo regulable en Ajustes.
- Alto contraste claro y oscuro conservando la identidad, tamaño de texto x4, `prefers-reduced-motion` y modo “reducir movimiento”.

### Asistente conversacional (la función principal)
- Saludo hablado al entrar, conversación natural con **memoria de contexto**, preguntas de seguimiento (“¿La carta está impresa en papel o en tu celular?”), clarificaciones cuando no entiende, repetición con calma.
- Interrupción por voz: *detente, silencio, espera, repite, ayúdame*. Modo de conversación continua opcional (apagado por defecto, por privacidad).
- Anuncia qué pantalla está abierta y qué botón pulsaste; confirma antes de acciones importantes (enviar mensajes, guardar el hogar) y permite cancelar.
- Voz femenina/masculina, velocidad, volumen e idioma configurables (también por voz: “habla más despacio”, “letra más grande”, “modo experto”…).
- Modos **guiado / independiente / experto**. Cerebro local sin internet + backend de IA opcional (`/api/chat`): si el servidor tiene `OPENAI_API_KEY`, las respuestas se enriquecen; la clave nunca está en la app.

### Módulos funcionales (sin botones decorativos)
| Módulo | Función real |
|---|---|
| **Leer textos** | Cámara/galería → **OCR real con Tesseract.js (spa+eng)** en el dispositivo → lectura en voz alta, pausa/continuar/repetir, velocidad, lectura por párrafos anterior/siguiente, edición y guardado en historial. Si la foto no es clara, lo dice y pide otra. |
| **Reconocer objetos** | Cámara → análisis de imagen (colores por zonas, luz) con descripción hablada **sin inventar**: comunica incertidumbre y deja confirmar qué objeto cree el usuario. Integración IA visual documentada para el backend. |
| **Colores** | Paleta dominante con nombres en español, porcentajes, zonas (izquierda/centro/derecha) y combinaciones; cada color se puede escuchar. |
| **Mi espacio seguro** | Mapa del hogar: registrar habitaciones (nombre, tipo, referencias, muebles, entrada principal), conexiones entre ellas, **grafo visual + rutas habladas con búsqueda de caminos** (“llévame a la cocina”), “Ayúdame a salir” hasta la puerta principal, exploración con cámara, contactos de emergencia. Avisos de seguridad: nunca afirma que un camino está libre sin evidencia. |
| **Orientación exterior** | GPS en vivo (`watchPosition`) con precisión, distancia a casa guardada, lugares cercanos (Maps), búsqueda de lugares, compartir ubicación, destinos guardados, “quiero regresar a casa” y “¿cuánto falta?”. Con límites honestos del GPS. |
| **Mensajes** | Dictar por voz o escribir, escuchar antes de enviar, confirmación explícita, compartir con el menú nativo (WhatsApp/SMS/correo), copiar. |
| **Aprender** | Biblioteca narrada (primeros pasos, lectura con cámara, hogar, seguridad, audiolibro, privacidad) con reproducir/pausar/repetir/resumen y filtros por categoría. |
| **Historial** | Conversaciones, textos leídos, objetos, colores, exploraciones y mensajes; escuchar de nuevo, filtrar, eliminar y borrar todo. |
| **Ajustes** | Voz, idioma, velocidad, volumen, modo, contraste, texto, sonidos, vibración, escucha continua, permisos (micrófono/cámara/ubicación), emergencia, privacidad. |
| **Acceso** | Crear cuenta, iniciar sesión, recuperar contraseña y **continuar como invitado** (sin registro obligatorio). Dictado por voz en los formularios. |

### Datos y backend
PostgreSQL (Drizzle): usuarios, ajustes, habitaciones y conexiones del hogar, historial, destinos, contactos de emergencia y mensajes de chat, por propietario (cuenta o invitado). Sin conexión, todo se guarda en el dispositivo y la app sigue funcionando.

## Ejecutar y generar el APK (Apache Cordova)

Esta entrega web (Next.js) es la misma interfaz que se empaqueta en Android. Para Cordova:

```bash
# 1. Exportar la interfaz a www/ (o servirla por HTTPS y usarla como origen)
# 2. En la raíz del proyecto Cordova (ver config.xml):
npm install -g cordova
cordova platform add android
cordova plugin add cordova-plugin-camera cordova-plugin-geolocation \
  cordova-plugin-vibration cordova-plugin-speech-recognition \
  cordova-plugin-tts cordova-plugin-dialogs cordova-plugin-share \
  cordova-plugin-network-information
cordova build android        # APK en platforms/android/app/build/outputs/apk/debug/
cordova build android --release   # producción (firmar con tu keystore)
```

`config.xml` ya declara nombre, descripción, permisos (`RECORD_AUDIO`, `CAMERA`, `ACCESS_FINE_LOCATION`, vibración, internet) y plugins recomendados. En Android WebView la voz nativa (plugins `speech-recognition`/`tts`) complementa a la Web Speech API, cuya disponibilidad varía según el dispositivo.

> **Honestidad técnica:** el reconocimiento automático de objetos por IA y la navegación visual en tiempo real requieren un servicio de visión en el backend o un modelo en el dispositivo (p. ej. ML Kit / ARCore cuando el teléfono lo soporta). Esta versión describe con fiabilidad colores, luz y zonas, pide confirmación al usuario y nunca simula precisión espacial. Ninguna función de esta app sustituye el bastón blanco, el perro guía ni la formación en orientación y movilidad.

## Estructura de la carpeta
```
config.xml              Proyecto Apache Cordova / Android (apunta a www/)
www/                    Versión lista para abrir y empaquetar
  index.html            Página principal
  css/tailwind.css      Utilidades compiladas (generado)
  css/estilos.css       Sistema de diseño propio + accesibilidad
  js/config.js          Servidor (apiBase), OCR y redirección de /api
  js/vendor/react.min.js  React (librería)
  js/app.js             Toda la app: interfaz, voz, cerebro conversacional (generado)
  images/               Poner aquí bienvenida.jpg
web-next/               Proyecto fuente Next.js/TypeScript + backend PostgreSQL
  src/app/page.tsx      Interfaz completa
  src/lib/voice.ts      Voz (TTS/STT), sonido y vibración
  src/lib/brain.ts      Cerebro conversacional, rutas del hogar, biblioteca
  src/app/api/          Backend: chat (IA opcional), data, health
  src/db/schema.ts      Esquema PostgreSQL
herramientas/build-www.mjs   Regenera www/ desde web-next/ tras cambiar el código
```
Abre `www/index.html` en el navegador. Sin servidor la app guarda todo en el dispositivo; para usar el backend, pon su URL en `apiBase` de `www/js/config.js`. Si editas `web-next/src`, regenera con `node herramientas/build-www.mjs` (requiere `npm i esbuild tailwindcss react react-dom`).

## Pruebas recomendadas antes de producción
Probar con usuarios con discapacidad visual y especialistas en accesibilidad y orientación/movilidad: TalkBack, dictado en distintos navegadores/WebView, OCR con documentos reales, GPS en exteriores, brillo bajo, gama media y el modo “reducir movimiento”.
