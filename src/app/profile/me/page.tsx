"use client";

import { ResponsiveLayout } from "@/components/layout/ResponsiveLayout";
import { MobileProfile } from "@/features/mobile-ui/views/MobileProfile";
import { DatingHeader } from "@/features/matching/components/DatingHeader";
import { DatingSidebar } from "@/features/matching/components/DatingSidebar";
import { BottomNav } from "@/components/layout/BottomNav";
import { useState, useEffect } from "react";
import {
    InterestsEditModal,
    AboutMeEditModal,
    LookingForEditModal,
    WishlistEditModal,
    BioEditModal,
    PhotoEditModal
} from "@/features/profile/components/ProfileEditModals";

import { Skeleton, ImageSkeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import { profileService } from "@/features/profile/service";
import { Profile, ProfileUpdate } from "@/features/profile/types";
import { createClient } from "@/lib/supabase/client";
import { getZodiacSign, getInterestDisplay } from "@/lib/zodiacUtils";
import { formatLocationDisplay } from "@/lib/locationUtils";

export default function MyProfilePage() {
    const [isLoading, setIsLoading] = useState(true);
    const [profile, setProfile] = useState<Profile | null>(null);
    const supabase = createClient();

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                    const data = await profileService.getProfile(user.id);
                    setProfile(data);
                }
            } catch (error) {
                console.error("Error fetching my profile:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProfile();
    }, [supabase.auth]);

    const handleSaveProfile = async (updates: ProfileUpdate) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;
            const updated = await profileService.upsertProfile({
                ...updates,
                user_id: user.id
            } as any);
            setProfile(updated);
        } catch (error) {
            console.error("Error saving profile:", error);
        }
    };

    const [isBioModalOpen, setIsBioModalOpen] = useState(false);
    const [isInterestsModalOpen, setIsInterestsModalOpen] = useState(false);
    const [isAboutMeModalOpen, setIsAboutMeModalOpen] = useState(false);
    const [isLookingForModalOpen, setIsLookingForModalOpen] = useState(false);
    const [isWishlistModalOpen, setIsWishlistModalOpen] = useState(false);
    const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);

    // Derived data from profile
    const name = profile?.first_name || "User";
    const age = profile?.birth_date ? profileService.calculateAge(profile.birth_date) : 30;
    const avatarImage = profile?.photos?.[0] || "https://images.unsplash.com/photo-1544005313-94ddf0286df2";
    const bio = profile?.bio || "";
    const selectedInterests = profile?.interests || [];
    const wishlistItems = profile?.wishlist || [];
    const displayId = profile?.user_id?.split("-")[0] || "N/A";
    const zodiac = getZodiacSign(profile?.birth_date);
    const bannerImage = profile?.photos?.[1] || profile?.photos?.[0] || null;

    const aboutMeData = {
        location: profile?.location ? formatLocationDisplay(profile.location) : "Not set",
        occupation: (profile as any)?.occupation || "",
        education: (profile as any)?.education || "No answer",
        languages: (profile as any)?.languages || "No answer",
        relationshipStatus: (profile as any)?.relationship_status || "No answer",
        hasKids: (profile as any)?.has_kids || "No answer",
        smoking: (profile as any)?.smoking || "No answer",
        drinking: (profile as any)?.drinking || "No answer",
        height: (profile as any)?.height || "No answer",
        bodyType: (profile as any)?.body_type || "No answer",
        eyeColor: (profile as any)?.eye_color || "No answer",
        hairColor: (profile as any)?.hair_color || "No answer"
    };

    const lookingForData = {
        lookingFor: (profile as any)?.looking_for || "Woman Looking for a Man",
        ageMin: profile?.min_age || 20,
        ageMax: profile?.max_age || 35,
        description: (profile as any)?.looking_for_description || "tall"
    };

    return (
        <>
            <ResponsiveLayout
                desktop={
                    <div className="min-h-screen bg-theme flex flex-col">
                        <DatingHeader />

                        <div className="flex-1 flex overflow-hidden">
                            {/* Scrollable Content Area */}
                            <div className="flex-1 overflow-y-auto no-scrollbar">
                                <div className="max-w-[1200px] mx-auto p-6 space-y-6 pb-20">

                                    {/* Profile Header Card */}
                                    <div className="bg-theme-card rounded-2xl overflow-hidden shadow-xl border border-theme-subtle relative transition-all duration-300">
                                        {/* Banner */}
                                        <div className="h-64 relative bg-theme-secondary/50">
                                            {isLoading ? (
                                                <Skeleton className="w-full h-full" />
                                            ) : bannerImage ? (
                                                <>
                                                    <img src={bannerImage} alt="Profile Banner" className="w-full h-full object-cover opacity-60" />
                                                    <button
                                                        onClick={() => window.history.back()}
                                                        className="absolute top-4 left-4 bg-black/40 hover:bg-black/60 text-white text-[10px] font-black px-4 py-2 rounded-lg uppercase backdrop-blur-md shadow-lg border border-white/10 active:scale-95 transition-all"
                                                    >
                                                        Back
                                                    </button>
                                                    <button
                                                        onClick={() => setIsPhotoModalOpen(true)}
                                                        className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white text-[10px] font-black px-4 py-2 rounded-lg uppercase backdrop-blur-md shadow-lg border border-white/10 active:scale-95 transition-all"
                                                    >
                                                        Update Cover
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="w-full h-full bg-gradient-to-br from-rose-500 via-purple-600 to-indigo-700" />
                                                    <button
                                                        onClick={() => window.history.back()}
                                                        className="absolute top-4 left-4 bg-black/40 hover:bg-black/60 text-white text-[10px] font-black px-4 py-2 rounded-lg uppercase backdrop-blur-md shadow-lg border border-white/10 active:scale-95 transition-all"
                                                    >
                                                        Back
                                                    </button>
                                                    <button
                                                        onClick={() => setIsPhotoModalOpen(true)}
                                                        className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white text-[10px] font-black px-4 py-2 rounded-lg uppercase backdrop-blur-md shadow-lg border border-white/10 active:scale-95 transition-all"
                                                    >
                                                        Upload Cover
                                                    </button>
                                                </>
                                            )}
                                        </div>

                                        {/* Info Bar Overlay */}
                                        <div className="absolute top-48 left-8 right-8 flex items-end justify-between">
                                            <div className="flex items-end gap-5">
                                                <div className="relative w-36 h-36 rounded-2xl border-4 border-theme shadow-2xl overflow-hidden group bg-theme-card ring-8 ring-black/10">
                                                    {isLoading ? (
                                                        <Skeleton className="w-full h-full" />
                                                    ) : (
                                                        <>
                                                            <img src={avatarImage} alt={name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                                            <div
                                                                onClick={() => setIsPhotoModalOpen(true)}
                                                                className="absolute inset-x-0 bottom-0 bg-black/80 backdrop-blur-md py-2 text-center translate-y-full group-hover:translate-y-0 transition-all duration-300 cursor-pointer hover:bg-rose-600/90 z-10"
                                                            >
                                                                <span className="text-[10px] font-black text-white uppercase tracking-[0.2em] drop-shadow-md">Change Photo</span>
                                                            </div>
                                                            <div className="absolute top-2 right-2 bg-rose-500 text-white rounded-full p-1 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                                <div className="pb-4 text-white">
                                                    {isLoading ? (
                                                        <div className="space-y-2 pb-2">
                                                            <Skeleton className="h-8 w-48 opacity-20" />
                                                            <Skeleton className="h-3 w-32 opacity-20" />
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <div className="flex items-center gap-3 drop-shadow-2xl">
                                                                <h1 className="text-3xl font-black">{name}, {age}</h1>
                                                                <button
                                                                    onClick={() => setIsAboutMeModalOpen(true)}
                                                                    className="p-1.5 bg-white/10 hover:bg-white/20 rounded-lg border border-white/20 backdrop-blur-md transition-all active:scale-90"
                                                                >
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                                    </svg>
                                                                </button>
                                                            </div>
                                                            <p className="text-[11px] font-black tracking-[0.2em] opacity-80 uppercase drop-shadow-lg">ID: {displayId}</p>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="pb-6 flex flex-col items-end gap-2">
                                                {isLoading ? (
                                                    <Skeleton className="h-10 w-32 rounded-xl opacity-20" />
                                                ) : (
                                                    <button className="bg-black/40 hover:bg-black/60 text-white text-[10px] font-black px-5 py-2.5 rounded-xl backdrop-blur-md border border-white/10 transition-all active:scale-95 shadow-2xl flex items-center gap-2 group">
                                                        <span>0 CREDITS</span>
                                                        <span className="bg-[#ff1744] px-2 py-0.5 rounded text-[8px] group-hover:bg-[#ff4081] transition-colors">REFILL</span>
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        <div className="pt-24 px-10 pb-10">
                                            {isLoading ? (
                                                <div className="space-y-3">
                                                    <Skeleton className="h-4 w-40" />
                                                    <Skeleton className="h-16 w-full" />
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="flex items-center gap-2 text-base font-black text-theme uppercase tracking-tight">
                                                        A Few Words About Myself
                                                        <button
                                                            onClick={() => setIsBioModalOpen(true)}
                                                            className="p-1.5 text-theme-muted hover:text-theme bg-theme-secondary/50 rounded-lg border border-theme-subtle transition-all active:scale-90"
                                                        >
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                    <p className="text-sm text-theme-secondary mt-4 leading-relaxed font-medium">
                                                        {bio || "Tell other members more about yourself! Click edit to add your bio."}
                                                    </p>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {/* Bio Section (Moved and Styled) */}
                                    <div className="bg-theme-card rounded-3xl p-8 shadow-xl border border-theme-subtle">
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="text-sm font-black text-theme uppercase tracking-widest">A few words about myself</h3>
                                            <button
                                                onClick={() => setIsBioModalOpen(true)}
                                                className="p-1.5 text-theme-muted hover:text-theme bg-theme-secondary/50 rounded-lg border border-theme-subtle transition-all active:scale-90"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                </svg>
                                            </button>
                                        </div>
                                        <div className="relative group">
                                            <div className="absolute -left-4 top-0 bottom-0 w-1 bg-gradient-to-b from-rose-500 to-purple-600 rounded-full opacity-50 group-hover:opacity-100 transition-opacity" />
                                            <div className="bg-theme-secondary/30 rounded-2xl p-6 border border-theme-subtle/50 group-hover:bg-theme-secondary/50 transition-all">
                                                <p className="text-theme-muted text-sm leading-relaxed font-medium italic">
                                                    {isLoading ? (
                                                        <Skeleton className="h-20 w-full" />
                                                    ) : bio || "No bio added yet. Share something about yourself!"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Wishlist Section */}
                                    <div className="bg-theme-card rounded-3xl p-8 shadow-xl border border-theme-subtle">
                                        <h3 className="text-sm font-black text-theme uppercase tracking-widest mb-8">Your Wishlist</h3>
                                        <div className="flex items-center gap-10">
                                            {isLoading ? (
                                                <>
                                                    <Skeleton className="h-12 w-40 rounded-2xl" />
                                                    <Skeleton className="h-4 w-64" />
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        onClick={() => setIsWishlistModalOpen(true)}
                                                        className="bg-theme-secondary hover:bg-theme-hover text-theme-muted hover:text-white text-[11px] font-black px-8 py-3.5 rounded-2xl uppercase tracking-[0.15em] border border-theme-subtle transition-all active:scale-95 shadow-lg"
                                                    >
                                                        EDIT WISHLIST
                                                    </button>
                                                    <p className="text-xs font-bold text-theme-muted tracking-wide italic">
                                                        {wishlistItems.length > 0
                                                            ? `${wishlistItems.length} items in wishlist`
                                                            : "Looks like the Wishlist hasn't been completed yet"}
                                                    </p>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {/* Photos Section */}
                                    <div className="bg-theme-card rounded-3xl p-8 shadow-xl border border-theme-subtle">
                                        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-8">
                                            <div
                                                onClick={() => setIsPhotoModalOpen(true)}
                                                className="flex flex-col items-center justify-center gap-4 bg-theme-secondary rounded-2xl border-2 border-dashed border-theme-subtle hover:border-theme transition-all cursor-pointer group p-4 aspect-square"
                                            >
                                                <div className="w-10 h-10 rounded-full bg-theme-card flex items-center justify-center text-theme group-hover:scale-110 transition-transform">
                                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
                                                </div>
                                                <p className="text-[10px] font-black text-theme-muted uppercase text-center leading-tight tracking-[0.1em]">Add more<br />photos</p>
                                            </div>
                                            {isLoading ? (
                                                Array.from({ length: 5 }).map((_, i) => (
                                                    <ImageSkeleton key={i} className="rounded-2xl" aspectRatio="1/1" />
                                                ))
                                            ) : (
                                                profile?.photos?.map((photo, idx) => (
                                                    <div
                                                        key={idx}
                                                        onClick={() => setIsPhotoModalOpen(true)}
                                                        className="aspect-square rounded-2xl overflow-hidden bg-theme-secondary border border-theme-subtle group relative shadow-lg hover:ring-2 hover:ring-rose-500 transition-all cursor-pointer"
                                                    >
                                                        <img src={photo} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                            <span className="text-[9px] font-black text-white uppercase tracking-widest border border-white/40 px-2 py-1 rounded backdrop-blur-md">Manage</span>
                                                        </div>
                                                        {idx === 0 && <div className="absolute top-2 left-2 bg-emerald-500 text-white text-[8px] font-black px-2 py-1 rounded-md shadow-md uppercase">Public</div>}
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>

                                    {/* Info Grid */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                        {/* Interests */}
                                        <div className="bg-theme-card rounded-3xl p-8 shadow-xl border border-theme-subtle">
                                            <div className="flex justify-between items-center mb-10">
                                                <h3 className="text-sm font-black text-theme uppercase tracking-widest">My Interests</h3>
                                                <button
                                                    onClick={() => setIsInterestsModalOpen(true)}
                                                    className="p-1.5 text-theme-muted hover:text-theme bg-theme-secondary/50 rounded-lg border border-theme-subtle transition-all active:scale-90"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                    </svg>
                                                </button>
                                            </div>
                                            <div className="grid grid-cols-3 gap-6">
                                                {isLoading ? (
                                                    Array.from({ length: 3 }).map((_, i) => (
                                                        <div key={i} className="flex flex-col items-center gap-3">
                                                            <Skeleton variant="circular" className="w-14 h-14" />
                                                            <Skeleton className="h-2 w-12" />
                                                        </div>
                                                    ))
                                                ) : selectedInterests.length > 0 ? (
                                                    selectedInterests.map((interest, idx) => {
                                                        const display = getInterestDisplay(interest);
                                                        return (
                                                            <div key={idx} className="flex flex-col items-center gap-3 group">
                                                                <div className={`w-14 h-14 rounded-2xl ${display.color} flex items-center justify-center text-white text-2xl shadow-lg border border-white/10 group-hover:scale-110 transition-transform cursor-pointer`}>
                                                                    {display.icon}
                                                                </div>
                                                                <span className="text-[10px] font-black text-theme-muted uppercase tracking-tighter group-hover:text-theme transition-colors">{interest}</span>
                                                            </div>
                                                        );
                                                    })
                                                ) : (
                                                    <div className="col-span-3 text-center py-4">
                                                        <p className="text-sm text-theme-muted mb-3">No interests added yet</p>
                                                        <button
                                                            onClick={() => setIsInterestsModalOpen(true)}
                                                            className="bg-gradient-to-r from-rose-500 to-purple-600 text-white px-5 py-2 rounded-full text-xs font-bold hover:opacity-90 transition-opacity"
                                                        >
                                                            Add Interests
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* About Me */}
                                        <div className="bg-theme-card rounded-3xl p-8 shadow-xl border border-theme-subtle">
                                            <div className="flex justify-between items-center mb-10">
                                                <h3 className="text-sm font-black text-theme uppercase tracking-widest">About Me</h3>
                                                <button
                                                    onClick={() => setIsAboutMeModalOpen(true)}
                                                    className="p-1.5 text-theme-muted hover:text-theme bg-theme-secondary/50 rounded-lg border border-theme-subtle transition-all active:scale-90"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                    </svg>
                                                </button>
                                            </div>
                                            {isLoading ? (
                                                <div className="space-y-4">
                                                    {Array.from({ length: 8 }).map((_, i) => (
                                                        <div key={i} className="flex justify-between gap-4">
                                                            <Skeleton className="h-3 w-20 opacity-30" />
                                                            <Skeleton className="h-3 w-24" />
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="space-y-4 text-[11px] font-medium">
                                                    <div className="flex justify-between group cursor-help">
                                                        <span className="text-theme-muted group-hover:text-theme transition-colors">Zodiac sign:</span>
                                                        <span className="font-bold text-rose-500">{zodiac ? `${zodiac.symbol} ${zodiac.name}` : "Not set"}</span>
                                                    </div>
                                                    {[
                                                        { label: "Live In", value: aboutMeData.location },
                                                        { label: "Work as", value: aboutMeData.occupation || "No answer" },
                                                        { label: "Education", value: aboutMeData.education },
                                                        { label: "Know", value: aboutMeData.languages },
                                                        { label: "Relationship", value: aboutMeData.relationshipStatus },
                                                        { label: "Smoke", value: aboutMeData.smoking },
                                                        { label: "Drink", value: aboutMeData.drinking },
                                                    ].map((item, i) => (
                                                        <div key={i} className="flex justify-between group cursor-help">
                                                            <span className="text-theme-muted group-hover:text-theme transition-colors">{item.label}:</span>
                                                            <span className={`font-bold ${item.value !== 'No answer' ? 'text-theme' : 'text-theme-muted opacity-50'}`}>{item.value}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        {/* Looking For */}
                                        <div className="bg-theme-card rounded-3xl p-8 shadow-xl border border-theme-subtle h-fit">
                                            <div className="flex justify-between items-center mb-10">
                                                <h3 className="text-sm font-black text-theme uppercase tracking-widest">I'm Looking for</h3>
                                                <button
                                                    onClick={() => setIsLookingForModalOpen(true)}
                                                    className="p-1.5 text-theme-muted hover:text-theme bg-theme-secondary/50 rounded-lg border border-theme-subtle transition-all active:scale-90"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                    </svg>
                                                </button>
                                            </div>
                                            {isLoading ? (
                                                <div className="space-y-4">
                                                    <Skeleton className="h-4 w-full" />
                                                    <Skeleton className="h-10 w-full" />
                                                </div>
                                            ) : (
                                                <div className="space-y-6 text-[11px]">
                                                    <p className="font-black text-theme text-base leading-tight tracking-tight">
                                                        {lookingForData.lookingFor.split(" Looking for a ")[1] || "Man"}, <span className="text-[#ff1744]">{lookingForData.ageMin} - {lookingForData.ageMax}</span> years old
                                                    </p>
                                                    {lookingForData.description && (
                                                        <p className="text-theme-secondary leading-relaxed font-medium bg-theme-secondary/30 p-4 rounded-xl border border-theme-subtle italic">
                                                            "{lookingForData.description}"
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Sparks Button */}
                                    <div className="flex justify-center pt-10">
                                        {isLoading ? (
                                            <Skeleton className="h-12 w-48 rounded-2xl opacity-20" />
                                        ) : (
                                            <button className="bg-theme-secondary hover:bg-theme-hover text-theme font-black px-12 py-3 rounded-2xl transition-all flex items-center gap-3 shadow-2xl border border-theme-subtle group active:scale-95">
                                                <span className="text-xl group-hover:scale-125 transition-transform">✨</span>
                                                <span className="text-sm tracking-widest">0 SPARKS</span>
                                            </button>
                                        )}
                                    </div>

                                    {/* Footer Info */}
                                    <div className="pt-20 text-center space-y-6 pb-10">
                                        <div className="flex justify-center gap-8 text-[11px] font-black text-theme-muted uppercase tracking-widest pb-4 border-b border-theme-subtle">
                                            <a href="#" className="hover:text-theme transition-colors">Safety</a>
                                            <a href="#" className="hover:text-theme transition-colors">Support</a>
                                            <a href="#" className="hover:text-theme transition-colors">Terms</a>
                                            <a href="#" className="hover:text-theme transition-colors">Privacy</a>
                                        </div>
                                        <p className="text-[10px] font-bold text-theme-muted/40 uppercase tracking-[0.2em]">Copyright Dating.com 2026. All rights reserved</p>
                                        <p className="max-w-2xl mx-auto text-[9px] text-theme-muted/30 leading-relaxed uppercase tracking-widest font-black">
                                            This website is operated by SOL Networks Limited, located at 71, Tower Road, SLM 1609, Sliema, Malta Registration No: C70898
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <DatingSidebar />
                        </div>

                        <div className="lg:hidden">
                            <BottomNav />
                        </div>
                    </div >
                }
                mobile={< MobileProfile profile={profile as any} />}
            />

            {/* Bio Edit Modal */}
            <BioEditModal
                isOpen={isBioModalOpen}
                onClose={() => setIsBioModalOpen(false)}
                bio={bio}
                onSave={(newBio) => handleSaveProfile({ bio: newBio })}
            />

            {/* Interests Edit Modal */}
            <InterestsEditModal
                isOpen={isInterestsModalOpen}
                onClose={() => setIsInterestsModalOpen(false)}
                selectedInterests={selectedInterests}
                onSave={(newInterests) => handleSaveProfile({ interests: newInterests })}
            />

            {/* About Me Edit Modal */}
            <AboutMeEditModal
                isOpen={isAboutMeModalOpen}
                onClose={() => setIsAboutMeModalOpen(false)}
                data={aboutMeData as any}
                onSave={(newData) => handleSaveProfile({
                    location: newData.location,
                    ...(newData as any)
                })}
            />

            {/* Looking For Edit Modal */}
            <LookingForEditModal
                isOpen={isLookingForModalOpen}
                onClose={() => setIsLookingForModalOpen(false)}
                data={lookingForData as any}
                onSave={(newData) => handleSaveProfile({
                    min_age: newData.ageMin,
                    max_age: newData.ageMax,
                    ...(newData as any)
                })}
            />

            {/* Wishlist Edit Modal */}
            <WishlistEditModal
                isOpen={isWishlistModalOpen}
                onClose={() => setIsWishlistModalOpen(false)}
                selectedItems={wishlistItems}
                onSave={(newItems) => handleSaveProfile({ wishlist: newItems })}
            />

            {/* Photo Edit Modal */}
            <PhotoEditModal
                isOpen={isPhotoModalOpen}
                onClose={() => setIsPhotoModalOpen(false)}
                photos={profile?.photos || []}
                onSave={(newPhotos) => handleSaveProfile({ photos: newPhotos })}
            />
        </>
    );
}
