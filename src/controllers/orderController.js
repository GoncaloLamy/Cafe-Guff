import createBillController from './billController.js';
import { formatOrder, sendOrderError } from './orderControllerHelpers.js';
import { getKitchenIndicator, getWaitingSeconds } from '../services/orderRules.js';

async function createOrder(orderService, req, res) {
    const { table, dishIds, notes } = req.body;
    const waiterId = req.auth?.id ?? req.body.waiter;
    const order = await orderService.createOrder(table, dishIds, notes, waiterId);
    if (!order) return res.status(404).json({ error: 'Menu item not found' });

    return res.status(201).json(formatOrder(order));
}

async function sendOrder(orderService, req, res) {
    const result = await orderService.sendOrder(req.params.id);
    if (result.error) return sendOrderError(res, result);
    return res.status(200).json(formatOrder(result.order));
}

async function getKitchenOrders(orderService, res) {
    const orders = await orderService.getKitchenOrders();
    const kitchenOrders = orders
        .map((order) => formatKitchenOrder(order))
        .filter((order) => order.items.length > 0);
    return res.status(200).json(kitchenOrders);
}

function formatKitchenOrder(order) {
    const foodItems = order.items
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => item.category === 'Food');
    return {
        ...formatOrder(order),
        dishIds: foodItems.map(({ item }) => item.id),
        items: foodItems.map(({ item }) => item),
        notes: foodItems.map(({ index }) => order.notes[index]),
        indicator: getKitchenIndicator(order),
        waitingSeconds: getWaitingSeconds(order),
    };
}

async function getKitchenNotifications(kitchenService, res) {
    const notifications = await kitchenService.getNotifications();
    return res.status(200).json(notifications);
}

async function getOrderHistory(orderService, req, res) {
    const orders = await orderService.getOrderHistory({
        date: req.query.date,
        waiter: req.query.waiter,
    });
    return res.status(200).json(orders.map((order) => formatOrder(order)));
}

async function getOwnOrders(orderService, req, res) {
    const orders = await orderService.getOrderHistory({ waiter: req.auth.id });
    return res.status(200).json(orders.map((order) => formatOrder(order)));
}

async function getOrderById(orderService, req, res) {
    const result = await orderService.getOrderById(req.params.id);
    const errorResponse = sendOrderError(res, result);
    if (errorResponse) return errorResponse;
    return res.status(200).json(formatOrder(result.order));
}

const kitchenStatusErrors = {
    'order-not-found': { status: 404, message: 'Order not found' },
    'order-status-conflict': { status: 409, message: 'Order status conflict' },
    'order-already-in-progress': { status: 409, message: 'Order is already in progress.' },
    'order-not-started': { status: 409, message: "Order can't be marked ready because it hasn't been started." },
    'order-already-ready': { status: 409, message: 'Order is already marked as ready.' },
};

async function updateKitchenOrder(serviceMethod, req, res) {
    const result = await serviceMethod(req.params.id);
    const error = kitchenStatusErrors[result.error];
    if (error) return res.status(error.status).json({ error: error.message });
    return res.status(200).json(formatOrder(result.order));
}

async function updateOrder(orderService, req, res) {
    const { dishIds, notes } = req.body;
    const result = await orderService.updateOrder(req.params.id, dishIds, notes);
    const errorResponse = sendOrderError(res, result);
    if (errorResponse) return errorResponse;
    return res.status(200).json(formatOrder(result.order));
}

async function closeOrder(orderService, req, res) {
    const result = await orderService.closeOrder(req.params.id);
    const errorResponse = sendOrderError(res, result);
    if (errorResponse) {
        return errorResponse;
    }
    return res.status(200).json(formatOrder(result.order));
}

async function cancelOrder(orderService, req, res) {
    const result = await orderService.cancelOrder(req.params.id);
    const errorResponse = sendOrderError(res, result);
    if (errorResponse) {
        return errorResponse;
    }
    return res.status(200).json(formatOrder(result.order));
}

export default function createOrderController(orderService, billService, kitchenService) {
    const billController = createBillController(billService);
    return {
        create: (req, res) => createOrder(orderService, req, res),
        send: (req, res) => sendOrder(orderService, req, res),
        kitchenOrders: (req, res) => getKitchenOrders(orderService, res),
        kitchenNotifications: (req, res) => getKitchenNotifications(kitchenService, res),
        history: (req, res) => getOrderHistory(orderService, req, res),
        ownOrders: (req, res) => getOwnOrders(orderService, req, res),
        get: (req, res) => getOrderById(orderService, req, res),
        start: (req, res) => updateKitchenOrder(kitchenService.startOrder, req, res),
        ready: (req, res) => updateKitchenOrder(kitchenService.markReady, req, res),
        pickup: (req, res) => updateKitchenOrder(kitchenService.pickupOrder, req, res),
        update: (req, res) => updateOrder(orderService, req, res),
        close: (req, res) => closeOrder(orderService, req, res),
        cancel: (req, res) => cancelOrder(orderService, req, res),
        split: billController.split,
        closeBill: billController.close,
    };
}