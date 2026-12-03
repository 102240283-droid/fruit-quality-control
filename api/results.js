// /api/results  (Vercel Serverless Function) - Assignment 18
// GET -> the last classification results saved in cloud storage (Upstash Redis)
//        ?count=20 (default 10, max 50)

const { getResults, storageConfigured } = require("./_storage");

module.exports = async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (!storageConfigured()) {
        return res.status(200).json({ storage: false, results: [] });
    }
    const count = Math.min(Math.max(parseInt((req.query || {}).count) || 10, 1), 50);
    try {
        const results = await getResults(count);
        return res.status(200).json({ storage: true, results });
    } catch (e) {
        return res.status(500).json({ storage: true, error: e.message, results: [] });
    }
};
