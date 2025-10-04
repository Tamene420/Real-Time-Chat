import React, { useState } from "react";
import {
  Search,
  Plus,
  MessageCircle,
  Users,
  Settings,
  LogOut,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { Chat, User } from "../lib/supabase";
import { OnlineStatus } from "./OnlineStatus";

interface SidebarProps {
  chats: Chat[];
  users: User[];
  selectedChat: Chat | null;
  onChatSelect: (chat: Chat) => void;
  onNewChat?: () => void;
  onStartPrivateChat?: (user: User) => void;
}

export function Sidebar({
  chats,
  users,
  selectedChat,
  onChatSelect,
  onNewChat,
  onStartPrivateChat,
}: SidebarProps) {
  const { user, signOut } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"chats" | "contacts">("chats");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const filteredChats = chats.filter((chat) =>
    chat.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getChatUser = (chat: Chat) => {
    if (chat.type === "group") return null;
    const otherUserId = chat.participants.find((id) => id !== user?.id);
    return users.find((u) => u.id === otherUserId);
  };

  const getLastMessage = () => {
    return "Hey, how are you doing?"; // Mock data
  };

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-screen shadow-lg">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <span className="text-white font-semibold">
                {(user?.display_name || user?.displayName || "U")[0]?.toUpperCase() || "U"}
              </span>
            </div>
            <div>
              <h1 className="text-white font-semibold">{user?.display_name || user?.displayName}</h1>
              <p className="text-blue-100 text-sm">Online</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowLogoutConfirm(true)}
              className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/60" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-full text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 bg-gray-50">
        <button
          onClick={() => setActiveTab("chats")}
          className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
            activeTab === "chats"
              ? "text-blue-600 border-b-2 border-blue-600 bg-white"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <MessageCircle className="w-4 h-4 inline mr-2" />
          Chats
        </button>
        <button
          onClick={() => setActiveTab("contacts")}
          className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
            activeTab === "contacts"
              ? "text-blue-600 border-b-2 border-blue-600 bg-white"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <Users className="w-4 h-4 inline mr-2" />
          Contacts
        </button>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "chats" ? (
          <div>
            {filteredChats.map((chat) => {
              const chatUser = getChatUser(chat);
              const isSelected = selectedChat?.id === chat.id;

              return (
                <div
                  key={chat.id}
                  onClick={() => onChatSelect(chat)}
                  className={`p-4 border-b border-gray-100 cursor-pointer transition-all duration-200 hover:bg-gray-50 ${
                    isSelected ? "bg-blue-50 border-l-4 border-l-blue-500" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative flex-shrink-0">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {chat.type === "group" ? (
                          <Users className="w-6 h-6" />
                        ) : (
                          chatUser?.display_name?.[0]?.toUpperCase() || "U"
                        )}
                      </div>
                      {chat.type === "private" && chatUser && (
                        <OnlineStatus
                          status={chatUser.status}
                          className="absolute -bottom-1 -right-1"
                        />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold text-gray-900 truncate">
                          {chat.name}
                        </h3>
                        <span className="text-xs text-gray-500">
                          {new Date().toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 truncate">
                        {getLastMessage()}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Contacts Tab */
          <div>
            {users.map((contact) => (
              <div
                key={contact.id}
                onClick={() => onStartPrivateChat && onStartPrivateChat(contact)}
                className="p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                      {contact.display_name[0]?.toUpperCase() || "U"}
                    </div>
                    <OnlineStatus
                      status={contact.status}
                      className="absolute -bottom-1 -right-1"
                    />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">
                      {contact.display_name}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {contact.status === "online"
                        ? "Online"
                        : `Last seen ${new Date(
                            contact.last_seen
                          ).toLocaleString()}`}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* New Chat Button */}
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={() => (onNewChat ? onNewChat() : setActiveTab("contacts"))}
          className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 rounded-full font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          New Chat
        </button>
      </div>

      {/* Logout Confirmation Dialog */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirm Logout</h3>
            <p className="text-gray-600 mb-6">Are you sure you want to log out?</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  setShowLogoutConfirm(false);
                  await signOut();
                }}
                className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal (placeholder) */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Settings</h3>
              <button
                onClick={() => setShowSettings(false)}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full"
              >
                ✕
              </button>
            </div>
            <p className="text-gray-600">Settings will be available soon.</p>
          </div>
        </div>
      )}
    </div>
  );
}
