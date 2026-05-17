"use client"

import { useState } from "react"
import Link from "next/link"
import api, { authTokens } from "@/lib/api"

export default function RegisterPage() {
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [password2, setPassword2] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    async function onSubmit() {
        setLoading(true)
        setError(null)
        try {
            const result = await api.auth.register({ username, email, password, password2 })
            authTokens.set(result.access, result.refresh)
            window.location.href = "/home"
        } catch (err) {
            setError(err instanceof Error ? err.message : "Registration failed")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ display: "grid", placeItems: "center", minHeight: "100svh", background: "rgba(15, 110, 86, .04)" }}>
            <div className="panel" style={{ width: "min(100%, 460px)", margin: "20px" }}>
                <div className="eyebrow">AuraWear</div>
                <h1 className="headline" style={{ fontSize: 36 }}>Create account</h1>
                <div className="section">
                    <input className="input" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
                    <input className="input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                    <input className="input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
                    <input className="input" type="password" placeholder="Confirm password" value={password2} onChange={(e) => setPassword2(e.target.value)} />
                    {error ? <div className="muted">{error}</div> : null}
                    <div className="action-row">
                        <button className="button" onClick={onSubmit} disabled={loading}>{loading ? "Creating…" : "Create account"}</button>
                        <Link className="button-ghost" href="/login">Back to sign in</Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
