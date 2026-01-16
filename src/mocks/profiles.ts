export interface MockProfile {
    id: string;
    name: string;
    age: number;
    image: string;
    isVerified?: boolean;
    isOnline?: boolean;
    isPopular?: boolean;
    photoCount?: number;
    videoCount?: number;
    bioSnippet?: string;
    bio?: string;
    locationStatus?: string;
    photos?: string[];
}

export const MOCK_PROFILES: MockProfile[] = [
    {
        id: "1",
        name: "Ivy Anyango",
        age: 25,
        image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1",
        isOnline: true,
        photoCount: 5,
        bio: "I'm a traveler at heart and love meeting new people. Let's explore together!",
        locationStatus: "active"
    },
    {
        id: "2",
        name: "Licky",
        age: 25,
        image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2",
        photoCount: 1,
        locationStatus: "active"
    },
    {
        id: "3",
        name: "ANGELA",
        age: 26,
        image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
        isVerified: true,
        isPopular: true,
        isOnline: true,
        photoCount: 48,
        videoCount: 5,
        bioSnippet: "I value sincerity and deep connections. My life is filled with a passion for graphic..."
    },
    {
        id: "4",
        name: "Elizabeth nd...",
        age: 33,
        image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d",
        isOnline: true,
        photoCount: 5
    },
    {
        id: "5",
        name: "Jane",
        age: 35,
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb",
        photoCount: 4,
        locationStatus: "active"
    },
    {
        id: "6",
        name: "Betsy",
        age: 28,
        image: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e",
        isVerified: true,
        isPopular: true,
        isOnline: true,
        photoCount: 6,
        videoCount: 1,
        bioSnippet: "I am a very caring girl and I like small animals. I had a dachshund before and she..."
    },
    {
        id: "7",
        name: "Purity",
        age: 25,
        image: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df",
        photoCount: 2,
        bioSnippet: "Hello, am looking for a companion someone with a big personality but able to..."
    },
    {
        id: "8",
        name: "Grace",
        age: 31,
        image: "https://images.unsplash.com/photo-1531123897727-8f129e16fd8c",
        photoCount: 5,
        locationStatus: "active"
    },
    {
        id: "9",
        name: "Vianna",
        age: 33,
        image: "https://images.unsplash.com/photo-1542206395-9feb3edaa68d",
        photoCount: 1,
        bioSnippet: "Hello iam looking for companion.someone with a big personality but able to..."
    },
    {
        id: "10",
        name: "Olivia",
        age: 24,
        image: "https://images.unsplash.com/photo-1517841905240-472988babdf9",
        isPopular: true,
        photoCount: 3,
        bioSnippet: "Message Her"
    }
];

export const MOCK_CONTACTS = [
    { id: "c1", name: "Julia", image: "https://images.unsplash.com/photo-1512484776495-a09d92e87c3b", status: "Concierge", badge: 1 },
];

import { ASSETS_BASE } from '@/lib/assets';

export const MOCK_CHAT_REQUESTS = [
    {
        id: "r100",
        name: "Aran Paz",
        age: 25,
        image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d",
        message: "is inviting you to Video Chat...",
        isOnline: true,
        type: "video",
        location: "Setauket, Venezuela",
        zodiac: "Libra",
        education: "Bachelor's degree",
        languages: "English, Spanish, French",
        relationship: "Single",
        bio: "Soy Aran Paz ⚡ Soy un hombre auténtico y relajado 😎 . Amo los animales 🐾 , el voleibol 🏐 y no...",
        interests: [
            { id: "i1", label: "Lying on the beach", image: `${ASSETS_BASE}/interests/beach.png` },
            { id: "i2", label: "Camping", image: `${ASSETS_BASE}/interests/camping.png` },
            { id: "i3", label: "Cars", image: `${ASSETS_BASE}/interests/cars.png` },
            { id: "i4", label: "Guitars", icon: "🎸", color: "bg-orange-400" },
            { id: "i5", label: "Dating", icon: "📍", color: "bg-blue-600" }
        ],
        photos: [
            "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d",
            "https://images.unsplash.com/photo-1544005313-94ddf0286df2",
            "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
            "https://images.unsplash.com/photo-1500648767791-00dcc994a43e",
            "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e"
        ]
    },
    { id: "r0", name: "Fabian", age: 32, image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e", message: "is inviting you to Video Chat...", isOnline: true, type: "video" },
    { id: "r1", name: "Alejandro", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e", message: "They say everyone comes with a story... What yours? What brought you...", isOnline: true },
    { id: "r2", name: "Leopoldo", image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2", message: "is inviting you to Video Chat...", isOnline: true, type: "video" },
    { id: "r3", name: "Stan", image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e", message: "Hello, I'm Sten. I've built homes, businesses, and now I'm ready", isOnline: true },
    { id: "r4", name: "Santi", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e", message: "I don't want to guide your path, just walk beside you if you'll let me. Do you lik...", isOnline: true },
];
