import React from 'react';

import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { SidebarPosition } from '@/stores/useUIStore';

const OPTIONS: SidebarPosition[] = ['left', 'right'];

/** A miniature window: the session list on one side, the chat on the other. */
const LayoutPreview: React.FC<{ position: SidebarPosition }> = ({ position }) => (
    <div
        aria-hidden
        className={cn(
            'flex h-20 w-full overflow-hidden rounded-md border border-border/60 bg-background',
            position === 'right' && 'flex-row-reverse',
        )}
    >
        <div
            className={cn(
                'flex w-[34%] shrink-0 flex-col gap-1.5 bg-sidebar p-2',
                position === 'right' ? 'border-s border-border/60' : 'border-e border-border/60',
            )}
        >
            {[78, 62, 70, 54].map((width, index) => (
                <span
                    key={index}
                    className={cn('h-1.5 rounded', index === 0 ? 'bg-primary/50' : 'bg-muted-foreground/30')}
                    style={{ width: `${width}%` }}
                />
            ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-between p-2">
            <div className="space-y-1.5">
                <span className="ms-auto block h-1.5 w-[45%] rounded bg-muted-foreground/40" />
                <span className="block h-1.5 w-[80%] rounded bg-muted-foreground/25" />
                <span className="block h-1.5 w-[65%] rounded bg-muted-foreground/25" />
            </div>
            <span className="block h-2.5 w-full rounded border border-border/70" />
        </div>
    </div>
);

type SidebarPositionPickerProps = {
    value: SidebarPosition;
    onChange: (value: SidebarPosition) => void;
};

export const SidebarPositionPicker: React.FC<SidebarPositionPickerProps> = ({ value, onChange }) => {
    const { t } = useI18n();
    return (
        <div
            role="radiogroup"
            aria-label={t('settings.openchamber.visual.section.sidebarPositionAria')}
            className="grid w-full max-w-[26rem] grid-cols-2 gap-3"
        >
            {OPTIONS.map((option) => {
                const selected = value === option;
                const label = option === 'left'
                    ? t('settings.openchamber.visual.option.sidebarPosition.left.label')
                    : t('settings.openchamber.visual.option.sidebarPosition.right.label');
                return (
                    <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => onChange(option)}
                        className={cn(
                            'flex flex-col items-start gap-2 rounded-lg border p-3 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            selected
                                ? 'border-border bg-interactive-selection text-interactive-selection-foreground'
                                : 'border-border hover:border-border/80 hover:bg-interactive-hover',
                        )}
                    >
                        <span className={cn('typography-ui-label', selected ? 'text-inherit' : 'text-muted-foreground')}>
                            {label}
                        </span>
                        <LayoutPreview position={option} />
                    </button>
                );
            })}
        </div>
    );
};
