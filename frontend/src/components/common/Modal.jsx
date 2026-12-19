import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function Modal({ open, onOpenChange, title, description, children, className }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={className}>
        <DialogHeader className={!title && !description ? 'sr-only' : undefined}>
          <DialogTitle className={!title ? 'sr-only' : undefined}>
            {title || 'Dialog'}
          </DialogTitle>
          <DialogDescription className={!description ? 'sr-only' : undefined}>
            {description || title || 'Modal dialog'}
          </DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
