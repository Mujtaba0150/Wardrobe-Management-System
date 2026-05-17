"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import SiteShell from "@/components/site-shell"
import api, { authTokens } from "@/lib/api"

export default function OutfitsPage() {
    const [outfits, setOutfits] = useState([])

    useEffect(() => {
        if (!authTokens.getAccess()) window.location.href = "/login"
        api.outfits.list().then((res) => setOutfits(res.results || res)).catch(() => {})
    }, [])

    return (
        <SiteShell title="Outfits" subtitle="Saved outfits and daily picks.">
            <div className="section">
                <div className="action-row">
                    <Link className="button" href="/outfit">New outfit</Link>
                </div>
                <div className="stack-grid" style={{ marginTop: 12 }}>
                    {outfits.map((o) => (
                        <Link href={`/outfit/${o.id}`} key={o.id} className="panel" style={{ display: "block" }}>
                            <div className="section-header">
                                <div>
                                    <h4 className="card-title">{o.name}</h4>
                                    <p className="card-subtitle">{o.item_count ?? o.items?.length} items</p>
                                </div>
                                <span className="pill">{o.created_at}</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </SiteShell>
    )
}
