"use client"

import { useEffect, useState } from "react"
import SiteShell from "@/components/site-shell"
import api, { authTokens } from "@/lib/api"

export default function WardrobeDetailPage({ params }) {
    "use client"

    import { useEffect, useState } from "react"
    import { useParams } from "next/navigation"
    import Link from "next/link"
    import SiteShell from "@/components/site-shell"
    import { api, authTokens } from "@/lib/api"

    export default function WardrobeDetailPage() {
        const params = useParams()
        const [item, setItem] = useState(null)

        useEffect(() => {
            if (!authTokens.getAccess()) window.location.href = "/login"
            api.wardrobe.get(Number(params.id)).then(setItem).catch(() => undefined)
        }, [params.id])

        if (!item) {
            return (
                <SiteShell title="Item detail" subtitle="Loading wardrobe item…">
                    <div className="panel">Loading…</div>
                </SiteShell>
            )
        }

        return (
            <SiteShell title={item.name} subtitle="A dedicated route for a single wardrobe item.">
                <div className="stack-grid">
                    <div className="panel">
                        <div className="image-block" style={{ borderRadius: 22 }}>
                            <div className="image-chip">{item.status_display}</div>
                            <div style={{ fontSize: 82 }}>{item.is_favourite ? "♥" : "✦"}</div>
                        </div>
                        <div className="section" style={{ marginTop: 14 }}>
                            <p className="card-subtitle">{item.tags.map((tag) => tag.name).join(" · ") || "No tags"}</p>
                            <div className="mini-grid">
                                <div className="stat-card"><div className="stat-value">{item.times_worn}</div><div className="stat-label">Times worn</div></div>
                                <div className="stat-card"><div className="stat-value">Rs {item.cost_per_wear ?? 0}</div><div className="stat-label">Cost per wear</div></div>
                            </div>
                            <div className="action-row">
                                <button className="button" onClick={() => api.wardrobe.markWorn(item.id).then(setItem)}>Mark worn</button>
                                <button className="button-ghost" onClick={() => api.wardrobe.toggleFavourite(item.id).then(() => api.wardrobe.get(item.id).then(setItem))}>{item.is_favourite ? "Unfavorite" : "Favorite"}</button>
                            </div>
                            <div className="action-row">
                                <Link className="button-ghost" href="/wardrobe">Back to wardrobe</Link>
                                <Link className="button-ghost" href="/thrift/list">List item</Link>
                            </div>
                        </div>
                    </div>
                </div>
            </SiteShell>
        )
    }
