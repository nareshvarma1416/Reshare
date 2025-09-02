export interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  location: string;
  avatar?: string;
  donations: number;
  credits: number;
  badges: Badge[];
  joinedDate: string;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  earnedDate: string;
}

export interface DonationItem {
  id: string;
  title: string;
  description: string;
  category: 'food' | 'clothes' | 'books' | 'electronics' | 'plastics' | 'scrap';
  price: number;
  isFree: boolean;
  location: string;
  contact: string;
  email: string;
  images: string[];
  urgency: 'low' | 'medium' | 'high';
  status: 'available' | 'reserved' | 'completed';
  donorId: string;
  donorName: string;
  createdAt: string;
  coordinates?: { lat: number; lng: number };
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  message: string;
  timestamp: string;
  itemId?: string;
}

export interface ChatRoom {
  id: string;
  participants: string[];
  participantNames: string[];
  lastMessage: string;
  lastMessageTime: string;
  itemId?: string;
  itemTitle?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  publishedDate: string;
  category: string;
  readTime: string;
  image: string;
}

export type DeliveryPartnerStatus = 'available' | 'busy';

export interface DeliveryPartner {
  id: string;
  name: string;
  phone: string;
  rating: number;
  completedDeliveries: number;
  status: DeliveryPartnerStatus;
}

export type DeliveryRequestStatus = 'pending' | 'negotiating' | 'declined' | 'assigned' | 'ongoing' | 'completed';

export interface DeliveryRequest {
  id: string;
  productId: string;
  productTitle: string;
  donorId: string;
  donorName: string;
  suggestedAmount?: number;
  partnerId?: string;
  partnerName?: string;
  partnerPhone?: string;
  status: DeliveryRequestStatus;
  createdAt: string;
}

export interface DeliveryAssignmentStorageItem {
  id: string; // request id
  partnerId: string;
  productId: string;
  amount: number;
  status: Exclude<DeliveryRequestStatus, 'pending' | 'declined' | 'negotiating'>; // 'assigned' | 'ongoing' | 'completed'
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatar?: string;
  donations: number;
  credits: number;
  badges: Badge[];
  rank: number;
  level: number;
  totalImpact: number; // environmental impact score
  joinedDate: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirement: number;
  current: number;
  unlocked: boolean;
  unlockedDate?: string;
  category: 'donations' | 'credits' | 'streak' | 'community' | 'environment';
}