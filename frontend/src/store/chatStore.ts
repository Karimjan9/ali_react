/**
 * Zustand store for chat
 */
import { create } from 'zustand';

interface Message {
  id: number;
  sender_id: number;
  sender_name: string;
  sender_avatar?: string;
  message_type: string;
  content: string;
  metadata?: any;
  created_at: string;
}

interface ChatRoom {
  id: number;
  name: string;
  swap_id: number;
  participants: any[];
  last_message?: any;
  unread_count: number;
}

interface ChatState {
  rooms: ChatRoom[];
  activeRoom: ChatRoom | null;
  messages: Message[];
  isConnected: boolean;
  setRooms: (rooms: ChatRoom[]) => void;
  setActiveRoom: (room: ChatRoom | null) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setConnected: (connected: boolean) => void;
  markAsRead: (roomId: number) => void;
}

export const useChatStore = create<ChatState>()((set) => ({
  rooms: [],
  activeRoom: null,
  messages: [],
  isConnected: false,

  setRooms: (rooms) => set({ rooms }),

  setActiveRoom: (room) => set({ activeRoom: room }),

  setMessages: (messages) => set({ messages }),

  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),

  setConnected: (connected) => set({ isConnected: connected }),

  markAsRead: (roomId) =>
    set((state) => ({
      rooms: state.rooms.map((room) =>
        room.id === roomId ? { ...room, unread_count: 0 } : room
      ),
    })),
}));


