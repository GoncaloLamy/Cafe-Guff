import { describe, it, expect } from 'vitest';
import {
    addNewLine,
    addPieceToLine,
    removePieceFromLine,
    setLineNote,
} from '../../public/js/modules/orderLines.js';

describe('addNewLine', () => {
    it('addNewLine_emptyBasket_addsOnePieceWithGivenLineId', () => {
        // Arrange
        const lines = [];

        // Act
        const result = addNewLine(lines, '1', 'a');

        // Assert
        expect(result).toEqual([{ lineId: 'a', dishId: '1', note: '' }]);
    });

    it('addNewLine_sameDishAlreadyInBasket_addsSeparateLine', () => {
        // Arrange
        const lines = [{ lineId: 'a', dishId: '1', note: 'uden løg' }];

        // Act
        const result = addNewLine(lines, '1', 'b');

        // Assert
        expect(result).toEqual([
            { lineId: 'a', dishId: '1', note: 'uden løg' },
            { lineId: 'b', dishId: '1', note: '' },
        ]);
    });

    it('addNewLine_dishIdAsNumber_storesItAsText', () => {
        // Arrange
        const lines = [];

        // Act
        const result = addNewLine(lines, 7, 'a');

        // Assert
        expect(result[0].dishId).toBe('7');
    });

    it('addNewLine_anyLines_doesNotChangeInput', () => {
        // Arrange
        const lines = [{ lineId: 'a', dishId: '1', note: '' }];
        const copy = lines.map((line) => ({ ...line }));

        // Act
        addNewLine(lines, '2', 'b');

        // Assert
        expect(lines).toEqual(copy);
    });
});

describe('addPieceToLine', () => {
    it('addPieceToLine_existingLine_copiesDishAndNote', () => {
        // Arrange
        const lines = [{ lineId: 'a', dishId: '1', note: 'uden løg' }];

        // Act
        const result = addPieceToLine(lines, 'a');

        // Assert
        expect(result).toEqual([
            { lineId: 'a', dishId: '1', note: 'uden løg' },
            { lineId: 'a', dishId: '1', note: 'uden løg' },
        ]);
    });

    it('addPieceToLine_lineWithSeveralPieces_addsOnlyOne', () => {
        // Arrange
        const lines = [
            { lineId: 'a', dishId: '1', note: '' },
            { lineId: 'a', dishId: '1', note: '' },
            { lineId: 'b', dishId: '2', note: '' },
        ];

        // Act
        const result = addPieceToLine(lines, 'a');

        // Assert
        expect(result).toHaveLength(4);
        expect(result.filter((line) => line.lineId === 'a')).toHaveLength(3);
    });

    it('addPieceToLine_unknownLineId_changesNothing', () => {
        // Arrange
        const lines = [{ lineId: 'a', dishId: '1', note: '' }];

        // Act
        const result = addPieceToLine(lines, 'x');

        // Assert
        expect(result).toEqual(lines);
    });

    it('addPieceToLine_anyLines_doesNotChangeInput', () => {
        // Arrange
        const lines = [{ lineId: 'a', dishId: '1', note: '' }];
        const copy = lines.map((line) => ({ ...line }));

        // Act
        addPieceToLine(lines, 'a');

        // Assert
        expect(lines).toEqual(copy);
    });
});

describe('removePieceFromLine', () => {
    it('removePieceFromLine_lineWithTwoPieces_removesOne', () => {
        // Arrange
        const lines = [
            { lineId: 'a', dishId: '1', note: '' },
            { lineId: 'a', dishId: '1', note: '' },
        ];

        // Act
        const result = removePieceFromLine(lines, 'a');

        // Assert
        expect(result).toHaveLength(1);
    });

    it('removePieceFromLine_lineWithOnePiece_removesTheLine', () => {
        // Arrange
        const lines = [
            { lineId: 'a', dishId: '1', note: 'uden løg' },
            { lineId: 'b', dishId: '2', note: '' },
        ];

        // Act
        const result = removePieceFromLine(lines, 'a');

        // Assert
        expect(result).toEqual([{ lineId: 'b', dishId: '2', note: '' }]);
    });

    it('removePieceFromLine_otherLinesWithSameDish_keepsThem', () => {
        // Arrange
        const lines = [
            { lineId: 'a', dishId: '1', note: '' },
            { lineId: 'b', dishId: '1', note: '' },
        ];

        // Act
        const result = removePieceFromLine(lines, 'a');

        // Assert
        expect(result).toEqual([{ lineId: 'b', dishId: '1', note: '' }]);
    });

    it('removePieceFromLine_unknownLineId_changesNothing', () => {
        // Arrange
        const lines = [{ lineId: 'a', dishId: '1', note: '' }];

        // Act
        const result = removePieceFromLine(lines, 'x');

        // Assert
        expect(result).toEqual(lines);
    });

    it('removePieceFromLine_anyLines_doesNotChangeInput', () => {
        // Arrange
        const lines = [
            { lineId: 'a', dishId: '1', note: '' },
            { lineId: 'a', dishId: '1', note: '' },
        ];
        const copy = lines.map((line) => ({ ...line }));

        // Act
        removePieceFromLine(lines, 'a');

        // Assert
        expect(lines).toEqual(copy);
    });
});

describe('setLineNote', () => {
    it('setLineNote_existingLine_setsNoteOnAllPiecesOfThatLine', () => {
        // Arrange
        const lines = [
            { lineId: 'a', dishId: '1', note: '' },
            { lineId: 'a', dishId: '1', note: '' },
        ];

        // Act
        const result = setLineNote(lines, 'a', 'uden løg');

        // Assert
        expect(result.map((line) => line.note)).toEqual(['uden løg', 'uden løg']);
    });

    it('setLineNote_otherLinesWithSameDish_leavesThemUnchanged', () => {
        // Arrange
        const lines = [
            { lineId: 'a', dishId: '1', note: '' },
            { lineId: 'b', dishId: '1', note: '' },
        ];

        // Act
        const result = setLineNote(lines, 'a', 'uden løg');

        // Assert
        expect(result[1].note).toBe('');
    });

    it('setLineNote_unknownLineId_changesNothing', () => {
        // Arrange
        const lines = [{ lineId: 'a', dishId: '1', note: '' }];

        // Act
        const result = setLineNote(lines, 'x', 'uden løg');

        // Assert
        expect(result).toEqual(lines);
    });

    it('setLineNote_anyLines_doesNotChangeInput', () => {
        // Arrange
        const lines = [{ lineId: 'a', dishId: '1', note: '' }];
        const copy = lines.map((line) => ({ ...line }));

        // Act
        setLineNote(lines, 'a', 'uden løg');

        // Assert
        expect(lines).toEqual(copy);
    });
});