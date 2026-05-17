"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import api, { authTokens } from "./api"

const AccessibilityContext = createContext(undefined)

export function AccessibilityProvider({ children }) {
    const [settings, setSettings] = useState(null)
    const [loading, setLoading] = useState(true)
    const pathname = usePathname()

    useEffect(() => {
        const accessToken = authTokens.getAccess()

        if (!accessToken) {
            setSettings(null)
            applyAccessibilitySettings(null)
            setLoading(false)
            return
        }

        setLoading(true)
        api.auth
            .accessibility()
            .then((data) => {
                setSettings(data)
                applyAccessibilitySettings(data)
            })
            .catch((error) => console.error("Failed to load accessibility settings", error))
            .finally(() => setLoading(false))
    }, [pathname])

    async function updateSetting(key, value) {
        if (!settings) return
        try {
            const updated = await api.auth.updateAccessibility({ [key]: value })
            setSettings(updated)
            applyAccessibilitySettings(updated)
        } catch (error) {
            console.error("Failed to update accessibility setting", error)
        }
    }

    return (
        <AccessibilityContext.Provider value={{ settings, updateSetting, loading }}>
            {children}
        </AccessibilityContext.Provider>
    )
}

export function useAccessibility() {
    const context = useContext(AccessibilityContext)
    if (!context) {
        throw new Error("useAccessibility must be used within AccessibilityProvider")
    }
    return context
}

function applyAccessibilitySettings(settings) {
    const root = document.documentElement
    root.classList.remove("large-text", "high-contrast", "reduce-motion", "screen-reader")

    if (!settings) return

    if (settings.large_text) {
        root.classList.add("large-text")
    } else {
        root.classList.remove("large-text")
    }

    if (settings.high_contrast) {
        root.classList.add("high-contrast")
    } else {
        root.classList.remove("high-contrast")
    }

    if (settings.reduce_motion) {
        root.classList.add("reduce-motion")
    } else {
        root.classList.remove("reduce-motion")
    }

    if (settings.screen_reader) {
        root.classList.add("screen-reader")
    } else {
        root.classList.remove("screen-reader")
    }
}
