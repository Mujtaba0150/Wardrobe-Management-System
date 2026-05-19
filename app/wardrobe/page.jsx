"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import SiteShell from "@/components/site-shell"
import api, { authTokens } from "@/lib/api"

export default function WardrobePage() {
    const router = useRouter()
    const [items, setItems] = useState([])
    const [search, setSearch] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")
    const [tagFilter, setTagFilter] = useState("all")

    useEffect(() => {
        if (!authTokens.getAccess()) window.location.href = "/login"
        api.wardrobe.list().then((res) => setItems(res.results || res)).catch(() => {})
    }, [])

    const tagOptions = Array.from(
        new Set(items.flatMap((item) => (item.tags ?? []).map((tag) => tag.name)))
    ).sort()

    const filteredItems = items.filter((item) => {
        const query = search.trim().toLowerCase()
        const nameMatch = item.name?.toLowerCase().includes(query)
        const tagMatch = (item.tags ?? []).some((tag) => tag.name.toLowerCase().includes(query))
        const searchMatch = !query || nameMatch || tagMatch
        const statusMatch = statusFilter === "all" || item.status === statusFilter
        const tagFilterMatch = tagFilter === "all" || (item.tags ?? []).some((tag) => tag.name === tagFilter)
        return searchMatch && statusMatch && tagFilterMatch
    })

    return (
        <SiteShell title="Wardrobe" subtitle="Your tracked clothing items.">
            <div className="section">
                <div className="action-row">
                    <input
                        className="field-input"
                        type="search"
                        placeholder="Search wardrobe…"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                    <select className="field-input" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                        <option value="all">All status</option>
                        <option value="clean">Clean</option>
                        <option value="dirty">Dirty</option>
                    </select>
                    <select className="field-input" value={tagFilter} onChange={(event) => setTagFilter(event.target.value)}>
                        <option value="all">All tags</option>
                        {tagOptions.map((tag) => (
                            <option key={tag} value={tag}>{tag}</option>
                        ))}
                    </select>
                </div>
                <div className="action-row">
                    <Link className="button" href="/wardrobe/add">Add item</Link>
                    <Link className="button-ghost" href="/thrift">Sell item</Link>
                </div>
                <div className="gallery-grid" style={{ marginTop: 12 }}>
                    {filteredItems.length === 0 ? (
                        <div className="panel">No wardrobe items found.</div>
                    ) : (
                        filteredItems.map((item) => (
                            <div
                                key={item.id}
                                className="item-card"
                                style={{ cursor: "pointer", position: "relative" }}
                                onClick={() => router.push(`/wardrobe/${item.id}`)}
                            >
                                <div
                                className="image-block"
                                style={item.photo_url ? {
                                    backgroundImage: `url(${item.photo_url})`,
                                    backgroundSize: "cover",
                                    backgroundPosition: "center",
                                } : {}}
                            >
                                <span className="image-chip">{item.status_display}</span>
                                {!item.photo_url ? <span style={{ fontSize: 54 }}>✦</span> : null}
                            </div>
                                        <div className="card-body">
                                    <div className="section-header">
                                        <div>
                                            <h4 className="card-title">{item.name}</h4>
                                            <p className="card-subtitle">{(item.tags ?? []).slice(0, 3).map((t) => t.name).join(" · ")}</p>
                                        </div>
                                        <button
                                            type="button"
                                            className="icon-button"
                                            aria-label="Edit wardrobe item"
                                            onClick={(event) => {
                                                event.stopPropagation()
                                                router.push(`/wardrobe/${item.id}?edit=true`)
                                            }}
                                            style={{ width: "auto", minWidth: 0 }}
                                        >
                                            ✎
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </SiteShell>
    )
}
