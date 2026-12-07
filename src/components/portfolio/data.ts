export const A = "/portfolio/";
export const ACCENT = "var(--pf-accent)";

export const GITHUB = "https://github.com/IBH05";
export const LINKEDIN = "https://www.linkedin.com/in/isauro-bucio-hurtado-2ba627343/";
export const MAIL = "mailto:isaurobucio@gmail.com?subject=Contacto%20desde%20tu%20portafolio";

export const nav = [
  ["Inicio", "#home"],
  ["Sobre mí", "#about"],
  ["Servicios", "#services"],
  ["Proyectos", "#projects"],
  ["Contacto", "#contact"],
] as const;

/** Pie de página: [título, [texto, enlace | null][], alineado a la derecha] */
export const footer = [
  ["Enlaces", [["Inicio", "#home"], ["Sobre mí", "#about"], ["Servicios", "#services"], ["Proyectos", "#projects"], ["Terminados", "#terminados"], ["Preguntas", "#faq"]], false],
  ["Contacto", [["isaurobucio@gmail.com", MAIL], ["Morelia, México", null]], true],
  ["Redes", [["GitHub", GITHUB], ["LinkedIn", LINKEDIN], ["Correo", MAIL]], false],
  ["Ubicación", [["Radicando en Morelia, trabajando en remoto", null]], true],
] as const;

export const stats = [
  [26, "Tecnologías en mi stack", "Lenguajes, bases de datos, sistemas y herramientas que uso a diario para construir, analizar y mantener software."],
  [5, "Proyectos publicados", "Desde plataformas web hasta investigación en seguridad — cada uno con un objetivo claro y un enfoque funcional."],
  [6, "Semestres cursados", "Ingeniería en Sistemas Computacionales en el TecNM, con práctica constante en software, redes y ciberseguridad."],
  [4, "Áreas de interés", "Desarrollo de software, ciberseguridad, Linux y redes, y bases de datos: el terreno donde más disfruto aprender."],
] as const;

export const projects = [
  { tag: "Aplicación Web", title: "LogicLab: lógica booleana", text: "Calculadora de expresiones booleanas con entrada asistida, operadores y ejemplos de leyes y reglas.", img: "proj-logiclab.webp", cls: "", ar: "720/652" },
  { tag: "Plataforma Web", title: "RECON para gimnasios", text: "Un entorno digital para administrar socios, accesos, membresías, ventas e inventario en un solo lugar.", img: "proj-recon.webp", cls: "md:mt-[120px]", ar: "720/652" },
  { tag: "Investigación", title: "CraxsRAT: análisis forense en Android", text: "Estudio con enfoque forense sobre amenazas de acceso remoto en Android: riesgos, indicadores y superficies de exposición, desde una perspectiva defensiva y educativa.", img: "proj-craxsrat.webp", cls: "md:mt-4", ar: "1072/944" },
] as const;

export const services = [
  ["Desarrollo de Software", "Aplicaciones web y herramientas que resuelven problemas reales.  Con Python, Java, JavaScript, React y Next.js construyo interfaces claras, funcionales y fáciles de mantener.", "svc-software.webp"],
  ["Ciberseguridad y Forense", "Investigación con enfoque defensivo y educativo.  Analizo amenazas en Android, riesgos de privacidad e indicadores de exposición para entender cómo protegerse mejor.", "svc-ciber.webp"],
  ["Linux y Redes", "Sistemas estables y redes bien entendidas.  Administración de Linux y Ubuntu, análisis de tráfico con Wireshark y simulación de redes con Cisco Packet Tracer.", "svc-redes.webp"],
  ["Bases de Datos", "Datos ordenados, seguros y siempre a la mano.  Diseño y consulta con PostgreSQL, MySQL, MariaDB y Redis, con modelos claros y consultas eficientes.", "svc-datos.webp"],
] as const;

export const reviews = [
  ["Se sintió como tener un socio técnico, no solo un desarrollador.", "“Trabajar con Isauro fue muy fácil. No solo entregó lo que pedimos — nos ayudó a pensar mejor el sistema, simplificar el flujo y construir algo que de verdad encaja. El resultado es claro, estable y justo lo que necesitábamos”", "Ana Morales", "Fundadora, Studio Nova", "5/5", "review-ana.webp"],
  ["Rápido, enfocado y directo al punto.", "“Isauro se metió en nuestro proyecto con claridad y rapidez. Entendió el flujo de inmediato, ordenó una base de datos desordenada y la convirtió en algo sólido. La comunicación fue siempre fluida y todo se entregó a tiempo.”", "Mateo Torres", "Líder de Producto, Craftive App", "4.9/5", "D44fFLBpyPQt9kvTawtiRlRtzEQ.webp"],
  ["El software funciona — y el proceso también", "“Le pedimos mejorar nuestra plataforma. No solo la dejó más bonita — la hizo más fácil de entender y más segura. Los usuarios se quedan más tiempo, hacen más clic y por fin entienden lo que ofrecemos. Una gran experiencia.”", "Elisa Carrillo", "Gerente de Marketing, Northlight Ventures", "4.7/5", "POR5Tnn5aejyvubUWESNPvlo48.webp"],
  ["Isauro hizo que nuestro producto cobrara vida", "“Lo que destacó fue su atención al detalle y cómo conectó la solución con el propósito de nuestro producto. Cada pantalla tenía una razón. Cada interacción se sentía intencional. Nuestros usuarios lo notaron. Y, sinceramente, nuestros inversionistas también.”", "Jonás Fuentes", "CEO, Loopline Digital", "5/5", "0rquSnrHsqAo0N217fxxSbDIhw.webp"],
] as const;

export const plans = [
  { name: "Redes y Servidores", desc: "Diseño, simulación y administración de redes y servidores. Me gusta entender cómo viaja la información y dejar la infraestructura estable, segura y documentada.", items: ["Simulación y topologías en Cisco Packet Tracer", "Configuración de routers, switches, VLAN y direccionamiento IP", "Servidores Linux y Ubuntu: servicios, usuarios y permisos", "Análisis de tráfico con Wireshark", "Despliegue con Docker y nociones de AWS"], note: "Infraestructura clara y estable", price: "Redes" },
  { name: "Software y Herramientas", desc: "Construcción y uso de software, tanto programas propios como las herramientas de oficina, diseño y simulación que se usan en el día a día de un proyecto.", items: ["Desarrollo con Python, Java, JavaScript, React y Next.js", "Adobe: Photoshop, Illustrator y edición de contenido", "Simio: modelado y simulación de procesos", "Microsoft Office: Word, Excel y PowerPoint", "Software de diseño para interfaces y prototipos"], note: "De construirlo a usarlo bien", price: "Software" },
] as const;

export const faqs = [
  ["¿Con qué tecnologías trabajas?", "Principalmente Python, Java, JavaScript, React y Next.js, con bases de datos como PostgreSQL y MySQL. También uso Linux, Docker, AWS y Git en mi día a día."],
  ["¿Qué estudias actualmente?", "Curso el sexto semestre de Ingeniería en Sistemas Computacionales en el TecNM, y complemento mi formación con práctica en ciberseguridad, redes, Linux y bases de datos."],
  ["¿Qué tipo de proyectos desarrollas?", "Aplicaciones web, plataformas de gestión, herramientas en Python e investigación en seguridad. Me gusta que cada proyecto tenga un propósito claro y funcione bien."],
  ["¿Haces investigación en ciberseguridad?", "Sí, con un enfoque defensivo y educativo. He analizado herramientas de administración remota en Android para entender sus riesgos, sin atribuirme su creación."],
  ["¿En qué idiomas puedes trabajar?", "Español nativo e inglés intermedio. Puedo leer documentación técnica, colaborar por escrito y comunicarme sin problema en ambos idiomas durante un proyecto."],
  ["¿Cómo puedo contactarte?", "Escríbeme a isaurobucio@gmail.com o encuéntrame en GitHub como IBH05. Vivo en Morelia, México, y trabajo de forma remota con personas de cualquier lugar."],
] as const;

export const posts = [
  ["Concluido", "Análisis forense", "L3MON: seguridad en Android", "Análisis documental y forense de herramientas de administración remota para Android, desde una perspectiva defensiva y educativa: riesgos, indicadores y superficies de exposición. No se atribuye la creación de la herramienta.", "svc-ciber.webp"],
  ["Concluido", "Python · yt-dlp", "Descargador de YouTube", "Utilidad de línea de comandos en Python con yt-dlp para elegir formatos y organizar descargas. Su uso debe respetar los derechos y condiciones de los contenidos.", "svc-software.webp"],
] as const;

export const gallery = [
  ["isauro-portrait.webp", "Retrato de Isauro Bucio"],
  ["proj-recon.webp", "RECON: plataforma para gimnasios"],
  ["proj-logiclab.webp", "LogicLab: lógica booleana"],
  ["svc-redes.webp", "Redes y Cisco Packet Tracer"],
  ["proj-craxsrat.webp", "Análisis forense en Android"],
  ["svc-datos.webp", "Bases de datos"],
] as const;

/** Per-portrait framing for the ASCII renderer: focus = point of the photo to centre (0-1), zoom, and the blue tint. */
export const reviewFx: Record<string, { focus: readonly [number, number]; zoom: number; tint: boolean; bright?: number }> = {
  "review-ana.webp": { focus: [0.5, 0.23], zoom: 2, tint: false, bright: 1.35 },
};
