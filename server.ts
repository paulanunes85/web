import { createServer } from 'node:http';
import next from 'next';
import { Server } from 'socket.io';

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    void handle(req, res);
  });

  const io = new Server(httpServer, {
    cors: { origin: dev ? 'http://localhost:3000' : undefined },
  });

  io.on('connection', (socket) => {
    socket.on('join:production', (productionId: string) => {
      void socket.join(productionId);
    });

    socket.on('leave:production', (productionId: string) => {
      void socket.leave(productionId);
    });

    socket.on('objective:update', (data: unknown) => {
      if (typeof data === 'object' && data !== null && 'productionId' in data) {
        const { productionId } = data as { productionId: string };
        io.to(productionId).emit('objective:updated', data);
      }
    });

    socket.on('presence:join', (data: unknown) => {
      if (typeof data === 'object' && data !== null && 'productionId' in data) {
        const { productionId } = data as { productionId: string };
        io.to(productionId).emit('presence:joined', data);
      }
    });
  });

  const port = parseInt(process.env.PORT ?? '3000', 10);
  httpServer.listen(port, () => {
    console.log(`> Ready on http://localhost:${port}`);
  });
});
