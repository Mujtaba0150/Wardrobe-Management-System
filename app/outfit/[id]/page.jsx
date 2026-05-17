"use client"

import { useEffect, useState } from "react"
import SiteShell from "@/components/site-shell"
import api, { authTokens } from "@/lib/api"

export default function OutfitDetailPage({ params }) {
    const { id } = params
    const [outfit, setOutfit] = useState(null)

    useEffect(() => {
        if (!authTokens.getAccess()) window.location.href = "/login"
        api.outfits.get(id).then((data) => setOutfit(data)).catch(() => {})
    }, [id])

    if (!outfit) return <div>Loading…</div>

    return (
        <SiteShell title={outfit.name} subtitle={`${outfit.items?.length ?? outfit.item_count} items`}>
            <div className="section">
                <div className="panel">
                    <div className="chip-row">
                        {(outfit.items ?? []).map((item) => <span key={item.id} className="pill">{item.name}</span>)}
                    </div>
                </div>
            </div>
        </SiteShell>
    )
}
