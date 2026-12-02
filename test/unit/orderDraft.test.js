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

    it.todo('buildOrderPayload_dishWithNote_returnsNoteAtSamePosition', () => {
        // Arrange

        // Act

        // Assert
    });

    it.todo('buildOrderPayload_dishWithoutNote_returnsEmptyString', () => {
        // Arrange

        // Act

        // Assert
    });

    it.todo('buildOrderPayload_sameDishTwice_returnsBothEntries', () => {
        // Arrange

        // Act

        // Assert
    });

    it.todo('buildOrderPayload_tableAsText_returnsTableAsNumber', () => {
        // Arrange

        // Act

        // Assert
    });

    it.todo('buildOrderPayload_noteWithOnlySpaces_returnsEmptyString', () => {
        // Arrange

        // Act

        // Assert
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