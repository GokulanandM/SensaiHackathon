"use client";

import React, { useMemo, useState, useEffect } from "react";

interface LearningStreakProps {
    streakDays: number;
    activeDays: string[]; // Days that are active in the streak (e.g., ['M', 'T', 'S_0', 'S_6'])
}

const ENERGIZING_EMOJIS = [
    "🚀", "💪", "🔥", "⚡", "🌟", "🏆", "💯", "🎉", "👏", "🌈", "💥", "🎯", "🏅", "✨",
];

export default function LearningStreak({ streakDays, activeDays }: LearningStreakProps) {
    const [mounted, setMounted] = useState(false);
    const [currentDayIndex, setCurrentDayIndex] = useState(0);
    const [randomEmoji, setRandomEmoji] = useState<string | null>(null);

    useEffect(() => {
        setMounted(true);
        const now = new Date();
        const istOffset = 5.5 * 60 * 60 * 1000;
        const istDate = new Date(now.getTime() + istOffset + now.getTimezoneOffset() * 60 * 1000);
        setCurrentDayIndex(istDate.getDay());
        if (streakDays >= 1) {
            setRandomEmoji(
                ENERGIZING_EMOJIS[Math.floor(Math.random() * ENERGIZING_EMOJIS.length)]
            );
        } else {
            setRandomEmoji(null);
        }
    }, [streakDays]);

    // All days of week for reference
    const allDaysOfWeek = ["S", "M", "T", "W", "T", "F", "S"];
    const allDayIdentifiers = ["S_0", "M", "T", "W", "T", "F", "S_6"];

    // Reorder days to put current day in the middle (4th position)
    const { daysOfWeek, dayToIdentifierMap } = useMemo(() => {
        const reorderedDays = [];
        const reorderedIdentifiers = [];

        for (let i = 3; i > 0; i--) {
            const index = (currentDayIndex - i + 7) % 7;
            reorderedDays.push(allDaysOfWeek[index]);
            reorderedIdentifiers.push(allDayIdentifiers[index]);
        }

        reorderedDays.push(allDaysOfWeek[currentDayIndex]);
        reorderedIdentifiers.push(allDayIdentifiers[currentDayIndex]);

        for (let i = 1; i <= 3; i++) {
            const index = (currentDayIndex + i) % 7;
            reorderedDays.push(allDaysOfWeek[index]);
            reorderedIdentifiers.push(allDayIdentifiers[index]);
        }

        return {
            daysOfWeek: reorderedDays,
            dayToIdentifierMap: reorderedIdentifiers,
        };
    }, [currentDayIndex]);

    const isDayActive = (index: number): boolean => {
        if (index > 3) {
            return false;
        }

        const identifier = dayToIdentifierMap[index];
        return activeDays.includes(identifier);
    };

    if (!mounted) {
        return (
            <div className="rounded-lg border overflow-hidden bg-white border-gray-300 dark:bg-[#121212] dark:border-gray-800 animate-pulse">
                <div className="px-4 py-3 border-b bg-[#F6C16E] border-[#D39228] dark:bg-[#2A2000] dark:border-gray-800">
                    <h3 className="text-lg font-light text-black dark:text-white">Learning Streak</h3>
                </div>
                <div className="p-4">
                    <div className="h-9 w-40 bg-gray-200 dark:bg-gray-800 rounded mb-4" />
                    <div className="flex justify-between w-full">
                        {Array.from({ length: 7 }).map((_, i) => (
                            <div
                                key={i}
                                className="flex-1 h-8 mx-1.5 rounded bg-gray-200 dark:bg-gray-800"
                            />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-lg border overflow-hidden bg-white border-gray-300 dark:bg-[#121212] dark:border-gray-800">
            <div className="px-4 py-3 border-b bg-[#F6C16E] border-[#D39228] dark:bg-[#2A2000] dark:border-gray-800">
                <h3 className="text-lg font-light text-black dark:text-white">Learning Streak</h3>
            </div>

            <div className="p-4">
                <div className="text-3xl font-light mb-4 flex items-center text-black dark:text-white">
                    {streakDays} Day{streakDays === 1 ? "" : "s"}
                    {randomEmoji && <span className="ml-2" role="img" aria-label="Energizing emoji">{randomEmoji}</span>}
                </div>

                <div className="flex justify-between w-full">
                    {daysOfWeek.map((day, index) => (
                        <div
                            key={index}
                            className={`
                                flex-1 h-8 flex items-center justify-center rounded mx-1.5
                                ${isDayActive(index)
                                    ? "bg-[#F9B84E] text-black font-light"
                                    : "bg-gray-200 text-gray-600 font-light dark:bg-gray-800 dark:text-gray-400"}
                                ${index === 3 ? "border-2 border-[#F9B84E] bg-opacity-80" : ""}
                            `}
                        >
                            {day}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
} 