// decorative star: n points, alternating outer and inner radius
export const STAR_VIEWBOX = 120;
const STAR_CENTER = STAR_VIEWBOX / 2;

export function starPoints(points, outerRadius, innerRadius) {
    const result = [];
    for (let i = 0; i < points * 2; i++) {
        const radius = i % 2 === 0 ? outerRadius : innerRadius;
        const angle = (Math.PI * i) / points - Math.PI / 2;
        const x = STAR_CENTER + radius * Math.cos(angle);
        const y = STAR_CENTER + radius * Math.sin(angle);
        result.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return result.join(' ');
}
