import "./globals.css";

export const metadata = {
  title: "Study Buddy",
  description: "Pengingat agenda belajar di layar kecil laptop kamu",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
