import { describe, it, expect } from 'vitest';
import { buildOrderPayload } from '../../public/js/modules/orderDraft.js';

describe('buildOrderPayload', () => {
    it('buildOrderPayload_twoDishes_returnsDishIdsInOrder', () => {
        // Arrange
        const lines = [
            {dishId: 2, note: ''},
            {dishId: 1, note: ''},
        ];
        // Act
        const payload = buildOrderPayload('4', lines);
        // Assert
        expect(payload.dishIds).toEqual([2, 1]);
    });

    it('buildOrderPayload_dishWithNote_returnsNoteAtSamePosition', () => {
        // Arrange
        const items = [
            { dishId: '1', note: '' },
            { dishId: '2', note: 'Uden ost' },
            { dishId: '3', note: '' },
        ];

        // Act
        const result = buildOrderPayload(4, items);

        // Assert
        expect(result.dishIds[1]).toBe('2');
        expect(result.notes[1]).toBe('Uden ost');

    });

    it.todo('buildOrderPayload_dishWithoutNote_returnsEmptyString', () => {
        // Arrange
        const items = [{ dishId: '1', note: '' }];

        // Act
        const result = buildOrderPayload(4, items);

        // Assert
        expect(result.notes).toEqual(['']);
    });

    it.todo('buildOrderPayload_sameDishTwice_returnsBothEntries', () => {
       // Arrange
        const items = [
            { dishId: '1', note: 'Uden ost' },
            { dishId: '1', note: '' },
        ];

        // Act
        const result = buildOrderPayload(4, items);

        // Assert
        expect(result.dishIds).toEqual(['1', '1']);
        expect(result.notes).toEqual(['Uden ost', '']);
    });

    it.todo('buildOrderPayload_tableAsText_returnsTableAsNumber', () => {
        // Arrange
        const items = [{ dishId: '1', note: '' }];

        // Act
        const result = buildOrderPayload('4', items);

        // Assert
        expect(result.table).toBe(4);
    });

    it.todo('buildOrderPayload_noteWithOnlySpaces_returnsEmptyString', () => {
        // Arrange
        const items = [{ dishId: '1', note: '   ' }];

        // Act
        const result = buildOrderPayload(4, items);

        // Assert
        expect(result.notes).toEqual(['']);
    });

});

describe('canSend', () => {
    it.todo('canSend_tableAndOneDish_returnsTrue', () => {
        // Arrange

        // Act

        // Assert
    });

    it.todo('canSend_noDishes_returnsFalse', () => {
        // Arrange

        // Act

        // Assert
    });

    it.todo('canSend_emptyTable_returnsFalse', () => {
        // Arrange

        // Act

        // Assert
    });

    it.todo('canSend_tableZero_returnsFalse', () => {
        // Arrange

        // Act

        // Assert
    });

    it.todo('canSend_tableNegative_returnsFalse', () => {
        // Arrange

        // Act

        // Assert
    });

    it.todo('canSend_tableDecimal_returnsFalse', () => {
        // Arrange

        // Act

        // Assert
    });

    it.todo('canSend_tableNotANumber_returnsFalse', () => {
        // Arrange

        // Act

        // Assert
    });
    it.todo('canSend_tableWithSpaces_returnsTrue', () => {
        // Arrange

        // Act

        // Assert
    });
});

// npx vitest run test/unit/orderDraft.test.js