import React from 'react';
import { titlebarControlsWidthReaderRef } from './titlebarControlsWidth';
import { WindowsWindowControls } from '@/components/desktop/WindowsWindowControls';
import { useDesktopWindowControlsLayout } from '@/hooks/useDesktopWindowControlsLayout';
import { getInlineStartSide, useI18n } from '@/lib/i18n';

// external: https://www.electronjs.org/docs/latest/tutorial/custom-window-interactions No-drag regions must also cover the strip beneath overlay buttons.
export const SidebarTopBar: React.FC<{
  side: 'left' | 'right';
  isOpen: boolean;
  actionsSlotRef: React.Ref<HTMLDivElement>;
}> = ({ side, isOpen, actionsSlotRef }) => {
  const { direction } = useI18n();
  const { usesFramelessChrome, side: windowControlsSide } = useDesktopWindowControlsLayout();
  const ownsWindowEndEdge = side === 'right' && isOpen;
  const showWindowControls = ownsWindowEndEdge && usesFramelessChrome && windowControlsSide !== getInlineStartSide(direction);

  return (
    <div className="flex shrink-0 items-center" style={{ height: 'var(--oc-header-height, 3rem)' }}>
      {side === 'left' && (
        <>
          <div aria-hidden className="app-region-drag h-full shrink-0" style={{ width: 'var(--oc-titlebar-start-inset, 0.75rem)' }} />
          <div
            aria-hidden
            ref={titlebarControlsWidthReaderRef}
            className="app-region-no-drag h-full shrink-0"
            style={{ width: 'calc(var(--oc-titlebar-controls-width, 5.5rem) + 0.5rem)' }}
          />
        </>
      )}
      <div className="app-region-drag flex h-full min-w-0 flex-1 items-center justify-end">
        <div ref={actionsSlotRef} className="app-region-no-drag flex items-center" />
      </div>
      {showWindowControls ? (
        <WindowsWindowControls visible position={windowControlsSide} />
      ) : ownsWindowEndEdge ? (
        <div
          aria-hidden
          className="app-region-drag h-full shrink-0"
          style={{ width: direction === 'rtl' ? 'var(--oc-titlebar-end-inset, 0.75rem)' : 'var(--oc-wco-right-inset, 0px)' }}
        />
      ) : null}
    </div>
  );
};
