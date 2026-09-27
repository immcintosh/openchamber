import React from 'react';

export const useTodoPopover = () => {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const popoverRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!isExpanded) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (event.target instanceof Node && !popoverRef.current?.contains(event.target)) {
        setIsExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isExpanded]);
  return { popoverRef, isExpanded, toggleExpanded: () => setIsExpanded((prev) => !prev) };
};
