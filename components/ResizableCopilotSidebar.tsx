"use client";

import { CopilotSidebar } from "@copilotkit/react-ui";
import { ComponentProps, useEffect, useRef, useState } from "react";

type CopilotSidebarProps = ComponentProps<typeof CopilotSidebar>;

const STORAGE_KEY = "copilot-sidebar-width";
const DEFAULT_WIDTH = 540;
const MIN_WIDTH = 380;
const MAX_WIDTH = 900;

export function ResizableCopilotSidebar(props: CopilotSidebarProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const startWidth = useRef(0);
  const mounted = useRef(false);
  const resizerEl = useRef<HTMLDivElement | null>(null);
  const currentWidth = useRef(DEFAULT_WIDTH);

  const applyWidth = (w: number) => {
    currentWidth.current = w;
    document.documentElement.style.setProperty(
      "--copilot-sidebar-width",
      `${w}px`,
    );
  };

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = parseInt(saved, 10);
      if (!isNaN(parsed) && parsed >= MIN_WIDTH && parsed <= MAX_WIDTH) {
        setWidth(parsed);
        currentWidth.current = parsed;
        applyWidth(parsed);
      } else {
        applyWidth(DEFAULT_WIDTH);
      }
    } else {
      applyWidth(DEFAULT_WIDTH);
    }
    mounted.current = true;
  }, []);

  useEffect(() => {
    if (!mounted.current) return;
    applyWidth(width);
    localStorage.setItem(STORAGE_KEY, String(width));
  }, [width]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const injectResizer = () => {
      const chatWindow = container.querySelector(
        ".copilotKitWindow",
      ) as HTMLElement | null;
      if (!chatWindow) return false;

      if (resizerEl.current && resizerEl.current.parentElement === chatWindow) {
        return true;
      }

      if (resizerEl.current && resizerEl.current.parentElement) {
        resizerEl.current.parentElement.removeChild(resizerEl.current);
      }

      const resizer = document.createElement("div");
      resizer.setAttribute("data-copilot-resizer", "true");
      resizer.style.cssText = `
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 8px;
        cursor: col-resize;
        z-index: 50;
        display: flex;
        align-items: center;
        justify-content: center;
      `;
      resizer.title = "拖拽调整侧边栏宽度";

      const handle = document.createElement("div");
      handle.style.cssText = `
        width: 3px;
        height: 48px;
        border-radius: 2px;
        background: #94a3b8;
        opacity: 0;
        transition: opacity 0.15s ease;
      `;
      resizer.appendChild(handle);

      resizer.addEventListener("mouseenter", () => {
        handle.style.opacity = "1";
      });
      resizer.addEventListener("mouseleave", () => {
        if (!isDragging.current) {
          handle.style.opacity = "0";
        }
      });

      resizer.addEventListener("mousedown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        isDragging.current = true;
        startX.current = e.clientX;
        startWidth.current = currentWidth.current;
        document.body.classList.add("copilot-resizing");
        handle.style.opacity = "1";
      });

      if (getComputedStyle(chatWindow).position === "static") {
        chatWindow.style.position = "relative";
      }
      chatWindow.appendChild(resizer);
      resizerEl.current = resizer;
      return true;
    };

    const injected = injectResizer();
    if (!injected) {
      const obs = new MutationObserver(() => {
        if (injectResizer()) {
          obs.disconnect();
        }
      });
      obs.observe(container, { childList: true, subtree: true });
      return () => obs.disconnect();
    }

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return;
      const delta = startX.current - e.clientX;
      const newWidth = Math.min(
        MAX_WIDTH,
        Math.max(MIN_WIDTH, startWidth.current + delta),
      );
      applyWidth(newWidth);
    };

    const onMouseUp = () => {
      if (!isDragging.current) return;
      isDragging.current = false;
      document.body.classList.remove("copilot-resizing");
      setWidth(currentWidth.current);
      if (resizerEl.current) {
        const handle = resizerEl.current.firstChild as HTMLElement;
        if (handle) handle.style.opacity = "0";
      }
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  return (
    <div ref={containerRef} className="contents">
      <CopilotSidebar {...props} />
    </div>
  );
}
