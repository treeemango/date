// Admin mock data for dashboard views

export interface AdminUser {
    id: string;
    name: string;
    email: string;
    age: number;
    image: string;
    joinDate: string;
    status: 'active' | 'suspended' | 'pending';
    isVerified: boolean;
    isPremium: boolean;
    lastActive: string;
    totalMessages: number;
    totalMatches: number;
    reportCount: number;
}

export interface ReportedContent {
    id: string;
    type: 'photo' | 'profile' | 'message';
    reporterId: string;
    reporterName: string;
    targetUserId: string;
    targetUserName: string;
    targetUserImage: string;
    reason: string;
    description: string;
    createdAt: string;
    status: 'pending' | 'approved' | 'rejected';
    contentPreview?: string;
}

export interface AdminStats {
    totalUsers: number;
    activeUsers: number;
    newUsersToday: number;
    newUsersThisWeek: number;
    totalMessages: number;
    totalMatches: number;
    totalRevenue: number;
    monthlyRevenue: number;
    pendingReports: number;
    premiumUsers: number;
    verifiedUsers: number;
    onlineUsers: number;
}

export interface CreditPackage {
    id: string;
    name: string;
    credits: number;
    price: number;
    discount?: number;
    isPopular?: boolean;
    purchaseCount: number;
}

export interface GiftItem {
    id: string;
    name: string;
    cost: number;
    category: string;
    image: string;
    timesGifted: number;
    revenue: number;
}

// Mock Admin Users
export const MOCK_ADMIN_USERS: AdminUser[] = [
    {
        id: "1",
        name: "Ivy Anyango",
        email: "ivy.anyango@email.com",
        age: 25,
        image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1",
        joinDate: "2025-10-15",
        status: "active",
        isVerified: true,
        isPremium: true,
        lastActive: "2026-01-16T10:30:00",
        totalMessages: 245,
        totalMatches: 18,
        reportCount: 0
    },
    {
        id: "2",
        name: "Angela Smith",
        email: "angela.smith@email.com",
        age: 26,
        image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
        joinDate: "2025-11-20",
        status: "active",
        isVerified: true,
        isPremium: true,
        lastActive: "2026-01-16T09:15:00",
        totalMessages: 520,
        totalMatches: 34,
        reportCount: 0
    },
    {
        id: "3",
        name: "John Doe",
        email: "john.doe@email.com",
        age: 28,
        image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e",
        joinDate: "2025-12-01",
        status: "pending",
        isVerified: false,
        isPremium: false,
        lastActive: "2026-01-15T14:20:00",
        totalMessages: 12,
        totalMatches: 2,
        reportCount: 0
    },
    {
        id: "4",
        name: "Sarah Johnson",
        email: "sarah.j@email.com",
        age: 31,
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb",
        joinDate: "2025-09-10",
        status: "suspended",
        isVerified: true,
        isPremium: false,
        lastActive: "2026-01-10T08:00:00",
        totalMessages: 890,
        totalMatches: 45,
        reportCount: 5
    },
    {
        id: "5",
        name: "Michael Chen",
        email: "m.chen@email.com",
        age: 29,
        image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d",
        joinDate: "2025-08-22",
        status: "active",
        isVerified: true,
        isPremium: true,
        lastActive: "2026-01-16T11:00:00",
        totalMessages: 1234,
        totalMatches: 67,
        reportCount: 1
    }
];

// Mock Reported Content
export const MOCK_REPORTED_CONTENT: ReportedContent[] = [
    {
        id: "r1",
        type: "photo",
        reporterId: "5",
        reporterName: "Michael Chen",
        targetUserId: "4",
        targetUserName: "Sarah Johnson",
        targetUserImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb",
        reason: "Inappropriate content",
        description: "Photo appears to violate community guidelines",
        createdAt: "2026-01-15T14:30:00",
        status: "pending"
    },
    {
        id: "r2",
        type: "profile",
        reporterId: "1",
        reporterName: "Ivy Anyango",
        targetUserId: "6",
        targetUserName: "Fake Profile",
        targetUserImage: "https://images.unsplash.com/photo-1544005313-94ddf0286df2",
        reason: "Fake/Scam profile",
        description: "This profile is using someone else's photos",
        createdAt: "2026-01-14T09:15:00",
        status: "pending"
    },
    {
        id: "r3",
        type: "message",
        reporterId: "2",
        reporterName: "Angela Smith",
        targetUserId: "7",
        targetUserName: "Spam Bot",
        targetUserImage: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e",
        reason: "Spam/Harassment",
        description: "Sending unwanted promotional messages",
        createdAt: "2026-01-13T16:45:00",
        status: "pending",
        contentPreview: "Hey check out this amazing website..."
    }
];

// Mock Admin Statistics
export const MOCK_ADMIN_STATS: AdminStats = {
    totalUsers: 15420,
    activeUsers: 8934,
    newUsersToday: 127,
    newUsersThisWeek: 892,
    totalMessages: 2450000,
    totalMatches: 45000,
    totalRevenue: 125000,
    monthlyRevenue: 18500,
    pendingReports: 23,
    premiumUsers: 2340,
    verifiedUsers: 8500,
    onlineUsers: 1234
};

// Mock Credit Packages
export const MOCK_CREDIT_PACKAGES: CreditPackage[] = [
    { id: "cp1", name: "Starter Pack", credits: 150, price: 9.99, purchaseCount: 4520 },
    { id: "cp2", name: "Popular Choice", credits: 500, price: 24.99, isPopular: true, purchaseCount: 8930 },
    { id: "cp3", name: "Power User", credits: 1500, price: 59.99, discount: 20, purchaseCount: 3210 },
    { id: "cp4", name: "Premium Bundle", credits: 5000, price: 149.99, discount: 35, purchaseCount: 1120 }
];

// Mock Gift Items
export const MOCK_GIFT_ITEMS: GiftItem[] = [
    { id: "g1", name: "Heart", cost: 50, category: "Special", image: "❤️", timesGifted: 12500, revenue: 625000 },
    { id: "g2", name: "Rose Bouquet", cost: 200, category: "Flowers", image: "🌹", timesGifted: 8200, revenue: 1640000 },
    { id: "g3", name: "Diamond Ring", cost: 999, category: "Special", image: "💍", timesGifted: 450, revenue: 449550 },
    { id: "g4", name: "Teddy Bear", cost: 150, category: "Gifts", image: "🧸", timesGifted: 5600, revenue: 840000 },
    { id: "g5", name: "Champagne", cost: 350, category: "Drinks", image: "🍾", timesGifted: 2100, revenue: 735000 }
];

// Mock Revenue Data (for charts)
export const MOCK_REVENUE_DATA = [
    { month: "Aug", revenue: 12500 },
    { month: "Sep", revenue: 14200 },
    { month: "Oct", revenue: 15800 },
    { month: "Nov", revenue: 13900 },
    { month: "Dec", revenue: 19500 },
    { month: "Jan", revenue: 18500 }
];

// Mock User Growth Data (for charts)
export const MOCK_USER_GROWTH = [
    { month: "Aug", users: 10200 },
    { month: "Sep", users: 11500 },
    { month: "Oct", users: 12800 },
    { month: "Nov", users: 13400 },
    { month: "Dec", users: 14100 },
    { month: "Jan", users: 15420 }
];
