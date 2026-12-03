// /api/proximity  (Vercel Serverless Function) - Assignment 18
//
// The device sends its distance sensor reading: {"distance": 85}   (millimetres)
// If an object (fruit) is close enough, the function sends back the command
// CAPTURE so the device takes a picture and classifies it. Otherwise NONE.
//
// PROXIMITY_MM (env, default 100): how close the fruit must be.

const PROXIMITY_MM = parseFloat(process.env.PROXIMITY_MM || "100");

module.exports = (req, res) => {
    res.setHeader("Cache-Control", "no-store");

    if (req.method === "GET") {
        return res.status(200).json({ thresholdMm: PROXIMITY_MM });
    }
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Use GET or POST" });
    }

    const distance = parseFloat((req.body || {}).distance);
    if (Number.isNaN(distance) || distance < 0) {
        return res.status(400).json({ error: "Send {\"distance\": <millimetres>}" });
    }

    const command = distance < PROXIMITY_MM ? "CAPTURE" : "NONE";
    console.log(`distance ${distance} mm (threshold ${PROXIMITY_MM} mm) -> ${command}`);
    return res.status(200).json({ distance, thresholdMm: PROXIMITY_MM, command });
};
