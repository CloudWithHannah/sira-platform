// src/lib/api.js

export async function runSiraScan(resourceGroup) {
    try {
        const response = await fetch('http://localhost:5000/api/scan', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ resourceGroup })
        });

        if (!response.ok) {
            throw new Error('Scan failed to connect to SIRA backend');
        }

        return await response.json();
    } catch (error) {
        console.error("SIRA API Error:", error);
        return null;
    }
}