"use client";

interface StatsCardProps {
    title: string;
    value: string | number;
    change?: number;
    changeLabel?: string;
    icon: React.ReactNode;
    color: "rose" | "emerald" | "blue" | "amber" | "purple";
}

const colorClasses = {
    rose: {
        bg: "bg-rose-500/10",
        text: "text-rose-400",
        icon: "bg-rose-500/20 text-rose-400"
    },
    emerald: {
        bg: "bg-emerald-500/10",
        text: "text-emerald-400",
        icon: "bg-emerald-500/20 text-emerald-400"
    },
    blue: {
        bg: "bg-blue-500/10",
        text: "text-blue-400",
        icon: "bg-blue-500/20 text-blue-400"
    },
    amber: {
        bg: "bg-amber-500/10",
        text: "text-amber-400",
        icon: "bg-amber-500/20 text-amber-400"
    },
    purple: {
        bg: "bg-purple-500/10",
        text: "text-purple-400",
        icon: "bg-purple-500/20 text-purple-400"
    }
};

export function StatsCard({ title, value, change, changeLabel, icon, color }: StatsCardProps) {
    const colors = colorClasses[color];

    return (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-gray-700 transition-colors">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-gray-500 text-sm font-medium">{title}</p>
                    <p className="text-3xl font-bold text-white mt-2">
                        {typeof value === 'number' ? value.toLocaleString() : value}
                    </p>
                    {change !== undefined && (
                        <div className="flex items-center gap-1 mt-2">
                            <span className={change >= 0 ? "text-emerald-400 text-sm" : "text-rose-400 text-sm"}>
                                {change >= 0 ? "↑" : "↓"} {Math.abs(change)}%
                            </span>
                            {changeLabel && (
                                <span className="text-gray-500 text-sm">{changeLabel}</span>
                            )}
                        </div>
                    )}
                </div>
                <div className={`p-3 rounded-xl ${colors.icon}`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}
