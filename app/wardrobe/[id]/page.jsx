"use client"

import React, { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import SiteShell from "@/components/site-shell"
import api, { authTokens } from "@/lib/api"

export default function WardrobeDetailPage({ params }) {
    const router = useRouter()
    const searchParams = useSearchParams()
    const routeParams = React.use(params)
    const { id } = routeParams
    const [item, setItem] = useState(null)
    const [isEditing, setIsEditing] = useState(false)
    const [editName, setEditName] = useState("")
    const [editPurchasePrice, setEditPurchasePrice] = useState("")
    const [editStatus, setEditStatus] = useState("clean")
    const [editNotes, setEditNotes] = useState("")
    const [tags, setTags] = useState([])
    const [selectedTagIds, setSelectedTagIds] = useState([])
    const [photoFile, setPhotoFile] = useState(null)
    const [photoPreview, setPhotoPreview] = useState("")
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        if (!authTokens.getAccess()) {
            window.location.href = "/login"
            return
        }

        api.wardrobe.get(Number(id)).then(setItem).catch(() => {})
        api.wardrobe.tags().then((res) => {
            const tagsList = Array.isArray(res) ? res : res?.results || []
            setTags(tagsList)
        }).catch(() => {})
    }, [id])

    useEffect(() => {
        if (item) {
            setEditName(item.name || "")
            setEditPurchasePrice(item.purchase_price ?? "")
            setEditStatus(item.status || "clean")
            setEditNotes(item.notes || "")
            setSelectedTagIds((item.tags ?? []).map((tag) => tag.id))
            setPhotoPreview(item.photo_url || "")
        }

        if (searchParams.get("edit") === "true") {
            setIsEditing(true)
        }
    }, [item, searchParams])

    function toggleTag(tagId) {
        setSelectedTagIds((current) =>
            current.includes(tagId) ? current.filter((id) => id !== tagId) : [...current, tagId]
        )
    }

    async function handleSave() {
        if (saving) return
        setSaving(true)
        try {
            const payload = new FormData()
            payload.append("name", editName)
            if (editPurchasePrice !== "") payload.append("purchase_price", editPurchasePrice)
            payload.append("status", editStatus)
            if (editNotes) payload.append("notes", editNotes)
            selectedTagIds.forEach((tagId) => payload.append("tag_ids", String(tagId)))
            if (photoFile) payload.append("photo", photoFile)
            await api.wardrobe.update(id, payload)
            router.push(`/wardrobe/${id}`)
        } catch {
            // ignore save failure
        } finally {
            setSaving(false)
        }
    }

    if (!item) {
        return (
            <SiteShell title="Item detail" subtitle="Loading wardrobe item…">
                <div className="panel">Loading…</div>
            </SiteShell>
        )
    }

    return (
        <SiteShell title={item.name} subtitle="A dedicated route for a single wardrobe item.">
            <div className="stack-grid" style={{ gap: 16 }}>
                <div className="panel">
                    <div className="image-block" style={{ borderRadius: 22, position: "relative" }}>
                        <div className="image-chip">{item.status_display}</div>
                        {item.photo_url ? (
                            <img
                                src={item.photo_url}
                                alt={item.name}
                                style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute", inset: 0, opacity: 0.18 }}
                            />
                        ) : null}
                        <div style={{ fontSize: 82, position: "relative" }}>{item.is_favourite ? "♥" : "✦"}</div>
                    </div>
                    <div className="action-row" style={{ marginTop: 16 }}>
                        <button className="button" onClick={() => setIsEditing((state) => !state)}>
                            {isEditing ? "Cancel edit" : "Edit item"}
                        </button>
                        <Link className="button-ghost" href="/wardrobe">Back to wardrobe</Link>
                    </div>
                </div>

                {isEditing ? (
                    <div className="panel">
                        <div className="section">
                            <label className="field-label">Name</label>
                            <input className="field-input" value={editName} onChange={(event) => setEditName(event.target.value)} />
                        </div>
                        <div className="grid two-col">
                            <div className="section">
                                <label className="field-label">Purchase price</label>
                                <input className="field-input" value={editPurchasePrice} onChange={(event) => setEditPurchasePrice(event.target.value)} />
                            </div>
                            <div className="section">
                                <label className="field-label">Status</label>
                                <select className="field-input" value={editStatus} onChange={(event) => setEditStatus(event.target.value)}>
                                    <option value="clean">Clean</option>
                                    <option value="dirty">Dirty</option>
                                    <option value="wash">In Wash</option>
                                    <option value="dry_cleaner">At Dry Cleaner</option>
                                    <option value="away">Away / Traveling</option>
                                    <option value="unavailable">Unavailable</option>
                                </select>
                            </div>
                        </div>
                        <div className="section">
                            <label className="field-label">Notes</label>
                            <textarea className="textarea" value={editNotes} onChange={(event) => setEditNotes(event.target.value)} />
                        </div>
                        <div className="section">
                            <label className="field-label">Tags</label>
                            <div className="chip-row">
                                {tags.map((tag) => (
                                    <button
                                        key={tag.id}
                                        type="button"
                                        className={`chip ${selectedTagIds.includes(tag.id) ? "active" : ""}`}
                                        onClick={() => toggleTag(tag.id)}
                                    >
                                        {tag.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="section">
                            <label className="field-label">Photo</label>
                            <input
                                className="field-input"
                                type="file"
                                accept="image/*"
                                onChange={(event) => {
                                    const file = event.target.files?.[0] ?? null
                                    setPhotoFile(file)
                                    setPhotoPreview(file ? URL.createObjectURL(file) : item.photo_url || "")
                                }}
                            />
                            {photoPreview ? (
                                <div style={{ borderRadius: 14, overflow: "hidden", marginTop: 12 }}>
                                    <img src={photoPreview} alt="Wardrobe preview" style={{ width: "100%", display: "block" }} />
                                </div>
                            ) : null}
                        </div>
                        <div className="action-row" style={{ marginTop: 12 }}>
                            <button className="button" onClick={handleSave} disabled={saving}>
                                {saving ? "Saving…" : "Save changes"}
                            </button>
                            <button className="button-ghost" onClick={() => setIsEditing(false)}>
                                Cancel
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="panel">
                        <div className="section">
                            <p className="card-subtitle">{(item.tags ?? []).map((tag) => tag.name).join(" · ") || "No tags"}</p>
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
                )}
            </div>
        </SiteShell>
    )
}
