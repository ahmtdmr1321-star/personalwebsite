import './globals.css';

export const metadata = {
  title: 'MrDrive Landau Admin',
  description: 'Admin-Panel fuer MrDrive Landau Clone'
};

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
