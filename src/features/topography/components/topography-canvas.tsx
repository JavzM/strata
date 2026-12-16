import type {Configuration} from "@/features/topography/types/configuration.ts";
import {useCallback, useEffect, useRef, useState} from "react";
import {hexToRgb} from "@/features/topography/utils/marchingSquares.ts";
import {Spinner} from "@/components/ui/spinner.tsx";
import type {DownloadFormat} from "@/features/topography/types/export.ts";

type Path = { contourIndex: number; lines: number[][] };

interface Props {
    config: Configuration;
    onGeneratingChange?: (isGenerating: boolean) => void;
    maxDisplayWidth?: number;
    maxDisplayHeight?: number;
    canvasId?: string;
    bare?: boolean;
    onDownloadReady?: (download: (format: DownloadFormat) => void) => void;
}

const MAX_PREVIEW_WIDTH = 900;
const MAX_PREVIEW_HEIGHT = 700;

const TopographyCanvas = ({config, onGeneratingChange, maxDisplayWidth, maxDisplayHeight, canvasId = "topo-canvas", onDownloadReady, bare = false}: Props) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const workerRef = useRef<Worker | null>(null);
    const lastPathsRef = useRef<Path[] | null>(null);
    const drawRef = useRef<((paths: Path[]) => void) | null>(null);
    const onGeneratingChangeRef = useRef(onGeneratingChange);
    const generationIdRef = useRef(0);
    const spinnerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [showSpinner, setShowSpinner] = useState(false);

    const downloadWallpaper = useCallback((format: DownloadFormat) => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const width = config.resolution.width;
        const height = config.resolution.height;
        const filename = `strata-${width}x${height}.${format === "jpeg" ? "jpg" : format}`;
        const saveBlob = (blob: Blob) => {
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = filename;
            anchor.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        };

        if (format === "svg") {
            const paths = lastPathsRef.current;
            if (!paths) return;
            const depth = config.depth / 100;
            const lineMarkup = paths.map(({contourIndex, lines}) => {
                const major = contourIndex % Math.max(1, config.majorInterval) === 0;
                const style = major ? config.majorLineStyle : config.minorLineStyle;
                const lineWidth = major ? config.majorLineWidth : config.lineWidth;
                const opacity = major ? 0.42 + depth * 0.3 : 0.16 + depth * 0.26;
                const dashArray = style === "dotted" ? `${lineWidth} ${lineWidth * 2.4}` : style === "dashed" ? `${lineWidth * 5} ${lineWidth * 3}` : "";
                return lines.map((line) => {
                    const d = line.reduce((path, value, index) => path + (index % 2 === 0 ? (index === 0 ? "M" : " L") : " ") + value, "");
                    return `<path d="${d}" fill="none" stroke="${config.strokeColor}" stroke-opacity="${Math.min(opacity, 0.85)}" stroke-width="${lineWidth}" stroke-linecap="round" stroke-linejoin="round"${dashArray ? ` stroke-dasharray="${dashArray}"` : ""}${major && depth > 0 ? ` filter="url(#major-depth)"` : ""}/>`;
                }).join("");
            }).join("");
            const shadow = depth > 0 ? `<filter id="major-depth" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="${depth * 0.8}" stdDeviation="${depth * 0.75}" flood-color="#000000" flood-opacity="${depth * 0.2}"/></filter>` : "";
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs>${shadow}</defs><rect width="100%" height="100%" fill="${config.bgColor}"/>${lineMarkup}</svg>`;
            saveBlob(new Blob([svg], {type: "image/svg+xml;charset=utf-8"}));
            return;
        }

        const exportCanvas = document.createElement("canvas");
        exportCanvas.width = width;
        exportCanvas.height = height;
        const exportContext = exportCanvas.getContext("2d");
        if (!exportContext) return;
        exportContext.drawImage(canvas, 0, 0, width, height);
        exportCanvas.toBlob((blob) => {
            if (blob) saveBlob(blob);
        }, format === "jpeg" ? "image/jpeg" : "image/png", 0.95);
    }, [config]);

    useEffect(() => {
        onDownloadReady?.(downloadWallpaper);
    }, [downloadWallpaper, onDownloadReady]);

    // Keep callback refs in sync so worker handler always calls the latest version
    useEffect(() => {
        onGeneratingChangeRef.current = onGeneratingChange;
    });

    const drawPaths = useCallback((paths: Path[]) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Decorative hero previews do not need a full device-pixel backing store.
        const dpr = bare ? 1 : window.devicePixelRatio || 1;
        const targetWidth = config.resolution.width * dpr;
        const targetHeight = config.resolution.height * dpr;

        if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
            canvas.width = targetWidth;
            canvas.height = targetHeight;
        }

        const maxW = maxDisplayWidth ?? MAX_PREVIEW_WIDTH;
        const maxH = maxDisplayHeight ?? MAX_PREVIEW_HEIGHT;

        const aspectRatio = config.resolution.width / config.resolution.height;
        let displayWidth = maxW;
        let displayHeight = maxW / aspectRatio;

        if (displayHeight > maxH) {
            displayHeight = maxH;
            displayWidth = maxH * aspectRatio;
        }

        if (bare) {
            canvas.style.width = `min(${maxW}px, 100vw)`;
            canvas.style.height = "auto";
        } else {
            canvas.style.width = `${displayWidth}px`;
            canvas.style.height = `${displayHeight}px`;
        }

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.scale(dpr, dpr);

        ctx.fillStyle = config.bgColor;
        ctx.fillRect(0, 0, config.resolution.width, config.resolution.height);

        const rgb = hexToRgb(config.strokeColor);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        paths.forEach(({contourIndex, lines}) => {
            const major = contourIndex % Math.max(1, config.majorInterval) === 0;
            const style = major ? config.majorLineStyle : config.minorLineStyle;
            const depth = config.depth / 100;
            const opacity = major ? 0.42 + depth * 0.3 : 0.16 + depth * 0.26;
            ctx.lineWidth = major ? config.majorLineWidth : config.lineWidth;
            ctx.setLineDash(style === "dotted" ? [ctx.lineWidth, ctx.lineWidth * 2.4] : style === "dashed" ? [ctx.lineWidth * 5, ctx.lineWidth * 3] : []);
            ctx.shadowColor = `rgba(0, 0, 0, ${depth * 0.2})`;
            ctx.shadowBlur = major ? depth * 1.5 : 0;
            ctx.shadowOffsetY = major ? depth * 0.8 : 0;
            ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Math.min(opacity, 0.85)})`;
            for (const line of lines) {
                ctx.beginPath();
                ctx.moveTo(line[0], line[1]);
                for (let i = 2; i < line.length; i += 2) ctx.lineTo(line[i], line[i + 1]);
                ctx.stroke();
            }
        });
        ctx.setLineDash([]);
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
    }, [config.bgColor, config.strokeColor, config.lineWidth, config.majorLineWidth, config.majorInterval, config.minorLineStyle, config.majorLineStyle, config.depth, config.resolution, maxDisplayWidth, maxDisplayHeight, bare]);

    // Keep drawRef in sync so the worker handler always calls the latest drawPaths
    useEffect(() => {
        drawRef.current = drawPaths;
    });

    // Worker init — runs once; uses refs so it never needs to be recreated
    useEffect(() => {
        const worker = new Worker(
            new URL('../workers/topo-worker.ts', import.meta.url),
            {type: 'module'}
        );

        worker.onmessage = (e) => {
            const {paths, id, error} = e.data;

            if (spinnerTimerRef.current) {
                clearTimeout(spinnerTimerRef.current);
                spinnerTimerRef.current = null;
            }

            if (error) {
                console.error(error);
                setShowSpinner(false);
                onGeneratingChangeRef.current?.(false);
                return;
            }

            // Discard results from superseded generations
            if (id !== generationIdRef.current) return;

            lastPathsRef.current = paths;
            drawRef.current?.(paths);
            setShowSpinner(false);
            onGeneratingChangeRef.current?.(false);
        };

        workerRef.current = worker;
        return () => worker.terminate();
    }, []);

    // Generation params → worker, debounced to coalesce rapid slider changes
    useEffect(() => {
        const id = ++generationIdRef.current;
        const tid = setTimeout(() => {
            if (!workerRef.current) return;
            onGeneratingChangeRef.current?.(true);
            workerRef.current.postMessage({
                config,
                width: config.resolution.width,
                height: config.resolution.height,
                id,
            });
            // Only show spinner if generation takes longer than 300ms
            spinnerTimerRef.current = setTimeout(() => setShowSpinner(true), 300);
        }, 16);
        return () => clearTimeout(tid);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [config.seed, config.scale, config.roughness, config.octaves, config.step, config.resolution.width, config.resolution.height]);

    // Style params → instant redraw, no worker needed
    useEffect(() => {
        if (lastPathsRef.current) drawPaths(lastPathsRef.current);
    }, [drawPaths]);

    return (
        <div className={bare ? "relative h-fit w-fit overflow-visible" : "relative w-fit h-fit overflow-auto p-2"}>
            <canvas
                className={bare ? "rounded-3xl" : "border rounded-2xl"}
                ref={canvasRef}
                id={canvasId}
                style={{opacity: showSpinner && !bare ? 0.5 : 1, transition: 'opacity 0.3s'}}
            />
            {showSpinner && !bare && (
                <div className={"absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"}>
                    <Spinner className={"size-10"}/>
                </div>
            )}
        </div>
    );
};

export default TopographyCanvas;
