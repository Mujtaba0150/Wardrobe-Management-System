"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import SiteShell from "@/components/site-shell"
import { api, authTokens } from "@/lib/api"

export default function ThriftDetailPage() {
    const params = useParams()
    const [item, setItem] = useState(null)

    useEffect(() => {
        if (!authTokens.getAccess()) window.location.href = "/login"
        api.thrift.get(Number(params.id)).then(setItem).catch(() => undefined)
    }, [params.id])

    if (!item) {
        return <SiteShell title="Listing detail" subtitle="Loading thrift listing…"><div className="panel">Loading…</div></SiteShell>
    }

    return (
        <SiteShell title={item.title} subtitle="Dedicated listing route using the thrift backend.">
            <div className="stack-grid">
                <div className="panel">
                    <div className="image-block" style={{ borderRadius: 22 }}>
                        <div className="image-chip">{item.condition_display}</div>
                        <div style={{ fontSize: 82 }}>🏷</div>
                    </div>
                    <div className="section" style={{ marginTop: 14 }}>
                        <p className="card-subtitle">{item.tags.map((tag) => tag.name).join(" · ") || "No tags"}</p>
                        <div className="mini-grid">
                            <div className="stat-card"><div className="stat-value">Rs {item.asking_price}</div><div className="stat-label">Asking price</div></div>
                            <div className="stat-card"><div className="stat-value">{item.views_count}</div><div className="stat-label">Views</div></div>
                        </div>
                        <div className="action-row">
                            <button className="button" onClick={() => api.thrift.toggleWishlist(item.id).then(() => api.thrift.get(item.id).then(setItem))}>{item.is_wishlisted ? "Wishlisted" : "Add to wishlist"}</button>
                            <Link className="button-ghost" href="/thrift">Back to thrift</Link>
                        </div>
                    </div>
                </div>
            </div>
        </SiteShell>
    )
}
