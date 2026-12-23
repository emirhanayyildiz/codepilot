import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

type Props = { open: boolean; onOpenChange: (open: boolean) => void; language: string; code: string; defaultTitle?: string };
export function PublishDialog({ open, onOpenChange }: Props) {
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Yeni kod yükleme kapalı</DialogTitle>
        <DialogDescription>Mevcut paylaşım linkleri çalışmaya devam eder. Projeni dosya veya ZIP olarak indirebilirsin.</DialogDescription>
      </DialogHeader>
      <Button variant="outline" onClick={() => onOpenChange(false)}>Kapat</Button>
    </DialogContent>
  </Dialog>;
}