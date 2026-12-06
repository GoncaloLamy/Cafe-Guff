import { fetchTodaysRevenue } from '../modules/revenuePage.js';

const amount = document.getElementById('revenue-amount');
const error = document.getElementById('revenue-error');

async function loadRevenue() {
    try {
        amount.textContent = await fetchTodaysRevenue(fetch);
    } catch {
        amount.hidden = true;
        error.hidden = false;
        error.textContent = 'Dagens omsætning kunne ikke hentes. Prøv igen.';
    }
}

loadRevenue();
