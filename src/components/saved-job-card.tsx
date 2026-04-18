"use client";

import type { Job } from '@/lib/mock-data';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { MapPin, Briefcase, Building, Trash2, Eye, DollarSign, Sparkles } from 'lucide-react';
import Image from 'next/image';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from './ui/carousel';
import { toast } from '@/hooks/use-toast';

interface SavedJobCardProps {
  job: Job;
  onDelete: (jobId: string) => void;
}

export function SavedJobCard({ job, onDelete }: SavedJobCardProps) {
  const handleDelete = async () => {
    const uid = localStorage.getItem("userId");
    if (!uid) return;

    try {
      const res = await fetch("/api/saved-jobs", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: uid,
          jobId: job.id,
        }),
      });

      if (res.ok) {
        toast({
          title: "Deleted",
          description: "Job removed from saved jobs",
        });
        onDelete(job.id);
      } else {
        toast({
          title: "Error",
          description: "Failed to delete saved job",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete saved job",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Card className="flex flex-col h-full rounded-xl border border-white/10 bg-white/5 hover:shadow-md hover:border-white/20 transition-all duration-200 cursor-pointer">
          <CardHeader>
            <CardTitle className="font-headline text-xl">{job.title}</CardTitle>
            <CardDescription className="flex items-center gap-2 pt-1">
              <Building className="h-4 w-4" /> {job.company}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow space-y-3">
            <div className="flex items-center text-muted-foreground text-sm">
              <MapPin className="h-4 w-4 mr-2" /> {job.location}
            </div>
            <div className="flex items-center text-muted-foreground text-sm">
              <Briefcase className="h-4 w-4 mr-2" /> {job.type}
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
                {job.requirements.slice(0, 3).map((req) => (
                    <Badge key={req} className="bg-gray-800/50 text-gray-300 border border-gray-700 text-xs">{req}</Badge>
                ))}
            </div>
          </CardContent>
          <CardFooter className="flex justify-between gap-3 pt-4 border-t border-white/5">
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-9 w-9 text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-200"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete();
              }}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            <Button className="flex-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-all duration-200 active:scale-95">
              <Eye className="mr-2 h-4 w-4" />
              View Details
            </Button>
          </CardFooter>
        </Card>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-headline">{job.title}</DialogTitle>
          <DialogDescription className="flex items-center gap-2">
            <Building className="h-4 w-4" /> {job.company}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          {job.images && job.images.length > 0 ? (
            <Carousel className="w-full">
              <CarouselContent>
                {job.images.map((src, index) => (
                  <CarouselItem key={index}>
                    <div className="aspect-w-16 aspect-h-9">
                       <Image 
                        src={src} 
                        alt={`${job.company} workspace ${index + 1}`} 
                        width={600}
                        height={400}
                        className="object-cover w-full h-[250px] rounded-lg"
                      />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              {job.images.length > 1 && (
                <>
                  <CarouselPrevious className="left-2" />
                  <CarouselNext className="right-2" />
                </>
              )}
            </Carousel>
          ) : (
             <div className="w-full h-[250px] bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center border border-white/5 rounded-lg">
                <Building className="w-16 h-16 text-gray-600" />
             </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center text-muted-foreground text-sm">
              <MapPin className="h-4 w-4 mr-2" /> {job.location}
            </div>
            <div className="flex items-center text-muted-foreground text-sm">
              <DollarSign className="h-4 w-4 mr-2" /> {job.salaryRange}
            </div>
            <div className="flex items-center text-muted-foreground text-sm">
              <Briefcase className="h-4 w-4 mr-2" /> {job.type}
            </div>
            <div className="flex items-center text-muted-foreground text-sm">
              <Sparkles className="h-4 w-4 mr-2" /> {job.industry}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-2">Description</h3>
            <p className="text-muted-foreground">{job.description}</p>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-2">Requirements</h3>
            <div className="flex flex-wrap gap-2">
              {job.requirements.map((req) => (
                <Badge key={req} className="bg-gray-800/50 text-gray-300 border border-gray-700">{req}</Badge>
              ))}
            </div>
          </div>

          {job.matchPercentage && (
            <div className="flex items-center gap-2">
              <div className="relative h-10 w-10">
                <svg className="h-full w-full" width="36" height="36" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="18" cy="18" r="16" fill="none" className="stroke-current text-gray-200" strokeWidth="3"></circle>
                  <circle cx="18" cy="18" r="16" fill="none" className="stroke-current text-primary" strokeWidth="3" strokeDasharray={`${job.matchPercentage * 100.5 / 100}, 100.5`} strokeDashoffset="0" transform="rotate(-90 18 18)"></circle>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-primary">{job.matchPercentage}%</div>
              </div>
              <span className="text-sm font-medium text-muted-foreground">Match</span>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
