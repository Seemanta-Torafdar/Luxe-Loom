import { useState } from 'react';
import { Bell, CheckCheck, Save, Settings } from 'lucide-react';
import { BRAND } from '@/constants/brand';
import { useStore, useToast } from '@/hooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/utils/cn';

export function AdminNotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useStore();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
            Operations Feed
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">Notifications</h1>
        </div>
        <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
          <CheckCheck className="h-4 w-4" />
          <span>Mark All Read</span>
        </Button>
      </div>

      <div className="space-y-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => markNotificationRead(n.id)}
            className={cn(
              'cursor-pointer rounded-2xl border p-4 flex items-start gap-3 transition-colors',
              n.read ? 'border-borderGray bg-white opacity-75' : 'border-emeraldBrand/30 bg-ivory'
            )}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emeraldBrand/10 text-emeraldBrand">
              <Bell className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <div className="flex justify-between gap-2">
                <p className="font-bold text-forest text-sm">{n.title}</p>
                <span className="text-xs text-charcoal/50">{n.time}</span>
              </div>
              <p className="text-xs text-charcoal/75 mt-1">{n.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  const { showToast } = useToast();
  const [storeName, setStoreName] = useState(BRAND.name);
  const [supportEmail, setSupportEmail] = useState(BRAND.email);
  const [qcAutoPhoto, setQcAutoPhoto] = useState(true);
  const [codEnabled, setCodEnabled] = useState(true);

  const handleSave = (e) => {
    e.preventDefault();
    showToast({
      title: 'Platform Settings Saved',
      description: 'Storefront configuration updated in browser session.',
      type: 'success',
    });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-emeraldBrand">
          Platform Configuration
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-forest">Admin Settings</h1>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-borderGray bg-white p-6 shadow-card space-y-5"
      >
        <div className="flex items-center gap-2 border-b border-borderGray pb-3">
          <Settings className="h-5 w-5 text-emeraldBrand" />
          <h2 className="text-base font-bold text-forest">General Storefront & Logistics</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Platform Name</Label>
            <Input value={storeName} onChange={(e) => setStoreName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Concierge Email</Label>
            <Input value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} />
          </div>
        </div>

        <div className="space-y-3 border-t border-borderGray pt-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-forest">Guangzhou Warehouse QC Photo Alerts</p>
              <p className="text-xs text-charcoal/60">Notify buyers automatically upon Stage 4 completion</p>
            </div>
            <Switch checked={qcAutoPhoto} onCheckedChange={setQcAutoPhoto} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-forest">Dhaka Cash on Delivery (COD)</p>
              <p className="text-xs text-charcoal/60">Allow COD payment option at checkout</p>
            </div>
            <Switch checked={codEnabled} onCheckedChange={setCodEnabled} />
          </div>
        </div>

        <Button type="submit">
          <Save className="h-4 w-4" />
          <span>Save Settings</span>
        </Button>
      </form>
    </div>
  );
}
