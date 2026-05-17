"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import api, { authTokens } from "@/lib/api"

const NAV = [
    { href: "/home", label: "Home", icon: "⌂" },
    { href: "/wardrobe", label: "Wardrobe", icon: "▣" },
    { href: "/outfit", label: "Outfit", icon: "✦" },

    { href: "/thrift", label: "Thrift", icon: "🏷" },
    { href: "/profile", label: "Profile", icon: "◯" },
]

export default function SiteShell({ title, subtitle, children, action }) {
    const pathname = usePathname()
    const signedIn = Boolean(authTokens.getAccess())

    const isActive = (href) => pathname === href || pathname.startsWith(`${href}/`)

    async function logout() {
        await api.auth.logout().catch(() => undefined)
        authTokens.clear()
        window.location.href = "/"
    }

    return (
        <div className="app-shell">
            <div className="app-grid">
                <aside className="device-rail" id="sidebar-rail">
                    <div className="device-scroll phone-frame">
                        <div className="brand-block">
                            <div className="brand-head">
                                <div className="brand-mark">✦</div>
                                <button
                                    type="button"
                                    className="icon-action-button"
                                    onClick={logout}
                                    aria-label="Sign out"
                                    title="Sign out"
                                >
                                    <span aria-hidden>⎋</span>
                                </button>
                            </div>
                            <h1 className="brand-title">AuraWear</h1>
                            <p className="brand-copy">Wear what you love. Waste nothing.</p>
                        </div>
                        <div className="rail-menu">
                            {NAV.map((item) => (
                                <Link key={item.href} href={item.href} className={`rail-item ${isActive(item.href) ? "active" : ""}`}>
                                    <span className="rail-badge">{item.icon}</span>
                                    <span>
                                        <strong style={{ display: "block", fontSize: 14 }}>{item.label}</strong>
                                        <span style={{ fontSize: 12, color: "inherit", opacity: 0.7 }}>{item.href.slice(1) || "home"}</span>
                                    </span>
                                </Link>
                            ))}
                        </div>
                        <div className="rail-meta">
                            <div className="eyebrow">Connected backend</div>
                            <p style={{ margin: "8px 0 0", fontWeight: 700 }} suppressHydrationWarning>{signedIn ? "JWT session active" : "Guest mode"}</p>
                            <p className="muted" style={{ margin: "4px 0 0", fontSize: 13 }}>Each screen lives in its own route file and talks directly to Django.</p>
                        </div>
                    </div>
                </aside>

                <main className="content-pane">
                    <div className="content-scroll">
                        <header className="content-head">
                            <div>
                                <div className="eyebrow">AuraWear Studio</div>
                                <h2 className="headline">{title}</h2>
                                {subtitle ? <p className="subline">{subtitle}</p> : null}
                            </div>
                            <div className="topbar-action-cluster">
                                {action ? <div className="topbar-action">{action}</div> : null}
                            </div>
                        </header>
                        <nav className="top-navbar" aria-label="Primary">
                            {NAV.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    aria-current={isActive(item.href) ? "page" : undefined}
                                    className={`top-nav-link ${isActive(item.href) ? "active" : ""}`}
                                >
                                    <span className="top-nav-icon" aria-hidden>
                                        {item.icon}
                                    </span>
                                    <span>{item.label}</span>
                                </Link>
                            ))}
                        </nav>
                        <div className="content-body fade-in">{children}</div>
                    </div>
                </main>
            </div>

            <nav className="mobile-bottom-nav" aria-label="Mobile primary">
                {NAV.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`mobile-nav-link ${isActive(item.href) ? "active" : ""}`}
                        aria-current={isActive(item.href) ? "page" : undefined}
                    >
                        <span className="mobile-nav-icon" aria-hidden>
                            {item.icon}
                        </span>
                        <span className="mobile-nav-label">{item.label}</span>
                    </Link>
                ))}
            </nav>
        </div>
    )
}
