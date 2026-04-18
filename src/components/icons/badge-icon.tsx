
'use client';

import type { Badge } from '@/lib/mock-data';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface BadgeIconProps {
    badge: Badge;
}

export function BadgeIcon({ badge }: BadgeIconProps) {
    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className="flex items-center justify-center h-8 w-8 rounded-full bg-accent text-accent-foreground text-lg cursor-pointer">
                        {badge.icon}
                    </div>
                </TooltipTrigger>
                <TooltipContent>
                    <p className="font-bold">{badge.name}</p>
                    <p className="text-sm text-muted-foreground">{badge.description}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}
