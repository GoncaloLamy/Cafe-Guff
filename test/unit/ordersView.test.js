import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { renderConfirmation } from '../../public/js/pages/ordersView.js';

const originalDocument = globalThis.document;

function createElement() {
    return {
        children: [],
        hidden: true,
        text: '',
        set textContent(value) {
            this.text = value;
        },
        get textContent() {
            return this.text + this.children.map((child) => child.textContent).join('');
        },
        append(child) {
            this.children.push(child);
        },
        replaceChildren(...children) {
            this.children = children;
        },
    };
}

describe('renderConfirmation', () => {
    let confirmation;

    beforeEach(() => {
        confirmation = createElement();
        globalThis.document = {
            createElement,
            getElementById: () => confirmation,
        };
    });

    afterEach(() => {
        if (originalDocument === undefined) delete globalThis.document;
        else globalThis.document = originalDocument;
    });

    it('renderConfirmation_orderNotSentToKitchen_showsDanishNotice', () => {
        // Arrange
        const order = { table: 2, items: [], total: 35 };

        // Act
        renderConfirmation(order, false);

        // Assert
        expect(confirmation.textContent).toContain('Bestillingen er ikke sendt til køkkenet.');
        expect(confirmation.hidden).toBe(false);
    });

    it('renderConfirmation_orderSentToKitchen_hidesDanishNotice', () => {
        // Arrange
        const order = { table: 2, items: [], total: 120 };

        // Act
        renderConfirmation(order, true);

        // Assert
        expect(confirmation.textContent).not.toContain('Bestillingen er ikke sendt til køkkenet.');
    });
});
