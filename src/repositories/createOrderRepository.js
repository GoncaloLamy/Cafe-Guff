export default async function createOrderRepository({
    uri,
    connect,
    createMemory,
    createMongo,
}) {
    if (!uri) {
        return createMemory();
    }

    await connect(uri);
    return createMongo();
}
