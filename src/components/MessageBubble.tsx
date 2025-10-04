import React from "react";
import { Check, CheckCheck, Heart, ThumbsUp, Laugh } from "lucide-react";
// import { Message } from '../lib/supabase';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  senderName: string;
}

export function MessageBubble({
  message,
  isOwn,
  senderName,
}: MessageBubbleProps) {
  const reactions = [
    { emoji: "❤️", icon: Heart, count: 2 },
    { emoji: "👍", icon: ThumbsUp, count: 1 },
    { emoji: "😂", icon: Laugh, count: 1 },
  ];

  return (
    <div
      className={`flex ${
        isOwn ? "justify-end" : "justify-start"
      } mb-4 group animate-fadeIn`}
    >
      <div
        className={`max-w-xs lg:max-w-md relative ${
          isOwn ? "order-2" : "order-1"
        }`}
      >
        {/* Sender Name (for group chats) */}
        {!isOwn && (
          <p className="text-xs text-gray-500 mb-1 ml-4">{senderName}</p>
        )}

        {/* Message Bubble */}
        <div
          className={`px-4 py-3 rounded-2xl shadow-sm transition-all duration-200 hover:shadow-md ${
            isOwn
              ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-br-md"
              : "bg-white border border-gray-200 text-gray-800 rounded-bl-md"
          }`}
        >
          <p className="text-sm leading-relaxed">{message.content}</p>

          {/* Message Time & Status */}
          <div
            className={`flex items-center gap-1 mt-2 justify-end ${
              isOwn ? "text-blue-100" : "text-gray-500"
            }`}
          >
            <span className="text-xs">
              {new Date(message.created_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
            {isOwn && (
              <div className="flex items-center">
                <CheckCheck className="w-3 h-3 text-blue-200" />
              </div>
            )}
          </div>
        </div>

        {/* Reactions */}
        {reactions.length > 0 && (
          <div className="flex items-center gap-1 mt-1 ml-4">
            {reactions.map((reaction, index) => (
              <div
                key={index}
                className="flex items-center gap-1 bg-white border border-gray-200 rounded-full px-2 py-1 text-xs shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              >
                <span>{reaction.emoji}</span>
                <span className="text-gray-600">{reaction.count}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Avatar (for received messages) */}
      {!isOwn && (
        <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center text-white text-xs font-semibold mr-3 order-2 flex-shrink-0 self-end">
          {senderName[0]?.toUpperCase() || "U"}
        </div>
      )}
    </div>
  );
}
