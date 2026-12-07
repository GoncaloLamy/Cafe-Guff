import { describe, it, expect } from 'vitest';
import { getLoginErrorMessage } from '../../public/js/modules/loginMessages.js';

describe('getLoginErrorMessage', () => {
    it('getLoginErrorMessage_status423_returnsLockedMessage', () => {
        // Arrange
        const status = 423;

        // Act
        const result = getLoginErrorMessage(status);

        // Assert
        expect(result).toBe('For mange forsøg. Vent et par minutter og prøv igen.');
    });

    it('getLoginErrorMessage_status401_returnsWrongPinMessage', () => {
        // Arrange
        const status = 401;

        // Act
        const result = getLoginErrorMessage(status);

        // Assert
        expect(result).toBe('Pinkoden er forkert eller ugyldig.');
    });

    it('getLoginErrorMessage_status400_returnsWrongPinMessage', () => {
        // Arrange
        const status = 400;

        // Act
        const result = getLoginErrorMessage(status);

        // Assert
        expect(result).toBe('Pinkoden er forkert eller ugyldig.');
    });
});