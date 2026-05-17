"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import SiteShell from "@/components/site-shell"
import { api, authTokens } from "@/lib/api"

export default function AddItemPage() {
    const [name, setName] = useState("")
    const [purchasePrice, setPurchasePrice] = useState("")
    const [status, setStatus] = useState("clean")
    const [notes, setNotes] = useState("")
    const [photo, setPhoto] = useState(null)
    const [tags, setTags] = useState([])
    const [selectedTagIds, setSelectedTagIds] = useState([])
    const [autoTags, setAutoTags] = useState([])
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState(null)

    useEffect(() => {
        if (!authTokens.getAccess()) window.location.href = "/login"
        api.wardrobe.tags().then((res) => {
            const tagsList = Array.isArray(res) ? res : res?.results || []
            setTags(tagsList)
        }).catch(() => undefined)
    }, [])

    async function runAutoTag() {
        if (!photo) return setMessage("Choose a photo first.")
        setLoading(true)
        setMessage(null)
        try {
            const result = await api.ml.autoTag(photo)
            setAutoTags(result.predictions)
        } finally {
            setLoading(false)
        }
    }

    async function saveItem() {
        if (!name.trim()) return setMessage("Item name is required.")
        setLoading(true)
        setMessage(null)
        try {
            const formData = new FormData()
            formData.append("name", name)
            if (purchasePrice) formData.append("purchase_price", purchasePrice)
            formData.append("status", status)
            if (notes) formData.append("notes", notes)
            if (photo) formData.append("photo", photo)
            selectedTagIds.forEach((id) => formData.append("tag_ids", String(id)))
            await api.wardrobe.create(formData)
            window.location.href = "/wardrobe"
        } catch (error) {
            setMessage(error instanceof Error ? error.message : "Could not save item")
        } finally {
            setLoading(false)
        }
    }

    return (
        <SiteShell title="Add item" subtitle="Upload a photo, extract predictions, and store the item in the wardrobe backend.">
            <div className="stack-grid">
                <div className="panel">
                    <div className="section">
                        <input className="input" placeholder="Item name" value={name} onChange={(event) => setName(event.target.value)} />
                        <div className="two-col">
                            <input className="input" placeholder="Purchase price" value={purchasePrice} onChange={(event) => setPurchasePrice(event.target.value)} />
                            <select className="select" value={status} onChange={(event) => setStatus(event.target.value)}>
                                <option value="clean">Clean</option>
                                <option value="dirty">Dirty</option>
                                <option value="wash">In Wash</option>
                                <option value="dry_cleaner">At Dry Cleaner</option>
                                <option value="away">Away / Traveling</option>
                                <option value="unavailable">Unavailable</option>
                            </select>
                        </div>
                        <textarea className="textarea" placeholder="Notes" value={notes} onChange={(event) => setNotes(event.target.value)} />
                        <input className="input" type="file" accept="image/*" onChange={(event) => setPhoto(event.target.files?.[0] ?? null)} />
                        <div className="action-row">
                            <button className="button-ghost" onClick={runAutoTag} disabled={loading}>{loading ? "Tagging…" : "Auto-tag photo"}</button>
                            <button className="button" onClick={saveItem} disabled={loading}>Save item</button>
                        </div>
                        {message ? <div className="pill" style={{ color: "var(--blush)" }}>{message}</div> : null}
                    </div>
                </div>

                <div className="panel">
                    <h3 className="card-title">AI suggestions</h3>
                    <p className="card-subtitle">Predictions from the ML endpoint can be added to the item after upload.</p>
                    <div className="chip-row" style={{ marginTop: 12 }}>
                        {autoTags.length ? autoTags.map((tag) => <span key={tag.label} className="pill">{tag.label} {(tag.confidence * 100).toFixed(0)}%</span>) : <span className="pill">Upload a photo to see predictions</span>}
                    </div>
                    <div className="chip-row" style={{ marginTop: 12 }}>
                        {tags.slice(0, 14).map((tag) => (
                            <button key={tag.id} className={`chip ${selectedTagIds.includes(tag.id) ? "active" : ""}`} onClick={() => setSelectedTagIds((current) => current.includes(tag.id) ? current.filter((id) => id !== tag.id) : [...current, tag.id])}>
                                {tag.name}
                            </button>
                        ))}
                    </div>
                    <div style={{ marginTop: 14 }}>
                        <Link className="button-ghost" href="/wardrobe">Back to wardrobe</Link>
                    </div>
                </div>
            </div>
        </SiteShell>
    )
}
