import { useEffect, useState } from "react";

export default function DebugPanel({ rowsRendered, scrollIndex }) {
  const [fps, setFps] = useState(0);

  useEffect(() => {
    let last = performance.now();
    let frames = 0;

    const loop = () => {
      frames++;
      const now = performance.now();

      if (now - last >= 1000) {
        setFps(frames);
        frames = 0;
        last = now;
      }

      requestAnimationFrame(loop);
    };

    requestAnimationFrame(loop);
  }, []);

  return (
    <div
      data-test-id="debug-panel"
      style={{
        position: "fixed",
        top: 10,
        right: 10,
        background: "#000",
        color: "#0f0",
        padding: "10px",
        fontSize: "12px",
        zIndex: 999
      }}
    >
      <div data-test-id="debug-fps">FPS: {fps}</div>
      <div data-test-id="debug-rendered-rows">
        Rows Rendered: {rowsRendered}
      </div>
      <div data-test-id="debug-scroll-position">
        Row {scrollIndex}
      </div>
    </div>
  );
}