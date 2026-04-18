
"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { toast } from "@/hooks/use-toast"
import { mockJobTypes, mockJobCategories } from "@/lib/mock-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export function PreferencesForm() {
  const [selectedJobTypes, setSelectedJobTypes] = useState<string[]>(["jt-3"]); // Default to Full-time
  const [workMode, setWorkMode] = useState("Remote");
  const [experienceLevel, setExperienceLevel] = useState("1-2 yrs");
  const [selectedJobCategories, setSelectedJobCategories] = useState<string[]>(["J001"]);
  const [radius, setRadius] = useState([25]);
  const [isSaving, setIsSaving] = useState(false);

  // Load preferences from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("userPreferences");
    if (saved) {
      try {
        const prefs = JSON.parse(saved);
        setSelectedJobTypes(prefs.jobTypes || ["jt-3"]);
        setWorkMode(prefs.workMode || "Remote");
        setExperienceLevel(prefs.experienceLevel || "1-2 yrs");
        setSelectedJobCategories(prefs.categories || ["J001"]);
        setRadius(prefs.radius || [25]);
      } catch (e) {
        console.error("Failed to load preferences:", e);
      }
    }
  }, []);

  const handleJobTypeChange = (jobTypeId: string) => {
    setSelectedJobTypes(prev => 
      prev.includes(jobTypeId) ? prev.filter(jt => jt !== jobTypeId) : [...prev, jobTypeId]
    );
  }

  const handleJobCategoryChange = (jobCategoryId: string) => {
    setSelectedJobCategories(prev => 
        prev.includes(jobCategoryId) ? prev.filter(i => i !== jobCategoryId) : [...prev, jobCategoryId]
      );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    try {
      // Save to localStorage
      localStorage.setItem("userPreferences", JSON.stringify({
        jobTypes: selectedJobTypes,
        workMode,
        experienceLevel,
        categories: selectedJobCategories,
        radius,
      }));

      // Optionally: Send to backend
      const userId = localStorage.getItem("userId");
      if (userId) {
        await fetch("/api/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            preferences: {
              jobTypes: selectedJobTypes,
              workMode,
              experienceLevel,
              categories: selectedJobCategories,
              radius: radius[0],
            },
          }),
        }).catch(() => {
          // Silently fail - preferences still saved to localStorage
        });
      }

      toast({
          title: "Preferences Saved",
          description: "Your job preferences have been updated successfully.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8">
      {/* Job Type Section */}
      <Card className="border border-white/10 bg-gradient-to-br from-gray-900/50 to-gray-950/50">
        <CardHeader>
          <CardTitle className="text-lg md:text-xl">Job Type Preferences</CardTitle>
          <CardDescription>Select the types of positions you're interested in</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mockJobTypes.map(type => (
              <div key={type.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                <Checkbox 
                  id={`type-${type.id}`} 
                  checked={selectedJobTypes.includes(type.id)}
                  onCheckedChange={() => handleJobTypeChange(type.id)}
                  className="w-5 h-5"
                />
                <Label htmlFor={`type-${type.id}`} className="cursor-pointer font-medium">{type.name}</Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Work Mode Section */}
      <Card className="border border-white/10 bg-gradient-to-br from-gray-900/50 to-gray-950/50">
        <CardHeader>
          <CardTitle className="text-lg md:text-xl">Work Mode</CardTitle>
          <CardDescription>Choose your preferred work location arrangement</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup value={workMode} onValueChange={setWorkMode} className="space-y-3">
            {["Remote", "On-site", "Hybrid"].map(mode => (
              <div key={mode} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                <RadioGroupItem value={mode} id={`mode-${mode}`} className="w-5 h-5" />
                <Label htmlFor={`mode-${mode}`} className="cursor-pointer font-medium">{mode}</Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Experience & Domain Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Experience Level */}
        <Card className="border border-white/10 bg-gradient-to-br from-gray-900/50 to-gray-950/50">
          <CardHeader>
            <CardTitle className="text-lg">Experience Level</CardTitle>
            <CardDescription>Select your career stage</CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={experienceLevel} onValueChange={setExperienceLevel}>
              <SelectTrigger id="experience-level" className="w-full">
                <SelectValue placeholder="Select experience level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Fresher">Fresher (0 years)</SelectItem>
                <SelectItem value="1-2 yrs">1-2 years</SelectItem>
                <SelectItem value="3+ yrs">3+ years</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Location Radius */}
        <Card className="border border-white/10 bg-gradient-to-br from-gray-900/50 to-gray-950/50">
          <CardHeader>
            <CardTitle className="text-lg">Location Radius</CardTitle>
            <CardDescription>{workMode === 'Remote' ? 'Remote - Anywhere' : `${radius[0]} km radius`}</CardDescription>
          </CardHeader>
          <CardContent>
            <Slider
              id="location-radius"
              min={5}
              max={100}
              step={5}
              value={radius}
              onValueChange={setRadius}
              className="w-full"
              disabled={workMode === "Remote"}
            />
          </CardContent>
        </Card>
      </div>
      
      {/* Domain/Industry Section */}
      <Card className="border border-white/10 bg-gradient-to-br from-gray-900/50 to-gray-950/50">
        <CardHeader>
          <CardTitle className="text-lg md:text-xl">Domains & Industries</CardTitle>
          <CardDescription>Choose industries that interest you</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockJobCategories.map(category => (
              <div key={category.JobCategoryID} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                <Checkbox 
                  id={`category-${category.JobCategoryID}`} 
                  checked={selectedJobCategories.includes(category.JobCategoryID)}
                  onCheckedChange={() => handleJobCategoryChange(category.JobCategoryID)}
                  className="w-5 h-5"
                />
                <Label htmlFor={`category-${category.JobCategoryID}`} className="cursor-pointer font-medium text-sm">{category.JobTitle}</Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Submit Button */}
      <div className="flex justify-center md:justify-end gap-4">
        <Button 
          type="submit"
          size="lg"
          disabled={isSaving}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-all active:scale-95 hover:shadow-lg disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save Preferences"}
        </Button>
      </div>
    </form>
  )
}

    