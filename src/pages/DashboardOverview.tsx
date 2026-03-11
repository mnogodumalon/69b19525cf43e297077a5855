import { useState, useMemo, useCallback } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import type { Notizen } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { NotizenDialog } from '@/components/dialogs/NotizenDialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { formatDate } from '@/lib/formatters';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, Plus, Search, Pencil, Trash2, StickyNote, Clock } from 'lucide-react';
import { format, parseISO, isToday, isYesterday, isThisWeek } from 'date-fns';

export default function DashboardOverview() {
  const { notizen, loading, error, fetchAll } = useDashboardData();

  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<Notizen | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Notizen | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    if (!s) return notizen;
    return notizen.filter(n =>
      (n.fields.titel ?? '').toLowerCase().includes(s) ||
      (n.fields.inhalt ?? '').toLowerCase().includes(s)
    );
  }, [notizen, search]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const da = a.fields.erstellt_am ?? a.createdat ?? '';
      const db = b.fields.erstellt_am ?? b.createdat ?? '';
      return db.localeCompare(da);
    });
  }, [filtered]);

  const grouped = useMemo(() => {
    const groups: { label: string; notes: Notizen[] }[] = [];
    const today: Notizen[] = [];
    const yesterday: Notizen[] = [];
    const thisWeek: Notizen[] = [];
    const older: Notizen[] = [];

    for (const note of sorted) {
      const dateStr = note.fields.erstellt_am ?? note.createdat ?? '';
      try {
        const d = parseISO(dateStr);
        if (isToday(d)) today.push(note);
        else if (isYesterday(d)) yesterday.push(note);
        else if (isThisWeek(d)) thisWeek.push(note);
        else older.push(note);
      } catch {
        older.push(note);
      }
    }

    if (today.length) groups.push({ label: 'Heute', notes: today });
    if (yesterday.length) groups.push({ label: 'Gestern', notes: yesterday });
    if (thisWeek.length) groups.push({ label: 'Diese Woche', notes: thisWeek });
    if (older.length) groups.push({ label: 'Älter', notes: older });

    return groups;
  }, [sorted]);

  const handleCreate = useCallback(async (fields: Notizen['fields']) => {
    await LivingAppsService.createNotizenEntry(fields);
    fetchAll();
  }, [fetchAll]);

  const handleEdit = useCallback(async (fields: Notizen['fields']) => {
    if (!editRecord) return;
    await LivingAppsService.updateNotizenEntry(editRecord.record_id, fields);
    fetchAll();
    setEditRecord(null);
  }, [editRecord, fetchAll]);

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return;
    await LivingAppsService.deleteNotizenEntry(deleteTarget.record_id);
    fetchAll();
    setDeleteTarget(null);
  }, [deleteTarget, fetchAll]);

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  const total = notizen.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Meine Notizen</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {total === 0 ? 'Noch keine Notizen' : `${total} ${total === 1 ? 'Notiz' : 'Notizen'}`}
          </p>
        </div>
        <Button
          onClick={() => { setEditRecord(null); setDialogOpen(true); }}
          className="gap-2"
        >
          <Plus size={16} />
          Neue Notiz
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Notizen durchsuchen..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Empty state */}
      {sorted.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center">
            <StickyNote size={28} className="text-primary" />
          </div>
          <div className="text-center">
            <h3 className="font-semibold text-foreground mb-1">
              {search ? 'Keine Ergebnisse' : 'Noch keine Notizen'}
            </h3>
            <p className="text-sm text-muted-foreground max-w-xs">
              {search
                ? `Keine Notiz enthält "${search}"`
                : 'Erstelle deine erste Notiz mit dem Button oben.'}
            </p>
          </div>
          {!search && (
            <Button onClick={() => { setEditRecord(null); setDialogOpen(true); }} variant="outline">
              <Plus size={16} className="mr-2" />
              Erste Notiz erstellen
            </Button>
          )}
        </div>
      )}

      {/* Note groups */}
      {grouped.map(group => (
        <div key={group.label} className="space-y-3">
          <div className="flex items-center gap-2">
            <Clock size={13} className="text-muted-foreground" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {group.label}
            </span>
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">{group.notes.length}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {group.notes.map(note => (
              <NoteCard
                key={note.record_id}
                note={note}
                expanded={expandedId === note.record_id}
                onToggleExpand={() =>
                  setExpandedId(prev => prev === note.record_id ? null : note.record_id)
                }
                onEdit={() => { setEditRecord(note); setDialogOpen(true); }}
                onDelete={() => setDeleteTarget(note)}
              />
            ))}
          </div>
        </div>
      ))}

      {/* Create/Edit Dialog */}
      <NotizenDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditRecord(null); }}
        onSubmit={editRecord ? handleEdit : handleCreate}
        defaultValues={editRecord?.fields}
        enablePhotoScan={AI_PHOTO_SCAN['Notizen']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Notizen']}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Notiz löschen"
        description={`"${deleteTarget?.fields.titel ?? 'Diese Notiz'}" wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.`}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function NoteCard({
  note,
  expanded,
  onToggleExpand,
  onEdit,
  onDelete,
}: {
  note: Notizen;
  expanded: boolean;
  onToggleExpand: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const title = note.fields.titel ?? 'Ohne Titel';
  const content = note.fields.inhalt ?? '';
  const dateStr = note.fields.erstellt_am ?? note.createdat ?? '';

  let formattedDate = '';
  try {
    if (dateStr) {
      const d = parseISO(dateStr);
      if (isToday(d)) formattedDate = `Heute, ${format(d, 'HH:mm')}`;
      else if (isYesterday(d)) formattedDate = `Gestern, ${format(d, 'HH:mm')}`;
      else formattedDate = format(d, 'dd.MM.yyyy');
    }
  } catch {
    formattedDate = formatDate(dateStr);
  }

  const preview = content.length > 120 ? content.slice(0, 120) + '…' : content;
  const hasMore = content.length > 120;

  // Color accent by title hash for visual variety
  const colors = [
    'border-l-indigo-400',
    'border-l-violet-400',
    'border-l-sky-400',
    'border-l-emerald-400',
    'border-l-amber-400',
    'border-l-rose-400',
  ];
  const colorIdx = title.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length;
  const accentColor = colors[colorIdx];

  return (
    <div
      className={`group relative bg-card rounded-2xl border border-border border-l-4 ${accentColor} p-4 flex flex-col gap-3 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer`}
      onClick={onToggleExpand}
    >
      {/* Actions */}
      <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          className="p-1.5 rounded-lg bg-background/80 hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
          onClick={e => { e.stopPropagation(); onEdit(); }}
          title="Bearbeiten"
        >
          <Pencil size={13} />
        </button>
        <button
          className="p-1.5 rounded-lg bg-background/80 hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
          onClick={e => { e.stopPropagation(); onDelete(); }}
          title="Löschen"
        >
          <Trash2 size={13} />
        </button>
      </div>

      {/* Title */}
      <div className="pr-14">
        <h3 className="font-semibold text-sm text-foreground leading-snug line-clamp-2">{title}</h3>
      </div>

      {/* Content */}
      {content && (
        <p className={`text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap ${expanded ? '' : 'line-clamp-4'}`}>
          {expanded ? content : preview}
        </p>
      )}
      {!content && (
        <p className="text-xs text-muted-foreground/50 italic">Kein Inhalt</p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto pt-1 border-t border-border/60">
        <span className="text-[11px] text-muted-foreground">{formattedDate}</span>
        {hasMore && (
          <span className="text-[11px] text-primary font-medium">
            {expanded ? 'Weniger' : 'Mehr'}
          </span>
        )}
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-9 w-32" />
      </div>
      <Skeleton className="h-10 w-64" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-44 rounded-2xl" />)}
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <AlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{error.message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>Erneut versuchen</Button>
    </div>
  );
}
