export const metadata = {
  title: "four✦suite",
  description:
    "Plataforma SaaS unificada com 4 apps interligados: aprender, ensinar, contratar e trabalhar — onde certificados viram oportunidades de renda.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a1f",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body
        style={{
          margin: 0,
          background: "#0a0a1f",
          fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
        }}
      >
        {children}
      </body>
    </html>
  );
}
