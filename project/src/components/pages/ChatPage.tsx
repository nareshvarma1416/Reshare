import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageCircle, 
  Send, 
  Search, 
  Phone, 
  Video, 
  MoreVertical,
  Clock,
  CheckCheck,
  User,
  MapPin
} from 'lucide-react';
import { User as UserType, ChatRoom, ChatMessage } from '../../types';
import { io, Socket } from 'socket.io-client';

interface ChatPageProps {
  user: UserType | null;
}

const ChatPage: React.FC<ChatPageProps> = ({ user }) => {
  const [selectedRoom, setSelectedRoom] = useState<string | null>('1');
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [currentMessages, setCurrentMessages] = useState<ChatMessage[]>([]);
  const [isCreatingChat, setIsCreatingChat] = useState(false);
  const currentUserId = user?.id || '1';
  const currentUserName = user?.name || 'You';
  const socketRef = useRef<Socket | null>(null);
  const prevRoomRef = useRef<string | null>(null);

  const roomsKey = `chatRooms_${currentUserId}`;
  const makeMessageKey = (roomId: string) => `messages_${currentUserId}_${roomId}`;
  const selectedPrefix = `u_${currentUserId}_`;

  // Load chat rooms from localStorage
  useEffect(() => {
    const loadChatRooms = () => {
      try {
        const storedRooms = JSON.parse(localStorage.getItem(roomsKey) || '[]');
        if (storedRooms.length === 0) {
          // Initialize with default rooms if none exist
          let defaultRooms: ChatRoom[] = [
            {
              id: '1',
              participants: ['1', '2'],
              participantNames: ['You', 'Priya Sharma'],
              lastMessage: 'Perfect! I can pick it up tomorrow at 2 PM',
              lastMessageTime: '2 min ago',
              itemId: '1',
              itemTitle: 'MacBook Pro 13"'
            },
            {
              id: '2',
              participants: ['1', '3'],
              participantNames: ['You', 'Rahul Kumar'],
              lastMessage: 'Thanks for the vegetables! They were amazing',
              lastMessageTime: '1 hour ago',
              itemId: '2',
              itemTitle: 'Fresh Organic Vegetables'
            },
            {
              id: '3',
              participants: ['1', '4'],
              participantNames: ['You', 'Anjali Patel'],
              lastMessage: 'Is the winter coat still available?',
              lastMessageTime: '3 hours ago',
              itemId: '3',
              itemTitle: 'Winter Clothing Collection'
            },
            {
              id: '4',
              participants: ['1', '5'],
              participantNames: ['You', 'David Singh'],
              lastMessage: 'Great! I\'ll bring the books to the coffee shop',
              lastMessageTime: '1 day ago',
              itemId: '4',
              itemTitle: 'Programming Books'
            }
          ];
          // Replace 'You' with the current user's actual name for storage/display
          defaultRooms = defaultRooms.map(r => ({
            ...r,
            participantNames: r.participantNames.map(n => (n === 'You' ? currentUserName : n))
          }));
          setChatRooms(defaultRooms);
          localStorage.setItem(roomsKey, JSON.stringify(defaultRooms));
          
          // Initialize dummy messages for default rooms
          initializeDummyMessages(defaultRooms);
        } else {
          setChatRooms(storedRooms);
          // Ensure dummy messages exist for existing rooms
          initializeDummyMessages(storedRooms);
          // Ensure default dummy rooms exist even if user already has rooms
          let defaultRooms: ChatRoom[] = [
            {
              id: '1',
              participants: ['1', '2'],
              participantNames: ['You', 'Priya Sharma'],
              lastMessage: 'Perfect! I can pick it up tomorrow at 2 PM',
              lastMessageTime: '2 min ago',
              itemId: '1',
              itemTitle: 'MacBook Pro 13"'
            },
            {
              id: '2',
              participants: ['1', '3'],
              participantNames: ['You', 'Rahul Kumar'],
              lastMessage: 'Thanks for the vegetables! They were amazing',
              lastMessageTime: '1 hour ago',
              itemId: '2',
              itemTitle: 'Fresh Organic Vegetables'
            },
            {
              id: '3',
              participants: ['1', '4'],
              participantNames: ['You', 'Anjali Patel'],
              lastMessage: 'Is the winter coat still available?',
              lastMessageTime: '3 hours ago',
              itemId: '3',
              itemTitle: 'Winter Clothing Collection'
            },
            {
              id: '4',
              participants: ['1', '5'],
              participantNames: ['You', 'David Singh'],
              lastMessage: 'Great! I\'ll bring the books to the coffee shop',
              lastMessageTime: '1 day ago',
              itemId: '4',
              itemTitle: 'Programming Books'
            }
          ];
          defaultRooms = defaultRooms.map(r => ({
            ...r,
            participantNames: r.participantNames.map(n => (n === 'You' ? currentUserName : n))
          }));
          const existingIds = new Set((storedRooms as ChatRoom[]).map(r => r.id));
          const missingDefaults = defaultRooms.filter(r => !existingIds.has(r.id));
          if (missingDefaults.length > 0) {
            const merged = [...storedRooms, ...missingDefaults];
            setChatRooms(merged);
            localStorage.setItem(roomsKey, JSON.stringify(merged));
            try {
              window.dispatchEvent(new StorageEvent('storage', { key: roomsKey, newValue: JSON.stringify(merged) }));
              window.dispatchEvent(new CustomEvent('chatRoomsUpdated', { detail: { chatRooms: merged } }));
            } catch {}
            initializeDummyMessages(missingDefaults);
          }
        }
      } catch (error) {
        console.error('Error loading chat rooms:', error);
        setChatRooms([]);
      }
    };

    loadChatRooms();
  }, [roomsKey, currentUserName]);

  // Socket.IO: connect and setup listeners
  useEffect(() => {
    const socket = io('http://localhost:3001', { transports: ['websocket'] });
    socketRef.current = socket;

    socket.on('connect', () => {});

    socket.on('newMessage', ({ roomId, message }: { roomId: string; message: ChatMessage }) => {
      // Append only if it belongs to the currently viewed room
      if (selectedRoom === roomId) {
        setCurrentMessages(prev => {
          const updated = [...prev, message];
          const messageKey = makeMessageKey(roomId);
          localStorage.setItem(messageKey, JSON.stringify(updated));
          try {
            window.dispatchEvent(new StorageEvent('storage', { key: messageKey, newValue: JSON.stringify(updated) }));
          } catch {}
          return updated;
        });
      }
      // Update last message on sidebar
      setChatRooms(prevRooms => prevRooms.map(r => r.id === roomId ? { ...r, lastMessage: message.message, lastMessageTime: 'Just now' } : r));
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [selectedRoom]);

  // Join/leave rooms when selection changes
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;
    const previous = prevRoomRef.current;
    if (previous && previous !== selectedRoom) {
      socket.emit('leaveRoom', { roomId: previous });
    }
    if (selectedRoom) {
      socket.emit('joinRoom', { roomId: selectedRoom });
    }
    prevRoomRef.current = selectedRoom;
  }, [selectedRoom]);

  // Initialize dummy messages for existing chat rooms
  const initializeDummyMessages = (rooms: ChatRoom[]) => {
    rooms.forEach(room => {
      const messageKey = makeMessageKey(room.id);
      const existingMessages = localStorage.getItem(messageKey);
      
      if (!existingMessages) {
        let dummyMessages: ChatMessage[] = [];
        
        switch (room.id) {
          case '1':
            dummyMessages = [
              {
                id: '1',
                senderId: '2',
                senderName: 'Priya Sharma',
                message: 'Hi! I\'m interested in the MacBook Pro. Is it still available?',
                timestamp: '10:30 AM',
                itemId: '1'
              },
              {
                id: '2',
                senderId: '1',
                senderName: currentUserName,
                message: 'Yes, it\'s still available! It\'s in great condition with original charger.',
                timestamp: '10:32 AM'
              },
              {
                id: '3',
                senderId: '2',
                senderName: 'Priya Sharma',
                message: 'That\'s perfect! When would be a good time for pickup?',
                timestamp: '10:35 AM'
              },
              {
                id: '4',
                senderId: '1',
                senderName: currentUserName,
                message: 'I\'m free tomorrow afternoon. How about 2 PM at the IIT Bombay campus?',
                timestamp: '10:37 AM'
              },
              {
                id: '5',
                senderId: '2',
                senderName: 'Priya Sharma',
                message: 'Perfect! I can pick it up tomorrow at 2 PM',
                timestamp: '10:40 AM'
              }
            ];
            break;
          case '2':
            dummyMessages = [
              {
                id: '1',
                senderId: '3',
                senderName: 'Rahul Kumar',
                message: 'Hi! Are the vegetables still available?',
                timestamp: '9:00 AM'
              },
              {
                id: '2',
                senderId: '1',
                senderName: currentUserName,
                message: 'Yes, they are! Fresh from my garden.',
                timestamp: '9:05 AM'
              },
              {
                id: '3',
                senderId: '3',
                senderName: 'Rahul Kumar',
                message: 'Great! Can I pick them up today?',
                timestamp: '9:10 AM'
              },
              {
                id: '4',
                senderId: '1',
                senderName: currentUserName,
                message: 'Absolutely! Come anytime after 3 PM.',
                timestamp: '9:15 AM'
              }
            ];
            break;
          case '3':
            dummyMessages = [
              {
                id: '1',
                senderId: '4',
                senderName: 'Anjali Patel',
                message: 'Hello! Is the winter coat still available?',
                timestamp: '2:00 PM'
              },
              {
                id: '2',
                senderId: '1',
                senderName: currentUserName,
                message: 'Yes, it is! What size are you looking for?',
                timestamp: '2:05 PM'
              },
              {
                id: '3',
                senderId: '4',
                senderName: 'Anjali Patel',
                message: 'I need size M. Do you have that?',
                timestamp: '2:10 PM'
              }
            ];
            break;
          case '4':
            dummyMessages = [
              {
                id: '1',
                senderId: '5',
                senderName: 'David Singh',
                message: 'Hi! About the programming books...',
                timestamp: '11:00 AM'
              },
              {
                id: '2',
                senderId: '1',
                senderName: currentUserName,
                message: 'Yes, they\'re great for beginners!',
                timestamp: '11:05 AM'
              },
              {
                id: '3',
                senderId: '5',
                senderName: 'David Singh',
                message: 'Perfect! Can we meet at the coffee shop?',
                timestamp: '11:10 AM'
              },
              {
                id: '4',
                senderId: '1',
                senderName: currentUserName,
                message: 'Sure! How about tomorrow at 3 PM?',
                timestamp: '11:15 AM'
              }
            ];
            break;
        }
        
        if (dummyMessages.length > 0) {
          localStorage.setItem(messageKey, JSON.stringify(dummyMessages));
        }
      }
    });
  };

  // Save chat rooms to localStorage whenever they change
  useEffect(() => {
    if (chatRooms.length > 0) {
      localStorage.setItem(roomsKey, JSON.stringify(chatRooms));
      try {
        window.dispatchEvent(new StorageEvent('storage', { key: roomsKey, newValue: JSON.stringify(chatRooms) }));
        window.dispatchEvent(new CustomEvent('chatRoomsUpdated', { detail: { chatRooms } }));
      } catch {}
    }
  }, [chatRooms, roomsKey]);

  // Generate unique chat room ID
  const generateUniqueRoomId = (donorId: string) => {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `room-${timestamp}-${donorId}-${random}`;
  };

  // Check if we should open a specific chat from BrowsePage
  useEffect(() => {
    const selectedChatOwnerId = localStorage.getItem(`${selectedPrefix}selectedChatOwnerId`) || localStorage.getItem('selectedChatOwnerId');
    const selectedChatOwnerName = localStorage.getItem(`${selectedPrefix}selectedChatOwnerName`) || localStorage.getItem('selectedChatOwnerName');
    const selectedChatItemId = localStorage.getItem(`${selectedPrefix}selectedChatItemId`) || localStorage.getItem('selectedChatItemId');
    const selectedChatItemTitle = localStorage.getItem(`${selectedPrefix}selectedChatItemTitle`) || localStorage.getItem('selectedChatItemTitle');

    if (selectedChatOwnerId && selectedChatOwnerName) {
      console.log('Chat request received:', {
        ownerId: selectedChatOwnerId,
        ownerName: selectedChatOwnerName,
        itemId: selectedChatItemId,
        itemTitle: selectedChatItemTitle
      });

      // Find if a chat room already exists with this EXACT user and item
      // We need to be more specific to avoid false matches
      const existingRoom = chatRooms.find(room => {
        // Check if this room is specifically for this donor and item
        return room.participants.includes(selectedChatOwnerId) && 
               room.itemId === selectedChatItemId;
      });

      if (existingRoom) {
        console.log('Existing room found:', existingRoom);
        // If room exists, select it and load its messages
        setSelectedRoom(existingRoom.id);
        loadMessagesForRoom(existingRoom.id);
      } else {
        console.log('Creating new chat room for:', selectedChatOwnerName);
        setIsCreatingChat(true);
        // Create a new chat room if it doesn't exist
        const newRoomId = generateUniqueRoomId(selectedChatOwnerId);
        const newRoom: ChatRoom = {
          id: newRoomId,
          participants: [currentUserId, selectedChatOwnerId],
          participantNames: [currentUserName, selectedChatOwnerName],
          lastMessage: `Started discussing: ${selectedChatItemTitle || 'an item'}`,
          lastMessageTime: 'Just now',
          itemId: selectedChatItemId || undefined,
          itemTitle: selectedChatItemTitle || undefined
        };

        // Add the new room to the beginning of the list
        setChatRooms(prevRooms => [newRoom, ...prevRooms]);
        setSelectedRoom(newRoomId);

        // Create initial message for the new chat
        const initialMessage: ChatMessage = {
          id: `msg-${Date.now()}`,
          senderId: currentUserId,
          senderName: currentUserName,
          message: `Hi! I'm interested in discussing ${selectedChatItemTitle || 'your item'}. Is it still available?`,
          timestamp: 'Just now',
          itemId: selectedChatItemId || undefined
        };

        // Save the initial message
        const messageKey = makeMessageKey(newRoomId);
        localStorage.setItem(messageKey, JSON.stringify([initialMessage]));
        try {
          window.dispatchEvent(new StorageEvent('storage', { key: messageKey, newValue: JSON.stringify([initialMessage]) }));
          window.dispatchEvent(new CustomEvent('messagesUpdated', { detail: { roomId: newRoomId, messages: [initialMessage] } }));
        } catch {}
        setCurrentMessages([initialMessage]);

        // Also save the updated chat rooms immediately
        const updatedRooms = [newRoom, ...chatRooms];
        localStorage.setItem(roomsKey, JSON.stringify(updatedRooms));
        try {
          window.dispatchEvent(new StorageEvent('storage', { key: roomsKey, newValue: JSON.stringify(updatedRooms) }));
          window.dispatchEvent(new CustomEvent('chatRoomsUpdated', { detail: { chatRooms: updatedRooms } }));
        } catch {}
        
        // Reset loading state
        setIsCreatingChat(false);
      }

      // Clear the localStorage after using it (both per-user and legacy keys)
      localStorage.removeItem(`${selectedPrefix}selectedChatOwnerId`);
      localStorage.removeItem(`${selectedPrefix}selectedChatOwnerName`);
      localStorage.removeItem(`${selectedPrefix}selectedChatItemId`);
      localStorage.removeItem(`${selectedPrefix}selectedChatItemTitle`);
      localStorage.removeItem('selectedChatOwnerId');
      localStorage.removeItem('selectedChatOwnerName');
      localStorage.removeItem('selectedChatItemId');
      localStorage.removeItem('selectedChatItemTitle');
    }
  }, [chatRooms, roomsKey, selectedPrefix, currentUserId, currentUserName]);

  // Load messages for a specific chat room
  const loadMessagesForRoom = (roomId: string) => {
    try {
      const messageKey = makeMessageKey(roomId);
      const storedMessages = JSON.parse(localStorage.getItem(messageKey) || '[]');
      
      if (storedMessages.length === 0) {
        // Load default messages for existing rooms
        if (roomId === '1') {
          const defaultMessages: ChatMessage[] = [
            {
              id: '1',
              senderId: '2',
              senderName: 'Priya Sharma',
              message: 'Hi! I\'m interested in the MacBook Pro. Is it still available?',
              timestamp: '10:30 AM',
              itemId: '1'
            },
            {
              id: '2',
              senderId: '1',
              senderName: currentUserName,
              message: 'Yes, it\'s still available! It\'s in great condition with original charger.',
              timestamp: '10:32 AM'
            },
            {
              id: '3',
              senderId: '2',
              senderName: 'Priya Sharma',
              message: 'That\'s perfect! When would be a good time for pickup?',
              timestamp: '10:35 AM'
            },
            {
              id: '4',
              senderId: '1',
              senderName: currentUserName,
              message: 'I\'m free tomorrow afternoon. How about 2 PM at the IIT Bombay campus?',
              timestamp: '10:37 AM'
            },
            {
              id: '5',
              senderId: '2',
              senderName: 'Priya Sharma',
              message: 'Perfect! I can pick it up tomorrow at 2 PM',
              timestamp: '10:40 AM'
            }
          ];
          setCurrentMessages(defaultMessages);
          localStorage.setItem(messageKey, JSON.stringify(defaultMessages));
        } else {
          setCurrentMessages([]);
        }
      } else {
        setCurrentMessages(storedMessages);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
      setCurrentMessages([]);
    }
  };

  // Load messages when switching chat rooms
  useEffect(() => {
    if (selectedRoom) {
      loadMessagesForRoom(selectedRoom);
    }
  }, [selectedRoom]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() && selectedRoom) {
      const newMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        senderId: currentUserId,
        senderName: currentUserName,
        message: newMessage.trim(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        itemId: selectedRoomData?.itemId
      };
      
      // Add message to current messages
      const updatedMessages = [...currentMessages, newMsg];
      setCurrentMessages(updatedMessages);
      setNewMessage('');
      
      // Save messages to localStorage
      const messageKey = makeMessageKey(selectedRoom);
      localStorage.setItem(messageKey, JSON.stringify(updatedMessages));
      try {
        window.dispatchEvent(new StorageEvent('storage', { key: messageKey, newValue: JSON.stringify(updatedMessages) }));
        window.dispatchEvent(new CustomEvent('messagesUpdated', { detail: { roomId: selectedRoom, messages: updatedMessages } }));
      } catch {}
      
      // Update the last message in the chat room
      setChatRooms(prevRooms => 
        prevRooms.map(room => 
          room.id === selectedRoom 
            ? { ...room, lastMessage: newMessage.trim(), lastMessageTime: 'Just now' }
            : room
        )
      );

      // Emit over socket to other clients in the same room
      if (socketRef.current) {
        socketRef.current.emit('sendMessage', { roomId: selectedRoom, message: newMsg });
      }
    }
  };

  // Clear chat data for testing (can be removed in production)
  const clearChatData = () => {
    if (window.confirm('Are you sure you want to clear all chat data? This will reset everything.')) {
      localStorage.removeItem(roomsKey);
      localStorage.removeItem(`${selectedPrefix}selectedChatOwnerId`);
      localStorage.removeItem(`${selectedPrefix}selectedChatOwnerName`);
      localStorage.removeItem(`${selectedPrefix}selectedChatItemId`);
      localStorage.removeItem(`${selectedPrefix}selectedChatItemTitle`);
      
      // Clear all message keys for this user
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith(`messages_${currentUserId}_`)) {
          localStorage.removeItem(key);
        }
      });
      
      // Reload the page to reset everything
      window.location.reload();
    }
  };

  const selectedRoomData = chatRooms.find(room => room.id === selectedRoom);
  const getOtherParticipantName = (room?: ChatRoom) => {
    if (!room) return undefined;
    // Prefer a name that is neither the current user nor the label 'You'
    const candidates = room.participantNames.filter(n => n && n !== currentUserName && n !== 'You');
    if (candidates.length > 0) return candidates[0];
    // Fallback to any non-current user
    const nonCurrent = room.participantNames.find(n => n !== currentUserName);
    if (nonCurrent && nonCurrent !== 'You') return nonCurrent;
    // Last fallback: donor name might be second element
    return room.participantNames[1] || room.participantNames[0];
  };
  const otherParticipant = getOtherParticipantName(selectedRoomData);

  const filteredRooms = chatRooms.filter(room => 
    room.participantNames.some(name => 
      name.toLowerCase().includes(searchTerm.toLowerCase())
    ) || 
    room.itemTitle?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Cross-tab and same-tab realtime sync (scope to per-user keys)
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      try {
        if (e.key === roomsKey && e.newValue) {
          const rooms: ChatRoom[] = JSON.parse(e.newValue);
          setChatRooms(rooms);
        }
        if (e.key && e.key.startsWith(`messages_${currentUserId}_`) && e.newValue) {
          const roomId = e.key.replace(`messages_${currentUserId}_`, '');
          if (selectedRoom === roomId) {
            const messages: ChatMessage[] = JSON.parse(e.newValue);
            setCurrentMessages(messages);
          }
        }
      } catch {}
    };

    const handleCustomRooms = (e: CustomEvent) => {
      if ((e as any).detail?.chatRooms) {
        setChatRooms((e as any).detail.chatRooms);
      }
    };

    const handleCustomMessages = (e: CustomEvent) => {
      const detail: any = (e as any).detail;
      if (detail?.roomId && detail?.messages && selectedRoom === detail.roomId) {
        setCurrentMessages(detail.messages);
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('chatRoomsUpdated', handleCustomRooms as EventListener);
    window.addEventListener('messagesUpdated', handleCustomMessages as EventListener);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('chatRoomsUpdated', handleCustomRooms as EventListener);
      window.removeEventListener('messagesUpdated', handleCustomMessages as EventListener);
    };
  }, [selectedRoom, roomsKey, currentUserId]);

  return (
    <div className="h-screen bg-gray-50 flex">
      {/* Chat List */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-800">Messages</h1>
            <button
              onClick={() => {
                if (window.confirm('Clear all chat data?')) {
                  localStorage.clear();
                  window.location.reload();
                }
              }}
              className="text-xs text-red-500 hover:text-red-700 px-2 py-1 rounded border border-red-200 hover:border-red-300"
              title="Clear all chat data (for testing)"
            >
              Clear All
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Show loading indicator when creating new chat */}
          {isCreatingChat && (
            <div className="p-4 text-center text-gray-500">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-500 mx-auto mb-2"></div>
              <p className="text-sm">Creating new chat...</p>
            </div>
          )}
          
          {filteredRooms.map((room) => {
            const otherUser = getOtherParticipantName(room);
            const isSelected = selectedRoom === room.id;
            
            return (
              <button
                key={room.id}
                onClick={() => setSelectedRoom(room.id)}
                className={`w-full p-4 text-left hover:bg-gray-50 transition-all duration-300 border-b border-gray-100 ${
                  isSelected ? 'bg-green-50 border-r-4 border-r-green-500' : ''
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-blue-400 rounded-full flex items-center justify-center text-white font-bold">
                    {otherUser?.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold text-gray-800 truncate">{otherUser}</h3>
                        {room.id.startsWith('room-') && (
                          <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full animate-pulse">New</span>
                        )}
                      </div>
                      <span className="text-xs text-gray-500">{room.lastMessageTime}</span>
                    </div>
                    <p className="text-sm text-gray-600 truncate">{room.lastMessage}</p>
                    {room.itemTitle && (
                      <p className="text-xs text-green-600 truncate">Re: {room.itemTitle}</p>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col">
        {selectedRoom ? (
          <>
            {/* Chat Header */}
            <div className="bg-white p-6 border-b border-gray-200 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-blue-400 rounded-full flex items-center justify-center text-white font-bold">
                    {otherParticipant?.charAt(0)}
                  </div>
                  <div>
                    <h2 className="font-bold text-gray-800">{otherParticipant}</h2>
                    <p className="text-sm text-gray-500">
                      {selectedRoomData?.itemTitle && `Discussing: ${selectedRoomData.itemTitle}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                    <Phone className="w-5 h-5 text-gray-600" />
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                    <Video className="w-5 h-5 text-gray-600" />
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                    <MoreVertical className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {currentMessages.map((message) => {
                const isOwnMessage = message.senderId === currentUserId;
                
                return (
                  <div key={message.id} className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                      isOwnMessage 
                        ? 'bg-gradient-to-r from-green-500 to-green-600 text-white' 
                        : 'bg-white border border-gray-200 text-gray-800'
                    }`}>
                      <p className="text-sm">{message.message}</p>
                      <div className={`flex items-center justify-between mt-2 text-xs ${
                        isOwnMessage ? 'text-green-100' : 'text-gray-500'
                      }`}>
                        <span>{message.timestamp}</span>
                        {isOwnMessage && <CheckCheck className="w-4 h-4" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Message Input */}
            <form onSubmit={handleSendMessage} className="bg-white p-6 border-t border-gray-200">
              <div className="flex items-center space-x-4">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-300"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="bg-gradient-to-r from-green-500 to-green-600 text-white p-3 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-gray-600 mb-2">Select a conversation</h2>
              <p className="text-gray-500">Choose a chat from the list to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;