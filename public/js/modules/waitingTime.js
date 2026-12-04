function formatHours(hours) {
    const unit = hours === 1 ? 'Time' : 'Timer';
    return `${hours} ${unit}`;
}

export function formatWaitingTime(seconds) {
    if (seconds < 0) {
        return '0 Sek';
    }

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    const parts = [];

    if (hours > 0) {
        parts.push(formatHours(hours));
    }

    if (minutes > 0) {
        parts.push(`${minutes} Min`);
    }

    if (remainingSeconds > 0 || parts.length === 0) {
        parts.push(`${remainingSeconds} Sek`);
    }

    return parts.join(', ');
}

export function formatOrderWaitingTime(seconds) {
    if (seconds === null) {
        return 'Ventetid ikke tilgængelig';
    }

    return `Ventetid: ${formatWaitingTime(seconds)}`;
}