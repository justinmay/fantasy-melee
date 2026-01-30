"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Crown, Link2, Calendar, MapPin, UserCheck, Armchair } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { getLeague, getUpcomingMajors } from "./actions";
import { LeagueSettingsDialog } from "./league-settings-dialog";
import { ManageTeamCard } from "./manage-team-card";
import { UpcomingTournamentCard } from "./upcoming-tournament-card";

type League = {
  id: string;
  name: string;
  commissioner: { id: string; username: string };
  isCommissioner: boolean;
  createdAt: Date;
  benchSize: number;
  activePlayerLimit: number | null;
};

type Major = {
  id: string;
  name: string;
  logoUrl: string | null;
  size: string;
  country: string | null;
  location: string | null;
  startDate: Date;
  endDate: Date;
  notablePlayers: { id: string; tag: string; lastKnownRank: number | null }[];
  totalPlayers: number;
};

export default function LeaguePage() {
  const params = useParams();
  const leagueId = params.leagueId as string;

  const [league, setLeague] = useState<League | null>(null);
  const [upcomingMajors, setUpcomingMajors] = useState<Major[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const [leagueResult, majors] = await Promise.all([
        getLeague(leagueId),
        getUpcomingMajors(5),
      ]);
      if (leagueResult.error) {
        setError(leagueResult.error);
      } else if (leagueResult.league) {
        setLeague(leagueResult.league);
      }
      setUpcomingMajors(majors);
      setIsLoading(false);
    }
    loadData();
  }, [leagueId]);

  if (isLoading) {
    return <p className="text-muted-foreground">Loading...</p>;
  }

  if (error || !league) {
    return (
      <div className="bg-destructive/10 text-destructive px-4 py-2 rounded-md">
        {error || "League not found"}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{league.name}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Home
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => {
                      const joinUrl = `${window.location.origin}/league/${leagueId}/join`;
                      navigator.clipboard.writeText(joinUrl);
                      toast("Link copied! Send it to your friends to invite them.");
                    }}
                  >
                    <Link2 className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Copy invite link</TooltipContent>
              </Tooltip>
            </CardTitle>
            <CardDescription className="flex items-center gap-1">
              <Crown className="w-4 h-4" />
              Commissioner: {league.commissioner.username}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Created {new Date(league.createdAt).toLocaleDateString()}
            </p>

            <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2 text-sm">
                <UserCheck className="w-4 h-4 text-green-500" />
                <span>Active: {league.activePlayerLimit ?? "Unlimited"}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Armchair className="w-4 h-4 text-amber-500" />
                <span>Bench: {league.benchSize}</span>
              </div>
              {league.isCommissioner && (
                <div className="ml-auto">
                  <LeagueSettingsDialog
                    leagueId={league.id}
                    benchSize={league.benchSize}
                    activePlayerLimit={league.activePlayerLimit}
                    onUpdate={(settings) => {
                      setLeague({ ...league, ...settings });
                    }}
                  />
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-3">
                <Calendar className="w-4 h-4" />
                Upcoming Tournaments
              </h3>
              {upcomingMajors.length === 0 ? (
                <p className="text-sm text-muted-foreground">No upcoming tournaments</p>
              ) : (
                <div className="space-y-2">
                  {upcomingMajors.map((major) => (
                    <Link
                      key={major.id}
                      href={`/major/${major.id}`}
                      className="block p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        {major.logoUrl ? (
                          <img
                            src={major.logoUrl}
                            alt={major.name}
                            className="w-10 h-10 rounded object-contain bg-white"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                            {major.name.charAt(0)}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="font-medium text-sm truncate">{major.name}</div>
                            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded capitalize shrink-0">
                              {major.size}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(major.startDate).toLocaleDateString()}
                          </div>
                          {major.location && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="w-3 h-3" />
                              {major.location}
                            </div>
                          )}
                          {major.notablePlayers.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {major.notablePlayers.map((p) => (
                                <span
                                  key={p.id}
                                  className="text-xs bg-muted-foreground/20 px-2 py-0.5 rounded-full"
                                >
                                  {p.tag}
                                </span>
                              ))}
                              {major.totalPlayers > 5 && (
                                <span className="text-xs bg-muted-foreground/20 px-2 py-0.5 rounded-full">
                                  +{major.totalPlayers - 5}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <ManageTeamCard
          leagueId={league.id}
          benchSize={league.benchSize}
          activePlayerLimit={league.activePlayerLimit}
        />

        <UpcomingTournamentCard leagueId={league.id} />
      </div>
    </div>
  );
}
