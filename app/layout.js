import './globals.css';

export const metadata = {
  title: 'TeamTrends — All Team Trends',
  description: 'Nowoczesna aplikacja do analizy serii statystycznych drużyn przed nadchodzącymi meczami.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="pl" className="dark">
      <body>{children}</body>
    </html>
  );
}
