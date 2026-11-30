import { describe, it, expect } from 'vitest';
import createOrderRepository from '../../src/repositories/createOrderRepository.js';

describe('createOrderRepository', () => {
    it('createOrderRepository_noUri_returnsMemoryRepositoryWithoutConnecting', async () => {
        // Arrange
        const memoryRepository = { kind: 'memory' };
        const mongoRepository = { kind: 'mongo' };
        let connectCalls = 0;
        const dependencies = {
            uri: undefined,
            connect: async () => {
                connectCalls += 1;
            },
            createMemory: () => memoryRepository,
            createMongo: () => mongoRepository,
        };

        // Act
        const repository = await createOrderRepository(dependencies);

        // Assert
        expect(repository).toBe(memoryRepository);
        expect(connectCalls).toBe(0);
    });

    it('createOrderRepository_withUri_connectsWithUriAndReturnsMongoRepository', async () => {
        // Arrange
        const memoryRepository = { kind: 'memory' };
        const mongoRepository = { kind: 'mongo' };
        const connectedUris = [];
        const dependencies = {
            uri: 'mongodb://127.0.0.1:27017/cafeguf',
            connect: async (uri) => {
                connectedUris.push(uri);
            },
            createMemory: () => memoryRepository,
            createMongo: () => mongoRepository,
        };

        // Act
        const repository = await createOrderRepository(dependencies);

        // Assert
        expect(repository).toBe(mongoRepository);
        expect(connectedUris).toEqual(['mongodb://127.0.0.1:27017/cafeguf']);
    });
});
