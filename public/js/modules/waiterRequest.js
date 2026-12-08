export default async function waiterRequest(url, options) {
    const response = await fetch(url, options);
    if (!response.ok) {
        const body = await response.json();
        const error = new Error(body.error ?? 'Request failed');
        error.status = response.status;
        throw error;
    }
    return response.json();
}
