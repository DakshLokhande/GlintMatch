'use client';

import { useState, type ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { CvTemplate } from '@/components/CvTemplate';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { buildCv, type BuildCvInput } from '@/ai/flows/cv-builder';
import { toast } from '@/hooks/use-toast';
import { ArrowLeft, ArrowRight, PlusCircle, Trash2, CheckCircle2 } from 'lucide-react';
import { mockColleges, mockDegrees } from '@/lib/mock-data';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

type FormState = BuildCvInput & { profileImage?: string };

const initialFormState: FormState = {
  personalDetails: { name: '', email: '', location: '', phone: '' },
  profileImage: '',
  education: [{ institution: '', degree: '', major: '', graduationDate: '' }],
  skills: [],
  projects: [{ name: '', description: '', technologies: [] }],
  experience: [{ title: '', company: '', startDate: '', endDate: '', description: '' }],
  achievements: [],
};

const STEPS = ['Personal', 'Education', 'Experience', 'Projects', 'Skills & Achievements', 'Review & Generate'];

export function CvBuilderForm() {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<FormState>(initialFormState);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCv, setGeneratedCv] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [selectedProfileImage, setSelectedProfileImage] = useState<string | null>(null);
  const [selectedProfileFile, setSelectedProfileFile] = useState<File | null>(null);
  const [cropError, setCropError] = useState<string | null>(null);
  
  const handleNext = () => setStep(prev => Math.min(prev + 1, STEPS.length - 1));
  const handlePrev = () => setStep(prev => Math.max(prev - 1, 0));

  const handleChange = (section: keyof FormState, value: any, index?: number, field?: string) => {
    setFormData(prev => {
      const newFormData = { ...prev };
      if (index !== undefined && field) {
        (newFormData[section] as any[])[index][field] = value;
      } else if (field) {
        (newFormData[section] as any)[field] = value;
      } else {
        (newFormData[section] as any) = value;
      }
      return newFormData;
    });
  };
  
  const addEntry = (section: 'education' | 'experience' | 'projects') => {
    let newEntry;
    if (section === 'education') {
        newEntry = { institution: '', degree: '', major: '', graduationDate: '' };
    } else if (section === 'experience') {
        newEntry = { title: '', company: '', startDate: '', endDate: '', description: '' };
    } else {
        newEntry = { name: '', description: '', technologies: [] };
    }
    setFormData(prev => ({ ...prev, [section]: [...prev[section], newEntry] }));
  };
  
  const removeEntry = (section: 'education' | 'experience' | 'projects', index: number) => {
    setFormData(prev => ({
      ...prev,
      [section]: (prev[section] as any[]).filter((_, i) => i !== index),
    }));
  };

  const cropImageDataUrl = async (dataUrl: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.src = dataUrl;
      image.onload = () => {
        const size = Math.min(image.width, image.height);
        const x = (image.width - size) / 2;
        const y = (image.height - size) / 2;

        const canvas = document.createElement('canvas');
        canvas.width = 300;
        canvas.height = 300;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas not available'));

        ctx.drawImage(image, x, y, size, size, 0, 0, 300, 300);
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      };
      image.onerror = () => reject(new Error('Invalid image')); 
    });
  };

  const handleProfileImageSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setCropError(null);
    setSelectedProfileFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedProfileImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadProfileImage = async () => {
    if (!selectedProfileImage) return;

    setIsUploadingImage(true);
    try {
      const cropped = await cropImageDataUrl(selectedProfileImage);
      const res = await fetch('/api/upload-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file: cropped }),
      });
      if (!res.ok) throw new Error('Upload failed');

      const body = await res.json();
      setFormData(prev => ({ ...prev, profileImage: body.url }));
      toast({ title: 'Profile image uploaded', description: 'Image uploaded successfully' });
      setSelectedProfileImage(null);
      setSelectedProfileFile(null);
    } catch (error) {
      console.error('Profile upload error', error);
      setCropError('Upload failed. Please try another photo.');
      toast({ title: 'Upload failed', description: 'Unable to upload profile photo.', variant: 'destructive' });
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleCancelProfileImage = () => {
    setSelectedProfileImage(null);
    setSelectedProfileFile(null);
    setCropError(null);
  };

  // ✅ CHANGE 1 — FIXED handleGenerate (removed AI dependency)
  const handleGenerate = async () => {
    setIsGenerating(true);

    try {
      // Skip AI completely
      setGeneratedCv("ready");

      toast({
        title: "CV Ready!",
        description: "Preview and download your CV.",
      });

      handleNext();
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  // ✅ CHANGE 3 — FIXED downloadPdf with delay for proper rendering
  const downloadPdf = async () => {
    const element = document.getElementById('cv-preview');
    if (!element) return;

    // 👇 ADD THIS LINE - wait for DOM to render
    await new Promise(res => setTimeout(res, 300));

    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const imgProps = pdf.getImageProperties(imgData);
    const pdfHeight = (imgProps.height * pageWidth) / imgProps.width;

    let heightLeft = pdfHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, pageWidth, pdfHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 0) {
      position = heightLeft - pdfHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pageWidth, pdfHeight);
      heightLeft -= pageHeight;
    }

    pdf.save('resume.pdf');
  };

  const renderStep = () => {
    switch (step) {
      case 0: // Personal
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><Label htmlFor="name">Full Name</Label><Input id="name" value={formData.personalDetails.name} onChange={e => handleChange('personalDetails', e.target.value, undefined, 'name')} /></div>
              <div><Label htmlFor="email">Email</Label><Input id="email" type="email" value={formData.personalDetails.email} onChange={e => handleChange('personalDetails', e.target.value, undefined, 'email')} /></div>
              <div><Label htmlFor="location">Location (City, Country)</Label><Input id="location" value={formData.personalDetails.location} onChange={e => handleChange('personalDetails', e.target.value, undefined, 'location')} /></div>
              <div><Label htmlFor="phone">Phone (Optional)</Label><Input id="phone" type="tel" value={formData.personalDetails.phone ?? ''} onChange={e => handleChange('personalDetails', e.target.value, undefined, 'phone')} /></div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-image">Upload Professional Photo</Label>
              <Input
                id="profile-image"
                type="file"
                accept="image/*"
                onChange={handleProfileImageSelect}
              />

              {selectedProfileImage ? (
                <div className="border border-primary/50 rounded-lg p-3 bg-primary/5 dark:bg-slate-900">
                  <p className="text-sm font-medium">Preview (crop will be center square):</p>
                  <img src={selectedProfileImage} alt="selected preview" className="h-28 w-28 rounded-full object-cover mt-2" />
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" onClick={handleUploadProfileImage} disabled={isUploadingImage}>Crop & Upload</Button>
                    <Button size="sm" variant="outline" onClick={handleCancelProfileImage}>Cancel</Button>
                  </div>
                </div>
              ) : null}

              {formData.profileImage ? (
                <div className="flex items-center gap-3">
                  <img
                    src={formData.profileImage}
                    alt="Profile preview"
                    className="h-20 w-20 rounded-full object-cover border border-primary"
                  />
                  <span className="text-sm text-foreground">Uploaded professional profile photo</span>
                </div>
              ) : null}

              {isUploadingImage && <p className="text-sm text-muted-foreground">Uploading image...</p>}
              {cropError && <p className="text-sm text-destructive">{cropError}</p>}
            </div>
          </div>
        );
      case 1: // Education
        return (
          <div className="space-y-4">
            {formData.education.map((edu, i) => (
              <Card key={i}>
                <CardContent className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 relative">
                   {formData.education.length > 1 && <Button variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => removeEntry('education', i)}><Trash2 className="h-4 w-4" /></Button>}
                  
                  <div>
                    <Label>Institution</Label>
                    <Select onValueChange={value => handleChange('education', value, i, 'institution')} value={edu.institution}>
                      <SelectTrigger><SelectValue placeholder="Select your college" /></SelectTrigger>
                      <SelectContent>
                        {mockColleges.map(college => (
                          <SelectItem key={college.CollegeID} value={college.CollegeName}>{college.CollegeName}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Degree</Label>
                     <Select onValueChange={value => handleChange('education', value, i, 'degree')} value={edu.degree}>
                      <SelectTrigger><SelectValue placeholder="Select your degree" /></SelectTrigger>
                      <SelectContent>
                        {mockDegrees.map(degree => (
                          <SelectItem key={degree.DegreeID} value={degree.DegreeName}>{degree.DegreeName}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div><Label>Major/Field of Study</Label><Input value={edu.major} onChange={e => handleChange('education', e.target.value, i, 'major')} /></div>
                  <div><Label>Graduation Date</Label><Input value={edu.graduationDate} onChange={e => handleChange('education', e.target.value, i, 'graduationDate')} /></div>
                </CardContent>
              </Card>
            ))}
            <Button variant="outline" onClick={() => addEntry('education')}><PlusCircle className="mr-2 h-4 w-4" />Add Education</Button>
          </div>
        );
      case 2: // Experience
        return (
            <div className="space-y-4">
            {formData.experience.map((exp, i) => (
              <Card key={i}>
                <CardContent className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 relative">
                  {formData.experience.length > 1 && <Button variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => removeEntry('experience', i)}><Trash2 className="h-4 w-4" /></Button>}
                  <div><Label>Job Title</Label><Input value={exp.title} onChange={e => handleChange('experience', e.target.value, i, 'title')} /></div>
                  <div><Label>Company</Label><Input value={exp.company} onChange={e => handleChange('experience', e.target.value, i, 'company')} /></div>
                  <div><Label>Start Date</Label><Input value={exp.startDate} onChange={e => handleChange('experience', e.target.value, i, 'startDate')} /></div>
                  <div><Label>End Date (or 'Present')</Label><Input value={exp.endDate ?? ''} onChange={e => handleChange('experience', e.target.value, i, 'endDate')} /></div>
                  <div className="md:col-span-2"><Label>Description</Label><Textarea value={exp.description} onChange={e => handleChange('experience', e.target.value, i, 'description')} /></div>
                </CardContent>
              </Card>
            ))}
            <Button variant="outline" onClick={() => addEntry('experience')}><PlusCircle className="mr-2 h-4 w-4" />Add Experience</Button>
          </div>
        );
      case 3: // Projects
        return (
            <div className="space-y-4">
            {formData.projects.map((proj, i) => (
              <Card key={i}>
                <CardContent className="p-4 grid grid-cols-1 gap-4 relative">
                  {formData.projects.length > 1 && <Button variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => removeEntry('projects', i)}><Trash2 className="h-4 w-4" /></Button>}
                  <div><Label>Project Name</Label><Input value={proj.name} onChange={e => handleChange('projects', e.target.value, i, 'name')} /></div>
                  <div><Label>Description</Label><Textarea value={proj.description} onChange={e => handleChange('projects', e.target.value, i, 'description')} /></div>
                  <div><Label>Technologies (comma separated)</Label><Input value={proj.technologies.join(', ')} onChange={e => handleChange('projects', e.target.value.split(',').map(s => s.trim()), i, 'technologies')} /></div>
                </CardContent>
              </Card>
            ))}
            <Button variant="outline" onClick={() => addEntry('projects')}><PlusCircle className="mr-2 h-4 w-4" />Add Project</Button>
          </div>
        );
      case 4: // Skills & Achievements
        return (
            <div className="space-y-4">
                <div><Label>Skills (comma separated)</Label><Input value={formData.skills.join(', ')} onChange={e => setFormData({...formData, skills: e.target.value.split(',').map(s => s.trim())})} /></div>
                <div><Label>Achievements (comma separated)</Label><Input value={formData.achievements.join(', ')} onChange={e => setFormData({...formData, achievements: e.target.value.split(',').map(s => s.trim())})} /></div>
            </div>
        );
       case 5: // Review
        if (isGenerating) return <div>Generating...</div>
        
        // ✅ FIXED: Removed JSON.parse crash - now directly show CV preview
        if (generatedCv) {
          return (
            <div className="text-center space-y-4">
              <h3 className="text-xl font-headline">Your CV is Ready</h3>

              <div className="flex flex-col sm:flex-row gap-2 justify-center">
                <Button onClick={() => setShowPreview(prev => !prev)}>
                  {showPreview ? 'Hide Preview' : 'Preview CV'}
                </Button>

                <Button
                  onClick={downloadPdf}
                  disabled={!showPreview}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Download CV
                </Button>
              </div>

              {showPreview && (
                <div className="mt-6" id="cv-preview">
                  <CvTemplate
                    name={formData.personalDetails.name}
                    email={formData.personalDetails.email}
                    phone={formData.personalDetails.phone}
                    location={formData.personalDetails.location}
                    profileImage={formData.profileImage}
                    education={formData.education}
                    experience={formData.experience}
                    projects={formData.projects}
                    skills={formData.skills}
                    achievements={formData.achievements}
                  />
                </div>
              )}
            </div>
          );
        }
        
        return (
            <div className='text-center space-y-4'>
                <h3 className="text-xl font-headline">Ready to Generate?</h3>
                <p className="text-muted-foreground">Review your information in the previous steps, then click the button below to generate your CV with AI.</p>
                <div className="flex flex-col sm:flex-row gap-2 justify-center">
                  <Button onClick={() => setShowPreview(prev => !prev)}>
                    {showPreview ? 'Hide Preview' : 'Preview CV'}
                  </Button>
                  <Button 
                    onClick={downloadPdf} 
                    disabled={!showPreview}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    Download CV
                  </Button>
                </div>

                {showPreview && (
                  <div className="mt-6" id="cv-preview">
                    <CvTemplate
                      name={formData.personalDetails.name}
                      email={formData.personalDetails.email}
                      phone={formData.personalDetails.phone}
                      location={formData.personalDetails.location}
                      profileImage={formData.profileImage}
                      education={formData.education}
                      experience={formData.experience}
                      projects={formData.projects}
                      skills={formData.skills}
                      achievements={formData.achievements}
                    />
                  </div>
                )}

                <Button onClick={handleGenerate} disabled={isGenerating} className="mt-4">
                    {isGenerating ? 'Generating...' : 'Generate CV'}
                </Button>
            </div>
        )
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <div className="text-sm font-medium text-gray-300">Step {step + 1} of {STEPS.length}</div>
          <h3 className="text-2xl font-headline font-bold text-white">{STEPS[step]}</h3>
          <div className="text-sm text-gray-400">{Math.round((step / (STEPS.length - 1)) * 100)}%</div>
        </div>
        <div className="space-y-2">
          <Progress value={(step / (STEPS.length - 1)) * 100} className="h-2" />
          <div className="flex gap-1 justify-between">
            {STEPS.map((s, i) => (
              <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                i < step ? 'bg-purple-500' : i === step ? 'bg-purple-400' : 'bg-gray-700'
              }`} />
            ))}
          </div>
        </div>
      </div>
      
      <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-8 min-h-[400px]">
        {renderStep()}
      </div>

      <div className="flex justify-between gap-3">
        <Button 
          variant="outline" 
          onClick={handlePrev} 
          disabled={step === 0}
          className="border border-gray-600 text-gray-300 hover:bg-gray-800/50 transition-all duration-200 active:scale-95 hover:shadow-md"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Previous
        </Button>
        {step < STEPS.length - 2 ? (
            <Button 
              onClick={handleNext}
              className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-all duration-200 active:scale-95 hover:shadow-lg"
            >
              Next <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
        ) : step === STEPS.length - 2 ? (
             <Button 
              onClick={handleNext}
              className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-all duration-200 active:scale-95 hover:shadow-lg"
            >
              Review & Generate <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
        ) : step === STEPS.length -1 && !generatedCv ? (
            <Button 
              onClick={handleGenerate} 
              disabled={isGenerating}
              className="bg-green-600 hover:bg-green-700 text-white transition-all duration-200 active:scale-95 hover:shadow-lg"
            >
                {isGenerating ? 'Generating...' : 'Generate CV'}
            </Button>
        )
        : null}
      </div>
    </div>
  );
}