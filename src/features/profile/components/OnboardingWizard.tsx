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
        personalization_data: {
            dating_personality: "",
            ai_dynamic: "",
            spicy_level: "",
        }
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
                personalization_data: formData.personalization_data
            });
            router.push("/");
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
                    {step === 2 && "AI Personalization"}
                </h1>
                <p className="text-theme-muted">
                    Step {step} of 2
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
                    <Button
                        className="w-full"
                        size="lg"
                        onClick={handleNext}
                        disabled={!formData.firstName || !formData.birthDate || !formData.gender}
                    >
                        Continue
                    </Button>
                </div>
            )}

            {step === 2 && (
                <div className="space-y-6">
                    <div className="space-y-4">
                        <label className="text-sm font-medium text-theme-label ml-1">Your Dating Personality</label>
                        <div className="grid grid-cols-2 gap-2">
                            {['Gentle', 'High Energy', 'Intellectual', 'Seductive', 'Mysterious'].map((p) => (
                                <Button
                                    key={p}
                                    variant={formData.personalization_data.dating_personality === p ? 'primary' : 'outline'}
                                    size="sm"
                                    onClick={() => setFormData({
                                        ...formData,
                                        personalization_data: { ...formData.personalization_data, dating_personality: p }
                                    })}
                                >
                                    {p}
                                </Button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <label className="text-sm font-medium text-theme-label ml-1">How should AI treat you?</label>
                        <div className="grid grid-cols-2 gap-2">
                            {['Supportive Coach', 'Playful Tease', 'Bold Disciplinarian', 'Intellectual Peer'].map((d) => (
                                <Button
                                    key={d}
                                    variant={formData.personalization_data.ai_dynamic === d ? 'primary' : 'outline'}
                                    size="sm"
                                    onClick={() => setFormData({
                                        ...formData,
                                        personalization_data: { ...formData.personalization_data, ai_dynamic: d }
                                    })}
                                >
                                    {d}
                                </Button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <label className="text-sm font-medium text-theme-label ml-1">Spicy Level? 🔥</label>
                        <div className="grid grid-cols-3 gap-2">
                            {[
                                { label: 'Mild', val: 'Mild' },
                                { label: 'Spicy', val: 'Spicy' },
                                { label: 'Wild', val: 'Wild' }
                            ].map((s) => (
                                <Button
                                    key={s.val}
                                    variant={formData.personalization_data.spicy_level === s.val ? 'primary' : 'outline'}
                                    size="sm"
                                    onClick={() => setFormData({
                                        ...formData,
                                        personalization_data: { ...formData.personalization_data, spicy_level: s.val }
                                    })}
                                >
                                    {s.label}
                                </Button>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                        <Button variant="ghost" className="flex-1" onClick={handleBack}>Back</Button>
                        <Button
                            className="flex-[2]"
                            size="lg"
                            onClick={handleSubmit}
                            disabled={loading || !formData.personalization_data.dating_personality || !formData.personalization_data.ai_dynamic || !formData.personalization_data.spicy_level}
                        >
                            {loading ? "Saving..." : "Complete & Start Chatting"}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
