import { Profile } from "../../types";
import { useState } from "react";
import { GlobalHeader } from "./GlobalHeader";
import { LiveShowHero } from "./LiveShowHero";
import { ProfileDetailTopBar } from "./ProfileDetailTopBar";
import { ProfileDetailHeader } from "./ProfileDetailHeader";
import { ProfileDetailSidebar } from "./ProfileDetailSidebar";
import { ProfileContentGrid } from "./ProfileContentGrid";
import { MediaLightbox } from "./MediaLightbox";

interface InspirationProfileViewProps {
    profile: Profile;
}

export function InspirationProfileView({ profile }: InspirationProfileViewProps) {
    const [selectedMedia, setSelectedMedia] = useState<string | null>(null);

    return (
        <div className="flex flex-col min-h-screen bg-[#1a0000] text-white overflow-x-hidden">
            {/* 1. Global Navigation */}
            <GlobalHeader />

            {/* 2. Scrollable Body Area */}
            <div className="flex-1 overflow-y-auto no-scrollbar">
                {/* 3. Live Show Hero Section */}
                <LiveShowHero profileName={profile.first_name} />

                {/* 4. Specialized Top Bar (Gift icons, send message button) */}
                <ProfileDetailTopBar />

                {/* 5. User Name & Content Tabs */}
                <ProfileDetailHeader profile={profile} />

                {/* 6. Sidebar & Content Grid */}
                <div className="flex min-h-[800px]">
                    <ProfileDetailSidebar profile={profile} />
                    <ProfileContentGrid
                        profile={profile}
                        onSelect={(image) => setSelectedMedia(image)}
                    />
                </div>
            </div>

            {/* 7. Media Lightbox Overlay */}
            <MediaLightbox
                isOpen={!!selectedMedia}
                onClose={() => setSelectedMedia(null)}
                image={selectedMedia || ""}
                profileName={profile.first_name}
            />
        </div>
    );
}
