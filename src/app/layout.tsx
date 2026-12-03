import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ChronoMusée 2046 — Le Musée des Réussites de l’Humanité (2006–2046)',
  description:
    'Station orbitale autour de Gargantua. Explorez 41 ans de percées humaines (2006–2046), les ailes Explorateurs & Océan, le Casino des Époques et la détection d’anomalies temporelles.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="dark">
      <body className="bg-[#03050A] text-slate-100 antialiased selection:bg-amber-400/30 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}
