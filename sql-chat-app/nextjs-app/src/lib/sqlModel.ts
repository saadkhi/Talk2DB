import { Client } from "@gradio/client";

type SQLModelClient = Awaited<ReturnType<typeof Client.connect>>;
let gradioClient: SQLModelClient | null = null;

export async function getSQLClient() {
    if (gradioClient) return gradioClient;
    const HF_TOKEN = process.env.HF_TOKEN;
    const GRADIO_SPACE = process.env.GRADIO_SPACE || "saadkhi/SQL_chatbot_API";
    try {
        if (HF_TOKEN) {
            gradioClient = await Client.connect(GRADIO_SPACE, { token: HF_TOKEN as `hf_${string}` });
        } else {
            gradioClient = await Client.connect(GRADIO_SPACE);
        }
        return gradioClient;
    } catch (err) {
        gradioClient = null; // don't cache a broken connection — retry on next call
        throw err;
    }
}

export async function generateSQL(prompt: string): Promise<string> {
    try {
        const client = await getSQLClient();
        const result = await client.predict("/generate_sql", { user_input: prompt });

        if (result && Array.isArray(result.data)) {
            return String(result.data[0]).trim();
        }
        if (result && result.data) {
            return String(result.data).trim();
        }
        return String(result).trim();
    } catch (error) {
        // Reset singleton so the next request retries the Gradio connection
        gradioClient = null;
        if (process.env.NODE_ENV !== "production") {
            console.error("Gradio SQL model failed:", error);
        }
        throw error;
    }
}
