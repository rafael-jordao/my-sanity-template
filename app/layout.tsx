import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import Link from 'next/link';
import MyStatsig from './my-statsig';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <header className="py-4 px-4 flex flex-col items-center justify-center">
          <ul className="w-fit flex items-center gap-4">
            <li className="underline">
              <Link href="/"> Home</Link>
            </li>
            <li className="underline">
              <Link href="/about-us"> About Us</Link>
            </li>
            <li className="underline">
              <Link href="/legal"> Legal</Link>
            </li>
          </ul>
        </header>
        <MyStatsig>{children}</MyStatsig>
      </body>
    </html>
  );
}
