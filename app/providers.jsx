"use client"

import { AccessibilityProvider } from "@/lib/accessibility-context"

export default function Providers({ children }) {
    return <AccessibilityProvider>{children}</AccessibilityProvider>
}
