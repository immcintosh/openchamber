import React from 'react';
import { Icon } from '@/components/icon/Icon';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { collectSessionSubtreeIds, runSessionSubtreeAction } from '@/components/session/sidebar/sessions/sessionSubtreeActions';
import { useI18n } from '@/lib/i18n';
import { useGlobalSessionsStore } from '@/stores/useGlobalSessionsStore';
import { useSessionUIStore } from '@/sync/session-ui-store';

/**
 * Archive and delete buttons for the open session, in the VS Code chat header.
 *
 * Archive runs straight away because its toast offers Undo; delete is
 * permanent and asks first.
 */
export const VSCodeSessionActions: React.FC = () => {
  const { t } = useI18n();
  const currentSessionId = useSessionUIStore((state) => state.currentSessionId);
  const session = useGlobalSessionsStore((state) => (
    currentSessionId ? state.entityById.get(currentSessionId) ?? null : null
  ));
  const [deleteTargetId, setDeleteTargetId] = React.useState<string | null>(null);
  const [isPending, setIsPending] = React.useState(false);
  const pendingRef = React.useRef(false);

  if (!session) return null;

  const run = async (action: 'archive' | 'delete') => {
    if (pendingRef.current) return;
    pendingRef.current = true;
    setIsPending(true);
    try {
      const descendantIds = collectSessionSubtreeIds(session.id, [], action === 'delete');
      await runSessionSubtreeAction(action, session, descendantIds, useSessionUIStore.getState(), t);
    } finally {
      pendingRef.current = false;
      setIsPending(false);
    }
  };

  const archived = Boolean(session.time.archived);

  return (
    <>
      {!archived && (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => void run('archive')}
          disabled={isPending}
          aria-label={t('sessions.sidebar.bulkActions.archive')}
          title={t('sessions.sidebar.bulkActions.archive')}
        >
          <Icon name="inbox-archive" className="size-5" />
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setDeleteTargetId(session.id)}
        disabled={isPending}
        aria-label={t('sessions.sidebar.bulkActions.delete')}
        title={t('sessions.sidebar.bulkActions.delete')}
      >
        <Icon name="delete-bin" className="size-5" />
      </Button>
      <Dialog open={deleteTargetId === session.id} onOpenChange={(open) => setDeleteTargetId(open ? session.id : null)}>
        <DialogContent showCloseButton={false} className="max-w-sm gap-5">
          <DialogHeader>
            <DialogTitle>{t('sessions.sidebar.dialogs.deleteSession.title')}</DialogTitle>
            <DialogDescription>
              {t('sessions.sidebar.dialogs.deleteSession.single', { sessionTitle: session.title })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setDeleteTargetId(null)}>
              {t('sessions.sidebar.dialogs.cancel')}
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => {
                if (deleteTargetId !== session.id) return;
                setDeleteTargetId(null);
                void run('delete');
              }}
            >
              {t('sessions.sidebar.bulkActions.delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
