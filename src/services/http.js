const BASE_URL = import.meta.env.VITE_API_URL ?? "https://project-cnlz.onrender.com";
export const API = "/api/v1";

export async function request(path, { method = "GET", body, token } = {}) {
    const res = await fetch(`${BASE_URL}${path}`, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const json = await res.json().catch(() => null);

    if (!res.ok || json?.success === false) {
        const detail = json?.data;
        const err = new Error(
            detail?.message ?? json?.message ?? `요청 실패 (${res.status})`
        );
        err.status = res.status;
        err.code = detail?.status ?? json?.code;
        throw err;
    }
    return json?.data;
}

export function wakeServer() {
    fetch(BASE_URL, { mode: "no-cors" }).catch(() => {});
}