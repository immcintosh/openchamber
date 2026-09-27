import React from "react";
import { cn } from "@/lib/utils";
import { useSessionTodos, type SessionTodo } from "@/lib/opencode/todos";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Icon } from "@/components/icon/Icon";
import { useI18n } from "@/lib/i18n";
import { useTodoPopover } from '@/hooks/useTodoPopover';
import type { I18nKey } from "@/lib/i18n/messages/en";

type TodoItem = SessionTodo;

const COMPOSER_STATUS_BAR_CONTAINER_STYLE = { containerType: "inline-size" as const, containerName: "composer-status-bar" };

const statusConfig = {
  in_progress: { textClassName: "text-foreground" },
  pending: { textClassName: "text-foreground" },
  completed: { textClassName: "text-muted-foreground line-through" },
  cancelled: { textClassName: "text-muted-foreground line-through" },
};

const priorityClassName = {
  high: "text-[var(--status-warning)]",
  medium: "text-muted-foreground",
  low: "text-muted-foreground/70",
};

const priorityIcon = {
  high: <Icon name="arrow-up" className="h-3.5 w-3.5" aria-hidden="true" />,
  medium: <Icon name="arrow-up-s" className="h-3.5 w-3.5" aria-hidden="true" />,
  low: <Icon name="arrow-down-s" className="h-3.5 w-3.5" aria-hidden="true" />,
};

const statusLabelKey = {
  in_progress: "chat.statusRow.todo.status.inProgress",
  pending: "chat.statusRow.todo.status.pending",
  completed: "chat.statusRow.todo.status.completed",
  cancelled: "chat.statusRow.todo.status.cancelled",
} as const satisfies Record<SessionTodo["status"], I18nKey>;

const priorityLabelKey = {
  high: "chat.statusRow.todo.priority.high",
  medium: "chat.statusRow.todo.priority.medium",
  low: "chat.statusRow.todo.priority.low",
} as const satisfies Record<NonNullable<SessionTodo["priority"]>, I18nKey>;

const knownStatus = (status: SessionTodo["status"]) => status;
const knownPriority = (priority: SessionTodo["priority"]) => priority ?? "medium";

const TodoItemRow: React.FC<{ todo: TodoItem }> = ({ todo }) => {
  const { t } = useI18n();
  const config = statusConfig[knownStatus(todo.status)] || statusConfig.pending;
  const statusKey = statusLabelKey[knownStatus(todo.status)];
  const priorityKey = priorityLabelKey[knownPriority(todo.priority)];

  const statusIcon =
    todo.status === "in_progress" ? (
      <Icon name="checkbox-blank-circle-fill" className="h-3.5 w-3.5 text-[var(--status-info)]" aria-hidden="true" />
    ) : todo.status === "completed" ? (
      <Icon name="checkbox-circle" className="h-3.5 w-3.5 text-[var(--status-success)]" aria-hidden="true" />
    ) : (
      <Icon name="time" className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
    );

  return (
    <div className="flex items-center min-w-0 py-0.5 gap-2">
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="flex-shrink-0">{statusIcon}</span>
        </TooltipTrigger>
        <TooltipContent side="left" sideOffset={6}>
          {t(statusKey)}
        </TooltipContent>
      </Tooltip>
      <span className={cn("flex-1 typography-ui-label", config.textClassName)}>
        {todo.content}
      </span>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className={cn(
              "typography-meta flex items-center justify-center flex-shrink-0 leading-none",
              priorityClassName[knownPriority(todo.priority)] ?? priorityClassName.medium,
            )}
          >
            {priorityIcon[knownPriority(todo.priority)] ?? priorityIcon.medium}
          </span>
        </TooltipTrigger>
        <TooltipContent side="right" sideOffset={6}>
          {t(priorityKey)}
        </TooltipContent>
      </Tooltip>
    </div>
  );
};

const EMPTY_TODOS: readonly TodoItem[] = [];

interface ComposerStatusBarProps {
  sessionId: string | null;
  directory: string | null;
}

export const ComposerStatusBar: React.FC<ComposerStatusBarProps> = ({ sessionId, directory }) => {
  const { t } = useI18n();
  const { popoverRef, isExpanded, toggleExpanded } = useTodoPopover();
  const todosState = useSessionTodos(sessionId, directory);
  const todos: readonly TodoItem[] = todosState.kind === "ready" ? todosState.todos : EMPTY_TODOS;

  const visibleTodos = React.useMemo(() => {
    return todos.filter((todo) => todo.status !== "cancelled");
  }, [todos]);

  const progress = React.useMemo(() => {
    const total = todos.filter((todo) => todo.status !== "cancelled").length;
    const completed = todos.filter((todo) => todo.status === "completed").length;
    return { completed, total };
  }, [todos]);

  const statusSummary = React.useMemo(() => {
    const active = visibleTodos.filter((todo) => todo.status === "in_progress").length;
    const left = visibleTodos.filter((todo) => todo.status === "in_progress" || todo.status === "pending").length;
    return { active, left };
  }, [visibleTodos]);

  const hasTodoContent = statusSummary.left > 0;
  const todoSummaryLabel = t('chat.statusRow.summary.activeLeft', {
    active: statusSummary.active,
    left: statusSummary.left,
  });

  const todoTrigger = hasTodoContent ? (
    <button
      type="button"
      onClick={toggleExpanded}
      className="flex items-center gap-1 flex-shrink-0 text-muted-foreground"
      aria-label={todoSummaryLabel}
      aria-expanded={isExpanded}
      title={todoSummaryLabel}
    >
      <span className="typography-ui-label">{t('chat.statusRow.tasksTitle')}</span>
      <span className="typography-meta flex items-center gap-1 tabular-nums" aria-hidden="true">
        <span className="flex items-center gap-0.5">
          <Icon name="checkbox-blank-circle-fill" className="h-3.5 w-3.5 text-[var(--status-info)]" />
          {statusSummary.active}
        </span>
        <span>·</span>
        <span className="flex items-center gap-0.5">
          <Icon name="time" className="h-3.5 w-3.5" />
          {statusSummary.left}
        </span>
      </span>
      {isExpanded ? (
        <Icon name="arrow-up-s" className="h-3.5 w-3.5" />
      ) : (
        <Icon name="arrow-down-s" className="h-3.5 w-3.5" />
      )}
    </button>
  ) : null;

  if (!hasTodoContent) {
    return null;
  }

  return (
    <div className="mb-2" style={COMPOSER_STATUS_BAR_CONTAINER_STYLE}>
      <div className="flex items-center justify-end gap-2 h-8">
        <div className="relative flex items-center gap-2 flex-shrink-0" ref={popoverRef}>
          {todoTrigger}

          {isExpanded && hasTodoContent && (
            <div
              style={{
                maxWidth: "min(28rem, calc(100cqw - 4ch))",
                backgroundColor: "var(--surface-elevated)",
                color: "var(--surface-elevated-foreground)",
              }}
              className={cn(
                "absolute inset-e-0 bottom-full mb-1 z-50",
                "w-max min-w-[200px] rounded-xl p-1",
                "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.8),inset_0_0_0_1px_rgba(0,0,0,0.04),0_0_0_1px_rgba(0,0,0,0.10),0_1px_2px_-0.5px_rgba(0,0,0,0.08),0_4px_8px_-2px_rgba(0,0,0,0.08),0_12px_20px_-4px_rgba(0,0,0,0.08)]",
                "dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12),inset_0_0_0_1px_rgba(255,255,255,0.08),0_0_0_1px_rgba(0,0,0,0.36),0_1px_1px_-0.5px_rgba(0,0,0,0.22),0_3px_3px_-1.5px_rgba(0,0,0,0.20),0_6px_6px_-3px_rgba(0,0,0,0.16)]",
                "animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-2",
                "duration-150",
              )}
            >
              <div className="flex items-center gap-1.5 px-2 py-1 typography-ui-label font-medium text-muted-foreground">
                <span>{t('chat.statusRow.tasksTitle')}</span>
                <span className="typography-meta tabular-nums">
                  {progress.completed}/{progress.total}
                </span>
              </div>

              <div className="px-1 max-h-[200px] overflow-y-auto">
                {visibleTodos.map((todo) => (
                  <TodoItemRow key={todo.id} todo={todo} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
