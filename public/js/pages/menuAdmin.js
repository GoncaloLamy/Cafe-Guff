import {
    buildMenuItemPayload,
    deleteMenuItem,
    getMenuItemTypeLabel,
} from '../modules/menuAdmin.js';

const section = document.getElementById('menu-admin');
const form = document.getElementById('menu-item-form');
const list = document.getElementById('menu-admin-list');
const error = document.getElementById('menu-admin-error');
const saveButton = document.getElementById('menu-save');
const cancelButton = document.getElementById('menu-cancel-edit');
let editingId = null;

async function fetchMenu() {
    const response = await fetch('/api/menu');
    if (!response.ok) {
        throw new Error('Menu request failed');
    }
    return response.json();
}

function renderMenuItems(items) {
    list.replaceChildren();
    for (const item of items) {
        const row = document.createElement('li');
        const description = document.createElement('span');
        const editButton = document.createElement('button');
        const deleteButton = document.createElement('button');
        description.textContent = `${item.name}, ${item.price} kr — ${getMenuItemTypeLabel(item)}`;
        editButton.type = 'button';
        editButton.textContent = 'Ret';
        editButton.addEventListener('click', () => editMenuItem(item));
        deleteButton.type = 'button';
        deleteButton.textContent = 'Slet';
        deleteButton.addEventListener('click', () => removeMenuItem(item));
        row.append(description, editButton, deleteButton);
        list.append(row);
    }
}

async function removeMenuItem(item) {
    if (!window.confirm(`Vil du slette ${item.name} fra menuen?`)) {
        return;
    }
    error.textContent = '';
    try {
        await deleteMenuItem(item.id, fetch);
        if (editingId === item.id) {
            resetForm();
        }
        try {
            renderMenuItems(await fetchMenu());
        } catch {
            error.textContent = 'Menuvaren blev slettet, men menuen kunne ikke opdateres.';
        }
    } catch {
        error.textContent = 'Kunne ikke slette menuvaren. Prøv igen.';
    }
}

function editMenuItem(item) {
    editingId = item.id;
    form.elements.name.value = item.name;
    form.elements.price.value = item.price;
    form.elements.allergies.value = item.allergies.join(', ');
    form.elements.beverage.value = String(Boolean(item.beverage));
    saveButton.textContent = 'Gem ændringer';
    cancelButton.hidden = false;
    error.textContent = '';
}

function resetForm() {
    editingId = null;
    form.reset();
    saveButton.textContent = 'Opret ret';
    cancelButton.hidden = true;
}

async function saveMenuItem(event) {
    event.preventDefault();
    error.textContent = '';
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `/api/menu/${editingId}` : '/api/menu';
    try {
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(buildMenuItemPayload({
                name: form.elements.name.value,
                price: form.elements.price.value,
                allergies: form.elements.allergies.value,
                beverage: form.elements.beverage.value,
            })),
        });
        if (!response.ok) {
            throw new Error('Menu item save failed');
        }
        resetForm();
        try {
            renderMenuItems(await fetchMenu());
        } catch {
            error.textContent = 'Menuvaren blev gemt, men menuen kunne ikke opdateres.';
        }
    } catch {
        error.textContent = 'Kunne ikke gemme menuvaren. Prøv igen.';
    }
}

async function loadMenuAdmin() {
    try {
        const response = await fetch('/api/session');
        if (!response.ok || (await response.json()).role !== 'admin') {
            return;
        }
        section.hidden = false;
        renderMenuItems(await fetchMenu());
    } catch {
        error.textContent = 'Menuen kunne ikke hentes. Prøv igen.';
    }
}

form.addEventListener('submit', saveMenuItem);
cancelButton.addEventListener('click', resetForm);
loadMenuAdmin();
