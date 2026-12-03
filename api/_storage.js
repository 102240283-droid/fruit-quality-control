// Cloud storage for the classification results - Assignment 18
// Upstash Redis (created from the Vercel "Storage" tab), used through its REST API,
// so no npm package is needed. Files starting with "_" are not routes in Vercel.
//
// Environment variables (added automatically when the database is connected to the project):
//   KV_REST_API_URL / KV_REST_API_TOKEN   or   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN

const KEY = "fruit-results";      // Redis list, newest result first
const MAX_ITEMS = 200;

function config() {
    const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
    return url && token ? { url, token } : null;
}

// Send one Redis command, e.g. ["LPUSH", "fruit-results", "{...}"]
async function redis(command) {
    const c = config();
    const response = await fetch(c.url, {
        method: "POST",
        headers: { "Authorization": "Bearer " + c.token, "Content-Type": "application/json" },
        body: JSON.stringify(command)
    });
    const data = await response.json();
    if (!response.ok || data.error) throw new Error(data.error || "HTTP " + response.status);
    return data.result;
}

async function saveResult(record) {
    if (!config()) return { stored: false, reason: "storage not configured" };
    try {
        await redis(["LPUSH", KEY, JSON.stringify(record)]);
        await redis(["LTRIM", KEY, 0, MAX_ITEMS - 1]);
        return { stored: true };
    } catch (e) {
        return { stored: false, reason: e.message };
    }
}

async function getResults(count) {
    if (!config()) return null;
    const items = await redis(["LRANGE", KEY, 0, count - 1]);
    return items.map(text => JSON.parse(text));
}

module.exports = { saveResult, getResults, storageConfigured: () => !!config() };
