"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import SiteShell from "@/components/site-shell"
import { api, authTokens } from "@/lib/api"

export default function ThriftPage() {
    const [tab, setTab] = useState("browse")
    const [browse, setBrowse] = useState([])
    const [mine, setMine] = useState([])
    const [wishlist, setWishlist] = useState([])

    useEffect(() => {
        if (!authTokens.getAccess()) window.location.href = "/login"
        Promise.allSettled([api.thrift.list(), api.thrift.myListings(), api.thrift.wishlist()]).then(([browseRes, mineRes, wishRes]) => {
            if (browseRes.status === "fulfilled") setBrowse(browseRes.value.results)
            if (mineRes.status === "fulfilled") setMine(mineRes.value.results)
            if (wishRes.status === "fulfilled") setWishlist(wishRes.value)
        })
    }, [])

    const visible = tab === "browse" ? browse : tab === "mine" ? mine : wishlist

    return (
        <SiteShell title="Thrift" subtitle="Browse, list, and save items from the resale marketplace.">
            <div className="section">
                <div className="screen-switches">
                    <button className={`nav-chip ${tab === "browse" ? "active" : ""}`} onClick={() => setTab("browse")}>Browse</button>
                    <button className={`nav-chip ${tab === "mine" ? "active" : ""}`} onClick={() => setTab("mine")}>My listings</button>
                    <button className={`nav-chip ${tab === "wishlist" ? "active" : ""}`} onClick={() => setTab("wishlist")}>Wishlist</button>
                </div>

                <div className="action-row">
                    <Link className="button" href="/thrift/list">List item</Link>
                    <button className="button-ghost" onClick={() => api.thrift.list().then((res) => setBrowse(res.results))}>Refresh</button>
                </div>

                <div className="gallery-grid">
                    {visible.map((item) => (
                        <Link href={`/thrift/${item.id}`} key={item.id} className="thrift-card">
                            <div className="image-block">
                                <div className="image-chip">{item.condition_display}</div>
                                <div style={{ fontSize: 54 }}>🏷</div>
                            </div>
                            <div className="card-body">
                                <h4 className="card-title">{item.title}</h4>
                                <p className="card-subtitle">{(item.tags ?? []).slice(0, 3).map((tag) => tag.name).join(" · ") || "Tagged listing"}</p>
                                <div className="card-foot"><span className="pill">Rs {item.asking_price}</span><span className="muted">{item.views_count} views</span></div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </SiteShell>
    )
}
