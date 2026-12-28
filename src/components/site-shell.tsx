import { Link, useRouter } from "@tanstack/react-router";
import { ManageAccountButton, SignInButton, SignOutButton } from "@lovable.dev/lovable-auth-js";

import { lovable } from "@/integrations/lovable-client";
import { ArrowRight, Menu } from "lucide-react";

const navigation = [
  { label: "The grant", to: "/grant" as const },
  { label: "Eligibility", to: "/eligibility" as const },
  { label: "How to apply", to: "/apply" as const },
  { label: "About", to: "/about" as const },
  { label: "FAQs", to: "/questions" as const },
];

function AccountControls({ variant }: { variant: "desktop" | "mobile" }) {
  const router = useRouter();
  const { data: session } = lovable.auth.useSession();
  const refresh = () => { void router.invalidate(); };
  const wrapper = variant === "desktop" ? "account-controls" : "mobile-account";
  const buttonClass = variant === "desktop" ? "header-cta" : undefined;

  if (!session) {
    return (
      <div className={wrapper}>
        <SignInButton client={lovable.auth} callbackURL="/application" errorCallbackURL="/application" locale="en" onSignedIn={refresh}>
          <button type="button" className={buttonClass}>Sign in</button>
        </SignInButton>
      </div>
    );
  }
  return (
    <div className={wrapper}>
      {variant === "desktop" ? <span className="account-name">{session.user.name ?? session.user.email ?? "Signed in"}</span> : null}
      <ManageAccountButton client={lovable.auth}>
        <button type="button" className={buttonClass}>Manage account</button>
      </ManageAccountButton>
      <SignOutButton client={lovable.auth} callbackURL="/" onSignedOut={refresh}>
        <button type="button" className={buttonClass}>Sign out</button>
      </SignOutButton>
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-width header-row">
        <Link to="/" className="wordmark" aria-label="Senior Taxpayers Grant home">
          <span className="wordmark-overline">COMMUNITY SUPPORT PROGRAM</span>
          <span className="wordmark-name">Senior Taxpayers <strong>Grant</strong></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map((item) => <Link key={item.to} to={item.to} className="nav-link">{item.label}</Link>)}
        </nav>
        <Link to="/application" className="header-cta">Apply <ArrowRight size={15} aria-hidden="true" /></Link>
        <AccountControls variant="desktop" />
        <details className="mobile-menu">
          <summary aria-label="Open navigation menu"><Menu size={21} aria-hidden="true" /><span>Menu</span></summary>
          <nav aria-label="Mobile navigation">
            {navigation.map((item) => <Link key={item.to} to={item.to} className="mobile-nav-link">{item.label}<span aria-hidden="true">↗</span></Link>)}
            <Link to="/application" className="mobile-nav-cta">Apply for the grant <ArrowRight size={16} aria-hidden="true" /></Link>
            <AccountControls variant="mobile" />
          </nav>
        </details>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-width footer-top">
        <div className="footer-brand">
          <Link to="/" className="footer-wordmark">Senior Taxpayers <strong>Grant</strong></Link>
          <p>Clear, respectful information for older taxpayers exploring community grant support.</p>
          <span className="footer-independent">An independent, non-governmental program</span>
        </div>
        <div className="footer-links-group"><span className="footer-heading">Explore</span><Link to="/grant">The grant</Link><Link to="/eligibility">Eligibility guide</Link><Link to="/apply">How to apply</Link></div>
        <div className="footer-links-group"><span className="footer-heading">Helpful information</span><Link to="/about">About this program</Link><Link to="/questions">Frequently asked questions</Link><Link to="/safety">Online safety guide</Link></div>
        <div className="footer-note"><span className="footer-heading">Please remember</span><p>This website is not operated by a government agency or tax authority. Always check the latest program instructions before sharing personal information.</p></div>
      </div>
      <div className="site-width footer-bottom"><span>Senior Taxpayers Grant</span><span>Information designed to be clear, careful, and respectful.</span><Link to="/safety">Protect your information <ArrowRight size={14} aria-hidden="true" /></Link></div>
    </footer>
  );
}