import type { NotizErstellen } from '@/types/app';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Pencil } from 'lucide-react';

interface NotizErstellenViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: NotizErstellen | null;
  onEdit: (record: NotizErstellen) => void;
}

export function NotizErstellenViewDialog({ open, onClose, record, onEdit }: NotizErstellenViewDialogProps) {
  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>View Notiz erstellen</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <Pencil className="h-3.5 w-3.5 mr-1.5" />
            Edit
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Titel</Label>
            <p className="text-sm">{record.fields.neuer_titel ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Notizinhalt</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.neuer_inhalt ?? '—'}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}