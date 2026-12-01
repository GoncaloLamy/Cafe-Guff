import mongoose from 'mongoose';
import Order from '../models/Order.js';
import { toBill, toOrder } from './mongoOrderMapper.js';
import createMongoKitchenNotificationRepository from './mongoKitchenNotificationRepository.js';

const returnUpdated = { returnDocument: 'after' };

// Ugyldige id'er (fx "999") giver null, ligesom en ukendt ordre i hukommelsen
function guardId(method) {
    return async (id, ...args) =>
        (mongoose.isObjectIdOrHexString(String(id)) ? method(id, ...args) : null);
}

function findBillIn(doc, id) {
    return toBill(doc.bills.find((bill) => String(bill._id) === String(id)));
}

async function updateOrder(id, changes) {
    const doc = await Order.findByIdAndUpdate(id, changes, returnUpdated).lean();
    return toOrder(doc);
}

async function sendOrder(id) {
    const sent = await Order.findOneAndUpdate(
        { _id: id, sentAt: null },
        { status: 'new', sentAt: new Date() },
        returnUpdated,
    ).lean();
    if (sent) {
        return toOrder(sent);
    }
    return (await Order.exists({ _id: id })) ? { error: 'order-already-sent' } : null;
}

async function splitOrder(id, bills) {
    const order = await Order.findById(id);
    if (!order) {
        return null;
    }
    order.bills = bills.map((bill) => ({ ...bill, tableNumber: order.tableNumber }));
    await order.save();
    return order.toObject().bills.map(toBill);
}

async function findBill(id) {
    const doc = await Order.findOne({ 'bills._id': id }).lean();
    return doc ? findBillIn(doc, id) : null;
}

async function closeBill(id) {
    const doc = await Order.findOneAndUpdate(
        { 'bills._id': id },
        { $set: { 'bills.$.paid': true } },
        returnUpdated,
    ).lean();
    return doc ? findBillIn(doc, id) : null;
}

export default function createMongoOrderRepository() {
    return {
        ...createMongoKitchenNotificationRepository(),
        create: async (data) => {
            const doc = await Order.create({ ...data, createdAt: new Date(data.createdAt) });
            return toOrder(doc.toObject());
        },
        findAll: async ({ date, waiter } = {}) => {
            const query = {};
            if (date) {
                const start = new Date(`${date}T00:00:00.000Z`);
                const end = new Date(start);
                end.setUTCDate(end.getUTCDate() + 1);
                query.createdAt = { $gte: start, $lt: end };
            }
            if (waiter) {
                query.waiterId = waiter;
            }
            return (await Order.find(query).sort({ createdAt: -1 }).lean()).map(toOrder);
        },
        findById: guardId(async (id) => toOrder(await Order.findById(id).lean())),
        send: guardId(sendOrder),
        findSent: async () => {
            const docs = await Order.find({
                sentAt: { $ne: null },
                status: { $ne: 'picked_up' },
            }).sort({ sentAt: 1 }).lean();
            return docs.map(toOrder);
        },
        updateStatus: guardId((id, status) => updateOrder(id, { status })),
        update: guardId((id, { dishIds, notes, total }) =>
            updateOrder(id, { dishIds, notes, total })),
        close: guardId((id) => updateOrder(id, { paid: true })),
        findBillById: guardId(findBill),
        closeBill: guardId(closeBill),
        split: guardId(splitOrder),
    };
}
