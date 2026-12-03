import { describe, it, expect } from 'vitest';
import { addDigit, removeLastDigit, isPinComplete } from '../../public/js/modules/pinEntry.js';

describe('addDigit', () => {
    it('addDigit_emptyPin_returnsDigit', () => {
        // Arrange
        const pin = '';

        // Act
        const result = addDigit(pin, '4');

        // Assert
        expect(result).toBe('4');
    });

    it('addDigit_pinWithDigits_appendsDigit', () => {
        // Arrange
        const pin = '12';

        // Act
        const result = addDigit(pin, '3');

        // Assert
        expect(result).toBe('123');
    });

    it('addDigit_fullPin_ignoresDigit', () => {
        // Arrange
        const pin = '1234';

        // Act
        const result = addDigit(pin, '5');

        // Assert
        expect(result).toBe('1234');
    });
});

describe('removeLastDigit', () => {
    it('removeLastDigit_pinWithDigits_removesLastDigit', () => {
        // Arrange
        const pin = '123';

        // Act
        const result = removeLastDigit(pin);

        // Assert
        expect(result).toBe('12');
    });

    it('removeLastDigit_emptyPin_returnsEmpty', () => {
        // Arrange
        const pin = '';

        // Act
        const result = removeLastDigit(pin);

        // Assert
        expect(result).toBe('');
    });
});

describe('isPinComplete', () => {
    it('isPinComplete_fourDigits_returnsTrue', () => {
        // Arrange
        const pin = '1234';

        // Act
        const result = isPinComplete(pin);

        // Assert
        expect(result).toBe(true);
    });

    it('isPinComplete_threeDigits_returnsFalse', () => {
        // Arrange
        const pin = '123';

        // Act
        const result = isPinComplete(pin);

        // Assert
        expect(result).toBe(false);
    });
});