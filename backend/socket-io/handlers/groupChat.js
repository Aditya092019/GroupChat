const { GroupMember } = require('../../Models/userModel');
const {GroupMessage} = require('../../Models/chatModel');
const groupRoom = (id) => `group_${id}`;

module.exports = (io, socket) => {
  socket.on('group:send', async ({ groupId, text } = {}, ack) => {
    try {
      const msg = (text || '').trim();
      if (!groupId || !msg) return ack?.({ ok: false });

      
      const member = await GroupMember.findOne({ where: { groupId, userId: socket.user.id } });
      if (!member) return ack?.({ ok: false, message: 'Not a member' });

      const saved = await GroupMessage.create({ groupId, userId: socket.user.id, text: msg });
      io.to(groupRoom(groupId)).emit('group:message', {
        id: saved.id, groupId, userId: socket.user.id,
        name: socket.user.name, text: msg, createdAt: saved.createdAt,
      });
      ack?.({ ok: true });
    } catch (err) {
      ack?.({ ok: false, message: 'Could not send' });
    }
  });
};