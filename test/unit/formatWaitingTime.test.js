import { describe, expect, it } from 'vitest';
import { formatWaitingTime, formatOrderWaitingTime } from '../../public/js/modules/waitingTime.js';

describe('formatWaitingTime', () => {
    it('formatWaitingTime_0Seconds_returns0Sek', () => {
        // Arrange
        const seconds = 0;

        // Act
        const result = formatWaitingTime(seconds);

        // Assert
        expect(result).toBe('0 Sek');
    });

    it('formatWaitingTime_45Seconds_returns45Sek', () => {
        // Arrange
        const seconds = 45;

        // Act
        const result = formatWaitingTime(seconds);

        // Assert
        expect(result).toBe('45 Sek');
    });

    it('formatWaitingTime_60Seconds_returns1Min', () => {
        // Arrange
        const seconds = 60;

        // Act
        const result = formatWaitingTime(seconds);

        // Assert
        expect(result).toBe('1 Min');
    });

    it('formatWaitingTime_90Seconds_returns1Min30Sek', () => {
        // Arrange
        const seconds = 90;

        // Act
        const result = formatWaitingTime(seconds);

        // Assert
        expect(result).toBe('1 Min, 30 Sek');
    });

    it('formatWaitingTime_3600Seconds_returns1Time', () => {
        // Arrange
        const seconds = 3600;

        // Act
        const result = formatWaitingTime(seconds);

        // Assert
        expect(result).toBe('1 Time');
    });

    it('formatWaitingTime_3720Seconds_returns1Time2Min', () => {
        // Arrange
        const seconds = 3720;

        // Act
        const result = formatWaitingTime(seconds);

        // Assert
        expect(result).toBe('1 Time, 2 Min');
    });

    it('formatWaitingTime_25Hours_staysInHoursAndNeverShowsDays', () => {
        // Arrange
        const seconds = 25 * 60 * 60;

        // Act
        const result = formatWaitingTime(seconds);

        // Assert
        expect(result).toBe('25 Timer');
    });

    it('formatWaitingTime_negativeSeconds_returns0Sek', () => {
        // Arrange
        const seconds = -10;

        // Act
        const result = formatWaitingTime(seconds);

        // Assert
        expect(result).toBe('0 Sek');
    });

    it('formatWaitingTime_150Seconds_returns2Min30Sek', () => {
        // Arrange
        const seconds = 150;

        // Act
        const result = formatWaitingTime(seconds);

        // Assert
        expect(result).toBe('2 Min, 30 Sek');
    });
});

describe('formatOrderWaitingTime', () => {
    it('formatOrderWaitingTime_noWaitingTime_returnsNotAvailableText', () => {
        // Arrange
        const seconds = null;

        // Act
        const result = formatOrderWaitingTime(seconds);

        // Assert
        expect(result).toBe('Ventetid ikke tilgængelig');
    });

    it('formatOrderWaitingTime_90Seconds_returnsLabelWithFormattedTime', () => {
        // Arrange
        const seconds = 90;

        // Act
        const result = formatOrderWaitingTime(seconds);

        // Assert
        expect(result).toBe(`Ventetid: ${formatWaitingTime(90)}`);
    });

    it('formatOrderWaitingTime_zeroSeconds_returnsLabelWithFormattedTime', () => {
        // Arrange
        const seconds = 0;

        // Act
        const result = formatOrderWaitingTime(seconds);

        // Assert
        expect(result).toBe(`Ventetid: ${formatWaitingTime(0)}`);
    });
});
