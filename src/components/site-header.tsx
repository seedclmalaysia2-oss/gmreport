"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileDown, Files, Settings } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { LogoutButton } from "./logout-button";
import { MonthsMenu } from "./months-menu";
import { ReloadRow } from "./refresh-button";
import { TopMenu } from "./top-menu";
import { HUB_APP, SEED_APPS } from "@/lib/seed-apps";

/** This app's key in the SEED CL app list (`src/lib/seed-apps.ts`). */
const THIS_APP = "gm";

/** Who is signed in, worked out on the server in the root layout. Null when signed out (/login). */
export type Who = { name: string; role: string } | null;

function initials(name: string) {
  const w = name.trim().split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] ?? "") + (w[1]?.[0] ?? "")).toUpperCase() || "?";
}

/** "LOW KHUN KEONG" -> "Low Khun Keong"; a name already in mixed case is left as typed. */
function nameCase(name: string) {
  if (name !== name.toUpperCase() && name !== name.toLowerCase()) return name;
  return name.toLowerCase().replace(/\b\p{L}/gu, c => c.toUpperCase());
}

const caret = (
  <svg className="tb-caret" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m7 10 5 5 5-5" /></svg>
);

const reportIcon = (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6" /><path d="M8 17v-3M12 17v-6M16 17v-2" /></svg>
);

/**
 * The SEED top navigation (house standard, first built for SEED MY HR; same standard as HR, GM
 * 2026-12-03). One full-width sticky row: logo, then the app pill, which opens the SEED CL app
 * switcher, then the build badge and the theme icon on the left; the app's own pages in the middle
 * (the page you are on is the filled pill); the account button at the right end, whose menu holds
 * Reload and Sign out. Styles: `.tb-*`, `.tm-*`, `.as-*`, `.um-*` in topbar.css.
 *
 * `build` is the running build label ("202611 build 00142", or "test build" off live), worked out
 * on the server by `buildNumber()` in the root layout.
 */
export function SiteHeader({ build, who }: { build: string; who: Who }) {
  const buildShort = build.replace(/^\d{6}\s+/, "");
  const pathname = usePathname() || "/";
  const here = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="tb">
      <div className="tb-left">
        <Link className="tb-brand" href="/" aria-label="GM Report, all months">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="tb-logo" src="/brand/logo.jpg" alt="" width={64} height={36} />
        </Link>
        {who ? (
          <TopMenu id="tb-apps-panel"
            className="tb-pill tb-app" panelClass="as-panel" label="GM Report. Switch to another SEED CL app"
            button={<>{reportIcon}GM Report{caret}</>}
          >
            <p className="tm-head">SEED CL apps</p>
            {/* Only the GM and admins see the other SEED CL apps (GM, 2026-12-03); everyone else sees this app and the hub. */}
            {(who.role === "Malaysia GM" || who.role === "Hub admin" ? SEED_APPS : SEED_APPS.filter(a => a.key === THIS_APP)).map(a => (
              <a key={a.key} className="as-item" href={a.key === THIS_APP ? "/" : a.href} aria-current={a.key === THIS_APP ? "true" : undefined}>
                <span className="as-mark" aria-hidden="true">{a.name.slice(0, 1)}</span>
                <span className="as-text"><span className="as-name">{a.name}</span><span className="as-hint">{a.hint}</span></span>
                {a.key === THIS_APP && <svg className="as-tick" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-label="This app"><path d="m5 12 5 5 9-10" /></svg>}
              </a>
            ))}
            <a className="as-item as-hub" href={HUB_APP.href}>
              <span className="as-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></svg>
              </span>
              <span className="as-text"><span className="as-name">{HUB_APP.name}</span><span className="as-hint">{HUB_APP.hint}</span></span>
            </a>
          </TopMenu>
        ) : (
          <span className="tb-pill">{reportIcon}GM Report</span>
        )}
        {/* The running build and the light / dark switch stay in view: a moon or a sun, no words. */}
        {/* On a phone the badge keeps just "build 00215" so it still fits beside the pill;
            the full label is in the account menu too (GM, 2026-12-17). */}
        <span className="tb-build" title={build}>
          <span className="tb-build-full">{build}</span>
          <span className="tb-build-short">{buildShort}</span>
        </span>
        <ThemeToggle className="tb-icon" />
      </div>

      <nav className="tb-nav" aria-label="Top bar">
        <MonthsMenu buttonClassName="tb-link" />
        <Link className="tb-link" href="/files" aria-current={here("/files") ? "page" : undefined}>
          <Files size={16} aria-hidden="true" /> Files
        </Link>
        <Link className="tb-link" href="/export" aria-current={here("/export") ? "page" : undefined}>
          <FileDown size={16} aria-hidden="true" /> Export PPTX
        </Link>
        {/* Preferences live on /settings now; the palette picker that used to sit
            here was a daily control for a decision Simon makes once. */}
        <Link className="tb-link tb-end" href="/settings" aria-current={here("/settings") ? "page" : undefined} title="Dashboard preferences">
          <Settings size={15} aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Settings</span>
        </Link>
      </nav>

      {who && (
        <div className="tb-right">
          <TopMenu id="tb-user-panel"
            className="tb-who" panelClass="um-panel" label={`Signed in as ${nameCase(who.name)}. Account menu`}
            button={<>
              <span className="tb-avatar" aria-hidden="true">{initials(who.name)}</span>
              <span className="tb-who-text">
                <span className="tb-name" title={who.name}>{nameCase(who.name)}</span>
                <span className="tb-role">{who.role}</span>
              </span>
              {caret}
            </>}
          >
            <div className="um-who">
              <span className="um-name">{nameCase(who.name)}</span>
              <span className="um-role">{who.role}</span>
              <span className="um-build">Version {build}</span>
            </div>
            <ReloadRow />
            <LogoutButton variant="menu" />
          </TopMenu>
        </div>
      )}
    </header>
  );
}
