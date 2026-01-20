"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

// Base Modal Component
interface BaseModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
}

export const ProfileEditModalBase = ({ isOpen, onClose, title, children }: BaseModalProps) => (
    <AnimatePresence>
        {isOpen && (
            <>
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100]"
                />
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    className="fixed inset-0 z-[101] flex items-center justify-center p-4"
                >
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
                        <div className="flex justify-between items-center p-5 border-b border-gray-100">
                            <h2 className="text-lg font-bold text-gray-900">{title}</h2>
                            <button
                                onClick={onClose}
                                className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
                            >
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-5">
                            {children}
                        </div>
                    </div>
                </motion.div>
            </>
        )}
    </AnimatePresence>
);

// Interests Selection Modal
const INTERESTS = [
    "Lying on the beach", "Biking", "Reading books", "Camping",
    "Cars", "Cooking", "Dancing", "Diving", "Fashion",
    "Fishing & Hunting", "Games", "Hobbies & Crafts", "Hockey",
    "Movies", "Museums & Art", "Music & Concerts", "Nature",
    "Party & Night Clubs", "Sailing", "Shopping", "Sports",
    "Travelling", "Watching TV", "Meditation & Yoga"
];

interface InterestsModalProps {
    isOpen: boolean;
    onClose: () => void;
    selectedInterests: string[];
    onSave: (interests: string[]) => void;
}

export const InterestsEditModal = ({ isOpen, onClose, selectedInterests, onSave }: InterestsModalProps) => {
    const [selected, setSelected] = useState<string[]>(selectedInterests);

    const toggleInterest = (interest: string) => {
        setSelected(prev =>
            prev.includes(interest)
                ? prev.filter(i => i !== interest)
                : [...prev, interest]
        );
    };

    const handleSave = () => {
        onSave(selected);
        onClose();
    };

    return (
        <ProfileEditModalBase isOpen={isOpen} onClose={onClose} title="My Interests">
            <div className="flex flex-wrap gap-2 mb-6">
                {INTERESTS.map((interest) => (
                    <button
                        key={interest}
                        onClick={() => toggleInterest(interest)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${selected.includes(interest)
                            ? "bg-rose-500 text-white border-rose-500"
                            : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
                            }`}
                    >
                        {interest}
                    </button>
                ))}
            </div>
            <button
                onClick={handleSave}
                className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-3.5 rounded-xl transition-colors uppercase tracking-wider text-sm"
            >
                Save
            </button>
        </ProfileEditModalBase>
    );
};

// About Me Modal
interface AboutMeData {
    location: string;
    occupation: string;
    education: string;
    languages: string;
    relationshipStatus: string;
    hasKids: string;
    smoking: string;
    drinking: string;
    height: string;
    bodyType: string;
    eyeColor: string;
    hairColor: string;
}

interface AboutMeModalProps {
    isOpen: boolean;
    onClose: () => void;
    data: AboutMeData;
    onSave: (data: AboutMeData) => void;
}

const SELECT_OPTIONS = {
    education: ["No answer", "High School", "Some College", "Bachelor's Degree", "Master's Degree", "PhD"],
    languages: ["No answer", "English", "Spanish", "French", "German", "Chinese", "Arabic", "Portuguese"],
    relationshipStatus: ["No answer", "Single", "Divorced", "Separated", "Widowed"],
    hasKids: ["No answer", "No", "Yes, living with me", "Yes, not living with me"],
    smoking: ["No answer", "No", "Occasionally", "Yes"],
    drinking: ["No answer", "No", "Socially", "Regularly"],
    height: ["No answer", "Under 5'0\"", "5'0\" - 5'4\"", "5'5\" - 5'8\"", "5'9\" - 6'0\"", "6'1\" - 6'4\"", "Over 6'4\""],
    bodyType: ["No answer", "Slim", "Athletic", "Average", "Curvy", "Full-figured"],
    eyeColor: ["No answer", "Brown", "Blue", "Green", "Hazel", "Gray", "Black"],
    hairColor: ["No answer", "Black", "Brown", "Blonde", "Red", "Gray", "White"]
};

export const AboutMeEditModal = ({ isOpen, onClose, data, onSave }: AboutMeModalProps) => {
    const [formData, setFormData] = useState<AboutMeData>(data);

    const handleChange = (field: keyof AboutMeData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = () => {
        onSave(formData);
        onClose();
    };

    const renderSelect = (field: keyof AboutMeData, label: string, options: string[]) => (
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 py-3 border-b border-gray-100 italic">
            <label className="text-sm font-bold text-gray-800 sm:w-48 flex-shrink-0">{label}</label>
            <select
                value={formData[field]}
                onChange={(e) => handleChange(field, e.target.value)}
                className="flex-1 border-2 border-gray-300 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-900 focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 transition-all bg-gray-50/50 appearance-none cursor-pointer"
            >
                {options.map(opt => (
                    <option key={opt} value={opt} className="text-gray-900 font-medium">{opt}</option>
                ))}
            </select>
        </div>
    );

    const renderInput = (field: keyof AboutMeData, label: string, placeholder: string) => (
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 py-3 border-b border-gray-100 italic">
            <label className="text-sm font-bold text-gray-800 sm:w-48 flex-shrink-0">{label}</label>
            <input
                type="text"
                value={formData[field]}
                onChange={(e) => handleChange(field, e.target.value)}
                placeholder={placeholder}
                className="flex-1 border-2 border-gray-300 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 transition-all bg-gray-50/50"
            />
        </div>
    );

    return (
        <ProfileEditModalBase isOpen={isOpen} onClose={onClose} title="About Me">
            <div className="space-y-1">
                {renderInput("location", "Where do you live?", "City, Country")}
                {renderInput("occupation", "What is your occupation?", "Work as:")}
                {renderSelect("education", "What's your educational level?", SELECT_OPTIONS.education)}
                {renderSelect("languages", "What languages do you know?", SELECT_OPTIONS.languages)}
                {renderSelect("relationshipStatus", "What's your relationship status?", SELECT_OPTIONS.relationshipStatus)}
                {renderSelect("hasKids", "Do you have kids?", SELECT_OPTIONS.hasKids)}
                {renderSelect("smoking", "Do you smoke?", SELECT_OPTIONS.smoking)}
                {renderSelect("drinking", "Do you drink?", SELECT_OPTIONS.drinking)}
                {renderSelect("height", "How tall are you?", SELECT_OPTIONS.height)}
                {renderSelect("bodyType", "What's your body type?", SELECT_OPTIONS.bodyType)}
                {renderSelect("eyeColor", "What's your eye color?", SELECT_OPTIONS.eyeColor)}
                {renderSelect("hairColor", "What's your hair color?", SELECT_OPTIONS.hairColor)}
            </div>
            <button
                onClick={handleSave}
                className="w-full mt-6 bg-rose-500 hover:bg-rose-600 text-white font-bold py-3.5 rounded-xl transition-colors uppercase tracking-wider text-sm"
            >
                Save
            </button>
        </ProfileEditModalBase>
    );
};

// Looking For Modal
interface LookingForData {
    lookingFor: string;
    ageMin: number;
    ageMax: number;
    description: string;
}

interface LookingForModalProps {
    isOpen: boolean;
    onClose: () => void;
    data: LookingForData;
    onSave: (data: LookingForData) => void;
}

const LOOKING_FOR_OPTIONS = [
    "Woman Looking for a Man",
    "Man Looking for a Woman",
    "Woman Looking for a Woman",
    "Man Looking for a Man"
];

export const LookingForEditModal = ({ isOpen, onClose, data, onSave }: LookingForModalProps) => {
    const [formData, setFormData] = useState<LookingForData>(data);

    const handleSave = () => {
        onSave(formData);
        onClose();
    };

    return (
        <ProfileEditModalBase isOpen={isOpen} onClose={onClose} title="I'm Looking for">
            <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm text-gray-600 font-medium">I am a:</span>
                    <select
                        value={formData.lookingFor}
                        onChange={(e) => setFormData(prev => ({ ...prev, lookingFor: e.target.value }))}
                        className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-100"
                    >
                        {LOOKING_FOR_OPTIONS.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm text-gray-600 font-medium">Between ages:</span>
                    <select
                        value={formData.ageMin}
                        onChange={(e) => setFormData(prev => ({ ...prev, ageMin: parseInt(e.target.value) }))}
                        className="w-20 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-100"
                    >
                        {Array.from({ length: 63 }, (_, i) => i + 18).map(age => (
                            <option key={age} value={age}>{age}</option>
                        ))}
                    </select>
                    <span className="text-sm text-gray-600">and</span>
                    <select
                        value={formData.ageMax}
                        onChange={(e) => setFormData(prev => ({ ...prev, ageMax: parseInt(e.target.value) }))}
                        className="w-20 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-100"
                    >
                        {Array.from({ length: 63 }, (_, i) => i + 18).map(age => (
                            <option key={age} value={age}>{age}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <textarea
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Describe your ideal partner..."
                        rows={4}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-100 resize-none"
                    />
                </div>
            </div>

            <button
                onClick={handleSave}
                className="w-full mt-6 bg-rose-500 hover:bg-rose-600 text-white font-bold py-3.5 rounded-xl transition-colors uppercase tracking-wider text-sm"
            >
                Save
            </button>
        </ProfileEditModalBase>
    );
};

// Wishlist Modal (Matching the Flowers/Baskets/Gadgets/Special tabs design)
const WISHLIST_CATEGORIES = [
    { id: "flowers", label: "Flowers", icon: "🌹" },
    { id: "baskets", label: "Baskets", icon: "🧺" },
    { id: "gadgets", label: "Gadgets", icon: "🎧" },
    { id: "special", label: "Special", icon: "🎁" }
];

const WISHLIST_ITEMS = {
    flowers: [
        { id: "f1", name: "Gentle Charm", image: "https://images.unsplash.com/photo-1518882605630-8eb656f7f0b2?w=200" },
        { id: "f2", name: "Rose Bouquet", image: "https://images.unsplash.com/photo-1526047932273-341f2a7631f9?w=200" },
        { id: "f3", name: "Sunflower Joy", image: "https://images.unsplash.com/photo-1551927336-09d50efd69cd?w=200" },
        { id: "f4", name: "Tulip Paradise", image: "https://images.unsplash.com/photo-1520763185298-1b434c919102?w=200" }
    ],
    baskets: [
        { id: "b1", name: "Relax basket (Aroma candles and diffusers)", image: "https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?w=200" },
        { id: "b2", name: "Gourmet Basket", image: "https://images.unsplash.com/photo-1549312072-79fd2facc6c4?w=200" },
        { id: "b3", name: "Spa Essentials", image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=200" }
    ],
    gadgets: [
        { id: "g1", name: "Wireless Earbuds", image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=200" },
        { id: "g2", name: "Smart Watch", image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=200" },
        { id: "g3", name: "Portable Speaker", image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=200" }
    ],
    special: [
        { id: "s1", name: "Weekend Getaway", image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=200" },
        { id: "s2", name: "Fine Dining Experience", image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=200" },
        { id: "s3", name: "Spa Day", image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=200" }
    ]
};

interface WishlistModalProps {
    isOpen: boolean;
    onClose: () => void;
    selectedItems: string[];
    onSave: (items: string[]) => void;
}

export const WishlistEditModal = ({ isOpen, onClose, selectedItems, onSave }: WishlistModalProps) => {
    const [activeCategory, setActiveCategory] = useState("flowers");
    const [selected, setSelected] = useState<string[]>(selectedItems);

    const toggleItem = (itemId: string) => {
        setSelected(prev =>
            prev.includes(itemId)
                ? prev.filter(i => i !== itemId)
                : [...prev, itemId]
        );
    };

    const handleSave = () => {
        onSave(selected);
        onClose();
    };

    const currentItems = WISHLIST_ITEMS[activeCategory as keyof typeof WISHLIST_ITEMS] || [];

    return (
        <ProfileEditModalBase isOpen={isOpen} onClose={onClose} title="Edit Wishlist">
            {/* Category Tabs */}
            <div className="flex border-b border-gray-100 mb-4 -mx-5 px-5">
                {WISHLIST_CATEGORIES.map((cat) => (
                    <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all ${activeCategory === cat.id
                            ? "text-rose-500 border-rose-500"
                            : "text-gray-400 border-transparent hover:text-gray-600"
                            }`}
                    >
                        <span>{cat.icon}</span>
                        <span>{cat.label}</span>
                    </button>
                ))}
            </div>

            {/* Section Title */}
            <h3 className="text-center text-lg font-semibold text-gray-800 mb-4 capitalize">
                {activeCategory}
            </h3>

            {/* Items Grid */}
            <div className="space-y-4 mb-6">
                {currentItems.map((item) => (
                    <div
                        key={item.id}
                        className={`flex items-center gap-4 p-3 rounded-xl border transition-all ${selected.includes(item.id)
                            ? "border-rose-300 bg-rose-50"
                            : "border-gray-100 bg-white"
                            }`}
                    >
                        <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1">
                            <h4 className="font-medium text-gray-800">{item.name}</h4>
                        </div>
                        <button
                            onClick={() => toggleItem(item.id)}
                            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-all border ${selected.includes(item.id)
                                ? "bg-rose-500 text-white border-rose-500"
                                : "bg-white text-rose-500 border-rose-200 hover:border-rose-400"
                                }`}
                        >
                            {selected.includes(item.id) ? "Added" : "Add to Wishlist"}
                        </button>
                    </div>
                ))}
            </div>

            <button
                onClick={handleSave}
                className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-3.5 rounded-xl transition-colors uppercase tracking-wider text-sm"
            >
                Save Changes
            </button>
        </ProfileEditModalBase>
    );
};

// Bio/About Myself Modal
interface BioModalProps {
    isOpen: boolean;
    onClose: () => void;
    bio: string;
    onSave: (bio: string) => void;
}

export const BioEditModal = ({ isOpen, onClose, bio, onSave }: BioModalProps) => {
    const [text, setText] = useState(bio);

    const handleSave = () => {
        onSave(text);
        onClose();
    };

    return (
        <ProfileEditModalBase isOpen={isOpen} onClose={onClose} title="A Few Words About Myself">
            <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Tell others about yourself..."
                rows={6}
                maxLength={500}
                className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-100 resize-none"
            />
            <p className="text-xs text-gray-400 text-right mt-2">{text.length}/500</p>
            <button
                onClick={handleSave}
                className="w-full mt-4 bg-rose-500 hover:bg-rose-600 text-white font-bold py-3.5 rounded-xl transition-colors uppercase tracking-wider text-sm"
            >
                Save
            </button>
        </ProfileEditModalBase>
    );
};

// Photo Edit Modal
import { PhotoUpload } from "./PhotoUpload";

interface PhotoModalProps {
    isOpen: boolean;
    onClose: () => void;
    photos: string[];
    onSave: (photos: string[]) => void;
}

export const PhotoEditModal = ({ isOpen, onClose, photos, onSave }: PhotoModalProps) => {
    return (
        <ProfileEditModalBase isOpen={isOpen} onClose={onClose} title="Manage Photos">
            <PhotoUpload
                maxPhotos={6}
                onPhotosChange={onSave}
            />
            <div className="mt-4 text-center">
                <button
                    onClick={onClose}
                    className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-3.5 rounded-xl transition-colors uppercase tracking-wider text-sm"
                >
                    Done
                </button>
            </div>
        </ProfileEditModalBase>
    );
};
