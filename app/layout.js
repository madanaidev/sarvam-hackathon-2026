import './style.css';

export const metadata = {
  title: 'K-Setu AI',
  description: 'AI-powered multilingual learning for every Indian student.',
  icons: {
    icon: '/icon.svg',
  },
};

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
