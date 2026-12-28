import React, { useRef, useState } from 'react';

export interface PanEvent {
  changeX: number;
  changeY: number;
  translationX: number;
  translationY: number;
  velocityX: number;
  velocityY: number;
}

class PanGestureBuilder {
  _onBegin?: () => void;
  _onChange?: (e: PanEvent) => void;
  _onEnd?: (e: PanEvent) => void;

  onBegin(cb: () => void) {
    this._onBegin = cb;
    return this;
  }
  onChange(cb: (e: PanEvent) => void) {
    this._onChange = cb;
    return this;
  }
  onEnd(cb: (e: PanEvent) => void) {
    this._onEnd = cb;
    return this;
  }
}

export const Gesture = {
  Pan: () => new PanGestureBuilder(),
};

/**
 * Interactive Web Pointer Shim for GestureDetector
 * Lets Storybook users drag DismissibleSheet downward with a mouse/touchpad!
 */
export function GestureDetector({
  gesture,
  children,
}: {
  gesture: PanGestureBuilder;
  children: React.ReactNode;
}) {
  const startRef = useRef<{ x: number; y: number; lastX: number; lastY: number; t: number } | null>(null);
  const [dragY, setDragY] = useState(0);

  return (
    <div
      style={{
        touchAction: 'none',
        cursor: 'grab',
        transform: `translateY(${Math.max(0, dragY)}px)`,
        transition: startRef.current ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      onPointerDown={(e) => {
        (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
        startRef.current = { x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, t: Date.now() };
        gesture._onBegin?.();
      }}
      onPointerMove={(e) => {
        if (!startRef.current) return;
        const dx = e.clientX - startRef.current.lastX;
        const dy = e.clientY - startRef.current.lastY;
        const tx = e.clientX - startRef.current.x;
        const ty = e.clientY - startRef.current.y;
        startRef.current.lastX = e.clientX;
        startRef.current.lastY = e.clientY;
        setDragY(Math.max(0, ty));
        gesture._onChange?.({
          changeX: dx,
          changeY: dy,
          translationX: tx,
          translationY: ty,
          velocityX: 0,
          velocityY: 0,
        });
      }}
      onPointerUp={(e) => {
        if (!startRef.current) return;
        const dt = Math.max(1, Date.now() - startRef.current.t) / 1000;
        const tx = e.clientX - startRef.current.x;
        const ty = e.clientY - startRef.current.y;
        startRef.current = null;
        setDragY(0);
        gesture._onEnd?.({
          changeX: 0,
          changeY: 0,
          translationX: tx,
          translationY: ty,
          velocityX: tx / dt,
          velocityY: ty / dt,
        });
      }}
    >
      {children}
    </div>
  );
}
