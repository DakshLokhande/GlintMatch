
import type { Job } from '@/lib/mock-data';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from './ui/button';
import { MapPin, DollarSign, Briefcase, Building, Sparkles, Eye, Flag } from 'lucide-react';
import Image from 'next/image';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from './ui/carousel';
import { ReportDialog } from './report-dialog';

interface JobCardProps {
  job: Job;
}

const JobCard = ({ job }: JobCardProps) => {
  return (
    <Card className="w-full h-full flex flex-col rounded-xl border border-white/10 bg-gradient-to-br from-gray-900 to-gray-950 shadow-md backdrop-blur-0 hover:shadow-lg hover:border-white/20 transition-all duration-300 group overflow-hidden hover:scale-[1.02]">
      <div className="relative">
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
                        className="object-cover w-full h-[250px]"
                        data-ai-hint="office workspace"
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
             <div className="w-full h-[250px] bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center border-b border-white/5">
                <Building className="w-16 h-16 text-gray-600" />
             </div>
          )}

      </div>

      <div className="px-5 pt-4 flex justify-end">
        <ReportDialog
          reportedType="job"
          reportedId={job.id}
          trigger={
            <Button
              variant="ghost"
              size="icon"
              className="bg-white/10 text-white hover:bg-white/20 border border-white/10 shadow-sm"
              aria-label="Report job"
            >
              <Flag className="h-4 w-4" />
            </Button>
          }
        />
      </div>

      <div className="p-5 md:p-6 flex flex-col flex-grow space-y-4">
        {job.isAIPick && (
            <Badge className="bg-purple-500/30 border border-purple-400/50 text-purple-200 mb-3 w-fit font-medium text-xs">
              <Sparkles className="mr-2 h-4 w-4" />
              Suggested for you
            </Badge>
          )}
        <CardTitle className="font-headline text-2xl font-semibold tracking-tight mt-1">{job.title}</CardTitle>
        <CardDescription className="flex items-center gap-2 pt-1">
          <Building className="h-4 w-4" /> {job.company}
        </CardDescription>
        
        <div className="flex-grow mt-4 space-y-3">
          <div className="flex items-center text-muted-foreground text-sm">
            <MapPin className="h-4 w-4 mr-2" /> {job.location}
          </div>
          <div className="flex items-center text-muted-foreground text-sm">
            <DollarSign className="h-4 w-4 mr-2" /> {job.salaryRange}
          </div>
          <div className="flex items-center text-muted-foreground text-sm">
            <Briefcase className="h-4 w-4 mr-2" /> {job.type}
          </div>
           <div className="flex flex-wrap gap-2 pt-3 border-t border-white/5 pt-4">
              {job.requirements.slice(0, 4).map((req) => (
                  <Badge key={req} className="bg-gray-800/50 text-gray-300 border border-gray-700 text-xs">{req}</Badge>
              ))}
          </div>
        </div>
        
        <CardFooter className="p-0 pt-6 flex justify-between items-center">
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
          <div className="flex gap-2">
            <Button className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg px-4 py-2 transition-all duration-200 active:scale-95 hover:shadow-md">
              <Eye className="mr-2 h-4 w-4"/>
              View Details
            </Button>
          </div>
        </CardFooter>
      </div>
    </Card>
  );
};

export default JobCard;
