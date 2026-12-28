import { Link, useRouter } from "@tanstack/react-router";
import { ManageAccountButton, SignInButton, SignOutButton } from "@lovable.dev/lovable-auth-js";

import { lovable } from "@/integrations/lovable-client";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import { ArrowRight, BookOpenCheck, ClipboardCheck, FileText, Home, Menu } from "lucide-react";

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
        <AccountControls variant="desktop" />
      </div>
    </header>
  );
}

const bottomItems = [
  { label: "Home", to: "/" as const, icon: Home },
  { label: "The grant", to: "/grant" as const, icon: BookOpenCheck },
  { label: "Eligibility", to: "/eligibility" as const, icon: ClipboardCheck },
  { label: "Apply", to: "/application" as const, icon: FileText },
];

const moreLinks = [
  { label: "How to apply", to: "/apply" as const },
  { label: "About this program", to: "/about" as const },
  { label: "FAQs", to: "/questions" as const },
  { label: "Online safety guide", to: "/safety" as const },
];

export function BottomNav() {
  const [moreOpen, setMoreOpen] = useState(false);
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      <ul>
        {bottomItems.map((item) => (
          <li key={item.to}>
            <Link to={item.to} className="bottom-nav-button" activeProps={{ className: "bottom-nav-button is-active", "aria-current": "page" }} activeOptions={{ exact: item.to === "/" }}>
              <item.icon size={22} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          </li>
        ))}
        <li>
          <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
            <SheetTrigger asChild>
              <button type="button" className="bottom-nav-button"><Menu size={22} aria-hidden="true" /><span>More</span></button>
            </SheetTrigger>
            <SheetContent side="bottom" className="more-sheet">
              <SheetHeader>
                <SheetTitle>More</SheetTitle>
                <SheetDescription>Helpful information and your account.</SheetDescription>
              </SheetHeader>
              <div className="more-sheet-links">
                {moreLinks.map((item) => <Link key={item.to} to={item.to} className="mobile-nav-link" onClick={() => setMoreOpen(false)}>{item.label}<span aria-hidden="true">↗</span></Link>)}
              </div>
              <AccountControls variant="mobile" />
            </SheetContent>
          </Sheet>
        </li>
      </ul>
    </nav>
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