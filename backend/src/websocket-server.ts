/**
 * WebSocket服务器 - 在线客服实时通信 (Mock版本)
 */

// Mock Socket.IO实现
interface MockSocket {
  id: string;
  join: (room: string) => void;
  leave: (room: string) => void;
  emit: (event: string, data?: any) => void;
  on: (event: string, callback: Function) => void;
  to: (room: string) => { emit: (event: string, data?: any) => void };
}

interface MockIo {
  on: (event: string, callback: Function) => void;
  to: (room: string) => { emit: (event: string, data?: any) => void };
}

// Mock Socket.IO服务器
const createMockSocket = (socketId: string): MockSocket => {
  const listeners: Map<string, Function[]> = new Map();
  
  return {
    id: socketId,
    join: (room: string) => {
      console.log(`[Mock WebSocket] Socket ${socketId} joined room: ${room}`);
    },
    leave: (room: string) => {
      console.log(`[Mock WebSocket] Socket ${socketId} left room: ${room}`);
    },
    emit: (event: string, data?: any) => {
      console.log(`[Mock WebSocket] Emitted event ${event} to socket ${socketId}:`, data);
    },
    on: (event: string, callback: Function) => {
      if (!listeners.has(event)) {
        listeners.set(event, []);
      }
      listeners.get(event)?.push(callback);
    },
    to: (room: string) => ({
      emit: (event: string, data?: any) => {
        console.log(`[Mock WebSocket] Emitted event ${event} to room ${room}:`, data);
      }
    })
  };
};

// Mock ChatService实现
class MockChatService {
  static initWebSocket(io: MockIo) {
    console.log('[Mock WebSocket] ChatService initialized');
    
    io.on('connection', (socket: MockSocket) => {
      console.log('[Mock WebSocket] Client connected:', socket.id);
    });
  }
}

// 创建模拟的IO实例
const io: MockIo = {
  on: (event: string, callback: Function) => {
    console.log(`[Mock WebSocket] Registered event listener: ${event}`);
    if (event === 'connection') {
      // 模拟一个连接
      const mockSocket = createMockSocket('mock-socket-id-123');
      callback(mockSocket);
    }
  },
  to: (room: string) => ({
    emit: (event: string, data?: any) => {
      console.log(`[Mock WebSocket] Emitted event ${event} to room ${room}:`, data);
    }
  })
};

// 连接管理
const connectedUsers = new Map<string, { userId: number; socketId: string }>();

io.on('connection', (socket: MockSocket) => {
  console.log(`[Mock WebSocket] Client connected: ${socket.id}`);

  // 用户认证
  socket.on('authenticate', (data: { userId: number; token: string }) => {
    connectedUsers.set(socket.id, {
      userId: data.userId,
      socketId: socket.id
    });

    // 加入用户房间
    socket.join(`user_${data.userId}`);

    console.log(`[Mock WebSocket] User ${data.userId} authenticated`);

    // 发送认证成功消息
    socket.emit('authenticated', { success: true });
  });

  // 客服认证
  socket.on('authenticate_agent', (data: { agentId: number; token: string }) => {
    socket.join(`agent_${data.agentId}`);
    console.log(`[Mock WebSocket] Agent ${data.agentId} authenticated`);
    socket.emit('authenticated', { success: true });
  });
});

// 初始化聊天服务
MockChatService.initWebSocket(io);

// 导出io实例
export { io };
