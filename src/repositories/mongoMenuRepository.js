import mongoose from 'mongoose';
import MenuItem from '../models/MenuItem.js';

function toMenuItem(item) {
    if (!item) {
        return null;
    }
    return {
        id: String(item._id),
        name: item.name,
        price: item.price,
        allergies: item.allergies,
        category: item.category ?? (item.beverage ? 'Beverage' : 'Food'),
    };
}

function isValidId(id) {
    return mongoose.isObjectIdOrHexString(String(id));
}

export default function createMongoMenuRepository() {
    return {
        findAll: async () => (await MenuItem.find().lean()).map(toMenuItem),
        create: async (item) => toMenuItem(await MenuItem.create(item)),
        update: async (id, changes) => {
            if (!isValidId(id)) {
                return null;
            }
            const item = await MenuItem.findByIdAndUpdate(
                id,
                changes,
                { returnDocument: 'after', runValidators: true },
            ).lean();
            return toMenuItem(item);
        },
        delete: async (id) => {
            if (!isValidId(id)) {
                return null;
            }
            return toMenuItem(await MenuItem.findByIdAndDelete(id).lean());
        },
        filterValidIds: async (dishIds) => {
            const objectIdDishIds = dishIds.filter(isValidId);
            if (objectIdDishIds.length === 0) {
                return [];
            }
            const items = await MenuItem.find({ _id: { $in: objectIdDishIds } }, { _id: 1 }).lean();
            const validIds = new Set(items.map((item) => String(item._id)));
            return objectIdDishIds.filter((id) => validIds.has(String(id))).map(String);
        },
    };
}
