"use client";

/**
 * Utility for parsing PostGIS geography/geometry data
 * and formatting location for display
 */

interface Coordinates {
    latitude: number;
    longitude: number;
}

/**
 * Parse PostGIS EWKB hex string to extract coordinates
 * EWKB format: https://en.wikipedia.org/wiki/Well-known_text_representation_of_geometry#Well-known_binary
 * 
 * For POINT geometry, the structure is:
 * - 1 byte: byte order (01 = little endian)
 * - 4 bytes: geometry type with SRID flag
 * - 4 bytes: SRID (if flag set)
 * - 8 bytes: X (longitude) as double
 * - 8 bytes: Y (latitude) as double
 */
export function parseEWKBPoint(hexString: string): Coordinates | null {
    try {
        // Remove any whitespace
        const hex = hexString.replace(/\s/g, '');

        // Validate minimum length for EWKB POINT with SRID
        // 1 (byte order) + 4 (type) + 4 (SRID) + 8 (X) + 8 (Y) = 25 bytes = 50 hex chars
        if (hex.length < 42) return null;

        // Check byte order (should be 01 for little endian)
        const byteOrder = hex.substring(0, 2);
        if (byteOrder !== '01') return null;

        // Read type (bytes 1-4)
        // With SRID flag (0x20000000), POINT is 0x20000001 (536870913)
        // Stored little endian: 01 00 00 20
        const typeBytes = hex.substring(2, 10);

        let offset = 10; // After byte order and type

        // Check if SRID flag is set (type starts with 0x20)
        if (typeBytes.endsWith('20') || typeBytes.substring(6, 8) === '20') {
            // Skip SRID (4 bytes = 8 hex chars)
            offset += 8;
        }

        // Read X (longitude) - 8 bytes as little-endian double
        const xHex = hex.substring(offset, offset + 16);
        offset += 16;

        // Read Y (latitude) - 8 bytes as little-endian double
        const yHex = hex.substring(offset, offset + 16);

        // Parse little-endian hex to double
        const longitude = hexToDouble(xHex);
        const latitude = hexToDouble(yHex);

        if (isNaN(longitude) || isNaN(latitude)) return null;

        // Validate reasonable coordinate ranges
        if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
            return null;
        }

        return { latitude, longitude };
    } catch (error) {
        console.error('Error parsing EWKB:', error);
        return null;
    }
}

/**
 * Convert 16 hex characters (8 bytes) to a IEEE 754 double (little-endian)
 */
function hexToDouble(hex: string): number {
    // Convert little-endian hex to big-endian bytes
    const bytes = new Uint8Array(8);
    for (let i = 0; i < 8; i++) {
        bytes[i] = parseInt(hex.substring(i * 2, i * 2 + 2), 16);
    }

    // Create a DataView and read as little-endian double
    const buffer = new ArrayBuffer(8);
    const view = new DataView(buffer);
    bytes.forEach((byte, i) => view.setUint8(i, byte));

    return view.getFloat64(0, true); // true = little-endian
}

/**
 * Parse location from various formats:
 * - EWKB hex string (from PostGIS)
 * - Object with latitude/longitude
 * - null/undefined
 */
export function parseLocation(location: unknown): Coordinates | null {
    if (!location) return null;

    // If it's already an object with coordinates
    if (typeof location === 'object' && location !== null) {
        const loc = location as Record<string, unknown>;
        if ('latitude' in loc && 'longitude' in loc) {
            return {
                latitude: Number(loc.latitude),
                longitude: Number(loc.longitude),
            };
        }
    }

    // If it's a string, try to parse as EWKB hex
    if (typeof location === 'string') {
        // Check if it looks like hex (EWKB starts with 01)
        if (location.startsWith('01') && /^[0-9A-Fa-f]+$/.test(location)) {
            return parseEWKBPoint(location);
        }
    }

    return null;
}

/**
 * Format coordinates for display
 * Returns a user-friendly string like "Near Nairobi" or the coordinates
 */
export function formatLocationDisplay(location: unknown): string {
    const coords = parseLocation(location);

    if (!coords) return "Unknown";

    // Known location mappings (for common dev/demo locations)
    const knownLocations: Array<{ lat: number; lng: number; name: string; radius: number }> = [
        { lat: -1.2921, lng: 36.8219, name: "Nairobi, Kenya", radius: 0.5 },
        { lat: 40.7128, lng: -74.0060, name: "New York City", radius: 0.3 },
        { lat: 51.5074, lng: -0.1278, name: "London, UK", radius: 0.3 },
        { lat: 41.3851, lng: 2.1734, name: "Barcelona, Spain", radius: 0.3 },
        { lat: 48.8566, lng: 2.3522, name: "Paris, France", radius: 0.3 },
        { lat: 35.6762, lng: 139.6503, name: "Tokyo, Japan", radius: 0.3 },
    ];

    // Check if near a known location
    for (const known of knownLocations) {
        const distance = Math.sqrt(
            Math.pow(coords.latitude - known.lat, 2) +
            Math.pow(coords.longitude - known.lng, 2)
        );
        if (distance < known.radius) {
            return known.name;
        }
    }

    // Return formatted coordinates as fallback
    const latDir = coords.latitude >= 0 ? 'N' : 'S';
    const lngDir = coords.longitude >= 0 ? 'E' : 'W';
    return `${Math.abs(coords.latitude).toFixed(2)}°${latDir}, ${Math.abs(coords.longitude).toFixed(2)}°${lngDir}`;
}
