"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Calendar, MapPin, Trophy, ArrowLeft, User, Gamepad2 } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getPlayer } from "./actions";

type Major = {
  id: string;
  name: string;
  logoUrl: string | null;
  size: string;
  country: string | null;
  location: string | null;
  startDate: Date;
  endDate: Date;
};

type TournamentEntry = {
  id: string;
  placement: number | null;
  major: Major;
};

type Player = {
  id: string;
  tag: string;
  name: string | null;
  country: string | null;
  mains: string[];
  lastKnownRank: number | null;
  upcomingTournaments: TournamentEntry[];
  pastTournaments: TournamentEntry[];
};

function getPlacementDisplay(placement: number | null) {
  if (placement === null) return "—";
  if (placement === 1) return "🥇";
  if (placement === 2) return "🥈";
  if (placement === 3) return "🥉";
  return `${placement}th`;
}

function getPlacementStyle(placement: number | null) {
  if (placement === 1) return "bg-yellow-500/20 text-yellow-600";
  if (placement === 2) return "bg-gray-300/30 text-gray-600";
  if (placement === 3) return "bg-amber-600/20 text-amber-700";
  return "bg-muted text-muted-foreground";
}

export default function PlayerPage() {
  const params = useParams();
  const playerId = params.playerId as string;

  const [player, setPlayer] = useState<Player | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const result = await getPlayer(playerId);
      if (result.error) {
        setError(result.error);
      } else if (result.player) {
        setPlayer(result.player);
      }
      setIsLoading(false);
    }
    loadData();
  }, [playerId]);

  if (isLoading) {
    return <p className="text-muted-foreground">Loading...</p>;
  }

  if (error || !player) {
    return (
      <div className="space-y-4">
        <Link href="/home">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>
        <div className="bg-destructive/10 text-destructive px-4 py-2 rounded-md">
          {error || "Player not found"}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/home">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </Link>

      <div className="flex items-start gap-4">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl">
          {player.tag.charAt(0).toUpperCase()}
        </div>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{player.tag}</h1>
            {player.lastKnownRank && (
              <span className="text-sm bg-primary/10 text-primary px-3 py-1 rounded">
                Rank #{player.lastKnownRank}
              </span>
            )}
          </div>
          <div className="flex items-center gap-4 mt-2 text-muted-foreground">
            {player.name && (
              <div className="flex items-center gap-1">
                <User className="w-4 h-4" />
                {player.name}
              </div>
            )}
            {player.country && (
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                {player.country}
              </div>
            )}
            {player.mains.length > 0 && (
              <div className="flex items-center gap-1">
                <Gamepad2 className="w-4 h-4" />
                {player.mains.join(", ")}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Upcoming Tournaments
              <span className="text-muted-foreground font-normal text-base">
                ({player.upcomingTournaments.length})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {player.upcomingTournaments.length === 0 ? (
              <p className="text-muted-foreground">No upcoming tournaments</p>
            ) : (
              <div className="space-y-2">
                {player.upcomingTournaments.map((entry) => (
                  <Link
                    key={entry.id}
                    href={`/major/${entry.major.id}`}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  >
                    {entry.major.logoUrl ? (
                      <img
                        src={entry.major.logoUrl}
                        alt={entry.major.name}
                        className="w-10 h-10 rounded object-contain bg-white"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                        {entry.major.name.charAt(0)}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-sm truncate">{entry.major.name}</span>
                        <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded capitalize shrink-0">
                          {entry.major.size}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(entry.major.startDate).toLocaleDateString()}
                      </div>
                      {entry.major.location && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="w-3 h-3" />
                          {entry.major.location}
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              Past Results
              <span className="text-muted-foreground font-normal text-base">
                ({player.pastTournaments.length})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {player.pastTournaments.length === 0 ? (
              <p className="text-muted-foreground">No past tournaments</p>
            ) : (
              <div className="space-y-2">
                {player.pastTournaments.map((entry) => (
                  <Link
                    key={entry.id}
                    href={`/major/${entry.major.id}`}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm ${getPlacementStyle(entry.placement)}`}
                    >
                      {getPlacementDisplay(entry.placement)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-sm truncate">{entry.major.name}</span>
                        <span className="text-xs bg-muted-foreground/20 px-2 py-1 rounded capitalize shrink-0">
                          {entry.major.size}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(entry.major.startDate).toLocaleDateString()}
                      </div>
                      {entry.major.location && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="w-3 h-3" />
                          {entry.major.location}
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
