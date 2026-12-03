import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
export const metadata: Metadata = {
  title: "Gestão de Frotas",
  description: "Controle de veículos e utilizações",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <nav className="border-b border-gray-200 bg-white">
          <div className="mx-auto flex max-w-4xl flex-wrap gap-6 p-4 text-sm font-medium">
            <span className="font-bold">Gestão de Frotas</span>
            <Link href="/" className="text-blue-600">Dashboard</Link>
            <Link href="/veiculos" className="text-blue-600">Cadastro de veículos</Link>
            <Link href="/utilizacoes" className="text-blue-600">Controle de utilização</Link>
            <Link href="/historico" className="text-blue-600">Histórico</Link>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}