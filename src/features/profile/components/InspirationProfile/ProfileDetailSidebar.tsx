"use client";

import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import { Profile } from "../../types";
import { profileService } from "../../service";
import { getAvatarUrl } from "@/lib/utils";

interface ProfileDetailSidebarProps {
    profile: Profile;
}

export function ProfileDetailSidebar({ profile }: ProfileDetailSidebarProps) {
    const age = profile.birth_date ? profileService.calculateAge(profile.birth_date) : 25;
    const image = profile.photos?.[0] || getAvatarUrl(profile.first_name);

    return (
        <aside className="w-80 flex flex-col bg-[#4d0000] border-r border-black/20 text-white overflow-y-auto no-scrollbar">
            <div className="p-6 space-y-8">
                {/* Avatar Section */}
                <div className="flex flex-col items-center">
                    <div className="relative p-1.5 rounded-full bg-gradient-to-br from-amber-400 via-rose-500 to-amber-400">
                        <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-[#4d0000]">
                            <img src={image} alt={profile.first_name} className="w-full h-full object-cover" />
                        </div>
                    </div>

                    <div className="mt-6 flex flex-col items-center gap-1">
                        <h2 className="text-xl font-black uppercase tracking-tight text-center leading-none">
                            Exclusive<br />Model
                        </h2>
                        <p className="text-[10px] font-black text-amber-400 opacity-80 uppercase tracking-tighter mt-1">
                            Only available on LiveJasmin
                        </p>
                    </div>

                    <div className="mt-4 flex flex-col items-center gap-1">
                        <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                                <Star key={s} className="w-4 h-4 text-amber-400 fill-amber-400" />
                            ))}
                        </div>
                        <span className="text-[11px] font-bold opacity-60">345 ratings</span>
                    </div>
                </div>

                {/* Schedule Section */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-widest text-[#f8d7da]/60">
                        <span>I'm usually online:</span>
                        <div className="flex items-center gap-2">
                            <ChevronLeft className="w-4 h-4 cursor-pointer" />
                            <span className="text-white">Friday</span>
                            <ChevronRight className="w-4 h-4 cursor-pointer" />
                        </div>
                    </div>

                    {/* Mock Chart */}
                    <div className="h-16 flex items-end gap-1 px-1">
                        {Array.from({ length: 24 }).map((_, i) => {
                            const heights = [20, 30, 10, 5, 5, 10, 40, 60, 80, 70, 40, 30, 20, 15, 20, 45, 75, 90, 85, 60, 40, 20, 15, 10];
                            return (
                                <div
                                    key={i}
                                    className="flex-1 bg-rose-500/30 rounded-t-sm relative group"
                                    style={{ height: `${heights[i]}%` }}
                                >
                                    <div className="absolute inset-0 bg-rose-500 opacity-0 group-hover:opacity-100 transition-opacity rounded-t-sm" />
                                </div>
                            );
                        })}
                    </div>
                    <div className="flex justify-between text-[8px] font-black opacity-40 uppercase tracking-tighter px-1">
                        <span>12am</span>
                        <span>3am</span>
                        <span>6am</span>
                        <span>9am</span>
                        <span>12pm</span>
                        <span>3pm</span>
                        <span>6pm</span>
                        <span>9pm</span>
                    </div>
                </div>

                {/* Bio Section */}
                <div className="relative pt-4 border-t border-white/5">
                    <p className="text-xs text-gray-200 leading-relaxed line-clamp-6 opacity-90 italic">
                        {profile.bio || "Hi, I'm a girl who loves with her whole heart and sees beauty in the simple things. I'm the type of person who'll remember your favorite song, notice the way your eyes light up when you talk about something you love..."}
                    </p>
                    <div className="absolute bottom-0 inset-x-0 h-12 bg-linear-to-t from-[#4d0000] to-transparent pointer-events-none" />
                    <button className="w-full text-center mt-2">
                        <ChevronDownIcon className="w-5 h-5 mx-auto opacity-50" />
                    </button>
                </div>

                {/* Attributes Table */}
                <div className="grid grid-cols-3 gap-y-6 pt-4 border-t border-white/5">
                    <AttributeItem label="Age" value={age.toString()} />
                    <AttributeItem label="Breast size" value="Normal" />
                    <AttributeItem label="Gender" value="Female" />
                    <AttributeItem label="Height" value="165 cm" />
                    <AttributeItem label="Butt size" value="Big" />
                    <AttributeItem label="Build" value="Athletic" />
                </div>
            </div>
        </aside>
    );
}

function AttributeItem({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex flex-col gap-1">
            <span className="text-[14px] font-black text-white leading-tight">{value}</span>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight leading-none">{label}</span>
        </div>
    );
}

function ChevronDownIcon(props: any) {
    return (
        <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
        </svg>
    )
}
