"use client";

import { useEffect, useState, useRef } from "react";

interface LocationInputProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    onSelect: (lat: number, lng: number, address: string) => void;
    className?: string;
    placeholder?: string;
}

interface Suggestion {
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
}

function IconMapPin({ className = "" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
        </svg>
    );
}

export default function LocationInput({
    label,
    value,
    onChange,
    onSelect,
    className = "",
    placeholder = "",
}: LocationInputProps) {
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                wrapperRef.current &&
                !wrapperRef.current.contains(event.target as Node)
            ) {
                setShowSuggestions(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        const timer = setTimeout(async () => {
            if (value.length > 2 && showSuggestions) {
                try {
                    const res = await fetch(
                        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(value)}`
                    );
                    if (res.ok) {
                        const data = await res.json();
                        setSuggestions(data);
                    }
                } catch (error) {
                    console.error("Failed to fetch suggestions:", error);
                }
            } else {
                setSuggestions([]);
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [value, showSuggestions]);

    const handleSelect = (suggestion: Suggestion) => {
        onChange(suggestion.display_name);
        onSelect(
            parseFloat(suggestion.lat),
            parseFloat(suggestion.lon),
            suggestion.display_name
        );
        setShowSuggestions(false);
    };

    return (
        <div className={`form-group relative ${className}`} ref={wrapperRef}>
            {label && <label className="form-label">{label}</label>}
            <div className="relative">
                <IconMapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
                <input
                    type="text"
                    className="form-input w-full pl-10"
                    placeholder={placeholder}
                    value={value}
                    onChange={(e) => {
                        onChange(e.target.value);
                        setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                />
            </div>

            {showSuggestions && suggestions.length > 0 && (
                <ul className="absolute top-full left-0 right-0 z-50 glass rounded-xl mt-1.5 max-h-[220px] overflow-y-auto list-none p-1.5 animate-slide-down">
                    {suggestions.map((suggestion) => (
                        <li
                            key={suggestion.place_id}
                            onClick={() => handleSelect(suggestion)}
                            className="px-3.5 py-2.5 cursor-pointer rounded-lg text-sm text-secondary hover:bg-accent-violet/8 hover:text-foreground transition-all duration-200 flex items-start gap-2.5"
                        >
                            <IconMapPin className="w-3.5 h-3.5 text-accent-violet-light mt-0.5 shrink-0" />
                            <span className="line-clamp-2">{suggestion.display_name}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
