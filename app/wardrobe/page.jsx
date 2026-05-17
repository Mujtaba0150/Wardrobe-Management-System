"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import SiteShell from "@/components/site-shell"
import api, { authTokens } from "@/lib/api"

export default function WardrobePage() {
    const [items, setItems] = useState([])

    useEffect(() => {
        if (!authTokens.getAccess()) window.location.href = "/login"
        api.wardrobe.list().then((res) => setItems(res.results || res)).catch(() => {})
    }, [])

    return (
        <SiteShell title="Wardrobe" subtitle="Your tracked clothing items.">
            <div className="section">
                <div className="action-row">
                    <Link className="button" href="/wardrobe/add">Add item</Link>
                    <Link className="button-ghost" href="/thrift">Sell item</Link>
                </div>
                <div className="gallery-grid" style={{ marginTop: 12 }}>
                    {items.map((item) => (
                        <Link href={`/wardrobe/${item.id}`} key={item.id} className="item-card">
                            <div className="image-block"><span className="image-chip">{item.status_display}</span><span style={{ fontSize: 54 }}>✦</span></div>
                            <div className="card-body">
                                <h4 className="card-title">{item.name}</h4>
                                <p className="card-subtitle">{item.tags.map((t) => t.name).slice(0, 3).join(" · ")}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </SiteShell>
    )
}
