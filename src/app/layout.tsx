import type { Metadata, Viewport } from "next";
import { Inter, Oswald, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], axes: ["opsz"] });

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });

const oswald = Oswald({ variable: "--font-oswald", subsets: ["latin"] });

export const viewport: Viewport = {
  themeColor: "#fafafa",
};

export const metadata: Metadata = {
  authors: [{ name: "Isauro Bucio Hurtado", url: "https://github.com/IBH05" }],
  openGraph: {
    type: "website",
    locale: "es_MX",
    title: "Isauro Bucio — Desarrollador de software",
    description: "Portafolio de Isauro Bucio: desarrollo de software, redes, Linux, bases de datos y ciberseguridad.",
  },
  title: "Isauro Bucio — Desarrollador de software",
  description: "Portafolio de Isauro Bucio: desarrollo de software, redes, Linux, bases de datos y ciberseguridad.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${oswald.variable} ${jakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
