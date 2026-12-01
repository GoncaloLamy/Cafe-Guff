export function formatWaitingTime(seconds) {
    if (seconds === 60) {
        return '1 Min';
    }

    return `${seconds} Sek`;
}