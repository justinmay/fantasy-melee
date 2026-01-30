"use client";

import { useEffect, useState, useRef } from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getUserSettings, updateUsername, updateAvatar } from "./actions";

const DEFAULT_AVATARS = [
  { name: "Fox", src: "/fox.jpeg" },
  { name: "Falco", src: "/falco.jpg" },
  { name: "Peach", src: "/peach.jpg" },
  { name: "Marth", src: "/marth.png" },
  { name: "Sheik", src: "/shiek.webp" },
  { name: "Puff", src: "/puff.webp" },
  { name: "Falcon", src: "/falcon.png" },
];

export default function SettingsPage() {
  const [username, setUsername] = useState("");
  const [originalUsername, setOriginalUsername] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getUserSettings().then((data) => {
      setUsername(data.username);
      setOriginalUsername(data.username);
      setAvatar(data.avatar);
      setLoading(false);
    });
  }, []);

  async function handleUsernameSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const result = await updateUsername(username);
    setSaving(false);
    
    if (result.error) {
      toast.error(result.error);
    } else {
      setOriginalUsername(username);
      toast.success("Username updated");
    }
  }

  async function compressImage(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxSize = 128;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxSize) {
            height = (height * maxSize) / width;
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = (width * maxSize) / height;
            height = maxSize;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not get canvas context"));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL("image/jpeg", 0.7);
        resolve(compressed);
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    setSaving(true);
    try {
      const compressed = await compressImage(file);
      const result = await updateAvatar(compressed);
      
      if (result.error) {
        toast.error(result.error);
      } else {
        const base64 = compressed.replace(/^data:image\/\w+;base64,/, "");
        setAvatar(base64);
        toast.success("Avatar updated");
      }
    } catch {
      toast.error("Failed to process image");
    }
    setSaving(false);
  }

  async function handleDefaultAvatarSelect(src: string) {
    setSaving(true);
    try {
      const response = await fetch(src);
      const blob = await response.blob();
      const file = new File([blob], "avatar", { type: blob.type });
      const compressed = await compressImage(file);
      const result = await updateAvatar(compressed);
      
      if (result.error) {
        toast.error(result.error);
      } else {
        const base64 = compressed.replace(/^data:image\/\w+;base64,/, "");
        setAvatar(base64);
        toast.success("Avatar updated");
      }
    } catch {
      toast.error("Failed to set avatar");
    }
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold mb-6">Player Settings</h1>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Player Settings</h1>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Avatar</CardTitle>
            <CardDescription>Choose a character or upload your own image</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center overflow-hidden border-2 border-primary">
                {avatar ? (
                  <img
                    src={`data:image/jpeg;base64,${avatar}`}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-2xl text-muted-foreground">
                    {username.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="text-sm text-muted-foreground">
                Current avatar
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium mb-2 block">Select a character</Label>
              <div className="grid grid-cols-7 gap-2">
                {DEFAULT_AVATARS.map((char) => (
                  <button
                    key={char.name}
                    type="button"
                    onClick={() => handleDefaultAvatarSelect(char.src)}
                    disabled={saving}
                    className="w-12 h-12 rounded-full overflow-hidden border-2 border-transparent hover:border-primary focus:border-primary focus:outline-none transition-colors disabled:opacity-50"
                    title={char.name}
                  >
                    <img
                      src={char.src}
                      alt={char.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <Label className="text-sm font-medium mb-2 block">Or upload custom image</Label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={saving}
              >
                <Upload className="w-4 h-4 mr-2" />
                {saving ? "Uploading..." : "Upload Image"}
              </Button>
              <p className="text-sm text-muted-foreground mt-1">
                Images will be resized to 128x128
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Username</CardTitle>
            <CardDescription>Change your display name</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUsernameSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  minLength={3}
                  required
                />
              </div>
              <Button
                type="submit"
                disabled={saving || username === originalUsername}
              >
                {saving ? "Saving..." : "Save Username"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
