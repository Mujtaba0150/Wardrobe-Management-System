"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { api, authTokens } from "@/lib/api"

const STEP_CONFIG = [
    {
        question: "What's your aesthetic vibe?",
        instruction: "Pick up to 2",
        key: "aesthetics",
        type: "multi",
        options: ["minimal", "maximalist", "streetwear", "ethnic", "fusion", "formal"],
        descriptions: {
            minimal: "Clean & quiet",
            maximalist: "Bold & expressive",
            streetwear: "Urban & casual",
            ethnic: "Traditional roots",
            fusion: "East meets West",
            formal: "Sharp & polished",
        },
    },
    {
        question: "How do you prefer to fit?",
        instruction: "Pick 1",
        key: "preferred_fit",
        type: "single",
        options: ["loose", "relaxed", "fitted"],
        descriptions: { loose: "Oversized & flow", relaxed: "Comfortable ease", fitted: "Tailored & sleek" },
    },
    {
        question: "What's your color personality?",
        instruction: "Pick up to 2",
        key: "colour_personality",
        type: "multi",
        options: ["cool", "warm", "neutral", "all"],
        descriptions: { cool: "Blues & teals", warm: "Oranges & golds", neutral: "Blacks & grays", all: "Everything goes" },
    },
    {
        question: "How's your wardrobe split?",
        instruction: "Pick 1",
        key: "wardrobe_split",
        type: "single",
        options: ["casual", "mixed", "formal"],
        descriptions: { casual: "Mostly everyday", mixed: "Balanced mix", formal: "More dressy" },
    },
    {
        question: "Sustainability matters?",
        instruction: "Pick 1",
        key: "sustainability",
        type: "single",
        options: ["very", "trying", "not_yet"],
        descriptions: { very: "Very important", trying: "Working on it", not_yet: "Not yet" },
    },
]

export default function QuizPage() {
    const [step, setStep] = useState(0)
    const [profile, setProfile] = useState({
        aesthetics: [],
        preferred_fit: "relaxed",
        colour_personality: [],
        wardrobe_split: "mixed",
        sustainability: "trying",
        quiz_completed: false,
        updated_at: "",
    })
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (!authTokens.getAccess()) window.location.href = "/login"
    }, [])

    const currentConfig = STEP_CONFIG[step]
    const currentValue = profile[currentConfig.key]

    function toggleOption(option) {
        if (currentConfig.type === "multi") {
            const arr = Array.isArray(currentValue) ? [...currentValue] : []
            let newArr = []

            if (currentConfig.key === "colour_personality") {
                if (option === "all") {
                    if (arr.includes("all")) {
                        newArr = arr.filter((o) => o !== "all")
                    } else {
                        newArr = ["all"]
                    }
                } else {
                    if (arr.includes("all")) {
                        newArr = [option]
                    } else if (arr.includes(option)) {
                        newArr = arr.filter((o) => o !== option)
                    } else {
                        if (arr.length >= 2) {
                            newArr = arr
                        } else {
                            newArr = [...arr, option]
                        }
                    }
                }
            } else {
                newArr = arr.includes(option) ? arr.filter((o) => o !== option) : [...arr, option]
            }

            setProfile((p) => ({ ...p, [currentConfig.key]: newArr }))
        } else {
            setProfile((p) => ({ ...p, [currentConfig.key]: option }))
        }
    }

    async function handleNext() {
        if (step < STEP_CONFIG.length - 1) {
            setStep(step + 1)
        } else {
            setLoading(true)
            try {
                await api.auth.updateStyleProfile({
                    aesthetics: profile.aesthetics || [],
                    preferred_fit: profile.preferred_fit || "relaxed",
                    colour_personality: profile.colour_personality || [],
                    wardrobe_split: profile.wardrobe_split || "mixed",
                    sustainability: profile.sustainability || "trying",
                })
                window.location.href = "/home"
            } catch (error) {
                console.error("Failed to save profile", error)
                setLoading(false)
            }
        }
    }

    function handleSkip() {
        window.location.href = "/home"
    }

    function handleBack() {
        if (step > 0) {
            setStep(step - 1)
        } else {
            window.location.href = "/onboarding"
        }
    }

    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "100vh",
                padding: "20px",
                background: "rgba(15, 110, 86, .04)",
            }}
        >
            <div
                style={{
                    width: "100%",
                    maxWidth: "480px",
                    background: "rgba(255, 253, 249, 0.84)",
                    backdropFilter: "blur(16px)",
                    border: "1px solid rgba(255, 255, 255, 0.58)",
                    borderRadius: "34px",
                    padding: "28px 24px",
                    boxShadow: "var(--shadow)",
                }}
            >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                    <button
                        onClick={handleBack}
                        style={{
                            background: "none",
                            border: "none",
                            fontSize: 20,
                            color: "var(--sage)",
                            cursor: "pointer",
                            padding: 0,
                        }}
                    >
                        ←
                    </button>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "rgba(15, 110, 86, .6)" }}>
                        Step {step + 1} of {STEP_CONFIG.length}
                    </div>
                    <button
                        onClick={handleSkip}
                        style={{
                            background: "none",
                            border: "none",
                            color: "var(--sage)",
                            fontSize: 14,
                            fontWeight: 600,
                            cursor: "pointer",
                            padding: 0,
                        }}
                    >
                        Skip
                    </button>
                </div>

                <div style={{ marginBottom: 32 }}>
                    <h2
                        style={{
                            fontSize: 24,
                            fontWeight: 700,
                            margin: "0 0 8px 0",
                            lineHeight: 1.2,
                            color: "var(--foreground)",
                        }}
                    >
                        {currentConfig.question}
                    </h2>
                    <p style={{ fontSize: 13, color: "rgba(15, 110, 86, .6)", margin: 0 }}>
                        {currentConfig.instruction}
                    </p>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 28 }}>
                    {currentConfig.options.map((option) => {
                        const isSelected = Array.isArray(currentValue)
                            ? currentValue.includes(option)
                            : currentValue === option
                        const description = currentConfig.descriptions[option]
                        const label = option.includes("_")
                            ? option
                                .split("_")
                                .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
                                .join(" ")
                            : option.charAt(0).toUpperCase() + option.slice(1)

                        return (
                            <button
                                key={option}
                                onClick={() => toggleOption(option)}
                                style={{
                                    padding: "14px 12px",
                                    borderRadius: "18px",
                                    border: isSelected ? "1px solid var(--sage)" : "1px solid rgba(15, 110, 86, .24)",
                                    background: isSelected
                                        ? "rgba(15, 110, 86, .14)"
                                        : "rgba(15, 110, 86, .06)",
                                    textAlign: "left",
                                    cursor: "pointer",
                                    transition: "all 120ms ease",
                                }}
                            >
                                <div style={{ fontWeight: 700, fontSize: 14, color: "var(--foreground)" }}>
                                    {label}
                                </div>
                                <div style={{ fontSize: 12, color: "rgba(15, 110, 86, .6)", marginTop: 4 }}>
                                    {description}
                                </div>
                            </button>
                        )
                    })}
                </div>

                <button
                    onClick={handleNext}
                    disabled={
                        (currentConfig.type === "multi" && (!Array.isArray(currentValue) || currentValue.length === 0)) ||
                        loading
                    }
                    style={{
                        width: "100%",
                        padding: "12px 16px",
                        borderRadius: "12px",
                        border: "none",
                        background: "var(--sage)",
                        color: "#fff",
                        fontWeight: 700,
                        fontSize: 14,
                        cursor: "pointer",
                        transition: "opacity 120ms ease",
                        opacity:
                            (currentConfig.type === "multi" && (!Array.isArray(currentValue) || currentValue.length === 0)) || loading
                                ? 0.5
                                : 1,
                    }}
                >
                    {step === STEP_CONFIG.length - 1 ? (loading ? "Saving…" : "Complete quiz") : "Continue →"}
                </button>

                <p
                    style={{
                        fontSize: 12,
                        color: "rgba(15, 110, 86, .5)",
                        textAlign: "center",
                        marginTop: 16,
                        margin: "16px 0 0 0",
                    }}
                >
                    You can change this anytime in Settings
                </p>
            </div>
        </div>
    )
}
