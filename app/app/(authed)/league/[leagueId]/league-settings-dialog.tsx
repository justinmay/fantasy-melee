"use client";

import { useState } from "react";
import { Settings } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateLeagueSettings } from "./actions";

type Props = {
  leagueId: string;
  benchSize: number;
  activePlayerLimit: number | null;
  onUpdate: (settings: { benchSize: number; activePlayerLimit: number | null }) => void;
};

export function LeagueSettingsDialog({ leagueId, benchSize, activePlayerLimit, onUpdate }: Props) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formBenchSize, setFormBenchSize] = useState(benchSize);
  const [formActiveLimit, setFormActiveLimit] = useState<string>(
    activePlayerLimit?.toString() ?? ""
  );
  const [unlimited, setUnlimited] = useState(activePlayerLimit === null);

  const handleSave = async () => {
    setSaving(true);
    const settings = {
      benchSize: formBenchSize,
      activePlayerLimit: unlimited ? null : parseInt(formActiveLimit, 10) || null,
    };

    const result = await updateLeagueSettings(leagueId, settings);
    setSaving(false);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("League settings updated");
      onUpdate(settings);
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Settings className="w-4 h-4 mr-2" />
          Settings
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>League Settings</DialogTitle>
          <DialogDescription>
            Configure roster limits for this league.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="benchSize">Bench Size</Label>
            <Input
              id="benchSize"
              type="number"
              min={0}
              value={formBenchSize}
              onChange={(e) => setFormBenchSize(parseInt(e.target.value, 10) || 0)}
            />
            <p className="text-xs text-muted-foreground">
              Maximum number of players each member can have on their bench.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="activeLimit">Active Roster Limit</Label>
            <div className="flex items-center gap-3">
              <Input
                id="activeLimit"
                type="number"
                min={1}
                value={formActiveLimit}
                onChange={(e) => {
                  setFormActiveLimit(e.target.value);
                  setUnlimited(false);
                }}
                disabled={unlimited}
                className="flex-1"
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={unlimited}
                  onChange={(e) => {
                    setUnlimited(e.target.checked);
                    if (e.target.checked) setFormActiveLimit("");
                  }}
                />
                Unlimited
              </label>
            </div>
            <p className="text-xs text-muted-foreground">
              Maximum number of players each member can have on their active roster.
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
