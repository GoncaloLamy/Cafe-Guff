import { randomInt } from 'node:crypto';

export function randomCode() {
    return String(randomInt(1000, 10000));
}