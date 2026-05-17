"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import SiteShell from "@/components/site-shell"
import { api, authTokens } from "@/lib/api"

export default function ListItemPage() {
    const [wardrobeIds, setWardrobeIds] = useState([])
    const [wardrobeNameMap, setWardrobeNameMap] = useState({})
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [askingPrice, setAskingPrice] = useState("")
    const [condition, setCondition] = useState("good")
    const [tags, setTags] = useState([])
    const [selectedTagIds, setSelectedTagIds] = useState([])

    useEffect(() => {
        if (!authTokens.getAccess()) window.location.href = "/login"
        Promise.allSettled([api.wardrobe.list(), api.wardrobe.tags()]).then(([wardrobeRes, tagsRes]) => {
            if (wardrobeRes.status === "fulfilled") {
                setWardrobeIds(wardrobeRes.value.results.map((item) => item.id))
                setWardrobeNameMap(Object.fromEntries(wardrobeRes.value.results.map((item) => [item.id, item.name])))
            }
            if (tagsRes.status === "fulfilled") {
                const tagsList = Array.isArray(tagsRes.value) ? tagsRes.value : tagsRes.value?.results || []
                setTags(tagsList)
            }
        })
    }, [])

    async function publish() {
        const formData = new FormData()
        if (wardrobeIds[0]) formData.append("clothing_item", String(wardrobeIds[0]))
        formData.append("title", title)
        if (description) formData.append("description", description)
        formData.append("asking_price", askingPrice || "0")
        formData.append("condition", condition)
        selectedTagIds.forEach((id) => formData.append("tag_ids", String(id)))
        await api.thrift.create(formData)
        window.location.href = "/thrift"
    }

    return (
        <SiteShell title="List item" subtitle="Pick a wardrobe item and publish it to the thrift marketplace.">
            <div className="stack-grid">
                <div className="panel">
                    <div className="section">
                        <select className="select" defaultValue={wardrobeIds[0] ?? ""}>
                            {wardrobeIds.map((id) => <option key={id} value={id}>{wardrobeNameMap[id]}</option>)}
                        </select>
                        <input className="input" placeholder="Listing title" value={title} onChange={(event) => setTitle(event.target.value)} />
                        <div className="two-col">
                            <input className="input" placeholder="Asking price" value={askingPrice} onChange={(event) => setAskingPrice(event.target.value)} />
                            <select className="select" value={condition} onChange={(event) => setCondition(event.target.value)}>
                                <option value="like_new">Like new</option>
                                <option value="excellent">Excellent</option>
                                <option value="good">Good</option>
                                <option value="fair">Fair</option>
                            </select>
                        </div>
                        <textarea className="textarea" placeholder="Description" value={description} onChange={(event) => setDescription(event.target.value)} />
                        <div className="chip-row">
                            {tags.slice(0, 16).map((tag) => (
                                <button key={tag.id} className={`chip ${selectedTagIds.includes(tag.id) ? "active" : ""}`} onClick={() => setSelectedTagIds((current) => current.includes(tag.id) ? current.filter((id) => id !== tag.id) : [...current, tag.id])}>
                                    {tag.name}
                                </button>
                            ))}
                        </div>
                        <div className="action-row">
                            <button className="button" onClick={publish}>Publish listing</button>
                            <Link className="button-ghost" href="/thrift">Back to thrift</Link>
                        </div>
                    </div>
                </div>
            </div>
        </SiteShell>
    )
}
