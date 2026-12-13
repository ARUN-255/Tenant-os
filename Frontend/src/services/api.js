// api.js: Base fetch helper for caalling the backend through /api. Written by Arun.

export async function apiGet(endpoint){
    const response = await fetch(`/api${endpoint}`,{
        headers: {
            'content-Type': 'application/json',
        },
    });

    const data = await response.json().catch(() => ({}));

    if(!response.ok){
        const error = new Error(data.error || 'Request failed');
        error.status = response.status;
        throw error;
    }

    return data;
}

