import {type Resolution, RESOLUTIONS} from "@/features/topography/types/resolution.ts";

export type Configuration = {
    resolution: Resolution;
    scale: number;
    step: number; // Distance between contour lines (height difference)
    roughness: number;
    lineWidth: number;
    majorLineWidth: number;
    majorInterval: number;
    minorLineStyle: LineStyle;
    majorLineStyle: LineStyle;
    depth: number;
    seed: number;
    octaves: number;
    bgColor: string;
    strokeColor: string;
};

export type LineStyle = "solid" | "dotted" | "dashed";

export type WallpaperPreset = { id: string; name: string; config: Partial<Configuration> };

export const WALLPAPER_PRESETS: WallpaperPreset[] = [
    { id: "atlas", name: "Atlas", config: { step: 0.1, lineWidth: 0.8, majorLineWidth: 1.8, majorInterval: 5, minorLineStyle: "dotted", majorLineStyle: "solid", depth: 45, bgColor: "#101820", strokeColor: "#d8e5df" } },
    { id: "stone", name: "Stone relief", config: { step: 0.12, lineWidth: 0.7, majorLineWidth: 1.6, majorInterval: 4, minorLineStyle: "solid", majorLineStyle: "dashed", depth: 30, bgColor: "#272624", strokeColor: "#e4d9c8" } },
    { id: "coast", name: "Coastal chart", config: { step: 0.08, lineWidth: 0.65, majorLineWidth: 1.7, majorInterval: 5, minorLineStyle: "dotted", majorLineStyle: "solid", depth: 55, bgColor: "#10242b", strokeColor: "#a6d5cb" } },
];

export const DEFAULT_CONFIG: Configuration = {
    resolution: RESOLUTIONS[0].options[0],
    scale: 0.004,
    step: 0.1,
    roughness: 0.5,
    lineWidth: 1,
    majorLineWidth: 2,
    majorInterval: 5,
    minorLineStyle: "solid",
    majorLineStyle: "solid",
    depth: 35,
    seed: Math.floor(Math.random() * 1e9),
    octaves: 4,
    bgColor: "#0e0e11",
    strokeColor: "#ffffff",
};
