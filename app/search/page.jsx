"use client"

import SiteShell from "@/components/site-shell"

export default function SearchPage() {
    return (
        <SiteShell title="Search" subtitle="Find items, tags, and thrift listings.">
            <div className="section">
                <input className="input" placeholder="Search wardrobe or thrift" />
            </div>
        </SiteShell>
    )
}
