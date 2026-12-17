import { useRef, type RefObject } from 'react';
import type { LayoutChangeEvent, ScrollViewInstance } from 'react-native';

import { spacing } from '@/theme';

/**
 * Keeps the newest step in view: its top (the user's answer) goes to the top of the screen, so a long
 * result is read from its start. When the keyboard shrinks the view, it scrolls to the end, so the
 * amount field stays visible. Returns the layout handlers for the ScrollView in `scrollRef`.
 */
export function useScrollToCurrent(scrollRef: RefObject<ScrollViewInstance | null>) {
  const stepY = useRef(0);
  const contentHeight = useRef(0);
  const viewHeight = useRef(0);

  const scrollToStep = () => {
    const end = Math.max(0, contentHeight.current - viewHeight.current);
    scrollRef.current?.scrollTo({ y: Math.min(Math.max(0, stepY.current - spacing.md), end), animated: true });
  };

  return {
    /** On the newest step's container. */
    onStepLayout: (event: LayoutChangeEvent) => {
      stepY.current = event.nativeEvent.layout.y;
      scrollToStep();
    },
    /** On the ScrollView. */
    onContentSizeChange: (_width: number, height: number) => {
      contentHeight.current = height;
      scrollToStep();
    },
    /** On the ScrollView. */
    onLayout: (event: LayoutChangeEvent) => {
      const height = event.nativeEvent.layout.height;
      const shrank = viewHeight.current > 0 && height < viewHeight.current;
      viewHeight.current = height;
      if (shrank) scrollRef.current?.scrollToEnd({ animated: true });
    },
  };
}
