/**
 * Textos de la pestaña WhatsApp (specs 032 y 039). El inglés se declara con el tipo del español: si le falta o le
 * sobra una clave, no compila (FR-012). Inglés americano según specs/039-sitio-ingles/copy-en.md.
 */
const es = {
  notice: "Proyecto académico con IA. No es un canal oficial de Manuelita.",
  title: "Habla con Valer-IA por WhatsApp",
  lead: "El mismo agente de esta web te responde en WhatsApp, desde el computador o desde tu celular.",
  points: [
    "Pregunta lo mismo que en la web: productos, sostenibilidad, proveedores o la planificación.",
    "Cada respuesta trae la fuente del dato, como en la web.",
    "Escribe o manda una nota de voz, en español o en inglés.",
  ],
  toOptions: "Ver cómo conectarte",
  connectTitle: "Elige cómo conectarte",
  modeOpen: "Abierto: cualquier número puede escribir",
  modeClosed: "Solo números de prueba del equipo",
  fromThisComputer: "Desde este computador",
  fromThisPhone: "Desde este celular",
  fromYourPhone: "Desde tu celular",
  fromAnotherPhone: "Desde otro celular",
  webText: "Abre WhatsApp Web con el chat de Valer-IA y el saludo listo para enviar.",
  appText: "Abre la aplicación de WhatsApp con el chat de Valer-IA y el saludo listo para enviar.",
  openWeb: "Abrir WhatsApp Web",
  openApp: "Abrir WhatsApp",
  newTab: " (se abre en una pestaña nueva)",
  needsWeb: "Necesitas WhatsApp Web vinculado a tu celular.",
  needsApp: "Necesitas la aplicación de WhatsApp instalada.",
  qrLabel: "Código QR para abrir el chat en tu teléfono",
  qrText: "Escanea el código con la cámara de tu celular y se abre el chat.",
  loading: "Cargando el enlace…",
  unavailable: "El chat de WhatsApp no está disponible en este momento",
  talkHere: "Habla con Valer-IA aquí",
  retry: "Reintentar",
  invalidResponse: "El servicio no devolvió el enlace de WhatsApp.",
};

export type WhatsappMessages = typeof es;

const en: WhatsappMessages = {
  notice: "Academic AI project. Not an official Manuelita channel.",
  title: "Chat with Valer-IA on WhatsApp",
  lead: "The same agent from this site answers you on WhatsApp, from your computer or your phone.",
  points: [
    "Ask the same things as on the site: products, sustainability, suppliers, or planning.",
    "Every answer cites its source, just like on the site.",
    "Type or send a voice note, in English or Spanish.",
  ],
  toOptions: "See how to connect",
  connectTitle: "Choose how to connect",
  modeOpen: "Open: any number can write in",
  modeClosed: "Team test numbers only",
  fromThisComputer: "From this computer",
  fromThisPhone: "From this phone",
  fromYourPhone: "From your phone",
  fromAnotherPhone: "From another phone",
  webText: "Opens WhatsApp Web with the Valer-IA chat and a greeting ready to send.",
  appText: "Opens the WhatsApp app with the Valer-IA chat and a greeting ready to send.",
  openWeb: "Open WhatsApp Web",
  openApp: "Open WhatsApp",
  newTab: " (opens in a new tab)",
  needsWeb: "You need WhatsApp Web linked to your phone.",
  needsApp: "You need the WhatsApp app installed.",
  qrLabel: "QR code to open the chat on your phone",
  qrText: "Scan the code with your phone's camera to open the chat.",
  loading: "Loading the link…",
  unavailable: "The WhatsApp chat isn't available right now",
  talkHere: "Talk to Valer-IA here",
  retry: "Try again",
  invalidResponse: "The service didn't return the WhatsApp link.",
};

export const whatsapp = { es, en };
