import React from 'react';

import { useUIStore } from '@/stores/useUIStore';
import { selectSessionTodosOn, useSessionTodosStore } from '@/stores/useSessionTodosStore';
import { useSessionTodos, type SessionTodosState } from '@/lib/opencode/todos';
import {
  areAllWorkStatusSectionsHidden,
  isWorkStatusSectionVisible,
  resolveWorkStatusSectionOrder,
  type WorkStatusPanelSectionId,
} from './sections';
import { useUnavailableWorkStatusSections } from './useUnavailableWorkStatusSections';
import { useWorkStatusExtensionSections, type WorkStatusExtensionSections } from './useWorkStatusExtensionSections';

export const useWorkStatusHiddenSections = () => {
  const isMobile = useUIStore((state) => state.isMobile);
  const hidden = useUIStore((state) => (isMobile ? state.mobileWorkStatusHiddenSections : state.workStatusHiddenSections));
  const setSectionVisible = useUIStore((state) => (isMobile ? state.setMobileWorkStatusSectionVisible : state.setWorkStatusSectionVisible));
  const setHiddenSections = useUIStore((state) => (isMobile ? state.setMobileWorkStatusHiddenSections : state.setWorkStatusHiddenSections));
  return { hidden, setSectionVisible, setHiddenSections };
};

export type WorkStatusSectionLayout = {
  extensionSections: WorkStatusExtensionSections;
  sectionOrder: WorkStatusPanelSectionId[];
  hiddenSections: readonly string[];
  allSectionsHidden: boolean;
  pluginTasks: SessionTodosState;
};

export const useWorkStatusSectionLayout = (sessionId: string | null, directory: string | null, visible: boolean, sectionsDialogOpen: boolean): WorkStatusSectionLayout => {
  const { hidden } = useWorkStatusHiddenSections();
  const storedOrder = useUIStore((state) => state.workStatusSectionOrder);
  const extensionSections = useWorkStatusExtensionSections();
  const nativeTasks = useSessionTodosStore(selectSessionTodosOn(sessionId));
  const loadTasks = sectionsDialogOpen || (visible && isWorkStatusSectionVisible(hidden, 'tasks'));
  const pluginTasks = useSessionTodos(loadTasks && !nativeTasks ? sessionId : null, directory);
  const unavailableSections = useUnavailableWorkStatusSections(pluginTasks.kind === 'ready');
  const sectionOrder = React.useMemo(
    () => resolveWorkStatusSectionOrder(storedOrder, extensionSections.ids, unavailableSections),
    [extensionSections.ids, storedOrder, unavailableSections],
  );
  return {
    extensionSections,
    sectionOrder,
    hiddenSections: hidden,
    pluginTasks,
    allSectionsHidden: areAllWorkStatusSectionsHidden(hidden, extensionSections.ids, unavailableSections),
  };
};
