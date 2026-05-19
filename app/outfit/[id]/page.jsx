"use client"

import React, { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import SiteShell from "@/components/site-shell"
import api, { authTokens } from "@/lib/api"

export default function OutfitDetailPage({ params }) {
    const router = useRouter()
    const searchParams = useSearchParams()
    const { id } = params
    const isNew = searchParams.get("new") === "true"

    const [outfit, setOutfit] = useState(null)
    const [wardrobeItems, setWardrobeItems] = useState([])
    const [isEditing, setIsEditing] = useState(isNew)
    const [selectedIds, setSelectedIds] = useState([])
    const [editName, setEditName] = useState("")
    const [photoFile, setPhotoFile] = useState(null)
    const [photoPreview, setPhotoPreview] = useState("")
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        if (!authTokens.getAccess()) {
            window.location.href = "/login"
            return
        }

        api.outfits.get(id).then((data) => setOutfit(data)).catch(() => {})
        api.wardrobe.list().then((res) => setWardrobeItems(res.results || res)).catch(() => {})
    }, [id])

    useEffect(() => {
        if (outfit) {
            setSelectedIds((outfit.items ?? []).map((item) => item.id))
            setEditName(outfit.name || "")
            setPhotoPreview(outfit.photo || "")
            if (searchParams.get("edit") === "true") {
                setIsEditing(true)
            }
            if (isNew) {
                setIsEditing(true)
            }
        }
    }, [outfit, searchParams, isNew])

    function toggleItem(itemId) {
        setSelectedIds((current) =>
            current.includes(itemId) ? current.filter((name) => name !== itemId) : [...current, itemId]
        )
    }

    async function handleSave() {
        if (saving) return
        setSaving(true)
        try {
            let payload
            if (photoFile) {
                payload = new FormData()
                payload.append('name', editName)
                selectedIds.forEach((itemId) => payload.append('item_ids', String(itemId)))
                payload.append('photo', photoFile)
            } else {
                payload = {
                    name: editName,
                    item_ids: selectedIds,
                }
            }
            await api.outfits.update(id, payload)
            router.push("/outfit")
        } catch {
            // ignore error for now
        } finally {
            setSaving(false)
        }
    }

    async function handleDelete() {
        if (!confirm("Delete this outfit?")) return
        try {
            await api.outfits.delete(id)
            router.push("/outfit")
        } catch {
            // ignore delete failure
        }
    }

    if (!outfit) return <div>Loading…</div>

    return (
        <SiteShell title={outfit.name} subtitle={`${outfit.items?.length ?? outfit.item_count} items`}>
            <div className="section" style={{ gap: 16 }}>
                {!isNew && (
                    <div className="action-row">
                        <button className="button" onClick={() => setIsEditing((state) => !state)}>
                            {isEditing ? "Cancel edit" : "Edit outfit"}
                        </button>
                        <button className="button-ghost" onClick={handleDelete}>Delete outfit</button>
                    </div>
                )}

                {isEditing ? (
                    <div className="panel">
                        <div className="section">
                            <label className="field-label">Outfit name</label>
                            <input
                                className="field-input"
                                value={editName}
                                onChange={(event) => setEditName(event.target.value)}
                                placeholder="Enter outfit name"
                            />
                        </div>
                        <div className="section">
                            <label className="field-label">Outfit image</label>
                            <input
                                className="field-input"
                                type="file"
                                accept="image/*"
                                onChange={(event) => {
                                    const file = event.target.files?.[0] ?? null
                                    setPhotoFile(file)
                                    if (file) {
                                        setPhotoPreview(URL.createObjectURL(file))
                                    } else {
                                        setPhotoPreview(outfit?.photo || "")
                                    }
                                }}
                            />
                            {photoPreview ? (
                                <div style={{ borderRadius: 14, overflow: "hidden", marginTop: 12 }}>
                                    <img
                                        src={photoPreview}
                                        alt="Outfit preview"
                                        style={{ width: "100%", display: "block" }}
                                    />
                                </div>
                            ) : null}
                        </div>

                        <div className="section">
                            <div className="section-header">
                                <div>
                                    <h4 className="card-title">Pick items from your wardrobe</h4>
                                    <p className="card-subtitle">Choose the top, bottom, and accessories you want in this outfit.</p>
                                </div>
                            </div>

                            <div className="gallery-grid">
                                {wardrobeItems.map((item) => {
                                    const selected = selectedIds.includes(item.id)
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            className={`thrift-card ${selected ? "active" : ""}`}
                                            onClick={() => toggleItem(item.id)}
                                            style={{ textAlign: "left" }}
                                        >
                                            <div className="card-body">
                                                <h4 className="card-title">{item.name}</h4>
                                                <p className="card-subtitle">{(item.tags ?? []).map((tag) => tag.name).join(" · ") || "No tags"}</p>
                                                <div className="card-foot">
                                                    <span className="pill">{selected ? "Selected" : "Add"}</span>
                                                </div>
                                            </div>
                                        </button>
                                    )
                                })}
                            </div>

                            <div className="action-row" style={{ marginTop: 12 }}>
                                <button className="button" onClick={handleSave} disabled={saving}>
                                    {saving ? "Saving…" : "Save outfit"}
                                </button>
                                <button
                                    className="button-ghost"
                                    onClick={() => {
                                        if (isNew) {
                                            router.push("/outfit")
                                        } else {
                                            setIsEditing(false)
                                        }
                                    }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        {outfit.photo ? (
                            <div className="panel" style={{ padding: 0, overflow: "hidden" }}>
                                <img src={outfit.photo} alt={outfit.name} style={{ width: "100%", display: "block" }} />
                            </div>
                        ) : null}
                        <div className="panel">
                            <div className="chip-row">
                                {(outfit.items ?? []).map((item) => (
                                    <span key={item.id} className="pill">{item.name}</span>
                                ))}
                            </div>
                            {!(outfit.items ?? []).length && (
                                <p className="muted">This outfit has no items yet. Edit it to choose wardrobe pieces.</p>
                            )}
                        </div>
                    </>
                )}
            </div>
        </SiteShell>
    )
}
