// modules/fetcher.ts

export async function fetcher<T>(url: string): Promise<T> {
    const res = await fetch(url);

    if (!res.ok) {
        throw new Error("Failed to fetch");
    }

    // important: we tell TS that this is T
    return res.json() as Promise<T>;
}
