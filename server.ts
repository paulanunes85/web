import { createServer } from 'node:http';
import next from 'next';
import { Server } from 'socket.io';

/* ------------------------------------------------------------------ */
/* Socket event payload types                                         */
/* ------------------------------------------------------------------ */

interface ObjectiveStatusChangedPayload {
  productionId: string;
  objectiveId: string;
  status: string;
  userId: string;
}

interface ObjectiveAssigneeChangedPayload {
  productionId: string;
  objectiveId: string;
  userId: string;
  action: 'assigned' | 'unassigned';
}

interface CommentNewPayload {
  productionId: string;
  objectiveId: string;
  comment: { id: string; content: string; userId: string };
}

interface ProgressUpdatedPayload {
  productionId: string;
  departmentId: string;
  done: number;
  total: number;
}

interface ObjectiveUpdatePayload {
  productionId: string;
  [key: string]: unknown;
}

interface PresenceJoinPayload {
  productionId: string;
  userId: string;
  displayName: string;
  avatarUrl: string | null;
}

interface PresenceLeavePayload {
  productionId: string;
  userId: string;
}

/* ------------------------------------------------------------------ */
/* Server bootstrap                                                   */
/* ------------------------------------------------------------------ */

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
    /* ---- Room management ---- */
    socket.on('join:production', (productionId: string) => {
      void socket.join(productionId);
    });

    socket.on('leave:production', (productionId: string) => {
      void socket.leave(productionId);
    });

    /* ---- Objective events ---- */
    socket.on('objective:update', (data: ObjectiveUpdatePayload) => {
      if (data?.productionId) {
        io.to(data.productionId).emit('objective:updated', data);
      }
    });

    socket.on('objective:statusChanged', (data: ObjectiveStatusChangedPayload) => {
      if (data?.productionId) {
        io.to(data.productionId).emit('objective:statusChanged', data);
      }
    });

    socket.on('objective:assigneeChanged', (data: ObjectiveAssigneeChangedPayload) => {
      if (data?.productionId) {
        io.to(data.productionId).emit('objective:assigneeChanged', data);
      }
    });

    /* ---- Comment events ---- */
    socket.on('comment:new', (data: CommentNewPayload) => {
      if (data?.productionId) {
        io.to(data.productionId).emit('comment:new', data);
      }
    });

    /* ---- Progress events ---- */
    socket.on('progress:updated', (data: ProgressUpdatedPayload) => {
      if (data?.productionId) {
        io.to(data.productionId).emit('progress:updated', data);
      }
    });

    /* ---- Presence events ---- */
    socket.on('presence:join', (data: PresenceJoinPayload) => {
      if (data?.productionId) {
        io.to(data.productionId).emit('presence:joined', data);
      }
    });

    socket.on('presence:leave', (data: PresenceLeavePayload) => {
      if (data?.productionId) {
        io.to(data.productionId).emit('presence:left', data);
      }
    });
  });

  const port = parseInt(process.env.PORT ?? '3000', 10);
  httpServer.listen(port, () => {
    console.log(`> Ready on http://localhost:${port}`);
  });
});
