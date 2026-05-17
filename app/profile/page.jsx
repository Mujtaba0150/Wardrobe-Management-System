"use client"

import { useEffect, useState } from "react"
import SiteShell from "@/components/site-shell"
import { useAccessibility } from "@/lib/accessibility-context"
import api, { authTokens } from "@/lib/api"

export default function ProfilePage() {
    const [user, setUser] = useState(null)
    const [styleProfile, setStyleProfile] = useState(null)
    const [styleEvolution, setStyleEvolution] = useState(null)
    const { settings: accessibility, updateSetting } = useAccessibility()

    useEffect(() => {
        if (!authTokens.getAccess()) window.location.href = "/login"
        Promise.allSettled([api.auth.me(), api.auth.styleProfile(), api.ml.styleEvolution()]).then(([me, style, evo]) => {
            if (me.status === "fulfilled") setUser(me.value)
            if (style.status === "fulfilled") setStyleProfile(style.value)
            if (evo.status === "fulfilled") setStyleEvolution(evo.value)
        })
    }, [])

    async function logout() {
        await api.auth.logout().catch(() => undefined)
        authTokens.clear()
        window.location.href = "/"
    }

    async function deleteAccount() {
        const confirmed = confirm(
            "Are you sure you want to delete your account? This action cannot be undone and will permanently delete all your data."
        )
        if (!confirmed) return

        try {
            await api.auth.deleteAccount()
            authTokens.clear()
            window.location.href = "/"
        } catch (error) {
            console.error("Failed to delete account", error)
            alert("Failed to delete account. Please try again.")
        }
    }

    function humanizeLabel(value) {
        if (!value) return "—"
        return value
            .split("_")
            .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
            .join(" ")
    }

    return (
        <SiteShell title="Profile" subtitle="User information, accessibility preferences, and style profile settings.">
            <div className="section">
                <div className="panel">
                    <div className="section-header">
                        <div>
                            <h3 className="card-title">{user?.first_name || user?.username || "AuraWear user"}</h3>
                            <p className="card-subtitle">{user?.handle ? `@${user.handle}` : user?.email}</p>
                        </div>
                        <div style={{ display: "flex", gap: "8px" }}>
                            <button className="icon-action-button" onClick={logout} aria-label="Sign out" title="Sign out">
                                <span aria-hidden>⎋</span>
                            </button>
                            <button className="icon-action-button" onClick={deleteAccount} aria-label="Delete account" title="Delete account" style={{ borderColor: "rgba(195, 108, 99, .34)", background: "rgba(195, 108, 99, .1)", color: "var(--blush)" }}>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                    <line x1="10" y1="11" x2="10" y2="17"></line>
                                    <line x1="14" y1="11" x2="14" y2="17"></line>
                                </svg>
                            </button>
                        </div>
                    </div>
                    <div className="mini-grid" style={{ marginTop: 14 }}>
                        <div className="stat-card"><div className="stat-value">{styleEvolution?.total_items ?? 0}</div><div className="stat-label">Tracked items</div></div>
                        <div className="stat-card"><div className="stat-value">{styleProfile?.quiz_completed === true ? "Yes" : "No"}</div><div className="stat-label">Quiz completed</div></div>
                        <div className="stat-card"><div className="stat-value">{humanizeLabel(styleProfile?.preferred_fit)}</div><div className="stat-label">Preferred fit</div></div>
                        <div className="stat-card"><div className="stat-value">{humanizeLabel(styleProfile?.sustainability)}</div><div className="stat-label">Sustainability</div></div>
                    </div>
                </div>

                <div className="stack-grid">
                    <div className="panel">
                        <h3 className="card-title">Accessibility</h3>
                        <div className="section">
                            {accessibility ? ([
                                ["high_contrast", "High contrast"],
                                ["large_text", "Large text"],
                                ["screen_reader", "Screen reader"],
                                ["reduce_motion", "Reduce motion"],
                            ]).map(([key, label]) => (
                                <div key={key} className="panel" style={{ padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <div>
                                        <div style={{ fontWeight: 700 }}>{label}</div>
                                    </div>
                                    <button className={`nav-chip ${accessibility[key] ? "active" : ""}`} onClick={() => updateSetting(key, !accessibility[key])}>
                                        {accessibility[key] ? "On" : "Off"}
                                    </button>
                                </div>
                            )) : <div className="muted">Loading accessibility settings…</div>}
                        </div>
                    </div>

                    <div className="panel">
                        <h3 className="card-title">Style evolution</h3>
                        <p className="card-subtitle">The backend analyses your wardrobe tags and summarizes the profile.</p>
                        <div className="chip-row" style={{ marginTop: 12 }}>
                            {(styleEvolution?.overall_tags ?? []).slice(0, 5).map(([tag]) => <span className="pill" key={tag}>{tag}</span>)}
                        </div>
                    </div>
                </div>
            </div>
        </SiteShell>
    )
}
