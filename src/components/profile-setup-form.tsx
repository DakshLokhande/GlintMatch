'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { User, FileText, ArrowLeft, ArrowRight, Briefcase, Star, Link as LinkIcon, GraduationCap, Lightbulb, UserCheck, Heart } from 'lucide-react';
import { Progress } from './ui/progress';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { mockColleges, mockDegrees, mockJobCategories, mockJobTypes } from '@/lib/mock-data';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { persistJobSeekerSession } from '@/lib/auth-session';

const STEPS = [
  { name: 'Welcome', icon: UserCheck },
  { name: 'Photo', icon: User },
  { name: 'Details', icon: User },
  { name: 'Education', icon: GraduationCap },
  { name: 'Skills', icon: Lightbulb },
  { name: 'Experience & Projects', icon: Briefcase },
  { name: 'Achievements', icon: Star },
  { name: 'Preferences', icon: Heart },
  { name: 'Resume', icon: FileText },
  { name: 'Links', icon: LinkIcon },
];

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function ProfileSetupStepper() {
  const searchParams = useSearchParams();
  const isEditMode = searchParams.get('edit') === '1';

  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [profilePhotoFile, setProfilePhotoFile] = useState<File | null>(null);
  const [profilePreviewUrl, setProfilePreviewUrl] = useState('');
  const [certificateFiles, setCertificateFiles] = useState<File[]>([]);
  const profileInputRef = useRef<HTMLInputElement>(null);
  const certInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    const role = localStorage.getItem('role');
    if (role === 'employer') {
      router.replace('/employer/dashboard');
      return;
    }
    if (!localStorage.getItem('userId')) {
      router.replace('/welcome');
    }
  }, [router]);

  useEffect(() => {
    const uid = localStorage.getItem('userId');
    if (!uid) return;

    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/users?userId=${encodeURIComponent(uid)}`);
      if (!res.ok || cancelled) return;
      const u = await res.json();
      if (cancelled) return;

      if (u.profileComplete === true && !isEditMode) {
        router.replace('/profile');
        return;
      }

      setFormData((prev) => ({
        ...prev,
        fullName: u.name ?? prev.fullName,
        headline: u.headline ?? '',
        college: u.college ?? '',
        degree: u.degree ?? '',
        year: u.year != null ? String(u.year) : '',
        skills: Array.isArray(u.skills) ? u.skills : prev.skills,
        experience: u.experience ?? '',
        achievements: u.achievements ?? '',
        radius: typeof u.radius === 'number' ? u.radius : prev.radius,
        cvText: u.cvText ?? '',
        github: u.github ?? '',
        linkedin: u.linkedin ?? '',
        portfolio: u.portfolio ?? '',
        industry: u.industry ?? '',
      }));

      if (typeof u.profileImage === 'string' && u.profileImage) {
        setProfilePreviewUrl(u.profileImage);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [router, isEditMode]);

  const handleNext = () => setStep((prev) => Math.min(prev + 1, STEPS.length - 1));
  const handlePrev = () => setStep((prev) => Math.max(prev - 1, 0));
  const handleSkip = () => handleNext();

  const onProfilePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (profilePreviewUrl.startsWith('blob:')) URL.revokeObjectURL(profilePreviewUrl);
    setProfilePhotoFile(file);
    setProfilePreviewUrl(URL.createObjectURL(file));
    e.target.value = '';
  };

  const onCertificateFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length) setCertificateFiles(files);
    e.target.value = '';
  };

  const handleSubmit = async () => {
    try {
      const userId = localStorage.getItem('userId');

      if (!userId) {
        toast({
          title: 'Error',
          description: 'Sign up or log in first so we can save your profile.',
          variant: 'destructive',
        });
        return;
      }

      let profileImageUrl = '';
      if (profilePhotoFile) {
        const dataUrl = await fileToDataUrl(profilePhotoFile);
        const uploadRes = await fetch('/api/upload/asset', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ file: dataUrl, kind: 'profile' }),
        });
        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok) throw new Error(uploadJson.error || 'Profile photo upload failed');
        profileImageUrl = uploadJson.url;
      }

      const certificateUrls: string[] = [];
      for (const certFile of certificateFiles) {
        const dataUrl = await fileToDataUrl(certFile);
        const uploadRes = await fetch('/api/upload/asset', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ file: dataUrl, kind: 'certificate' }),
        });
        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok) throw new Error(uploadJson.error || 'Certificate upload failed');
        certificateUrls.push(uploadJson.url);
      }

      let cvUrl = '';
      let resumeTextFromUpload = '';
      let extractedSkillsFromUpload: string[] = [];

      if (cvFile) {
        const base64 = await fileToDataUrl(cvFile);
        const uploadRes = await fetch('/api/upload-cv', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ file: base64, userId }),
        });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) throw new Error(uploadData.error || 'CV upload failed');
        cvUrl = uploadData.url;
        resumeTextFromUpload = uploadData.resumeText ?? '';
        extractedSkillsFromUpload = Array.isArray(uploadData.extractedSkills) ? uploadData.extractedSkills : [];
      }

      let certificateUrlsPayload: string[] | undefined;
      if (certificateUrls.length > 0) {
        const existingRes = await fetch(`/api/users?userId=${encodeURIComponent(userId)}`);
        let prev: string[] = [];
        if (existingRes.ok) {
          const existing = await existingRes.json();
          if (Array.isArray(existing.certificateUrls)) prev = existing.certificateUrls;
        }
        certificateUrlsPayload = [...prev, ...certificateUrls];
      }

      const saveRes = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          name: formData.fullName,
          headline: formData.headline,
          skills: formData.skills || [],
          college: formData.college,
          degree: formData.degree,
          year: formData.year,
          experience: formData.experience,
          achievements: formData.achievements,
          radius: formData.radius,
          cvText: formData.cvText,
          github: formData.github,
          linkedin: formData.linkedin,
          portfolio: formData.portfolio,
          industry: formData.industry,
          profileComplete: true,
          ...(profileImageUrl ? { profileImage: profileImageUrl } : {}),
          ...(certificateUrlsPayload?.length ? { certificateUrls: certificateUrlsPayload } : {}),
          ...(cvUrl ? { cvUrl } : {}),
          ...(resumeTextFromUpload ? { resumeText: resumeTextFromUpload, cvText: resumeTextFromUpload } : {}),
          ...(extractedSkillsFromUpload.length ? { extractedSkills: extractedSkillsFromUpload, skills: extractedSkillsFromUpload } : {}),
        }),
      });

      const saveData = await saveRes.json();
      if (!saveRes.ok) {
        throw new Error(saveData.error || 'Failed to save profile');
      }

      if (typeof saveData.profileImage === 'string' && saveData.profileImage) {
        setProfilePreviewUrl(saveData.profileImage);
      }

      localStorage.setItem('profileComplete', 'true');
      persistJobSeekerSession(
        userId,
        localStorage.getItem('token') || undefined
      );

      toast({
        title: 'Profile saved!',
        description: "You're all set. Let's find your next job.",
      });

      router.push('/profile');
    } catch (err) {
      console.error(err);
      toast({
        title: 'Error',
        description: err instanceof Error ? err.message : 'Something went wrong',
        variant: 'destructive',
      });
    }
  };

  const progress = (step / (STEPS.length - 1)) * 100;
  const avatarSrc = profilePreviewUrl || 'https://placehold.co/200x200';

  const renderStepContent = () => {
    switch (step) {
      case 0:
        return (
          <div className="text-center">
            <h2 className="text-2xl font-headline mb-2">Welcome to GlintMatch!</h2>
            <p className="text-muted-foreground mb-6">Let's create a standout profile to land your dream job. This will only take a few minutes.</p>
            <Button onClick={handleNext}>
              Get Started <ArrowRight className="ml-2" />
            </Button>
          </div>
        );
      case 1:
        return (
          <div>
            <h2 className="text-xl font-headline mb-4 text-center">Add a Profile Photo</h2>
            <input ref={profileInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={onProfilePhotoChange} />
            <div className="flex flex-col items-center gap-4">
              <Avatar className="w-32 h-32">
                <AvatarImage src={avatarSrc} alt="User avatar" />
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
              <Button type="button" variant="outline" onClick={() => profileInputRef.current?.click()}>
                Upload Photo
              </Button>
              <p className="text-sm text-muted-foreground">Or skip for now — you can add one when you finish.</p>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-headline mb-4 text-center">What should we call you?</h2>
            <div>
              <Label htmlFor="full-name">Full Name</Label>
              <Input
                id="full-name"
                placeholder="e.g. Jane Doe"
                required
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                value={(formData.fullName as string) || ''}
              />
            </div>
            <div>
              <Label htmlFor="headline">Professional Headline</Label>
              <Input
                id="headline"
                placeholder="e.g. Aspiring Frontend Developer"
                onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                value={(formData.headline as string) || ''}
              />
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-headline mb-4 text-center">Your Educational Background</h2>
            <div>
              <Label>College/University</Label>
              <Select value={(formData.college as string) || undefined} onValueChange={(val) => setFormData({ ...formData, college: val })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your college" />
                </SelectTrigger>
                <SelectContent>
                  {mockColleges.map((c) => (
                    <SelectItem key={c.CollegeID} value={c.CollegeName}>
                      {c.CollegeName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Degree/Program</Label>
              <Select value={(formData.degree as string) || undefined} onValueChange={(val) => setFormData({ ...formData, degree: val })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your degree" />
                </SelectTrigger>
                <SelectContent>
                  {mockDegrees.map((d) => (
                    <SelectItem key={d.DegreeID} value={d.DegreeName}>
                      {d.DegreeName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Year of Study</Label>
              <Select value={(formData.year as string) || undefined} onValueChange={(val) => setFormData({ ...formData, year: val })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5].map((y) => (
                    <SelectItem key={y} value={String(y)}>
                      Year {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-headline mb-4 text-center">What are your top skills?</h2>
            <Label htmlFor="skills">Enter skills separated by commas</Label>
            <Textarea
              id="skills"
              placeholder="e.g. TypeScript, Figma, UI/UX, Node.js"
              onChange={(e) => setFormData({ ...formData, skills: e.target.value.split(',').map((s) => s.trim()) })}
              value={((formData.skills as string[]) || []).join(', ')}
            />
            <p className="text-sm text-muted-foreground">Popular skills: React, Figma, Marketing, Python</p>
          </div>
        );
      case 5:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-headline mb-4 text-center">Experience & Projects</h2>
            <Label>Add your work experience and personal projects. You can add more later.</Label>
            <Textarea
              placeholder="Tell us about a role or a project..."
              value={(formData.experience as string) || ''}
              onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
            />
          </div>
        );
      case 6:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-headline mb-4 text-center">Any achievements or certifications?</h2>
            <Label>Add any awards, honors, or certifications.</Label>
            <Textarea
              placeholder="e.g. Dean's List 2023, Google Cloud Certified Associate"
              value={(formData.achievements as string) || ''}
              onChange={(e) => setFormData({ ...formData, achievements: e.target.value })}
            />
            <input ref={certInputRef} type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" multiple className="sr-only" onChange={onCertificateFilesChange} />
            <Button type="button" variant="outline" className="w-full" onClick={() => certInputRef.current?.click()}>
              Upload Certificate (Optional)
            </Button>
            {certificateFiles.length > 0 ? (
              <p className="text-sm text-muted-foreground">{certificateFiles.length} file(s) selected — will upload when you tap Finish.</p>
            ) : null}
          </div>
        );
      case 7:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-headline mb-4 text-center">What are you looking for?</h2>
            <div>
              <Label>Job Type</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {mockJobTypes.map((type) => (
                  <div key={type.id} className="flex items-center space-x-2">
                    <Checkbox id={`type-${type.id}`} />
                    <Label htmlFor={`type-${type.id}`}>{type.name}</Label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <Label>Location Radius ({(formData.radius as number) ?? 25}km)</Label>
              <Slider
                value={[(formData.radius as number) ?? 25]}
                max={100}
                step={5}
                onValueChange={(val) => setFormData({ ...formData, radius: val[0] })}
              />
            </div>
            <div>
              <Label>Preferred Industries</Label>
              <Select value={(formData.industry as string) || undefined} onValueChange={(val) => setFormData({ ...formData, industry: val })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select an industry" />
                </SelectTrigger>
                <SelectContent>
                  {mockJobCategories.map((c) => (
                    <SelectItem key={c.JobCategoryID} value={c.JobTitle}>
                      {c.JobTitle}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        );
      case 8:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-headline mb-4 text-center">Provide Your Resume</h2>
            <p className="text-center text-sm text-muted-foreground -mt-4">This gives our AI the best chance to find you a great match.</p>

            <div>
              <Label htmlFor="cv-text">Option 1: Paste your resume text</Label>
              <Textarea
                id="cv-text"
                placeholder="Paste the full text of your resume here for AI analysis..."
                className="min-h-[120px]"
                value={(formData.cvText as string) || ''}
                onChange={(e) => setFormData({ ...formData, cvText: e.target.value })}
              />
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Or</span>
              </div>
            </div>

            <div>
              <Label htmlFor="cv-file">Option 2: Upload a document</Label>
              <Input id="cv-file" type="file" accept=".pdf,.doc,.docx" className="pt-1.5" onChange={(e) => setCvFile(e.target.files?.[0] || null)} />
              <p className="text-xs text-muted-foreground mt-1">Supported formats: PDF, DOC, DOCX.</p>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Or</span>
              </div>
            </div>

            <Button type="button" variant="secondary" className="w-full" onClick={() => router.push('/cv-builder')}>
              Option 3: Use AI CV Builder
            </Button>
          </div>
        );
      case 9:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-headline mb-4 text-center">Add your social links</h2>
            <div>
              <Label htmlFor="github">GitHub</Label>
              <Input
                id="github"
                placeholder="https://github.com/your-username"
                value={(formData.github as string) || ''}
                onChange={(e) => setFormData({ ...formData, github: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="linkedin">LinkedIn</Label>
              <Input
                id="linkedin"
                placeholder="https://linkedin.com/in/your-profile"
                value={(formData.linkedin as string) || ''}
                onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="portfolio">Portfolio</Label>
              <Input
                id="portfolio"
                placeholder="https://your-portfolio.com"
                value={(formData.portfolio as string) || ''}
                onChange={(e) => setFormData({ ...formData, portfolio: e.target.value })}
              />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Card className="w-full shadow-xl">
      <CardHeader>
        <Progress value={progress} className="w-full" />
      </CardHeader>
      <CardContent>
        <div className="min-h-[350px] flex flex-col justify-center">{renderStepContent()}</div>
        <div className="flex justify-between items-center mt-8">
          <Button variant="ghost" onClick={handlePrev} disabled={step === 0}>
            <ArrowLeft className="mr-2" /> Back
          </Button>
          {step > 0 && (
            <Button variant="link" onClick={handleSkip}>
              Skip
            </Button>
          )}
          {step < STEPS.length - 1 ? (
            <Button onClick={handleNext}>
              Next <ArrowRight className="ml-2" />
            </Button>
          ) : (
            <Button onClick={() => void handleSubmit()}>Finish</Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
