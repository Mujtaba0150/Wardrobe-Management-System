const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"

const getCookie = (name) => {
    if (typeof document === "undefined") return null
    const match = document.cookie.match(new RegExp(`(?:^|; )${name.replace(/[.$?*|{}()[\]\\/+^]/g, "\\$&")}=(.*?)(?:;|$)`))
    return match ? decodeURIComponent(match[1]) : null
}

const setCookie = (name, value, days) => {
    if (typeof document === "undefined") return
    const expires = new Date(Date.now() + days * 86400000).toUTCString()
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; samesite=lax`
}

const removeCookie = (name) => {
    if (typeof document === "undefined") return
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; samesite=lax`
}

const isFormData = (body) => typeof FormData !== "undefined" && body instanceof FormData

function extractErrorMessage(payload) {
    if (typeof payload === "string") return payload
    if (Array.isArray(payload)) {
        const messages = payload.map((item) => extractErrorMessage(item)).filter(Boolean)
        return messages.length > 0 ? messages.join(" ") : null
    }
    if (payload && typeof payload === "object") {
        const entries = Object.entries(payload)
        const messages = entries
            .map(([key, value]) => {
                const message = extractErrorMessage(value)
                if (!message) return null
                if (key === "detail" || key === "non_field_errors") return message
                return `${key}: ${message}`
            })
            .filter(Boolean)
        return messages.length > 0 ? messages.join(" • ") : null
    }
    return null
}

async function request(path, options = {}, retried = false) {
    const headers = new Headers(options.headers)
    const body = options.body
    const token = getCookie("access_token")

    if (token) headers.set("Authorization", `Bearer ${token}`)
    if (body && !isFormData(body) && !headers.has("Content-Type")) headers.set("Content-Type", "application/json")

    const response = await fetch(`${API_BASE}${path}`, { ...options, headers })

    if (response.status === 401 && !retried && !options.skipAuthRefresh) {
        const refreshed = await refreshAccessToken()
        if (refreshed) return request(path, options, true)
        throw new Error("Authentication required")
    }

    if (response.status === 401 && options.skipAuthRefresh) {
        const errorData = await response.json().catch(() => ({}))
        const message = extractErrorMessage(errorData) ?? options.unauthorizedMessage ?? "Username or password is incorrect."
        throw new Error(message)
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        const message = extractErrorMessage(errorData) ?? `API Error: ${response.status}`
        throw new Error(message)
    }

    if (response.status === 204) return undefined
    return response.json()
}

async function refreshAccessToken() {
    const refresh = getCookie("refresh_token")
    if (!refresh) return false

    try {
        const response = await fetch(`${API_BASE}/auth/token/refresh/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refresh }),
        })
        if (!response.ok) return false
        const data = await response.json()
        setCookie("access_token", data.access, 1)
        return true
    } catch {
        removeCookie("access_token")
        removeCookie("refresh_token")
        return false
    }
}

export const authTokens = {
    getAccess: () => getCookie("access_token"),
    getRefresh: () => getCookie("refresh_token"),
    set(access, refresh) {
        setCookie("access_token", access, 1)
        setCookie("refresh_token", refresh, 30)
    },
    clear() {
        removeCookie("access_token")
        removeCookie("refresh_token")
    },
}

export const api = {
    auth: {
        login: (username, password) =>
            request("/auth/login/", {
                method: "POST",
                skipAuthRefresh: true,
                unauthorizedMessage: "Username or password is incorrect.",
                body: JSON.stringify({ username, password }),
            }),
        register: (data) => request("/auth/register/", { method: "POST", body: JSON.stringify(data) }),
        logout: () => request("/auth/logout/", { method: "POST", body: JSON.stringify({ refresh: authTokens.getRefresh() }) }),
        me: () => request("/auth/me/"),
        updateMe: (data) => request("/auth/me/", { method: "PATCH", body: JSON.stringify(data) }),
        styleProfile: () => request("/auth/me/style/"),
        updateStyleProfile: (data) => request("/auth/me/style/", { method: "PATCH", body: JSON.stringify(data) }),
        accessibility: () => request("/auth/me/accessibility/"),
        updateAccessibility: (data) => request("/auth/me/accessibility/", { method: "PATCH", body: JSON.stringify(data) }),
        deleteAccount: () => request("/auth/delete-account/", { method: "POST", body: JSON.stringify({}) }),
        dashboard: () => request("/auth/dashboard/"),
    },
    wardrobe: {
        list: (params) => {
            const query = params ? `?${new URLSearchParams(params).toString()}` : ""
            return request(`/wardrobe/items/${query}`)
        },
        get: (id) => request(`/wardrobe/items/${id}/`),
        create: (data) => request("/wardrobe/items/", { method: "POST", body: data }),
        update: (id, data) => request(`/wardrobe/items/${id}/`, { method: "PATCH", body: data instanceof FormData ? data : JSON.stringify(data) }),
        delete: (id) => request(`/wardrobe/items/${id}/`, { method: "DELETE" }),
        markWorn: (id) => request(`/wardrobe/items/${id}/worn/`, { method: "POST" }),
        toggleFavourite: (id) => request(`/wardrobe/items/${id}/favourite/`, { method: "POST" }),
        duplicates: (id) => request(`/wardrobe/items/${id}/duplicates/`),
        stats: () => request("/wardrobe/stats/"),
        tags: (search) => {
            const query = search ? `?search=${encodeURIComponent(search)}` : ""
            return request(`/wardrobe/tags/${query}`)
        },
    },
    outfits: {
        list: () => request("/outfits/"),
        get: (id) => request(`/outfits/${id}/`),
        create: (data) => request("/outfits/", { method: "POST", body: data instanceof FormData ? data : JSON.stringify(data) }),
        update: (id, data) => request(`/outfits/${id}/`, { method: "PATCH", body: data instanceof FormData ? data : JSON.stringify(data) }),
        delete: (id) => request(`/outfits/${id}/`, { method: "DELETE" }),
        dailyPick: () => request("/outfits/daily-pick/"),
        weatherSuggestions: (weather, temp) => request(`/outfits/suggest/?weather=${encodeURIComponent(weather)}&temp=${temp}`),
        swipe: (data) => request("/outfits/swipe/", { method: "POST", body: JSON.stringify(data) }),
    },
    thrift: {
        list: (params) => {
            const query = params ? `?${new URLSearchParams(params).toString()}` : ""
            return request(`/thrift/${query}`)
        },
        get: (id) => request(`/thrift/${id}/`),
        create: (data) => request("/thrift/", { method: "POST", body: data }),
        myListings: (status) => {
            const query = status ? `?status=${encodeURIComponent(status)}` : ""
            return request(`/thrift/my-listings/${query}`)
        },
        markSold: (id) => request(`/thrift/${id}/sold/`, { method: "POST" }),
        toggleWishlist: (listingId) => request("/thrift/wishlist/", { method: "POST", body: JSON.stringify({ listing_id: listingId }) }),
        wishlist: () => request("/thrift/wishlist/"),
    },
    ml: {
        autoTag: (photo, itemId) => {
            const formData = new FormData()
            formData.append("photo", photo)
            if (typeof itemId === "number") formData.append("item_id", String(itemId))
            return request("/ml/auto-tag/", { method: "POST", body: formData })
        },
        styleEvolution: () => request("/ml/style-evolution/"),
        duplicates: (itemId) => request(`/ml/duplicates/${itemId}/`),
    },
}

export default api
