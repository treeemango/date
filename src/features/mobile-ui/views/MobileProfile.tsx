"use client";

import { MockProfile } from "@/mocks/profiles";
import Link from "next/link";
import { MobileHeader } from "../components/MobileHeader";
import { PrivatePhotoModal } from "../components/PrivatePhotoModal";
import { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import { profileService } from "@/features/profile/service";
import { Profile, ProfileUpdate } from "@/features/profile/types";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import {
    InterestsEditModal,
    AboutMeEditModal,
    LookingForEditModal,
    WishlistEditModal,
    BioEditModal,
    PhotoEditModal
} from "@/features/profile/components/ProfileEditModals";
import { getAvatarUrl } from "@/lib/utils";
import { getZodiacSign, getInterestDisplay } from "@/lib/zodiacUtils";
import { formatLocationDisplay } from "@/lib/locationUtils";

interface MobileProfileProps {
    profile?: MockProfile; // Keep for fallback or initial render during load
}

export function MobileProfile({ profile: initialMock }: MobileProfileProps) {
    const supabase = createClient();
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isPrivatePhotoOpen, setIsPrivatePhotoOpen] = useState(false);

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                    setUser(user);
                    const data = await profileService.getProfile(user.id);
                    setProfile(data);
                }
            } catch (error) {
                console.error("Error loading profile:", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadProfile();
    }, [supabase.auth]);

    // Edit modal states
    const [isBioModalOpen, setIsBioModalOpen] = useState(false);
    const [isInterestsModalOpen, setIsInterestsModalOpen] = useState(false);
    const [isAboutMeModalOpen, setIsAboutMeModalOpen] = useState(false);
    const [isLookingForModalOpen, setIsLookingForModalOpen] = useState(false);
    const [isWishlistModalOpen, setIsWishlistModalOpen] = useState(false);
    const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);


    const handleSaveProfile = async (updates: ProfileUpdate) => {
        if (!user) return;
        try {
            const updated = await profileService.upsertProfile({
                ...updates,
                user_id: user.id
            } as any);
            setProfile(updated);
        } catch (error) {
            console.error("Error saving profile:", error);
        }
    };

    const name = profile?.first_name || initialMock?.name || "User";
    const age = profile?.birth_date ? profileService.calculateAge(profile.birth_date) : (initialMock?.age || 25);
    const mainImage = profile?.photos?.[0] || initialMock?.image || getAvatarUrl(name);
    const userBio = profile?.bio || initialMock?.bio || "";
    const displayId = profile?.user_id?.split("-")[0] || (profile as any)?.id?.split("-")[0] || "N/A";
    const zodiac = getZodiacSign(profile?.birth_date);
    const userInterests = profile?.interests || [];

    return (
        <div className="min-h-screen bg-theme flex flex-col overflow-x-hidden">
            <MobileHeader />

            <div className="flex-1 overflow-y-auto no-scrollbar">
                {/* Hero Section */}
                <div className="relative h-[400px] bg-theme-secondary/50">
                    {isLoading ? (
                        <div className="w-full h-full flex items-center justify-center bg-theme-secondary/30">
                            <Spinner size="lg" className="text-accent" />
                        </div>
                    ) : (
                        <img src={mainImage} alt={name} className="w-full h-full object-cover" />
                    )}

                    {/* Header Actions */}
                    {!isLoading && (
                        <div className="absolute top-4 inset-x-4 flex justify-between items-start">
                            <Link href="/discovery" className="bg-black/40 p-2 rounded-lg text-white backdrop-blur-sm shadow-lg border border-white/10 active:scale-90 transition-transform">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
                            </Link>
                            <button className="bg-black/40 p-2 rounded-lg text-white backdrop-blur-sm shadow-lg border border-white/10 active:scale-90 transition-transform">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.518 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.921-.755 1.688-1.54 1.118l-3.976-2.888a1 1 0 00-1.175 0l-3.976 2.888c-.784.57-1.838-.197-1.539-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>
                            </button>
                        </div>
                    )}

                    {/* Update Cover Button */}
                    {!isLoading && (
                        <div className="absolute top-4 right-16">
                            <button
                                onClick={() => setIsPhotoModalOpen(true)}
                                className="bg-black/40 hover:bg-black/60 text-white text-[10px] font-black px-4 py-2 rounded uppercase backdrop-blur-sm transition-all border border-white/10 tracking-widest"
                            >
                                Update Cover
                            </button>
                        </div>
                    )}

                    {/* Small Inset Avatar & Name Overlay */}
                    <div className="absolute bottom-12 left-6 flex items-end gap-5">
                        <div className="relative w-32 h-32 rounded-3xl border-4 border-white/30 overflow-hidden shadow-2xl group active:scale-95 transition-transform bg-theme-card">
                            {isLoading ? (
                                <Skeleton className="w-full h-full" />
                            ) : (
                                <>
                                    <img src={mainImage} alt={name} className="w-full h-full object-cover" />
                                    <div className="absolute inset-x-0 bottom-0 bg-black/60 py-2 text-center">
                                        <span className="text-[10px] font-black text-white uppercase tracking-tighter">Upload Photo</span>
                                    </div>
                                </>
                            )}
                        </div>
                        <div className="pb-4 text-white">
                            {isLoading ? (
                                <div className="space-y-2 mb-1">
                                    <Skeleton className="h-8 w-40 opacity-20" />
                                    <Skeleton className="h-3 w-24 opacity-20" />
                                </div>
                            ) : (
                                <>
                                    <div className="flex items-center gap-2 mb-1">
                                        <div className="bg-white/20 p-1.5 rounded-full backdrop-blur-md border border-white/30">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                                        </div>
                                        <h2 className="text-2xl font-black drop-shadow-xl">{name}, {age}</h2>
                                        <button
                                            onClick={() => setIsAboutMeModalOpen(true)}
                                            className="p-1 hover:bg-white/20 rounded transition-colors"
                                        >
                                            <svg className="w-5 h-5 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                        </button>
                                    </div>
                                    <p className="text-[11px] font-black tracking-[0.2em] opacity-80 uppercase drop-shadow-md">ID: {displayId}</p>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <div className="p-4 space-y-6">
                    {/* A Few Words About Myself */}
                    <div
                        className="w-full text-left bg-theme-card rounded-[32px] p-8 shadow-sm border border-theme-subtle relative transition-all"
                    >
                        {isLoading ? (
                            <div className="space-y-4">
                                <Skeleton className="h-6 w-3/4" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-5/6" />
                            </div>
                        ) : (
                            <button
                                onClick={() => setIsBioModalOpen(true)}
                                className="w-full text-left"
                            >
                                <div className="flex items-center gap-2 mb-4">
                                    <h3 className="text-xl font-black text-theme leading-tight">A Few Words About Myself</h3>
                                    <div className="p-1.5 hover:bg-theme-secondary rounded-lg transition-colors border border-theme-subtle shadow-sm">
                                        <svg className="w-4 h-4 text-theme-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                    </div>
                                </div>
                                {userBio && <p className="text-sm text-theme-secondary font-medium leading-relaxed">{userBio}</p>}
                            </button>
                        )}
                    </div>

                    {/* Wishlist */}
                    <div className="bg-theme-card rounded-[32px] p-8 shadow-sm border border-theme-subtle space-y-6">
                        {isLoading ? (
                            <div className="space-y-4">
                                <Skeleton className="h-6 w-1/2" />
                                <Skeleton className="h-4 w-1/3" />
                                <Skeleton className="h-14 w-full rounded-2xl" />
                            </div>
                        ) : (
                            <>
                                <h3 className="text-xl font-black text-theme leading-tight">{name}'s Wishlist</h3>
                                <p className="text-sm font-bold text-theme-muted italic">
                                    {profile?.wishlist?.length
                                        ? `${profile.wishlist.length} items in wishlist`
                                        : "Looks like the Wishlist hasn't been completed yet"}
                                </p>
                                <button
                                    onClick={() => setIsWishlistModalOpen(true)}
                                    className="w-full py-5 bg-theme-secondary hover:bg-theme-hover text-theme rounded-2xl font-black text-sm uppercase tracking-widest border border-theme-subtle active:scale-[0.98] transition-all shadow-xl"
                                >
                                    EDIT WISHLIST
                                </button>
                            </>
                        )}
                    </div>

                    {/* Photo Sections (Image 0 Design) */}
                    <div className="grid grid-cols-2 gap-4">
                        {/* My Photos */}
                        <div
                            onClick={() => setIsPhotoModalOpen(true)}
                            className="relative aspect-[4/5] rounded-[32px] overflow-hidden group shadow-xl border border-theme-subtle bg-theme-card active:scale-95 transition-transform cursor-pointer"
                        >
                            {isLoading ? (
                                <Skeleton className="w-full h-full" />
                            ) : (
                                <>
                                    <img src={mainImage} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                                    <div className="absolute inset-0 flex flex-col items-center justify-end pb-6 space-y-1">
                                        <span className="text-sm font-bold text-white uppercase tracking-wider">My Photos</span>
                                        <div className="flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full backdrop-blur-md border border-white/20">
                                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /></svg>
                                            <span className="text-xs font-black text-white">{profile?.photos?.length || 0}</span>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* My Private Photos */}
                        <button
                            onClick={() => setIsPrivatePhotoOpen(true)}
                            className="relative aspect-[4/5] rounded-[32px] overflow-hidden group shadow-xl border border-theme-subtle text-left active:scale-95 transition-transform bg-theme-card"
                        >
                            {isLoading ? (
                                <Skeleton className="w-full h-full" />
                            ) : (
                                <>
                                    <img src={mainImage} className="w-full h-full object-cover blur-md scale-110 opacity-40 grayscale" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                                    <div className="absolute inset-0 flex flex-col items-center justify-end pb-6 space-y-1">
                                        <span className="text-sm font-bold text-white uppercase tracking-wider">My Private Photos</span>
                                        <div className="flex items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full backdrop-blur-md border border-white/20">
                                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /></svg>
                                            <span className="text-xs font-black text-white">0</span>
                                        </div>
                                    </div>
                                </>
                            )}
                        </button>
                    </div>

                    {/* Interests (Image 0 circles design) */}
                    <div
                        className="w-full text-left bg-theme-card rounded-[32px] p-8 shadow-sm border border-theme-subtle transition-all"
                    >
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-black text-theme leading-tight">My Interests</h3>
                            {!isLoading && (
                                <button
                                    onClick={() => setIsInterestsModalOpen(true)}
                                    className="p-1.5 hover:bg-theme-secondary rounded-lg transition-colors border border-theme-subtle shadow-sm"
                                >
                                    <svg className="w-4 h-4 text-theme-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                </button>
                            )}
                        </div>
                        <div className="grid grid-cols-4 gap-y-10 gap-x-4">
                            {isLoading ? (
                                Array.from({ length: 8 }).map((_, i) => (
                                    <div key={i} className="flex flex-col items-center gap-3">
                                        <Skeleton variant="circular" className="w-14 h-14" />
                                        <Skeleton className="h-2 w-10 opacity-30" />
                                    </div>
                                ))
                            ) : userInterests.length > 0 ? (
                                userInterests.map((interest, idx) => {
                                    const display = getInterestDisplay(interest);
                                    return (
                                        <div key={idx} className="flex flex-col items-center gap-3 group">
                                            <div className={`w-14 h-14 rounded-full ${display.color} flex items-center justify-center text-2xl shadow-lg border-2 border-white/20 transform group-hover:scale-110 transition-transform active:scale-90 cursor-pointer`}>
                                                {display.icon}
                                            </div>
                                            <span className="text-[10px] font-bold text-theme-muted uppercase text-center leading-tight tracking-tighter group-hover:text-theme transition-colors">
                                                {interest}
                                            </span>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="col-span-4 text-center py-8">
                                    <p className="text-sm text-theme-muted mb-4">No interests added yet</p>
                                    <button
                                        onClick={() => setIsInterestsModalOpen(true)}
                                        className="bg-gradient-to-r from-rose-500 to-purple-600 text-white px-6 py-2 rounded-full text-sm font-bold hover:opacity-90 transition-opacity"
                                    >
                                        Add Interests
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* About Me & Looking For */}
                    <div className="grid grid-cols-2 gap-4">
                        <div
                            className="text-left bg-theme-card rounded-[32px] p-6 shadow-sm border border-theme-subtle transition-all"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-black text-theme leading-tight">About Me</h3>
                                {!isLoading && (
                                    <button
                                        onClick={() => setIsAboutMeModalOpen(true)}
                                        className="p-1 hover:bg-theme-secondary rounded transition-colors"
                                    >
                                        <svg className="w-3 h-3 text-theme-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                    </button>
                                )}
                            </div>
                            <div className="space-y-3">
                                {isLoading ? (
                                    <>
                                        <Skeleton className="h-3 w-full opacity-30" />
                                        <Skeleton className="h-3 w-4/5 opacity-30" />
                                        <Skeleton className="h-3 w-full opacity-30" />
                                    </>
                                ) : (
                                    <div className="space-y-2 text-xs">
                                        <p className="text-theme-muted">Zodiac: <span className="text-[#ff1744] font-bold">{zodiac ? `${zodiac.symbol} ${zodiac.name}` : "Not set"}</span></p>
                                        <p className="text-theme-muted flex flex-col gap-0.5">Live in: <span className="font-bold text-theme">{profile?.location ? formatLocationDisplay(profile.location) : "No answer"}</span></p>
                                        <p className="text-theme-muted flex flex-col gap-0.5">Work as: <span className="font-bold text-theme">{(profile as any)?.occupation || "No answer"}</span></p>
                                        <p className="text-theme-muted flex flex-col gap-0.5">Status: <span className="font-bold text-theme">{(profile as any)?.relationship_status || "No answer"}</span></p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div
                            className="text-left bg-theme-card rounded-[32px] p-6 shadow-sm border border-theme-subtle transition-all"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-black text-theme leading-tight">I'm Looking for</h3>
                                {!isLoading && (
                                    <button
                                        onClick={() => setIsLookingForModalOpen(true)}
                                        className="p-1 hover:bg-theme-secondary rounded transition-colors"
                                    >
                                        <svg className="w-3 h-3 text-theme-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                    </button>
                                )}
                            </div>
                            <div className="space-y-3">
                                {isLoading ? (
                                    <>
                                        <Skeleton className="h-4 w-full opacity-40" />
                                        <Skeleton className="h-8 w-full opacity-20 rounded-lg" />
                                    </>
                                ) : (
                                    <div className="space-y-2 text-xs">
                                        <p className="text-theme font-bold leading-tight">Match, <span className="text-[#ff1744]">{profile?.min_age || 18} - {profile?.max_age || 100}</span> years old</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Private Photo Modal */}
            <PrivatePhotoModal
                isOpen={isPrivatePhotoOpen}
                onClose={() => setIsPrivatePhotoOpen(false)}
                profileImage={mainImage}
            />

            {/* Bio Edit Modal */}
            <BioEditModal
                isOpen={isBioModalOpen}
                onClose={() => setIsBioModalOpen(false)}
                bio={userBio}
                onSave={(newBio) => handleSaveProfile({ bio: newBio })}
            />

            {/* Interests Edit Modal */}
            <InterestsEditModal
                isOpen={isInterestsModalOpen}
                onClose={() => setIsInterestsModalOpen(false)}
                selectedInterests={profile?.interests || []}
                onSave={(interests) => handleSaveProfile({ interests } as any)}
            />

            {/* About Me Edit Modal */}
            <AboutMeEditModal
                isOpen={isAboutMeModalOpen}
                onClose={() => setIsAboutMeModalOpen(false)}
                data={{
                    location: profile?.location ? formatLocationDisplay(profile.location) : "",
                    occupation: (profile as any)?.occupation || "",
                    education: (profile as any)?.education || "",
                    languages: (profile as any)?.languages || "",
                    relationshipStatus: (profile as any)?.relationship_status || "",
                    hasKids: (profile as any)?.has_kids || "",
                    smoking: (profile as any)?.smoking || "",
                    drinking: (profile as any)?.drinking || "",
                    height: (profile as any)?.height || "",
                    bodyType: (profile as any)?.body_type || "",
                    eyeColor: (profile as any)?.eye_color || "",
                    hairColor: (profile as any)?.hair_color || ""
                }}
                onSave={(data) => handleSaveProfile({
                    location: data.location,
                    occupation: data.occupation,
                    education: data.education,
                    languages: data.languages,
                    relationship_status: data.relationshipStatus,
                    has_kids: data.hasKids,
                    smoking: data.smoking,
                    drinking: data.drinking,
                    height: data.height,
                    body_type: data.bodyType,
                    eye_color: data.eyeColor,
                    hair_color: data.hairColor
                } as any)}
            />

            {/* Looking For Edit Modal */}
            <LookingForEditModal
                isOpen={isLookingForModalOpen}
                onClose={() => setIsLookingForModalOpen(false)}
                data={{ ageMin: profile?.min_age || 18, ageMax: profile?.max_age || 100 } as any}
                onSave={(data) => handleSaveProfile({ min_age: data.ageMin, max_age: data.ageMax })}
            />

            {/* Wishlist Edit Modal */}
            <WishlistEditModal
                isOpen={isWishlistModalOpen}
                onClose={() => setIsWishlistModalOpen(false)}
                selectedItems={profile?.wishlist || []}
                onSave={(wishlist) => handleSaveProfile({ wishlist } as any)}
            />

            {/* Photo Edit Modal */}
            <PhotoEditModal
                isOpen={isPhotoModalOpen}
                onClose={() => setIsPhotoModalOpen(false)}
                photos={profile?.photos || []}
                onSave={(photos) => handleSaveProfile({ photos } as any)}
            />
        </div>
    );
}
