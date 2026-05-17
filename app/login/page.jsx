"use client"

import { useState } from "react"
import Link from "next/link"
import api, { authTokens } from "@/lib/api"

export default function LoginPage() {
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)

    const errorLines = error?.split(" • ").filter(Boolean) ?? []

    async function onSubmit() {
        setLoading(true)
        setError(null)
        try {
            const result = await api.auth.login(username, password)
            authTokens.set(result.access, result.refresh)
            window.location.href = "/home"
        } catch (err) {
            setError(err instanceof Error ? err.message : "Login failed")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ display: "grid", placeItems: "center", minHeight: "100svh", background: "rgba(15, 110, 86, .04)" }}>
            <div className="panel" style={{ width: "min(100%, 460px)", margin: "20px" }}>
                <div className="eyebrow">AuraWear</div>
                <h1 className="headline" style={{ fontSize: 36 }}>Sign in</h1>
                <div className="section">
                    <input className="input" placeholder="Username" value={username} onChange={(event) => setUsername(event.target.value)} />
                    <input className="input" type="password" placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} />
                    {error ? (
                        <div className="auth-error-banner" role="alert" aria-live="polite">
                            <div className="auth-error-title"></div>
                            <div className="auth-error-lines">
                                {errorLines.map((line) => (
                                    <div key={line} className="auth-error-line">
                                        {line}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : null}
                    <div className="action-row">
                        <button className="button" onClick={onSubmit} disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button>
                        <Link className="button-ghost" href="/register">Create account</Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
