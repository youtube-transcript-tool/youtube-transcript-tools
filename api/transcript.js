import { YoutubeTranscript } from "youtube-transcript";

export default async function handler(req, res) {

    // CORS
    res.setHeader(
        "Access-Control-Allow-Origin",
        "*"
    );

    res.setHeader(
        "Access-Control-Allow-Methods",
        "POST, OPTIONS"
    );

    res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type"
    );

    if (req.method === "OPTIONS") {
        return res.status(200).end();
    }

    if (req.method !== "POST") {
        return res.status(405).json({
            error: "Method not allowed"
        });
    }

    try {

        const { url } = req.body || {};

        if (!url) {
            return res.status(400).json({
                error: "YouTube URL is required."
            });
        }

        if (
            !url.includes("youtube.com") &&
            !url.includes("youtu.be")
        ) {
            return res.status(400).json({
                error: "Please provide a valid YouTube URL."
            });
        }

        const transcript =
            await YoutubeTranscript.fetchTranscript(url);

        if (!transcript || transcript.length === 0) {
            return res.status(404).json({
                error:
                    "No transcript/captions were found for this video."
            });
        }

        const text = transcript
            .map(item => item.text)
            .join(" ");

        return res.status(200).json({
            transcript: text
        });

    } catch (error) {

        console.error(
            "Transcript error:",
            error
        );

        return res.status(500).json({
            error:
                "Could not get the transcript. Make sure the video has available captions."
        });
    }
}
