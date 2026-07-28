import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Watermarker',
  description: 'Add a protective watermark to ID cards, licences and other documents, entirely in your browser.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="page-gradient min-h-screen text-zinc-900 antialiased dark:text-zinc-50">{children}</body>
    </html>
  );
}
