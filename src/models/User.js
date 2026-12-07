import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    accessCode: {
        type: String,
        required: true,
        unique: true,
        match: /^\d{4}$/,
    },
    role: {
        type: String,
        enum: ['admin', 'waiter', 'chef'],
        required: true,
    },
    registered: { type: Boolean, default: false },
});

export default mongoose.models.User ?? mongoose.model('User', userSchema);