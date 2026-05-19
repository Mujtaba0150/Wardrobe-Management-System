"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import SiteShell from "@/components/site-shell"
import api, { authTokens } from "@/lib/api"

function formatDateTime(value) {
    if (!value) return ""
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value
    return date.toLocaleString([], {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    })
}

export default function OutfitsPage() {
    const router = useRouter()
    const [outfits, setOutfits] = useState([])
    const [creating, setCreating] = useState(false)
    const [search, setSearch] = useState("")

    useEffect(() => {
        if (!authTokens.getAccess()) window.location.href = "/login"
        api.outfits.list().then((res) => setOutfits(res.results || res)).catch(() => {})
    }, [])

    async function handleCreateOutfit() {
        if (creating) return
        setCreating(true)
        try {
            const newOutfit = await api.outfits.create({ name: "New outfit" })
            router.push(`/outfit/${newOutfit.id}?new=true`)
        } catch {
            setCreating(false)
        }
    }

    async function handleEditOutfit(event, id) {
        event.stopPropagation()
        router.push(`/outfit/${id}?edit=true`)
    }

    async function handleDeleteOutfit(event, id) {
        event.stopPropagation()
        if (!confirm("Delete this outfit?")) return
        try {
            await api.outfits.delete(id)
            setOutfits((current) => current.filter((outfit) => outfit.id !== id))
        } catch {
            // ignore delete failure
        }
    }

    const filteredOutfits = outfits.filter((o) => {
        const query = search.trim().toLowerCase()
        if (!query) return true
        const nameMatch = o.name?.toLowerCase().includes(query)
        const itemsMatch = (o.items ?? []).some((item) => {
            const itemNameMatch = item.name?.toLowerCase().includes(query)
            const itemTagMatch = (item.tags ?? []).some((tag) => tag.name.toLowerCase().includes(query))
            return itemNameMatch || itemTagMatch
        })
        return nameMatch || itemsMatch
    })

    return (
        <SiteShell title="Outfits" subtitle="Saved outfits and daily picks.">
            <div className="section">
                <div className="action-row">
                    <input
                        className="field-input"
                        type="search"
                        placeholder="Search outfits…"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                    <button className="button" onClick={handleCreateOutfit} disabled={creating}>
                        {creating ? "Creating…" : "New outfit"}
                    </button>
                </div>
                <div className="stack-grid" style={{ marginTop: 12 }}>
                    {filteredOutfits.length === 0 ? (
                        <div className="panel">No outfits found.</div>
                    ) : (
                        filteredOutfits.map((o) => {
                            const outfitImage = o.photo || o.photo_url
                            return (
                                <div
                                    key={o.id}
                                    className="panel"
                                    style={{ display: "block", cursor: "pointer", overflow: "hidden" }}
                                    onClick={() => router.push(`/outfit/${o.id}`)}
                                >
                                    <div
                                        className="image-block"
                                        style={outfitImage ? {
                                            backgroundImage: `url(${outfitImage})`,
                                            backgroundSize: "cover",
                                            backgroundPosition: "center",
                                            minHeight: 220,
                                        } : {}}
                                    >
                                        {!outfitImage ? <span style={{ fontSize: 54 }}>✦</span> : null}
                                    </div>
                                    <div className="card-body">
                                        <div className="section-header">
                                            <div>
                                                <h4 className="card-title">{o.name}</h4>
                                                <p className="card-subtitle">{o.item_count ?? o.items?.length} items</p>
                                            </div>
                                            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                                                <button
                                                    type="button"
                                                    className="icon-button"
                                                    aria-label="Edit outfit"
                                                    onClick={(event) => handleEditOutfit(event, o.id)}
                                                >
                                                    ✎
                                                </button>
                                                <button
                                                    type="button"
                                                    className="icon-button"
                                                    aria-label="Delete outfit"
                                                    onClick={(event) => handleDeleteOutfit(event, o.id)}
                                                >
                                                    🗑
                                                </button>
                                                <span className="pill">{formatDateTime(o.created_at)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        })
                    )}
                </div>
            </div>
        </SiteShell>
    )
}
