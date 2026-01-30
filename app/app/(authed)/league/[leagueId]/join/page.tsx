"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Crown, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLeaguePublic, joinLeague } from "../actions";

type League = {
  id: string;
  name: string;
  commissioner: { id: string; username: string };
  memberCount: number;
};

export default function JoinPage() {
  const params = useParams();
  const router = useRouter();
  const leagueId = params.leagueId as string;

  const [league, setLeague] = useState<League | null>(null);
  const [isMember, setIsMember] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    async function loadLeague() {
      const result = await getLeaguePublic(leagueId);
      if (result.error) {
        setError(result.error);
      } else if (result.league) {
        setLeague(result.league);
        setIsMember(result.isMember);
      }
      setIsLoading(false);
    }
    loadLeague();
  }, [leagueId]);

  async function handleJoin() {
    setIsJoining(true);
    setError(null);
    const result = await joinLeague(leagueId);
    if (result.error) {
      setError(result.error);
      setIsJoining(false);
    } else {
      router.push(`/league/${leagueId}`);
    }
  }

  if (isLoading) {
    return <p className="text-muted-foreground">Loading...</p>;
  }

  if (error && !league) {
    return (
      <div className="bg-destructive/10 text-destructive px-4 py-2 rounded-md">
        {error}
      </div>
    );
  }

  if (!league) {
    return null;
  }

  return (
    <div className="max-w-md mx-auto mt-12">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{league.name}</CardTitle>
          <CardDescription className="flex items-center justify-center gap-1">
            <Crown className="w-4 h-4" />
            Commissioner: {league.commissioner.username}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Users className="w-4 h-4" />
            <span>{league.memberCount} member{league.memberCount !== 1 ? "s" : ""}</span>
          </div>

          {error && (
            <div className="bg-destructive/10 text-destructive px-4 py-2 rounded-md text-sm">
              {error}
            </div>
          )}

          {isMember ? (
            <div className="space-y-3">
              <p className="text-center text-muted-foreground">You are already a member of this league.</p>
              <Button className="w-full" onClick={() => router.push(`/league/${leagueId}`)}>
                Go to League
              </Button>
            </div>
          ) : (
            <Button className="w-full" onClick={handleJoin} disabled={isJoining}>
              {isJoining ? "Joining..." : "Join League"}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
