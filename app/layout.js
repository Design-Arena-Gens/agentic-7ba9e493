export const metadata = {
  title: "Analyse Contrat - CCN 2190",
  description: "Analyse de contrats de travail selon la CCN Missions locales et PAIO (IDCC 2190) et le droit du travail fran?ais.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body style={{ fontFamily: 'Inter, system-ui, Arial, sans-serif', background: '#0b1020', color: '#e8ecf3', margin: 0 }}>
        <div style={{ maxWidth: 980, margin: '0 auto', padding: '32px 16px 80px' }}>
          <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
            <h1 style={{ fontSize: 22, margin: 0 }}>Analyse Contrat ? CCN 2190</h1>
            <a href="https://agentic-7ba9e493.vercel.app" style={{ color: '#8ab4ff', textDecoration: 'none', fontSize: 14 }}>agentic-7ba9e493.vercel.app</a>
          </header>
          {children}
          <footer style={{ marginTop: 48, fontSize: 12, color: '#97a3b6' }}>
            Outil d'aide ? l'analyse. Ne remplace pas un conseil juridique personnalis?.
          </footer>
        </div>
      </body>
    </html>
  );
}
