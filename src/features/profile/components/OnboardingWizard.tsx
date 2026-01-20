"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useLocation } from "@/hooks/useLocation";
import { profileService } from "../service";
import { Gender } from "../types";
import { useRouter } from "next/navigation";
import { PhotoUpload } from "./PhotoUpload";
import { User } from "@supabase/supabase-js";

export function OnboardingWizard() {
    const [user, setUser] = useState<User | null>(null);
    const router = useRouter();
    const supabase = createClient();
    const { location, getLocation, loading: locationLoading } = useLocation();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        firstName: "",
        birthDate: "",
        gender: "" as Gender,
        bio: "",
        photos: [] as string[],
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => {
            setUser(data.user);
        });
    }, [supabase.auth]);

    const handleNext = () => setStep((s) => s + 1);
    const handleBack = () => setStep((s) => s - 1);

    const handleSubmit = async () => {
        if (!user) return;
        setLoading(true);
        try {
            // Note: Photos are handled separately via the media storage system
            await profileService.upsertProfile({
                user_id: user.id,
                first_name: formData.firstName,
                birth_date: formData.birthDate,
                gender: formData.gender,
                bio: formData.bio,
                location: location ? { latitude: location.latitude, longitude: location.longitude } : null,
                photos: formData.photos,
            });
            router.push("/discovery");
        } catch (error) {
            console.error("Failed to save profile:", error);
        } finally {
            setLoading(false);
        }
    };

    if (!user) return <div className="flex items-center justify-center min-h-screen"><div className="animate-spin h-8 w-8 border-t-2 border-rose-500 rounded-full" /></div>;

    return (
        <div className="max-w-md w-full mx-auto p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="space-y-2 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-theme">
                    {step === 1 && "The Basics"}
                    {step === 2 && "Where are you?"}
                    {step === 3 && "About You"}
                </h1>
                <p className="text-theme-muted">
                    Step {step} of 3
                </p>
            </div>

            {step === 1 && (
                <div className="space-y-4">
                    <Input
                        label="First Name"
                        placeholder="John"
                        value={formData.firstName}
                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    />
                    <Input
                        label="Birth Date"
                        type="date"
                        value={formData.birthDate}
                        onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                    />
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-theme-label ml-1">Gender</label>
                        <div className="grid grid-cols-2 gap-2">
                            {['male', 'female', 'non-binary', 'other'].map((g) => (
                                <Button
                                    key={g}
                                    variant={formData.gender === g ? 'primary' : 'outline'}
                                    className="capitalize"
                                    onClick={() => setFormData({ ...formData, gender: g as Gender })}
                                >
                                    {g}
                                </Button>
                            ))}
                        </div>
                    </div>
                    <Button className="w-full" size="lg" onClick={handleNext} disabled={!formData.firstName || !formData.birthDate || !formData.gender}>
                        Continue
                    </Button>
                </div>
            )}

            {step === 2 && (
                <div className="space-y-6 text-center">
                    <div className="py-8 flex flex-col items-center space-y-4">
                        <div className="h-20 w-20 bg-rose-100 rounded-full flex items-center justify-center text-rose-500 animate-pulse">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                            </svg>
                        </div>
                        <p className="text-theme-secondary">We use your location to find matches nearby.</p>
                        <Button
                            variant="outline"
                            onClick={getLocation}
                            disabled={locationLoading}
                            className={location ? "border-green-500 text-green-600" : ""}
                        >
                            {locationLoading ? "Detecting..." : location ? "Location Secured ✓" : "Enable Location"}
                        </Button>
                    </div>
                    <div className="flex gap-4">
                        <Button variant="ghost" className="w-full font-bold" onClick={handleBack}>Back</Button>
                        <Button className="w-full" size="lg" onClick={handleNext}>Next</Button>
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-theme-label ml-1">Your Photos</label>
                        <PhotoUpload
                            maxPhotos={6}
                            onPhotosChange={(photos) => setFormData({ ...formData, photos })}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-theme-label ml-1">Bio</label>
                        <textarea
                            className="w-full rounded-2xl border border-theme bg-theme-input text-theme p-4 focus:ring-2 focus:ring-[var(--accent)] outline-none transition-all h-32"
                            placeholder="Tell us a bit about yourself..."
                            value={formData.bio}
                            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                        />
                    </div>
                    <div className="flex gap-4 pt-4">
                        <Button variant="ghost" className="flex-1" onClick={handleBack}>Back</Button>
                        <Button className="flex-[2]" size="lg" onClick={handleSubmit} disabled={loading}>
                            {loading ? "Saving..." : "Complete Profile"}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
