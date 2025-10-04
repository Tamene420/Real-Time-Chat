// Type-only module for shared chat interfaces

export interface User {
  id: string;
  email: string;
  // In mock data we use snake_case; in auth mock we use camelCase. Keep both for compatibility.
  display_name?: string;
  displayName?: string;
  avatar_url?: string;
  status?: 'online' | 'away' | 'offline';
  last_seen?: string;
  created_at?: string;
}

export interface Message {
  id: string;
  chat_id: string;
  sender_id: string;
  content: string;
  type: 'text' | 'image' | 'file';
  created_at: string;
  edited_at?: string;
  reactions: { emoji: string; user_id: string }[];
  reply_to?: string;
}

export interface Chat {
  id: string;
  name?: string;
  type: 'private' | 'group';
  participants: string[];
  created_at: string;
  last_message_at: string;
  avatar_url?: string;
}
