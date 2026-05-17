import Link from "next/link"

export default function SettingsPage() {
    return (
        <div className="app-shell">
            <div className="panel" style={{ maxWidth: 860, margin: "0 auto" }}>
                <div className="eyebrow">Settings</div>
                <h1 className="headline" style={{ fontSize: 40 }}>App settings</h1>
                <p className="subline">The responsive rebuild keeps the accessibility and preference screens separate so they can grow with the backend.</p>
                <div className="stack-grid" style={{ marginTop: 18 }}>
                    <Link className="button" href="/profile">Open profile preferences</Link>
                    <Link className="button-ghost" href="/home">Back home</Link>
                </div>
            </div>
        </div>
    )
}
