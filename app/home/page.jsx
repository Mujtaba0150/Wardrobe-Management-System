"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import SiteShell from "@/components/site-shell"
import api, { authTokens } from "@/lib/api"

export default function HomePage() {
    const [dashboard, setDashboard] = useState(null)
    const [dailyPick, setDailyPick] = useState([])
    const [recent, setRecent] = useState([])
    const [error, setError] = useState(null)

    useEffect(() => {
        if (!authTokens.getAccess()) {
            window.location.href = "/login"
            return
        }

        Promise.allSettled([api.auth.dashboard(), api.outfits.dailyPick(), api.wardrobe.list()]).then(([dash, pick, wardrobe]) => {
            if (dash.status === "fulfilled") setDashboard(dash.value)
            if (pick.status === "fulfilled") setDailyPick(pick.value.daily_pick)
            if (wardrobe.status === "fulfilled") setRecent(wardrobe.value.results.slice(0, 3))
            if (dash.status === "rejected") setError(dash.reason instanceof Error ? dash.reason.message : "Unable to load dashboard")
        })
    }, [])

    return (
        <SiteShell title="Dashboard" subtitle="Your wardrobe at a glance with live stats and quick access to key features.">
            <div className="section">
                <section className="hero-card">
                    <div className="hero-top">
                        <div>
                            <div className="eyebrow" style={{ color: "rgba(255,255,255,0.8)" }}>Good to see you</div>
                            <h3 className="headline" style={{ color: "#fff" }}>Your wardrobe at a glance</h3>
                            <p className="hero-copy">Live stats, a daily outfit pick, and quick access to wardrobe and thrift features.</p>
                        </div>
                        <span className="pill" style={{ background: "rgba(255,255,255,0.14)", color: "#fff", borderColor: "rgba(255,255,255,0.18)" }}>☀ 28°C</span>
                    </div>
                    <div className="action-row" style={{ marginTop: 18, position: "relative", zIndex: 1 }}>
                        <Link className="button" href="/outfit">Open outfits</Link>
                        <Link className="button-ghost" href="/wardrobe/add" style={{ color: "#fff", borderColor: "rgba(255,255,255,0.3)" }}>Add item</Link>
                    </div>
                </section>

                {error ? <div className="panel" style={{ borderColor: "rgba(195,108,99,.25)", background: "rgba(195,108,99,.08)" }}>{error}</div> : null}

                <div className="info-grid">
                    <div className="stat-card"><div className="stat-value">{dashboard?.total_items ?? 0}</div><div className="stat-label">Items</div></div>
                    <div className="stat-card"><div className="stat-value">{dashboard?.unworn_items ?? 0}</div><div className="stat-label">Unworn</div></div>
                    <div className="stat-card"><div className="stat-value">Rs {dashboard?.avg_cost_per_wear ?? 0}</div><div className="stat-label">Average CPW</div></div>
                    <div className="stat-card"><div className="stat-value">{dashboard?.saved_outfits ?? 0}</div><div className="stat-label">Saved outfits</div></div>
                </div>

                <div className="stack-grid">
                    <section className="panel">
                        <div className="section-header">
                            <div>
                                <h3 className="section-name">Today’s pick</h3>
                                <p className="card-subtitle">This comes from the backend daily-pick endpoint.</p>
                            </div>
                            <Link className="button-ghost" href="/outfit">View all</Link>
                        </div>
                        <div className="gallery-grid" style={{ marginTop: 12 }}>
                            {dailyPick.map((item) => (
                                <article className="item-card" key={item.id}>
                                    <div className="image-block"><span className="image-chip">{item.status_display}</span><span style={{ fontSize: 54 }}>✦</span></div>
                                    <div className="card-body">
                                        <h4 className="card-title">{item.name}</h4>
                                        <p className="card-subtitle">{item.tags.slice(0, 3).map((tag) => tag.name).join(" · ")}</p>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>

                    <section className="panel">
                        <div className="section-header">
                            <div>
                                <h3 className="section-name">Recently added</h3>
                                <p className="card-subtitle">A quick look at your latest wardrobe entries.</p>
                            </div>
                            <Link className="button-ghost" href="/wardrobe">Open wardrobe</Link>
                        </div>
                        <div className="section" style={{ marginTop: 12 }}>
                            {recent.map((item) => (
                                <Link href={`/wardrobe/${item.id}`} key={item.id} className="panel" style={{ display: "block" }}>
                                    <div className="section-header">
                                        <div>
                                            <h4 className="card-title">{item.name}</h4>
                                            <p className="card-subtitle">{item.tags.slice(0, 2).map((tag) => tag.name).join(" · ") || "No tags"}</p>
                                        </div>
                                        <span className="pill">{item.status_display}</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </SiteShell>
    )
}
