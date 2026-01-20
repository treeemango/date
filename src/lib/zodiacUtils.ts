/**
 * Zodiac sign utilities for calculating zodiac from birth date
 */

interface ZodiacSign {
    name: string;
    symbol: string;
    startMonth: number;
    startDay: number;
    endMonth: number;
    endDay: number;
}

const ZODIAC_SIGNS: ZodiacSign[] = [
    { name: "Capricorn", symbol: "♑", startMonth: 12, startDay: 22, endMonth: 1, endDay: 19 },
    { name: "Aquarius", symbol: "♒", startMonth: 1, startDay: 20, endMonth: 2, endDay: 18 },
    { name: "Pisces", symbol: "♓", startMonth: 2, startDay: 19, endMonth: 3, endDay: 20 },
    { name: "Aries", symbol: "♈", startMonth: 3, startDay: 21, endMonth: 4, endDay: 19 },
    { name: "Taurus", symbol: "♉", startMonth: 4, startDay: 20, endMonth: 5, endDay: 20 },
    { name: "Gemini", symbol: "♊", startMonth: 5, startDay: 21, endMonth: 6, endDay: 20 },
    { name: "Cancer", symbol: "♋", startMonth: 6, startDay: 21, endMonth: 7, endDay: 22 },
    { name: "Leo", symbol: "♌", startMonth: 7, startDay: 23, endMonth: 8, endDay: 22 },
    { name: "Virgo", symbol: "♍", startMonth: 8, startDay: 23, endMonth: 9, endDay: 22 },
    { name: "Libra", symbol: "♎", startMonth: 9, startDay: 23, endMonth: 10, endDay: 22 },
    { name: "Scorpio", symbol: "♏", startMonth: 10, startDay: 23, endMonth: 11, endDay: 21 },
    { name: "Sagittarius", symbol: "♐", startMonth: 11, startDay: 22, endMonth: 12, endDay: 21 },
];

/**
 * Get zodiac sign from a birth date string
 * @param birthDate - ISO date string (e.g., "1990-05-15")
 * @returns Object with zodiac name and symbol, or null if invalid
 */
export function getZodiacSign(birthDate: string | undefined): { name: string; symbol: string } | null {
    if (!birthDate) return null;

    try {
        const date = new Date(birthDate);
        const month = date.getMonth() + 1; // 1-indexed
        const day = date.getDate();

        for (const sign of ZODIAC_SIGNS) {
            // Handle Capricorn which spans December-January
            if (sign.startMonth > sign.endMonth) {
                if ((month === sign.startMonth && day >= sign.startDay) ||
                    (month === sign.endMonth && day <= sign.endDay)) {
                    return { name: sign.name, symbol: sign.symbol };
                }
            } else {
                if ((month === sign.startMonth && day >= sign.startDay) ||
                    (month === sign.endMonth && day <= sign.endDay) ||
                    (month > sign.startMonth && month < sign.endMonth)) {
                    return { name: sign.name, symbol: sign.symbol };
                }
            }
        }

        return null;
    } catch {
        return null;
    }
}

/**
 * Interest emoji mapping for displaying interests with icons
 */
export const INTEREST_EMOJI_MAP: Record<string, { icon: string; color: string }> = {
    // Activities
    "Beach": { icon: "🏖️", color: "bg-amber-400" },
    "Lying on beach": { icon: "🏖️", color: "bg-amber-400" },
    "Camping": { icon: "🏕️", color: "bg-green-600" },
    "Hiking": { icon: "🥾", color: "bg-emerald-600" },
    "Travel": { icon: "✈️", color: "bg-sky-500" },
    "Swimming": { icon: "🏊", color: "bg-cyan-500" },
    "Yoga": { icon: "🧘", color: "bg-purple-400" },
    "Fitness": { icon: "💪", color: "bg-rose-500" },
    "Running": { icon: "🏃", color: "bg-orange-500" },
    "Gym": { icon: "🏋️", color: "bg-slate-600" },

    // Entertainment
    "Movies": { icon: "🎬", color: "bg-indigo-600" },
    "Music": { icon: "🎶", color: "bg-blue-600" },
    "Dancing": { icon: "💃", color: "bg-purple-600" },
    "Gaming": { icon: "🎮", color: "bg-violet-600" },
    "Reading": { icon: "📚", color: "bg-amber-700" },
    "Art": { icon: "🎨", color: "bg-pink-500" },
    "Photography": { icon: "📸", color: "bg-gray-600" },
    "Nightlife": { icon: "🍸", color: "bg-amber-500" },

    // Food & Drink
    "Cooking": { icon: "🍳", color: "bg-orange-400" },
    "Wine": { icon: "🍷", color: "bg-red-700" },
    "Coffee": { icon: "☕", color: "bg-amber-800" },
    "Foodie": { icon: "🍕", color: "bg-red-500" },

    // Sports
    "Sports": { icon: "⚽", color: "bg-green-500" },
    "Football": { icon: "⚽", color: "bg-green-600" },
    "Basketball": { icon: "🏀", color: "bg-orange-600" },
    "Tennis": { icon: "🎾", color: "bg-lime-500" },
    "Golf": { icon: "⛳", color: "bg-green-700" },
    "Bowling": { icon: "🎳", color: "bg-sky-400" },
    "Sailing": { icon: "⛵", color: "bg-blue-400" },

    // Lifestyle
    "Cars": { icon: "🚗", color: "bg-rose-600" },
    "Fashion": { icon: "👗", color: "bg-pink-600" },
    "Shopping": { icon: "🛍️", color: "bg-fuchsia-500" },
    "Pets": { icon: "🐾", color: "bg-amber-600" },
    "Nature": { icon: "🌿", color: "bg-green-500" },
    "Gardening": { icon: "🌻", color: "bg-yellow-500" },

    // Social
    "Dating": { icon: "💕", color: "bg-rose-500" },
    "Family": { icon: "👨‍👩‍👧", color: "bg-blue-500" },
    "Friends": { icon: "👥", color: "bg-indigo-500" },
    "Volunteering": { icon: "🤝", color: "bg-teal-500" },

    // Hobbies
    "Hobbies": { icon: "🎯", color: "bg-emerald-500" },
    "DIY": { icon: "🔧", color: "bg-slate-500" },
    "Crafts": { icon: "✂️", color: "bg-pink-400" },
};

/**
 * Get emoji and color for an interest
 */
export function getInterestDisplay(interest: string): { icon: string; color: string } {
    return INTEREST_EMOJI_MAP[interest] || { icon: "⭐", color: "bg-gradient-to-br from-rose-500 to-purple-600" };
}
