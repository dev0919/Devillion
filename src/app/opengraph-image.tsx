import { ImageResponse } from "next/og";

export const alt = "Techillion — one in a techillion";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0b2026 0%, #04100d 60%, #051410 100%)",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 90,
            right: 120,
            width: 340,
            height: 340,
            borderRadius: "9999px",
            border: "2px solid rgba(93,242,179,0.18)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 150,
            right: 180,
            width: 220,
            height: 220,
            borderRadius: "9999px",
            border: "2px solid rgba(93,242,179,0.32)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 200,
            right: 230,
            width: 120,
            height: 120,
            borderRadius: "9999px",
            border: "2px solid rgba(93,242,179,0.5)",
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            letterSpacing: "0.32em",
            fontSize: 30,
            color: "#5df2b3",
            textTransform: "uppercase",
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: "9999px",
              background: "#5df2b3",
              display: "flex",
            }}
          />
          Techillion
        </div>
        <div
          style={{
            marginTop: 26,
            fontSize: 84,
            fontWeight: 700,
            color: "#dcebe8",
            letterSpacing: "-0.02em",
          }}
        >
          One in a techillion.
        </div>
        <div style={{ marginTop: 22, fontSize: 27, color: "#7d9a93" }}>
          7 tech prompts a day · 25 seconds each · rare answers win
        </div>
      </div>
    ),
    size,
  );
}
