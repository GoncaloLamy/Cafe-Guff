import { isValidBills } from '../middleware/validateOrderInput.js';
import { sendOrderError } from './orderControllerHelpers.js';

async function splitOrder(billService, req, res) {
    const { bills } = req.body ?? {};
    if (!isValidBills(bills)) {
        return res.status(400).json({ error: 'Invalid bills' });
    }

    const result = await billService.splitOrder(req.params.id, bills);
    if (result.error === 'order-already-split') {
        return res.status(409).json({ error: 'Order already split' });
    }
    if (result.error === 'invalid-split') {
        return res.status(400).json({ error: 'Invalid bills' });
    }

    const errorResponse = sendOrderError(res, result);
    if (errorResponse) {
        return errorResponse;
    }

    return res.status(201).json({
        bills: result.bills.map((bill) => ({
            id: bill.id,
            table: bill.tableNumber,
            dishIds: bill.dishIds,
            items: bill.items,
            price: bill.price,
            paid: bill.paid,
        })),
    });
}

async function closeBill(billService, req, res) {
    const result = await billService.closeBill(req.params.billId);
    if (result.error === 'bill-not-found') {
        return res.status(404).json({ error: 'Bill not found' });
    }
    if (result.error === 'bill-paid') {
        return res.status(409).json({ error: 'Bill already paid' });
    }

    const { bill } = result;
    return res.status(200).json({
        id: bill.id,
        table: bill.tableNumber,
        dishIds: bill.dishIds,
        items: bill.items,
        price: bill.price,
        paid: bill.paid,
    });
}

export default function createBillController(billService) {
    return {
        split: (req, res) => splitOrder(billService, req, res),
        close: (req, res) => closeBill(billService, req, res),
    };
}
