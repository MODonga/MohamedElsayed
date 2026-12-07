import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import { Instrument_Serif, Amiri, Rubik, IBM_Plex_Sans_Arabic, JetBrains_Mono } from 'next/font/google';
import './tailwind.css';
import './globals.css';
import './design.css';
import './direction.css';
import ThemeProvider from './components/ThemeProvider';
import Nav from './components/Nav';
import Footer from './components/Footer';
import Tracker from './components/Tracker';

// Instrument Serif stands in for Aime, the commercial face in the approved preview.
const aime = Instrument_Serif({ subsets: ['latin'], weight: ['400'], variable: '--f-aime', display: 'swap' });
const rubik = Rubik({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--f-rubik', display: 'swap' });
const amiri = Amiri({ subsets: ['arabic', 'latin'], weight: ['400', '700'], variable: '--f-amiri', display: 'swap' });
const plex = IBM_Plex_Sans_Arabic({ subsets: ['arabic', 'latin'], weight: ['400', '500', '600'], variable: '--f-plex' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--f-mono' });

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: 'Mohamed Elsayed | Full Stack Web & Mobile Developer',
    description: 'Portfolio of Mohamed Elsayed — Full Stack Web & Mobile Developer. شوف مشاريعي، التقنيات اللي بشتغل بيها، والحاجات اللي بتعلمها وبطبقها في البرمجة.',
    openGraph: {
        type: 'website',
        siteName: 'Mohamed Elsayed',
        locale: 'ar_EG',
        url: '/',
        title: 'Mohamed Elsayed | Full Stack Web & Mobile Developer',
        description: 'Portfolio of Mohamed Elsayed — Full Stack Web & Mobile Developer.',
    },
    twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#F4F1EA', colorScheme: 'light' };

const themeScript = `try{var t=localStorage.getItem('theme');if(!t){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
    // The nonce comes from middleware.ts; it is stamped on the one inline script we own.
    const nonce = (await headers()).get('x-nonce') ?? undefined;
    return (
        <html lang="ar" dir="rtl" suppressHydrationWarning>
            <head>
                {/* SECURITY (INPUT-03): themeScript is a build-time constant that reads localStorage and sets
            a class. It never interpolates request data or stored content, so this is not an
            injection point. Anything dynamic here would need a nonce instead. */}
            <script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeScript }} />
                <noscript><style nonce={nonce}>{`[style*="opacity: 0"],[style*="opacity:0"]{opacity:1!important;transform:none!important}`}</style></noscript>
            </head>
            <body className={`${aime.variable} ${amiri.variable} ${rubik.variable} ${plex.variable} ${mono.variable}`}>
                <a href="#main" className="skip-link">انتقل للمحتوى</a>
                <ThemeProvider>
                    <Tracker />
                    <Nav />
                    <main id="main" tabIndex={-1}>{children}</main>
                    <Footer />
                </ThemeProvider>
            </body>
        </html>
    );
}
