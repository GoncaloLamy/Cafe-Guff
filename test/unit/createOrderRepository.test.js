import { beforeEach, describe, it, expect } from 'vitest';
import createOrderRepository from '../../src/repositories/createOrderRepository.js';

describe('createOrderRepository', () => {
    let memoryRepository;
    let mongoRepository;
    let connectedUris;
    let dependencies;

    beforeEach(() => {
        memoryRepository = { kind: 'memory' };
        mongoRepository = { kind: 'mongo' };
        connectedUris = [];
        dependencies = {
            uri: undefined,
            connect: async (uri) => {
                connectedUris.push(uri);
            },
            createMemory: () => memoryRepository,
            createMongo: () => mongoRepository,
        };
    });

    it('createOrderRepository_noUri_returnsMemoryRepositoryWithoutConnecting', async () => {
        // Act
        const repository = await createOrderRepository(dependencies);

        // Assert
        expect(repository).toBe(memoryRepository);
        expect(connectedUris).toEqual([]);
    });

    it('createOrderRepository_withUri_connectsWithUriAndReturnsMongoRepository', async () => {
        // Arrange
        dependencies.uri = 'mongodb://127.0.0.1:27017/cafeguf';

        // Act
        const repository = await createOrderRepository(dependencies);

        // Assert
        expect(repository).toBe(mongoRepository);
        expect(connectedUris).toEqual(['mongodb://127.0.0.1:27017/cafeguf']);
    });
});
