import { useState, useEffect } from 'react';

/**
 * Custom hook to extract the dominant vibrant color from an image
 * @param {string} imageSrc - The source URL or path of the image
 * @returns {string|null} - The extracted color in hex format or null if extraction fails
 */
function useImageColor(imageSrc) {
    const [color, setColor] = useState(null);

    useEffect(() => {
        if (!imageSrc) {
            setColor(null);
            return;
        }

        const extractColor = () => {
            const img = new Image();
            img.crossOrigin = 'Anonymous';

            img.onload = () => {
                try {
                    // Create a canvas element
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');

                    // Set canvas size (use smaller size for better performance)
                    const size = 100;
                    canvas.width = size;
                    canvas.height = size;

                    // Draw image on canvas
                    ctx.drawImage(img, 0, 0, size, size);

                    // Get image data
                    const imageData = ctx.getImageData(0, 0, size, size);
                    const pixels = imageData.data;

                    // Object to store color frequencies
                    const colorMap = {};

                    // Sample pixels (every 4th pixel for performance)
                    for (let i = 0; i < pixels.length; i += 16) {
                        const r = pixels[i];
                        const g = pixels[i + 1];
                        const b = pixels[i + 2];
                        const a = pixels[i + 3];

                        // Skip transparent pixels
                        if (a < 125) continue;

                        // Skip very dark colors (likely shadows)
                        if (r < 30 && g < 30 && b < 30) continue;

                        // Skip very light colors (likely highlights/whites)
                        if (r > 225 && g > 225 && b > 225) continue;

                        // Skip grayscale colors (low saturation)
                        const max = Math.max(r, g, b);
                        const min = Math.min(r, g, b);
                        const saturation = max === 0 ? 0 : (max - min) / max;

                        if (saturation < 0.2) continue;

                        // Round colors to reduce variations
                        const roundedR = Math.round(r / 10) * 10;
                        const roundedG = Math.round(g / 10) * 10;
                        const roundedB = Math.round(b / 10) * 10;

                        const colorKey = `${roundedR},${roundedG},${roundedB}`;

                        // Calculate vibrancy score (prefer saturated colors)
                        const vibrancy = saturation * (max / 255);

                        if (!colorMap[colorKey]) {
                            colorMap[colorKey] = {
                                count: 0,
                                r: roundedR,
                                g: roundedG,
                                b: roundedB,
                                vibrancy: vibrancy
                            };
                        }

                        colorMap[colorKey].count += 1;
                        colorMap[colorKey].vibrancy += vibrancy;
                    }

                    // Find the most vibrant color
                    let dominantColor = null;
                    let maxScore = 0;

                    Object.values(colorMap).forEach(colorData => {
                        // Score based on both frequency and vibrancy
                        const score = colorData.count * colorData.vibrancy;

                        if (score > maxScore) {
                            maxScore = score;
                            dominantColor = colorData;
                        }
                    });

                    if (dominantColor) {
                        // Convert to hex
                        const hex = `#${dominantColor.r.toString(16).padStart(2, '0')}${dominantColor.g.toString(16).padStart(2, '0')}${dominantColor.b.toString(16).padStart(2, '0')}`;
                        setColor(hex);
                    } else {
                        // Fallback to gold if no vibrant color found
                        setColor('#D4AF37');
                    }
                } catch {
                    setColor('#D4AF37');
                }
            };

            img.onerror = () => {
                setColor('#D4AF37');
            };

            img.src = imageSrc;
        };

        // Defer until the browser is idle so the pixel-extraction loop
        // doesn't compete with the page-entrance animation on the main thread.
        let idleId = 0;
        let timerId = 0;
        if ('requestIdleCallback' in window) {
            idleId = window.requestIdleCallback(extractColor, { timeout: 500 });
        } else {
            timerId = window.setTimeout(extractColor, 0);
        }

        return () => {
            if (idleId) window.cancelIdleCallback(idleId);
            if (timerId) window.clearTimeout(timerId);
        };
    }, [imageSrc]);

    return color;
}

export default useImageColor;
