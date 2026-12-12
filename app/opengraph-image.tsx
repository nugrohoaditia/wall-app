import { ImageResponse } from "next/og";
export const alt = "Wall: a little space to connect";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
    return new ImageResponse(
        <div
            style={{
                width: "100%",
                height: "100%",
                display: "flex",
                background: "#edf2ff",
                padding: 90,
                alignItems: "center",
                color: "#1d2e54",
                fontFamily: "sans-serif",
            }}
        >
            <div style={{ display: "flex", flexDirection: "column" }}>
                <div
                    style={{ fontSize: 38, color: "#315fc4", fontWeight: 700 }}
                >
                    wall.
                </div>
                <div style={{ fontSize: 80, fontWeight: 800, marginTop: 48 }}>
                    A little space to connect.
                </div>
                <div style={{ fontSize: 32, marginTop: 24, color: "#64718b" }}>
                    Leave a note. Make someone&apos;s day.
                </div>
            </div>
        </div>,
        { ...size },
    );
}
