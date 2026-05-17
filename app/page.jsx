import Link from "next/link"

export default function Page() {
    return (
        <div style={{ minHeight: "100svh", width: "100%", background: "linear-gradient(180deg,#185e52 0%, #153b35 100%)", display: "flex", alignItems: "stretch", color: "#fff" }}>
            {/* Left column: stacked headline */}
            <div style={{ width: "44%", padding: "48px 64px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "flex-start" }}>
                <div style={{ fontSize: 12, letterSpacing: 2, opacity: 0.9, marginBottom: 18 }}>A U R A W E A R</div>
                <h1 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 700, fontSize: 72, lineHeight: 0.95, margin: 0, whiteSpace: "pre-wrap" }}>
                    Wear
                    <br />
                    what
                    <br />
                    you
                    <br />
                    love.
                    <br />
                    Waste
                    <br />
                    nothing.
                </h1>
                <p style={{ marginTop: 18, maxWidth: 520, fontSize: 14, opacity: 0.9 }}>Sign in to access your wardrobe, outfits, thrift listings, and profile.</p>
            </div>

            {/* Right column: decorative area */}
            <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", right: -80, top: -40, width: 320, height: 320, borderRadius: "50%", background: "rgba(255,255,255,0.03)" }} />

                {/* Bottom-left CTA card */}
                <div style={{ position: "absolute", left: 24, bottom: 24, maxWidth: 520, width: "min(78%, 520px)" }}>
                    <div style={{ background: "rgba(255,255,255,0.94)", color: "var(--foreground)", borderRadius: 18, padding: "20px 22px", boxShadow: "0 10px 30px rgba(0,0,0,0.18)", border: "1px solid rgba(0,0,0,0.04)" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                            <div>
                                <div style={{ fontSize: 14, fontWeight: 700, color: "rgba(0,0,0,0.7)" }}>Start here</div>
                                <div style={{ marginTop: 8, color: "rgba(0,0,0,0.6)", fontSize: 13 }}>Sign in or create an account.</div>
                            </div>
                        </div>

                        <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
                            <Link href="/login" style={{ flex: 1, textDecoration: "none" }}>
                                <button className="button" style={{ width: "100%", background: "#0f6e56", borderRadius: 12, padding: "12px 18px", color: "#fff", border: "none", fontWeight: 700 }}>Sign in</button>
                            </Link>

                            <Link href="/register" style={{ flex: 1, textDecoration: "none" }}>
                                <button style={{ width: "100%", background: "transparent", borderRadius: 12, padding: "12px 18px", color: "#0f6e56", border: "1px solid rgba(15,110,86,0.16)", fontWeight: 700 }}>Create account</button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
