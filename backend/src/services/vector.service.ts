import {
    qdrant,
    COLLECTION_NAME,
    DEMO_COLLECTION,
    VECTOR_SIZE
} from "../config/qdrant.js";

// Create a new vector collection if it doesn't exist
export async function createCollection(
    name: string,
    size: number
) {
    const { exists } = await qdrant.collectionExists(name);

    if (!exists) {
        await qdrant.createCollection(name, {
            vectors: {
                size: size,
                distance: "Cosine"
            }
        });

        console.log(`Collection created: ${name}`);
    } else {
        console.log(`Collection already exists: ${name}`);
    }
}

// Initialize the collections for the application
export async function initializeCollections() {
    await createCollection(DEMO_COLLECTION, 3);

    await createCollection(
        COLLECTION_NAME,
        VECTOR_SIZE
    );
}

// Get the list of all collections in Qdrant
export async function getCollections() {
    return await qdrant.getCollections();
}

// Get information about a specific collection by name
export async function getCollectionInfo(name: string) {
    return await qdrant.getCollection(name);
}

// Upsert a point (vector) into the specified collection
export async function upsertPoint(
    id: number | string,
    vector: number[],
    payload: Record<string, unknown>
) {
    return await qdrant.upsert(DEMO_COLLECTION, {
        wait: true,
        points: [
            {
                id,
                vector,
                payload
            }
        ]
    });
}

// Retrieve points from the specified collection with a limit and optional payload/vector inclusion
export async function getPoints() {
    return await qdrant.scroll(DEMO_COLLECTION, {
        limit: 100,
        with_payload: true,
        with_vector: true
    });
}

// Retrieve a specific point by ID from the specified collection
export async function getPoint(id: number | string) {
    const points = await qdrant.retrieve(
        DEMO_COLLECTION,
        {
            ids: [id],
            with_payload: true,
            with_vector: true
        }
    );

    return points[0] || null;
}

// Delete a specific point by ID from the specified collection
export async function deletePoint(id: number | string) {
    return await qdrant.delete(DEMO_COLLECTION, {
        wait: true,
        points: [id]
    });
}

// Search for points in the specified collection based on a vector query
export async function searchPoints(vector: number[]) {
    const result = await qdrant.query(DEMO_COLLECTION, {
        query: vector,
        limit: 3,
        with_payload: true,
        with_vector: false
    });

    return result.points;
}
