"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

interface PanelProps {
  children: React.ReactNode;
  minPercent?: number;
}

interface SplitterProps {
  children: React.ReactNode;
  direction: "horizontal" | "vertical";
  /** Initial size of the first panel as a percentage (0-100). Defaults to 55. */
  defaultSplit?: number;
}

function Panel({ children }: PanelProps) {
  return <>{children}</>;
}

export function Splitter({ children, direction, defaultSplit = 55 }: SplitterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    dragging: boolean;
    startPos: number;
    startSplit: number;
  }>({ dragging: false, startPos: 0, startSplit: 0 });

  const [split, setSplit] = useState(defaultSplit);
  const [isDragging, setIsDragging] = useState(false);

  const panels = React.Children.toArray(children).filter(
    (child) => React.isValidElement(child) && child.type === Panel,
  ) as React.ReactElement<PanelProps>[];

  const isVertical = direction === "vertical";
  const minFirst = panels[0]?.props.minPercent ?? 15;
  const minSecond = panels[1]?.props.minPercent ?? 15;

  const clampSplit = useCallback(
    (value: number) => Math.min(Math.max(value, minFirst), 100 - minSecond),
    [minFirst, minSecond],
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      if (!containerRef.current) return;
      dragStateRef.current = {
        dragging: true,
        startPos: isVertical ? e.clientY : e.clientX,
        startSplit: split,
      };
      setIsDragging(true);
    },
    [isVertical, split],
  );

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const container = containerRef.current;
      if (!container || !dragStateRef.current.dragging) return;

      const rect = container.getBoundingClientRect();
      const containerSize = isVertical ? rect.height : rect.width;
      if (containerSize === 0) return;

      const currentPos = isVertical ? e.clientY : e.clientX;
      const originPos = isVertical ? rect.top : rect.left;
      const newSplit = ((currentPos - originPos) / containerSize) * 100;

      setSplit((prev) => {
        const clamped = clampSplit(newSplit);
        return clamped !== prev ? clamped : prev;
      });
    };

    const handleMouseUp = () => {
      dragStateRef.current.dragging = false;
      setIsDragging(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, isVertical, clampSplit]);

  // All hooks are above this point — safe to return early now
  if (panels.length !== 2) {
    return <>{children}</>;
  }

  const dividerClass = isVertical
    ? `h-1.5 w-full cursor-row-resize shrink-0 ${isDragging ? "bg-primary/40" : "bg-border hover:bg-primary/30"}`
    : `w-1.5 h-full cursor-col-resize shrink-0 ${isDragging ? "bg-primary/40" : "bg-border hover:bg-primary/30"}`;

  return (
    <div
      ref={containerRef}
      className="flex h-full w-full overflow-hidden"
      style={{ flexDirection: isVertical ? "column" : "row" }}
    >
      <div
        className="overflow-hidden"
        style={{ [isVertical ? "height" : "width"]: `${split}%`, flexShrink: 0 }}
      >
        {panels[0].props.children}
      </div>

      <div
        className={`${dividerClass} transition-colors duration-100 select-none`}
        onMouseDown={handleMouseDown}
      />

      <div
        className="overflow-hidden"
        style={{ [isVertical ? "height" : "width"]: `${100 - split}%`, flexShrink: 0 }}
      >
        {panels[1].props.children}
      </div>
    </div>
  );
}

Splitter.Panel = Panel;
