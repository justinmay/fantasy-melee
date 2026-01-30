"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Calendar, MapPin, Trophy, Users, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getMajor } from "./actions";

type Player = {
  id: string;
  tag: string;
  name: string | null;
  country: string | null;
  mains: string[];
  lastKnownRank: number | null;
};

type Placement = {
  id: string;
  placement: number | null;
  player: Player;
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
  hasResults: boolean;
  placements: Placement[];
};

function formatDateRange(start: Date, end: Date) {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" };

  if (startDate.toDateString() === endDate.toDateString()) {
    return startDate.toLocaleDateString(undefined, options);
  }

  const startStr = startDate.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const endStr = endDate.toLocaleDateString(undefined, options);
  return `${startStr} - ${endStr}`;
}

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

export default function MajorPage() {
  const params = useParams();
  const majorId = params.majorId as string;

  const [major, setMajor] = useState<Major | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const result = await getMajor(majorId);
      if (result.error) {
        setError(result.error);
      } else if (result.major) {
        setMajor(result.major);
      }
      setIsLoading(false);
    }
    loadData();
  }, [majorId]);

  if (isLoading) {
    return <p className="text-muted-foreground">Loading...</p>;
  }

  if (error || !major) {
    return (
      <div className="space-y-4">
        <Link href="/home">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>
        <div className="bg-destructive/10 text-destructive px-4 py-2 rounded-md">
          {error || "Major not found"}
        </div>
      </div>
    );
  }

  const isPast = new Date(major.endDate) < new Date();
  const isOngoing = new Date(major.startDate) <= new Date() && new Date(major.endDate) >= new Date();

  return (
    <div className="space-y-6">
      <Link href="/home">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </Link>

      <div className="flex items-start gap-4">
        {major.logoUrl ? (
          <img
            src={major.logoUrl}
            alt={major.name}
            className="w-20 h-20 rounded-lg object-contain bg-white"
          />
        ) : (
          <div className="w-20 h-20 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl">
            {major.name.charAt(0)}
          </div>
        )}
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{major.name}</h1>
            <span className="text-sm bg-primary/10 text-primary px-3 py-1 rounded capitalize">
              {major.size}
            </span>
            {isOngoing && (
              <span className="text-sm bg-green-500/20 text-green-600 px-3 py-1 rounded">
                Live
              </span>
            )}
            {isPast && major.hasResults && (
              <span className="text-sm bg-muted text-muted-foreground px-3 py-1 rounded">
                Completed
              </span>
            )}
          </div>
          <div className="flex items-center gap-4 mt-2 text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {formatDateRange(major.startDate, major.endDate)}
            </div>
            {major.location && (
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                {major.location}
                {major.country && `, ${major.country}`}
              </div>
            )}
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {major.hasResults ? (
              <>
                <Trophy className="w-5 h-5" />
                Results
              </>
            ) : (
              <>
                <Users className="w-5 h-5" />
                Attending Players
              </>
            )}
            <span className="text-muted-foreground font-normal text-base">
              ({major.placements.length})
            </span>
          </CardTitle>
          {!major.hasResults && (
            <CardDescription>
              Results will be available after the tournament ends
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          {major.placements.length === 0 ? (
            <p className="text-muted-foreground">No players registered yet</p>
          ) : (
            <div className="space-y-2">
              {major.placements.map((p) => (
                <Link
                  key={p.id}
                  href={`/player/${p.player.id}`}
                  className="flex items-center gap-4 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                >
                  {major.hasResults && (
                    <div
                      className={`w-12 h-12 rounded-lg flex items-center justify-center font-bold text-lg ${getPlacementStyle(p.placement)}`}
                    >
                      {getPlacementDisplay(p.placement)}
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{p.player.tag}</span>
                      {p.player.lastKnownRank && (
                        <span className="text-xs bg-muted-foreground/20 px-2 py-0.5 rounded">
                          #{p.player.lastKnownRank}
                        </span>
                      )}
                      {p.player.country && (
                        <span className="text-xs text-muted-foreground">
                          {p.player.country}
                        </span>
                      )}
                    </div>
                    {p.player.mains.length > 0 && (
                      <div className="text-sm text-muted-foreground">
                        {p.player.mains.join(", ")}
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
  );
}
