import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import OfflineBanner from "@/components/OfflineBanner";
import InstallPrompt from "@/components/InstallPrompt";
import {
  SITE_BRAND,
  SITE_DESCRIPTION,
  SITE_IMAGE,
  SITE_SHORT_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_SHORT_NAME,
  title: {
    default: SITE_TITLE,
    template: "%s | GuíaVecinal",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "GuíaVecinal",
    "Guía Comercial Comunitaria",
    "negocios locales El Salvador",
    "comercios locales El Salvador",
    "reseñas de negocios",
    "directorio comercial comunitario",
  ],
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: SITE_SHORT_NAME,
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
  ...(googleVerification
    ? { verification: { google: googleVerification } }
    : {}),
  other: {
    // Safari/iOS siguen usando esta etiqueta para abrir sin barra de navegador.
    "apple-mobile-web-app-capable": "yes",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  openGraph: {
    type: "website",
    locale: "es_SV",
    siteName: SITE_BRAND,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    images: [SITE_IMAGE],
  },
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [SITE_IMAGE],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // Al abrir el teclado, el navegador reduce el área útil en vez de dejar los
  // campos de formulario escondidos detrás del teclado.
  interactiveWidget: "resizes-content",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#4f46e5" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 min-h-screen flex flex-col text-gray-900`}>
        {/* Registro del service worker para que la app funcione sin conexión */}
        <ServiceWorkerRegister />

        {/* Aviso cuando el celular pierde la conexión */}
        <OfflineBanner />

        {/* Navbar superior */}
        <Navbar />

        {/* Contenido principal flexible para empujar el footer hacia abajo */}
        <div className="flex-grow">
          {children}
        </div>

        {/* NUEVO: Footer global al fondo de la pantalla */}
        <Footer />

        {/* Invitación a instalar la app como si fuera nativa */}
        <InstallPrompt />
      </body>
    </html>
  );
}
