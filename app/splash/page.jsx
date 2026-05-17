import Link from "next/link"

export default function SplashPage() {
    return (
        <div style={{ display: "grid", placeItems: "center", minHeight: "100svh" }}>
            <div style={{ textAlign: "center" }}>
                <h1 className="headline">AuraWear</h1>
                <p className="card-subtitle">Wear what you love. Waste nothing.</p>
                <div style={{ marginTop: 12 }}>
                    <Link className="button" href="/login">Sign in</Link>
                    <Link className="button-ghost" href="/register">Create account</Link>
                </div>
            </div>
        </div>
    )
}
