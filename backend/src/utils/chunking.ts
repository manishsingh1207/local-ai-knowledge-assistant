export function chunkText(
    text: string,
    chunkSize: number = 100,
    overlap: number = 20
): string[] {

    if (chunkSize <= 0 || overlap < 0 || overlap >= chunkSize) {
        throw new Error("Invalid chunk configuration");
    }

    const words = text.trim()
        .split(/\s+/)
        .filter(Boolean);

    const chunks: string[] = [];

    const step = chunkSize - overlap;

    for (let i = 0; i < words.length; i += step) {

        const chunk = words
            .slice(i, i + chunkSize)
            .join(" ");

        chunks.push(chunk);

        if (i + chunkSize >= words.length) {
            break;
        }
    }

    return chunks;
}