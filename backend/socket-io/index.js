const { Server } = require('socket.io');
const authMiddleware = require('./middleware');
const registerChatHandlers = require('./handlers/chat');
const registerPersonalChatHandlers = require('./handlers/personalChat');
const registerGroupChatHandlers = require('./handlers/groupChat');

module.exports = (httpServer) => {
    const io = new Server(httpServer, { cors: { origin: '*' } });

    io.use(authMiddleware);

    io.on('connection', (socket) => {
        registerPersonalChatHandlers(io, socket);
        registerChatHandlers(io, socket);
        registerGroupChatHandlers(io, socket);
    });

    return io;
};