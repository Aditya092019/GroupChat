const crypto = require('crypto');
const { Users } = require('../../Models/userModel');

const roomFor = (a, b) => `personal_${Math.min(a, b)}_${Math.max(a, b)}`;

module.exports = (io, socket) => {

    socket.on('join_room', async ({ otherUserId } = {}) => {
        try {
            const otherId = Number(otherUserId);
            if (!otherId || otherId === socket.user.id) return;

            const other = await Users.findByPk(otherId);
            if (!other) return;

            const room = roomFor(socket.user.id, otherId);
            socket.join(room);
            socket.emit('room_joined', {
                room,
                other: { id: other.id, name: other.name, email: other.email },
            });
        } catch (err) {
            console.log('join_room error:', err.message);
        }
    });

    socket.on('leave_room', (room) => {
        if (typeof room === 'string' && room.startsWith('personal_')) {
            socket.leave(room);
        }
    });

    // client -> server (renamed so it doesn't clash with the broadcast below)
    socket.on('send_message', ({ room, message } = {}) => {
        const text = (message || '').trim();
        if (!text || typeof room !== 'string') return;
        if (!socket.rooms.has(room)) return;

        // server -> clients
        io.to(room).emit('new_message', {
            id: crypto.randomUUID(),
            roomId: room,               // frontend filters on msg.roomId
            userId: socket.user.id,
            name: socket.user.name,
            text,
            createdAt: new Date(),
        });
    });
};