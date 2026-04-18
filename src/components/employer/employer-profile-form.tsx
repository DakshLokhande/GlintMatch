"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRef } from "react";

interface EmployerProfile {
  employerId: string;
  companyName?: string;
  recruiterName?: string;
  email?: string;
  companyDescription?: string;
  industry?: string;
  location?: string;
  website?: string;
  hiringRoles?: string[];
  companySize?: string;
  profileImage?: string;
  profileComplete?: boolean;
}

interface EmployerProfileFormProps {
  employerId: string;
  isSetupMode?: boolean;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function EmployerProfileForm({ employerId, isSetupMode = false }: EmployerProfileFormProps) {
  const [profile, setProfile] = useState<EmployerProfile>({ employerId });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [profilePhotoFile, setProfilePhotoFile] = useState<File | null>(null);
  const [profilePreviewUrl, setProfilePreviewUrl] = useState("");
  const profileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    const load = async () => {
      if (!employerId) return;
      try {
        const res = await fetch(`/api/employers?employerId=${encodeURIComponent(employerId)}`);
        if (res.ok) {
          const data = await res.json();
          setProfile({ ...profile, ...data });
          if (data.profileImage) {
            setProfilePreviewUrl(data.profileImage);
          }
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employerId]);

  const onChange = (field: keyof EmployerProfile, value: string) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const onProfilePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (profilePreviewUrl.startsWith("blob:")) URL.revokeObjectURL(profilePreviewUrl);
    setProfilePhotoFile(file);
    setProfilePreviewUrl(URL.createObjectURL(file));
    e.target.value = "";
  };

  const save = async () => {
    // Validate required fields in setup mode
    if (isSetupMode) {
      if (!profile.companyName || !profile.recruiterName || (!profilePhotoFile && !profile.profileImage)) {
        setMessage("Company Name, Recruiter Name, and Profile Image are required.");
        return;
      }
    }

    setSaving(true);
    setMessage("");
    try {
      let profileImageUrl = profile.profileImage || "";

      if (profilePhotoFile) {
        const dataUrl = await fileToDataUrl(profilePhotoFile);
        const uploadRes = await fetch("/api/upload/asset", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ file: dataUrl, kind: "profile" }),
        });
        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok) throw new Error(uploadJson.error || "Profile photo upload failed");
        profileImageUrl = uploadJson.url;
      }

      const res = await fetch(`/api/employers`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...profile,
          employerId,
          profileImage: profileImageUrl,
          profileComplete: isSetupMode ? true : profile.profileComplete,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save profile");
      }
      const data = await res.json();
      setProfile((prev) => ({ ...prev, ...data }));
      setProfilePreviewUrl(data.profileImage || profilePreviewUrl);
      setProfilePhotoFile(null);

      setMessage(isSetupMode ? "Profile created successfully!" : "Employer profile saved successfully.");

      if (isSetupMode) {
        setTimeout(() => {
          router.push("/employer/profile");
        }, 1500);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const avatarSrc = profilePreviewUrl || "https://placehold.co/200x200";

  if (loading) {
    return <p className="text-muted-foreground">Loading employer profile...</p>;
  }

  return (
    <Card className="rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 p-4">
      <CardHeader>
        <CardTitle className="text-2xl">
          {isSetupMode ? "Complete Your Employer Profile" : "Employer Profile"}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>Company Logo</Label>
          <input
            ref={profileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            onChange={onProfilePhotoChange}
          />
          <div className="flex flex-col items-center gap-4 mt-2">
            <Avatar className="w-24 h-24">
              <AvatarImage src={avatarSrc} alt="Company logo" />
              <AvatarFallback>CL</AvatarFallback>
            </Avatar>
            <Button type="button" variant="outline" onClick={() => profileInputRef.current?.click()}>
              Upload Logo
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="companyName">
              Company Name {isSetupMode && <span className="text-red-500">*</span>}
            </Label>
            <Input
              id="companyName"
              value={profile.companyName ?? ""}
              onChange={(e) => onChange("companyName", e.target.value)}
              required={isSetupMode}
            />
          </div>
          <div>
            <Label htmlFor="recruiterName">
              Recruiter Name {isSetupMode && <span className="text-red-500">*</span>}
            </Label>
            <Input
              id="recruiterName"
              value={profile.recruiterName ?? ""}
              onChange={(e) => onChange("recruiterName", e.target.value)}
              required={isSetupMode}
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={profile.email ?? ""} disabled />
          </div>
          <div>
            <Label htmlFor="companySize">Company Size</Label>
            <Input
              id="companySize"
              value={profile.companySize ?? ""}
              onChange={(e) => onChange("companySize", e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="companyDescription">Company Description</Label>
            <Textarea
              id="companyDescription"
              value={profile.companyDescription ?? ""}
              onChange={(e) => onChange("companyDescription", e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="industry">Industry</Label>
            <Input
              id="industry"
              value={profile.industry ?? ""}
              onChange={(e) => onChange("industry", e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={profile.location ?? ""}
              onChange={(e) => onChange("location", e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="website">Website</Label>
            <Input
              id="website"
              value={profile.website ?? ""}
              onChange={(e) => onChange("website", e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="hiringRoles">Hiring Roles (comma separated)</Label>
            <Input
              id="hiringRoles"
              value={Array.isArray(profile.hiringRoles) ? profile.hiringRoles.join(", ") : ""}
              onChange={(e) => onChange("hiringRoles", e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={save} disabled={saving} className="bg-primary">
            {saving ? "Saving..." : isSetupMode ? "Complete Profile" : "Save Profile"}
          </Button>
          {message ? (
            <p className={`text-sm ${message.includes("saved") || message.includes("created") ? "text-green-600" : "text-red-600"}`}>
              {message}
            </p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
