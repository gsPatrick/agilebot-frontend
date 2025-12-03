import './globals.css';
import { Inter } from 'next/font/google';
import { SocketProvider } from '../context/SocketContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'AgileProjects - CRM Bot',
  description: 'High-End WhatsApp CRM Bot Admin Panel',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SocketProvider>
          {children}
        </SocketProvider>
      </body>
    </html>
  );
}
