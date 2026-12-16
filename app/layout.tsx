import type { Metadata } from "next";
import "@fontsource/cormorant-garamond/latin-700.css";
import "@fontsource/mulish/latin-400.css";
import "@fontsource/mulish/latin-600.css";
import "@fontsource/mulish/latin-700.css";
import "@fontsource/fraunces/latin-500.css";
import { landscape, portrait } from "./media";
import "./globals.css";
import ScrollAnimations from "./ScrollAnimations";

export const metadata: Metadata = {
  metadataBase: new URL("https://renatadiasnails.vercel.app"),
  title: "Renata Dias | Nails Master",
  description:
    "Manicure e pedicure com hora marcada no Pechincha, Jacarepaguá. Atendimento de quarta a sábado, das 10h às 13h e das 14h às 19h. Agende online.",
  keywords: [
    "manicure Pechincha",
    "pedicure Jacarepaguá",
    "manicure Rio de Janeiro",
    "Renata Dias Nails",
  ],
  other: {
    "codex-preview": "development",
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Renata Dias | Nails Master",
    description:
      "Cuidado para mãos e pés com atendimento personalizado e hora marcada em Jacarepaguá.",
    siteName: "Renata Dias Nails",
    type: "website",
    locale: "pt_BR",
    url: "/",
    images: [
      {
        url: "/og-preview.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Renata Dias Nails Master — Mais que unhas bonitas: cuidado, técnica e personalidade.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Renata Dias | Nails Master",
    description:
      "Cuidado para mãos e pés com atendimento personalizado e hora marcada em Jacarepaguá.",
    images: ["/og-preview.jpg"],
  },
  icons: {
    icon: "/optimized/rd.png",
    shortcut: "/optimized/rd.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        {[portrait, landscape].map(({ media, srcSet, sizes }) => (
          <link key={media} rel="preload" as="image" type="image/webp" media={media}
            imageSrcSet={srcSet} imageSizes={sizes} fetchPriority="high" />
        ))}
        <link rel="preload" href="/optimized/mulish-latin-500-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/optimized/cormorant-garamond-latin-500-normal.woff2" media={portrait.media} as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/optimized/cormorant-garamond-latin-600-normal.woff2" media={landscape.media} as="font" type="font/woff2" crossOrigin="anonymous" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(() => {
              const ua = navigator.userAgent;
              const isSafari = /Safari/i.test(ua) && !/(Chrome|Chromium|CriOS|FxiOS|Edg|OPR|Android)/i.test(ua);
              document.documentElement.classList.add(isSafari ? "browser-safari" : "browser-non-safari");
            })();`,
          }}
        />
      </head>
      <body>
        <ScrollAnimations />
        {children}
      </body>
    </html>
  );
}
