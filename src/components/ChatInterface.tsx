import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  Smile,
  Paperclip,
  Phone,
  Video,
  MoreVertical,
  Search,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { Chat, Message, User } from "../lib/supabase";
import { Sidebar } from "./Sidebar";
import { MessageBubble } from "./MessageBubble";
import { OnlineStatus } from "./OnlineStatus";

export function ChatInterface() {
  const { user } = useAuth();
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messagesByChat, setMessagesByChat] = useState<
    Record<string, Message[]>
  >({});
  const [newMessage, setNewMessage] = useState("");
  const [chats, setChats] = useState<Chat[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [messageSearchQuery, setMessageSearchQuery] = useState("");
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showProfileUser, setShowProfileUser] = useState<User | null>(null);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [newChatType, setNewChatType] = useState<'private' | 'group'>('private');
  const [newChatName, setNewChatName] = useState('');
  const [selectedPrivateUserId, setSelectedPrivateUserId] = useState('');
  const [membersText, setMembersText] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const mockChats: Chat[] = [
      {
        id: "1",
        name: "John Doe",
        type: "private",
        participants: [user?.id || "", "2"],
        created_at: new Date().toISOString(),
        last_message_at: new Date().toISOString(),
      },
      {
        id: "2",
        name: "Design Team",
        type: "group",
        participants: [user?.id || "", "2", "3", "4"],
        created_at: new Date().toISOString(),
        last_message_at: new Date().toISOString(),
      },
    ];

    const mockUsers: User[] = [
      {
        id: "2",
        email: "john@example.com",
        display_name: "John Doe",
        status: "online",
        last_seen: new Date().toISOString(),
        created_at: new Date().toISOString(),
      },
      {
        id: "3",
        email: "sarah@example.com",
        display_name: "Sarah Wilson",
        status: "away",
        last_seen: new Date().toISOString(),
        created_at: new Date().toISOString(),
      },
    ];

    setChats(mockChats);
    setUsers(mockUsers);
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (selectedChat) {
      setMessages(messagesByChat[selectedChat.id] || []);
      setNewMessage("");
      setMessageSearchQuery("");
      setShowMoreMenu(false);
    }
  }, [selectedChat, messagesByChat]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat) return;

    const message: Message = {
      id: Date.now().toString(),
      chat_id: selectedChat.id,
      sender_id: user?.id || "",
      content: newMessage,
      type: "text",
      created_at: new Date().toISOString(),
      reactions: [],
    };

    setMessages((prev) => [...prev, message]);
    setMessagesByChat((prev) => ({
      ...prev,
      [selectedChat.id]: [...(prev[selectedChat.id] || []), message],
    }));
    setNewMessage("");
  };

  const getCurrentChatUser = () => {
    if (!selectedChat || selectedChat.type === "group") return null;
    const otherUserId = selectedChat.participants.find((id) => id !== user?.id);
    return users.find((u) => u.id === otherUserId) || null;
  };

  const ensurePrivateChatForUser = (u: User) => {
    const me = user?.id || '';
    let chat = chats.find(
      (c) => c.type === 'private' && c.participants.includes(me) && c.participants.includes(u.id)
    );
    if (!chat) {
      chat = {
        id: Date.now().toString(),
        name: u.display_name || u.displayName || u.email || 'Private Chat',
        type: 'private',
        participants: [me, u.id],
        created_at: new Date().toISOString(),
        last_message_at: new Date().toISOString(),
      };
      setChats((prev) => [chat as Chat, ...prev]);
      setMessagesByChat((prev) => ({ ...prev, [chat!.id]: [] }));
    }
    setSelectedChat(chat!);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar
        chats={chats}
        users={users}
        selectedChat={selectedChat}
        onChatSelect={setSelectedChat}
        onNewChat={() => setShowNewChatModal(true)}
        onStartPrivateChat={ensurePrivateChatForUser}
      />

      {/* Main Area */}
      <div className="flex-1 flex flex-col">
        {selectedChat ? (
          <>
            {/* Header */}
            <div className="bg-white border-b p-4 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-lg font-semibold">
                    {selectedChat.type === "group" ? (
                      <Users className="w-6 h-6" />
                    ) : (
                      getCurrentChatUser()?.display_name?.[0] || "U"
                    )}
                  </div>
      {/* New Chat Modal */}
      {showNewChatModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">New Chat</h3>
              <button
                onClick={() => setShowNewChatModal(false)}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full"
              >
                ✕
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const now = new Date().toISOString();
                if (newChatType === 'private') {
                  let target = users.find(u => u.id === selectedPrivateUserId || u.email === selectedPrivateUserId);
                  if (!target) {
                    // Create a minimal user from manual input
                    const isEmail = selectedPrivateUserId.includes('@');
                    const newUser: User = {
                      id: isEmail ? Date.now().toString() : selectedPrivateUserId,
                      email: isEmail ? selectedPrivateUserId : `${selectedPrivateUserId}@example.com`,
                      display_name: isEmail ? selectedPrivateUserId.split('@')[0] : selectedPrivateUserId,
                      status: 'online',
                      created_at: new Date().toISOString(),
                      last_seen: new Date().toISOString(),
                    };
                    setUsers(prev => [newUser, ...prev]);
                    target = newUser;
                  }
                  const chat: Chat = {
                    id: Date.now().toString(),
                    name: target.display_name || target.displayName || 'Private Chat',
                    type: 'private',
                    participants: [user?.id || '', target.id],
                    created_at: now,
                    last_message_at: now,
                  };
                  setChats(prev => [chat, ...prev]);
                  setMessagesByChat(prev => ({ ...prev, [chat.id]: [] }));
                  setSelectedChat(chat);
                } else {
                  const members = membersText.split(',').map(s => s.trim()).filter(Boolean);
                  if (!newChatName.trim() || members.length === 0) return;
                  const chat: Chat = {
                    id: Date.now().toString(),
                    name: newChatName.trim(),
                    type: 'group',
                    participants: [user?.id || '', ...members],
                    created_at: now,
                    last_message_at: now,
                  };
                  setChats(prev => [chat, ...prev]);
                  setMessagesByChat(prev => ({ ...prev, [chat.id]: [] }));
                  setSelectedChat(chat);
                }
                // reset and close
                setShowNewChatModal(false);
                setNewChatType('private');
                setNewChatName('');
                setSelectedPrivateUserId('');
                setMembersText('');
              }}
              className="space-y-4"
            >
              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={newChatType === 'private'}
                    onChange={() => setNewChatType('private')}
                  />
                  <span>Private</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    checked={newChatType === 'group'}
                    onChange={() => setNewChatType('group')}
                  />
                  <span>Group</span>
                </label>
              </div>

              {newChatType === 'private' ? (
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Participant (ID or email)</label>
                  <input
                    value={selectedPrivateUserId}
                    onChange={(e) => setSelectedPrivateUserId(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2"
                    placeholder="e.g. user-id-123 or john@example.com"
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Group name</label>
                    <input
                      value={newChatName}
                      onChange={(e) => setNewChatName(e.target.value)}
                      className="w-full border rounded-lg px-3 py-2"
                      placeholder="Awesome group"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">Members (comma-separated IDs or emails)</label>
                    <textarea
                      className="w-full border rounded-lg px-3 py-2 h-24"
                      placeholder="id1, id2, email@example.com"
                      value={membersText}
                      onChange={(e) => setMembersText(e.target.value)}
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewChatModal(false)}
                  className="px-4 py-2 rounded-lg border border-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
                  {selectedChat.type === "private" && getCurrentChatUser() && (
                    <OnlineStatus
                      status={
                        (getCurrentChatUser()?.status || "offline") as
                          | "online"
                          | "away"
                          | "offline"
                      }
                      className="absolute -bottom-1 -right-1"
                    />
                  )}
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">
                    {selectedChat.name}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {selectedChat.type === "group"
                      ? `${selectedChat.participants.length} members`
                      : getCurrentChatUser()?.status === "online"
                      ? "Online"
                      : `Last seen ${new Date().toLocaleTimeString()}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 relative">
                <button
                  onClick={() => setShowSearch((s) => !s)}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <Search className="w-5 h-5 text-gray-500" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-full">
                  <Phone className="w-5 h-5 text-gray-500" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-full">
                  <Video className="w-5 h-5 text-gray-500" />
                </button>
                <button
                  onClick={() => setShowMoreMenu((v) => !v)}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <MoreVertical className="w-5 h-5 text-gray-500" />
                </button>

                {showMoreMenu && (
                  <div className="absolute top-12 right-0 bg-white border rounded shadow-lg w-44 z-10">
                    <button
                      className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50"
                      onClick={() => {
                        const u = getCurrentChatUser();
                        if (u) setShowProfileUser(u);
                        setShowMoreMenu(false);
                      }}
                    >
                      View profile
                    </button>
                    <button
                      className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50"
                      onClick={() => {
                        setSelectedChat(null);
                        setShowMoreMenu(false);
                      }}
                    >
                      Back
                    </button>
                    <button className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50">
                      Mute
                    </button>
                    <button className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50">
                      Delete chat
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Search Input */}
            {showSearch && (
              <div className="bg-white p-3 border-b">
                <input
                  value={messageSearchQuery}
                  onChange={(e) => setMessageSearchQuery(e.target.value)}
                  placeholder="Search in conversation..."
                  className="w-full px-3 py-2 border rounded-lg focus:ring-blue-500 focus:outline-none"
                />
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50 to-white">
              {(messagesByChat[selectedChat.id] || [])
                .filter(
                  (msg) =>
                    !messageSearchQuery ||
                    msg.content
                      .toLowerCase()
                      .includes(messageSearchQuery.toLowerCase())
                )
                .map((msg) => (
                  <MessageBubble
                    key={msg.id}
                    message={msg}
                    isOwn={msg.sender_id === user?.id}
                    senderName={
                      users.find((u) => u.id === msg.sender_id)?.display_name ||
                      "Unknown"
                    }
                  />
                ))}

              {/* Typing Indicator */}
              {typingUsers.length > 0 && (
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    />
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    />
                  </div>
                  Someone is typing...
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="bg-white border-t p-4">
              <form
                onSubmit={handleSendMessage}
                className="flex items-center gap-3"
              >
                <button
                  type="button"
                  className="p-2 text-gray-500 hover:bg-gray-100 rounded-full"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Paperclip className="w-5 h-5" />
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file || !selectedChat) return;

                    const message: Message = {
                      id: Date.now().toString(),
                      chat_id: selectedChat.id,
                      sender_id: user?.id || "",
                      content: file.name,
                      type: "file",
                      created_at: new Date().toISOString(),
                      reactions: [],
                    };

                    setMessages((prev) => [...prev, message]);
                    setMessagesByChat((prev) => ({
                      ...prev,
                      [selectedChat.id]: [
                        ...(prev[selectedChat.id] || []),
                        message,
                      ],
                    }));
                    e.currentTarget.value = "";
                  }}
                />

                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="w-full px-4 py-3 border rounded-full bg-gray-50 focus:ring-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2"
                  >
                    <Smile className="w-5 h-5 text-gray-500" />
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="p-3 bg-blue-500 text-white rounded-full hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
            <div className="text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl">
                <Users className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                Welcome to ChatFlow
              </h2>
              <p className="text-gray-600">
                Select a conversation to start chatting
              </p>
            </div>
          </div>
        )}
      </div>
      {/* Profile Modal */}
      {showProfileUser && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Profile</h3>
              <button
                onClick={() => setShowProfileUser(null)}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                {showProfileUser.display_name?.[0]?.toUpperCase() || "U"}
              </div>
              <div>
                <div className="font-semibold text-gray-900">
                  {showProfileUser.display_name || showProfileUser.displayName}
                </div>
                <div className="text-sm text-gray-500">
                  {showProfileUser.email}
                </div>
                <div className="text-sm text-gray-500">
                  Status: {showProfileUser.status}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
