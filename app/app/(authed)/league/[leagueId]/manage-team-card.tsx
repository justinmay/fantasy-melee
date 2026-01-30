"use client";

import { useState, useEffect } from "react";
import { Search, UserPlus, UserMinus, Play, Pause, Users } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getUserRoster, searchFreeAgents, draftPlayer, dropPlayer, setPlayerStatus } from "./team-actions";

type RosterPlayer = {
  id: string;
  playerId: string;
  tag: string;
  status: "ACTIVE" | "BENCH";
  lastKnownRank: number | null;
  mains: string[];
};

type FreeAgent = {
  id: string;
  tag: string;
  lastKnownRank: number | null;
  mains: string[];
};

type ManageTeamCardProps = {
  leagueId: string;
  benchSize: number;
  activePlayerLimit: number | null;
};

export function ManageTeamCard({ leagueId, benchSize, activePlayerLimit }: ManageTeamCardProps) {
  const [roster, setRoster] = useState<RosterPlayer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const activePlayers = roster.filter((p) => p.status === "ACTIVE");
  const benchPlayers = roster.filter((p) => p.status === "BENCH");

  async function loadRoster() {
    const result = await getUserRoster(leagueId);
    if (result.roster) {
      setRoster(result.roster);
    }
    setIsLoading(false);
  }

  useEffect(() => {
    loadRoster();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leagueId]);

  async function handleDraft(playerId: string) {
    const result = await draftPlayer(leagueId, playerId);
    if (result.error) {
      toast.error(result.error);
      return false;
    } else {
      toast.success("Player drafted!");
      loadRoster();
      return true;
    }
  }

  async function handleDrop(rosterPlayerId: string) {
    const result = await dropPlayer(leagueId, rosterPlayerId);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Player dropped");
      loadRoster();
    }
  }

  async function handleSetStatus(rosterPlayerId: string, status: "ACTIVE" | "BENCH") {
    const result = await setPlayerStatus(leagueId, rosterPlayerId, status);
    if (result.error) {
      toast.error(result.error);
    } else {
      setRoster(roster.map((p) => (p.id === rosterPlayerId ? { ...p, status } : p)));
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            My Team
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Loading...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5" />
          My Team
        </CardTitle>
        <CardDescription>
          Active: {activePlayers.length}/{activePlayerLimit ?? "∞"} | Bench: {benchPlayers.length}/{benchSize}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Active Players */}
        {activePlayers.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-green-500 mb-2 flex items-center gap-1">
              <Play className="w-4 h-4" /> Active
            </h4>
            <div className="space-y-2">
              {activePlayers.map((player) => (
                <PlayerRow
                  key={player.id}
                  player={player}
                  onDrop={() => handleDrop(player.id)}
                  onToggleStatus={() => handleSetStatus(player.id, "BENCH")}
                  statusAction="bench"
                />
              ))}
            </div>
          </div>
        )}

        {/* Bench Players */}
        {benchPlayers.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-amber-500 mb-2 flex items-center gap-1">
              <Pause className="w-4 h-4" /> Bench
            </h4>
            <div className="space-y-2">
              {benchPlayers.map((player) => (
                <PlayerRow
                  key={player.id}
                  player={player}
                  onDrop={() => handleDrop(player.id)}
                  onToggleStatus={() => handleSetStatus(player.id, "ACTIVE")}
                  statusAction="activate"
                  canActivate={activePlayerLimit === null || activePlayers.length < activePlayerLimit}
                />
              ))}
            </div>
          </div>
        )}

        {roster.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">
            No players on your team yet. Draft some free agents!
          </p>
        )}

        <DraftFreeAgentDialog
          leagueId={leagueId}
          onDraft={handleDraft}
        />
      </CardContent>
    </Card>
  );
}

function PlayerRow({
  player,
  onDrop,
  onToggleStatus,
  statusAction,
  canActivate = true,
}: {
  player: RosterPlayer;
  onDrop: () => void;
  onToggleStatus: () => void;
  statusAction: "activate" | "bench";
  canActivate?: boolean;
}) {
  const [dropDialogOpen, setDropDialogOpen] = useState(false);

  return (
    <div className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
      <div>
        <div className="font-medium text-sm">
          {player.tag}
          {player.lastKnownRank && (
            <span className="ml-2 text-xs text-muted-foreground">#{player.lastKnownRank}</span>
          )}
        </div>
        {player.mains.length > 0 && (
          <div className="text-xs text-muted-foreground">{player.mains.join(", ")}</div>
        )}
      </div>
      <div className="flex gap-1">
        <Button
          size="sm"
          variant="ghost"
          onClick={onToggleStatus}
          disabled={statusAction === "activate" && !canActivate}
          title={statusAction === "activate" ? "Set Active" : "Move to Bench"}
        >
          {statusAction === "activate" ? (
            <Play className="w-4 h-4 text-green-500" />
          ) : (
            <Pause className="w-4 h-4 text-amber-500" />
          )}
        </Button>
        <Dialog open={dropDialogOpen} onOpenChange={setDropDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="ghost" title="Drop Player">
              <UserMinus className="w-4 h-4 text-red-500" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Drop {player.tag}?</DialogTitle>
              <DialogDescription>
                Are you sure you want to drop this player? They will become a free agent and can be picked up by other teams.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDropDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  onDrop();
                  setDropDialogOpen(false);
                }}
              >
                Drop Player
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

function DraftFreeAgentDialog({
  leagueId,
  onDraft,
}: {
  leagueId: string;
  onDraft: (playerId: string) => Promise<boolean>;
}) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [freeAgents, setFreeAgents] = useState<FreeAgent[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  async function loadTopFreeAgents() {
    setIsSearching(true);
    const players = await searchFreeAgents(leagueId);
    setFreeAgents(players);
    setIsSearching(false);
  }

  async function handleSearch(query: string) {
    setSearchQuery(query);
    setIsSearching(true);
    const players = await searchFreeAgents(leagueId, query || undefined);
    setFreeAgents(players);
    setIsSearching(false);
  }

  async function handleDraft(playerId: string) {
    const success = await onDraft(playerId);
    if (success) {
      setFreeAgents(freeAgents.filter((p) => p.id !== playerId));
    }
  }

  function handleOpenChange(isOpen: boolean) {
    setOpen(isOpen);
    if (isOpen) {
      loadTopFreeAgents();
    } else {
      setSearchQuery("");
      setFreeAgents([]);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full">
          <UserPlus className="w-4 h-4 mr-2" />
          Draft Free Agent
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Draft Free Agent</DialogTitle>
          <DialogDescription>
            Search for available players to add to your team.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search players by tag..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-9"
              autoFocus
            />
          </div>
          <div className="min-h-[200px] max-h-[300px] overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-muted-foreground/20 [&::-webkit-scrollbar-thumb]:rounded-full">
            {isSearching && (
              <p className="text-sm text-muted-foreground text-center py-8">Searching...</p>
            )}
            {!isSearching && freeAgents.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">
                No free agents found
              </p>
            )}
            {!isSearching && freeAgents.length > 0 && (
              <div className="space-y-2">
                {freeAgents.map((player) => (
                  <div
                    key={player.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div>
                      <div className="font-medium">
                        {player.tag}
                        {player.lastKnownRank && (
                          <span className="ml-2 text-sm text-muted-foreground">
                            #{player.lastKnownRank}
                          </span>
                        )}
                      </div>
                      {player.mains.length > 0 && (
                        <div className="text-sm text-muted-foreground">
                          {player.mains.join(", ")}
                        </div>
                      )}
                    </div>
                    <Button size="sm" onClick={() => handleDraft(player.id)}>
                      <UserPlus className="w-4 h-4 mr-1" />
                      Draft
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
