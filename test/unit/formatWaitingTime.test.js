import { describe, expect, it } from 'vitest';
import { formatWaitingTime } from '../../public/js/modules/waitingTime.js';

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

    it.todo('formatWaitingTime_90Seconds_returns1Min30Sek');
    it.todo('formatWaitingTime_3600Seconds_returns1Time');
    it.todo('formatWaitingTime_3720Seconds_returns1Time2Min');
    it.todo('formatWaitingTime_25Hours_staysInHoursAndNeverShowsDays');
    it.todo('formatWaitingTime_negativeSeconds_returns0Sek');
});