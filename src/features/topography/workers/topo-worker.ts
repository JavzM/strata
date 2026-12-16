import {createNoise2D} from 'simplex-noise';
import {mulberry32} from "../utils/noise.ts";
import {inverseLerp} from "../utils/marchingSquares.ts";

function joinSegments(segments: number[]) {
    const count = segments.length / 4;
    const used = new Uint8Array(count);
    const key = (x: number, y: number) => `${Math.round(x * 1000)},${Math.round(y * 1000)}`;
    const endpoints = new Map<string, number[]>();
    for (let i = 0; i < count; i++) {
        const offset = i * 4;
        for (const [x, y] of [[segments[offset], segments[offset + 1]], [segments[offset + 2], segments[offset + 3]]]) {
            const k = key(x, y);
            const refs = endpoints.get(k) ?? [];
            refs.push(i);
            endpoints.set(k, refs);
        }
    }

    const lines: number[][] = [];
    for (let start = 0; start < count; start++) {
        if (used[start]) continue;
        used[start] = 1;
        const o = start * 4;
        const line = [segments[o], segments[o + 1], segments[o + 2], segments[o + 3]];
        let extended = true;
        while (extended) {
            extended = false;
            const tailKey = key(line[line.length - 2], line[line.length - 1]);
            const next = endpoints.get(tailKey)?.find((id) => !used[id]);
            if (next !== undefined) {
                used[next] = 1;
                const n = next * 4;
                const sameStart = key(segments[n], segments[n + 1]) === tailKey;
                line.push(segments[n + (sameStart ? 2 : 0)], segments[n + (sameStart ? 3 : 1)]);
                extended = true;
            }
            const headKey = key(line[0], line[1]);
            const previous = endpoints.get(headKey)?.find((id) => !used[id]);
            if (previous !== undefined) {
                used[previous] = 1;
                const n = previous * 4;
                const sameStart = key(segments[n], segments[n + 1]) === headKey;
                line.unshift(segments[n + (sameStart ? 2 : 0)], segments[n + (sameStart ? 3 : 1)]);
                extended = true;
            }
        }
        lines.push(line);
    }
    return lines;
}

self.onmessage = (e: MessageEvent) => {
    const {config, width, height, id} = e.data;

    try {
        // 1. Setup Noise
        const noise2D = createNoise2D(mulberry32(config.seed));

        // 2. Generate Height Map
        const gridSize = Math.max(2, Math.min(6, Math.max(width, height) / 1200));
        const cols = Math.ceil(width / gridSize) + 1;
        const rows = Math.ceil(height / gridSize) + 1;
        const grid = new Float32Array(cols * rows);

        for (let j = 0; j < rows; j++) {
            for (let i = 0; i < cols; i++) {
                const x = i * gridSize;
                const y = j * gridSize;
                const nx = x * config.scale;
                const ny = y * config.scale;

                let h = 0;
                let amp = 0.5;
                let freq = 1;

                for (let o = 0; o < config.octaves; o++) {
                    h += noise2D(nx * freq, ny * freq) * amp;
                    amp *= config.roughness;
                    freq *= 2;
                }

                grid[j * cols + i] = h;
            }
        }

        // 3. Generate Paths (Marching Squares)
        // Instead of drawing directly, we'll collect line segments grouped by level
        // This allows us to send data back to main thread to draw
        const paths: { contourIndex: number, lines: number[][] }[] = [];

        let contourIndex = 0;
        for (let level = -0.8; level <= 0.8; level += config.step, contourIndex++) {
            const currentLevelSegments: number[] = []; // [x1, y1, x2, y2, x3, y3, x4, y4...]

            for (let j = 0; j < rows - 1; j++) {
                for (let i = 0; i < cols - 1; i++) {
                    const idx = j * cols + i;

                    const v0 = grid[idx];
                    const v1 = grid[idx + 1];
                    const v2 = grid[idx + cols + 1];
                    const v3 = grid[idx + cols];

                    let caseIdx = 0;
                    if (v0 >= level) caseIdx |= 1;
                    if (v1 >= level) caseIdx |= 2;
                    if (v2 >= level) caseIdx |= 4;
                    if (v3 >= level) caseIdx |= 8;

                    if (caseIdx === 0 || caseIdx === 15) continue;

                    const x = i * gridSize;
                    const y = j * gridSize;

                    const tTop = inverseLerp(v0, v1, level);
                    const tRight = inverseLerp(v1, v2, level);
                    const tBottom = inverseLerp(v3, v2, level);
                    const tLeft = inverseLerp(v0, v3, level);

                    const pTop = [x + tTop * gridSize, y];
                    const pRight = [x + gridSize, y + tRight * gridSize];
                    const pBottom = [x + tBottom * gridSize, y + gridSize];
                    const pLeft = [x, y + tLeft * gridSize];

                    // Helper to add segment
                    const addLine = (p1: number[], p2: number[]) => {
                        currentLevelSegments.push(p1[0], p1[1], p2[0], p2[1]);
                    };

                    switch (caseIdx) {
                        case 1:
                            addLine(pLeft, pTop);
                            break;
                        case 2:
                            addLine(pTop, pRight);
                            break;
                        case 3:
                            addLine(pLeft, pRight);
                            break;
                        case 4:
                            addLine(pRight, pBottom);
                            break;
                        case 5: {
                            const determinant = (v0 - level) * (v2 - level) - (v1 - level) * (v3 - level);
                            if (determinant > 0 || (determinant === 0 && (v0 + v1 + v2 + v3) / 4 >= level)) {
                                addLine(pTop, pRight);
                                addLine(pBottom, pLeft);
                            } else {
                                addLine(pLeft, pTop);
                                addLine(pRight, pBottom);
                            }
                            break;
                        }
                        case 6:
                            addLine(pTop, pBottom);
                            break;
                        case 7:
                            addLine(pLeft, pBottom);
                            break;
                        case 8:
                            addLine(pLeft, pBottom);
                            break;
                        case 9:
                            addLine(pTop, pBottom);
                            break;
                        case 10: {
                            const determinant = (v0 - level) * (v2 - level) - (v1 - level) * (v3 - level);
                            if (determinant < 0 || (determinant === 0 && (v0 + v1 + v2 + v3) / 4 >= level)) {
                                addLine(pLeft, pTop);
                                addLine(pRight, pBottom);
                            } else {
                                addLine(pTop, pRight);
                                addLine(pBottom, pLeft);
                            }
                            break;
                        }
                        case 11:
                            addLine(pRight, pBottom);
                            break;
                        case 12:
                            addLine(pLeft, pRight);
                            break;
                        case 13:
                            addLine(pTop, pRight);
                            break;
                        case 14:
                            addLine(pLeft, pTop);
                            break;
                    }
                }
            }

            if (currentLevelSegments.length > 0) {
                paths.push({contourIndex, lines: joinSegments(currentLevelSegments)});
            }
        }

        self.postMessage({paths, id});

    } catch (error) {
        console.error("Worker error:", error);
        self.postMessage({error: "Generation failed", id});
    }
};
