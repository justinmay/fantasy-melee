"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Calendar, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { getMyLeagues, createLeague, getUpcomingMajors } from "./actions";

type League = {
  id: string;
  name: string;
  commissioner: string;
  memberCount: number;
  joinedAt: Date;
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

export default function HomePage() {
  const [leagues, setLeagues] = useState<League[]>([]);
  const [upcomingMajors, setUpcomingMajors] = useState<Major[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    loadData();
  }, []);

  async function loadData() {
    try {
      const [leaguesData, majors] = await Promise.all([
        getMyLeagues(),
        getUpcomingMajors(5),
      ]);
      setLeagues(leaguesData);
      setUpcomingMajors(majors);
    } catch {
      setError("Failed to load data");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCreateLeague(formData: FormData) {
    const result = await createLeague(formData);
    if (result.error) {
      setError(result.error);
    } else {
      setIsCreateOpen(false);
      loadData();
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-destructive/10 text-destructive px-4 py-2 rounded-md">
          {error}
        </div>
      )}

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">My Leagues</h2>
          {mounted ? (
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Create League
                </Button>
              </DialogTrigger>
              <DialogContent>
                <form action={handleCreateLeague}>
                  <DialogHeader>
                    <DialogTitle>Create New League</DialogTitle>
                    <DialogDescription>
                      Create a new fantasy league. You will be the commissioner.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="py-4">
                    <Label htmlFor="name">League Name</Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="Enter league name"
                      className="mt-2"
                      required
                    />
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">Create</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          ) : (
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create League
            </Button>
          )}
        </div>

        {isLoading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : leagues.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              <p>You are not a member of any leagues yet.</p>
              <p className="mt-2">Create one to get started!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {leagues.map((league) => (
              <a key={league.id} href={`/league/${league.id}`}>
                <Card className="hover:bg-accent/50 transition-colors cursor-pointer">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">{league.name}</CardTitle>
                    <CardDescription>
                      Commissioner: {league.commissioner}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {league.memberCount} member{league.memberCount !== 1 && "s"}
                    </p>
                  </CardContent>
                </Card>
              </a>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Upcoming Tournaments
        </h2>
        {isLoading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : upcomingMajors.length === 0 ? (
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
      </section>
    </div>
  );
}
