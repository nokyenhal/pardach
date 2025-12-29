import { useCallback, useRef, useState, TouchEvent, MouseEvent } from 'react';

interface UseLongPressOptions {
  onLongPress: (event: TouchEvent | MouseEvent, context?: any) => void;
  onClick?: (event: TouchEvent | MouseEvent) => void;
  delay?: number;
  threshold?: number;
}

export const useLongPress = (
  onLongPress: (context?: any) => void,
  delay: number = 500
) => {
  const [longPressTriggered, setLongPressTriggered] = useState(false);
  const timeout = useRef<NodeJS.Timeout>();
  const target = useRef<EventTarget>();

  const start = useCallback(
    (event: TouchEvent | MouseEvent, context?: any) => {
      if (event.type === 'touchstart') {
        target.current = (event as TouchEvent).touches[0].target;
      } else {
        target.current = (event as MouseEvent).target;
      }

      timeout.current = setTimeout(() => {
        onLongPress(context);
        setLongPressTriggered(true);
      }, delay);
    },
    [onLongPress, delay]
  );

  const clear = useCallback(
    (event: TouchEvent | MouseEvent, shouldTriggerClick: boolean = true) => {
      timeout.current && clearTimeout(timeout.current);
      if (shouldTriggerClick && !longPressTriggered) {
        // Handle click if long press wasn't triggered
      }
      setLongPressTriggered(false);
    },
    [longPressTriggered]
  );

  return {
    onMouseDown: (e: MouseEvent) => start(e),
    onTouchStart: (e: TouchEvent, context?: any) => start(e, context),
    onMouseUp: (e: MouseEvent) => clear(e),
    onMouseLeave: (e: MouseEvent) => clear(e, false),
    onTouchEnd: (e: TouchEvent) => clear(e),
  };
};

// Simplified version for direct use
export const useLongPressSimple = (
  callback: (context?: any) => void,
  delay: number = 500
) => {
  const timeoutRef = useRef<NodeJS.Timeout>();

  const onTouchStart = (context?: any) => {
    timeoutRef.current = setTimeout(() => {
      callback(context);
    }, delay);
  };

  const onTouchEnd = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };

  return {
    onTouchStart: () => onTouchStart(),
    onTouchEnd,
  };
};

