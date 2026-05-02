type Provider = "github" | "google" | "apple" | "replit";

const LABELS: Record<Provider, string> = {
  github: "GitHub",
  google: "Google",
  apple: "Apple",
  replit: "Replit",
};

function ProviderIcon({ provider }: { provider: Provider }) {
  if (provider === "github") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
      </svg>
    );
  }
  if (provider === "google") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
        <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.44c-.28 1.45-1.13 2.68-2.4 3.51v2.93h3.87c2.27-2.09 3.58-5.18 3.58-8.68z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.87-2.93c-1.07.72-2.45 1.16-4.06 1.16-3.13 0-5.78-2.11-6.73-4.96H1.27v3.11C3.25 21.3 7.31 24 12 24z" />
        <path fill="#FBBC05" d="M5.27 14.36c-.25-.72-.38-1.49-.38-2.36s.14-1.64.38-2.36V6.53H1.27A11.997 11.997 0 0 0 0 12c0 1.94.46 3.77 1.27 5.47l4-3.11z" />
        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.27 6.53l4 3.11C6.22 6.85 8.87 4.75 12 4.75z" />
      </svg>
    );
  }
  if (provider === "replit") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
        <path fill="#F5821F" d="M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h5a3 3 0 013 3v5h-8v-8z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M17.5 12.5c0-2.6 2.1-3.8 2.2-3.9-1.2-1.7-3-2-3.7-2-1.5-.2-3 .9-3.8.9s-2-.9-3.3-.9c-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.3.9 1.2 1.9 2.6 3.3 2.6 1.3-.1 1.8-.9 3.4-.9s2 .9 3.4.8c1.4 0 2.3-1.3 3.2-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.1zM14.9 4.9c.7-.9 1.2-2.1 1.1-3.4-1 .1-2.3.7-3 1.6-.7.8-1.2 2.1-1.1 3.3 1.1.1 2.3-.6 3-1.5z" />
    </svg>
  );
}

export function OAuthButton({ provider, primary = false }: { provider: Provider; primary?: boolean }) {
  const isReplit = provider === "replit";
  const href = isReplit ? "/api/auth/replit/login" : undefined;
  const onClick = !isReplit
    ? () => alert(`${LABELS[provider]} sign-in coming soon — use email or "Continue with Replit" for now.`)
    : undefined;

  const baseClass = primary
    ? "h-11 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all hover:opacity-90 w-full"
    : "h-11 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-all hover:bg-white/5";

  const baseStyle = primary
    ? {
        background: "linear-gradient(135deg, hsl(28 91% 54%) 0%, hsl(257 55% 57%) 100%)",
        color: "white",
        boxShadow: "0 0 24px hsl(28 91% 54% / 0.3)",
      }
    : { border: "1px solid hsl(240 15% 18%)", color: "hsl(210 20% 80%)" };

  if (href) {
    return (
      <a
        href={href}
        aria-label={`Continue with ${LABELS[provider]}`}
        title={`Continue with ${LABELS[provider]}`}
        className={baseClass}
        style={baseStyle}
      >
        <ProviderIcon provider={provider} />
        <span>Continue with {LABELS[provider]}</span>
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Continue with ${LABELS[provider]}`}
      title={`Continue with ${LABELS[provider]}`}
      className={baseClass}
      style={baseStyle}
    >
      <ProviderIcon provider={provider} />
      <span className={primary ? "" : "hidden sm:inline"}>{LABELS[provider]}</span>
    </button>
  );
}
