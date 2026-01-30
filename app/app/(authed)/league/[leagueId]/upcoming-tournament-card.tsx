"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, MapPin, Trophy, Play, Pause, AlertCircle, CheckCircle2, Users } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getNextTournamentWithRosters } from "./actions";

type TournamentPlayer = {
  id: string;
  tag: string;
  lastKnownRank: number | null;
  mains: string[];
  status: "ACTIVE" | "BENCH";
  isAttending: boolean;
};

type TournamentMember = {
  id: string;
  username: string;
  avatar: string | null;
  players: TournamentPlayer[];
};

type FreeAgent = {
  id: string;
  tag: string;
  lastKnownRank: number | null;
  mains: string[];
};

type Tournament = {
  id: string;
  name: string;
  logoUrl: string | null;
  size: string;
  country: string | null;
  location: string | null;
  startDate: Date;
  endDate: Date;
};

type Props = {
  leagueId: string;
};

export function UpcomingTournamentCard({ leagueId }: Props) {
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [members, setMembers] = useState<TournamentMember[]>([]);
  const [freeAgents, setFreeAgents] = useState<FreeAgent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAllFreeAgents, setShowAllFreeAgents] = useState(false);

  useEffect(() => {
    async function load() {
      const result = await getNextTournamentWithRosters(leagueId);
      if (result.tournament) {
        setTournament(result.tournament);
        setMembers(result.members ?? []);
        setFreeAgents(result.freeAgents ?? []);
      }
      setIsLoading(false);
    }
    load();
  }, [leagueId]);

  if (isLoading) {
    return (
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            Next Tournament
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Loading...</p>
        </CardContent>
      </Card>
    );
  }

  if (!tournament) {
    return (
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            Next Tournament
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No upcoming tournaments</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-5 h-5" />
          Next Tournament
        </CardTitle>
        <CardDescription>League member rosters for the upcoming event</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Link
          href={`/major/${tournament.id}`}
          className="flex items-start gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
        >
          {tournament.logoUrl ? (
            <img
              src={tournament.logoUrl}
              alt={tournament.name}
              className="w-16 h-16 rounded object-contain bg-white"
            />
          ) : (
            <div className="w-16 h-16 rounded bg-primary/10 flex items-center justify-center text-primary font-bold text-xl">
              {tournament.name.charAt(0)}
            </div>
          )}
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-lg">{tournament.name}</h3>
              <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded capitalize">
                {tournament.size}
              </span>
            </div>
            <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {new Date(tournament.startDate).toLocaleDateString()}
              </span>
              {tournament.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {tournament.location}
                </span>
              )}
            </div>
          </div>
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((member) => {
            const activePlayers = member.players.filter((p) => p.status === "ACTIVE");
            const activeAttending = activePlayers.filter((p) => p.isAttending);

            return (
              <div key={member.id} className="p-4 rounded-lg border bg-card">
                <div className="flex items-center gap-2 mb-3">
                  {member.avatar ? (
                    <img
                      src={`data:image/png;base64,${member.avatar}`}
                      alt={member.username}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                      {member.username.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="font-medium">{member.username}</span>
                </div>

                {member.players.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No players rostered</p>
                ) : (
                  <div className="space-y-2">
                    {member.players.map((player) => {
                      const isValid = player.status === "ACTIVE" && player.isAttending;
                      const isActiveNotAttending = player.status === "ACTIVE" && !player.isAttending;

                      return (
                        <div
                          key={player.id}
                          className={`flex items-center justify-between p-2 rounded text-sm ${
                            isValid
                              ? "bg-green-500/10 border border-green-500/20"
                              : isActiveNotAttending
                              ? "bg-red-500/10 border border-red-500/20"
                              : "bg-muted/50"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {player.status === "ACTIVE" ? (
                              <Play className="w-3 h-3 text-green-500" />
                            ) : (
                              <Pause className="w-3 h-3 text-amber-500" />
                            )}
                            <span className={player.status === "BENCH" ? "text-muted-foreground" : ""}>
                              {player.tag}
                            </span>
                            {player.lastKnownRank && (
                              <span className="text-xs text-muted-foreground">
                                #{player.lastKnownRank}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            {player.isAttending ? (
                              <CheckCircle2 className="w-4 h-4 text-green-500" />
                            ) : (
                              <AlertCircle className="w-4 h-4 text-red-500" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {activePlayers.length > 0 && (
                  <div className="mt-3 pt-3 border-t text-xs text-muted-foreground">
                    {activeAttending.length}/{activePlayers.length} active players attending
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {freeAgents.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold flex items-center gap-2 mb-3">
              <Users className="w-4 h-4" />
              Free Agents Attending ({freeAgents.length})
            </h4>
            <div className="flex flex-wrap gap-2">
              {(showAllFreeAgents ? freeAgents : freeAgents.slice(0, 5)).map((player) => (
                <Link
                  key={player.id}
                  href={`/player/${player.id}`}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 hover:bg-muted transition-colors text-sm"
                >
                  <span className="font-medium">{player.tag}</span>
                  {player.lastKnownRank && (
                    <span className="text-xs text-muted-foreground">#{player.lastKnownRank}</span>
                  )}
                  {player.mains.length > 0 && (
                    <span className="text-xs text-muted-foreground">({player.mains.join(", ")})</span>
                  )}
                </Link>
              ))}
              {!showAllFreeAgents && freeAgents.length > 5 && (
                <button
                  onClick={() => setShowAllFreeAgents(true)}
                  className="px-3 py-2 rounded-lg bg-muted/50 hover:bg-muted transition-colors text-sm text-muted-foreground"
                >
                  +{freeAgents.length - 5} more
                </button>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
