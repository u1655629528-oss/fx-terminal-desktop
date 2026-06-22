// =============================================================
//  FX Terminal — zentrale Konfiguration
// -------------------------------------------------------------
//  Hier wird festgelegt, welche URL die Desktop-App laedt.
//  Standard = das Live-Deployment (Railway). Identisch zur
//  Website inkl. aller Live-Daten und Funktionen.
//
//  Override-Moeglichkeiten (ohne Code-Aenderung):
//    1) Umgebungsvariable FX_TERMINAL_URL setzen
//       z.B. fuer lokale Entwicklung:
//       FX_TERMINAL_URL=http://localhost:3001
//    2) In den App-Einstellungen (Menue -> Ansicht -> URL aendern)
// =============================================================

const DEFAULT_URL = "https://tradingdashbord-production.up.railway.app";

module.exports = {
  // Live-URL des Dashboards
  APP_URL: process.env.FX_TERMINAL_URL || DEFAULT_URL,

  // Fenster-Defaults
  WINDOW: {
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 680,
    backgroundColor: "#0d1117"
  },

  // Domains, die INNERHALB der App geoeffnet werden duerfen.
  // Alles andere (Stripe-Checkout-Erfolgslinks ausgenommen)
  // wird im Standard-Browser geoeffnet.
  // Hostnamen ohne Protokoll. Subdomains werden mit-erlaubt.
  ALLOWED_INTERNAL_HOSTS: [
    "tradingdashbord-production.up.railway.app",
    "up.railway.app",
    "localhost",
    // Stripe-Checkout/-Portal laeuft im selben Fenster, damit der
    // Login-/Bezahl-Flow nicht abbricht:
    "checkout.stripe.com",
    "billing.stripe.com",
    "js.stripe.com",
    // Google-Login (falls OAuth genutzt wird):
    "accounts.google.com"
  ]
};
