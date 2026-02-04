import "./globals.css";
import Providers from "./providers";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Inject runtime API URL so client and SSR use the same value (e.g. set on Render)
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  const script = `window.__API_URL__="${apiUrl.replace(/"/g, '\\"')}";`;

  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: script }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
