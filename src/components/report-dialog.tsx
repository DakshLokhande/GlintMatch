"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { Flag } from "lucide-react";

interface ReportDialogProps {
  reportedType: 'user' | 'employer' | 'job';
  reportedId: string;
  trigger?: React.ReactNode;
}

const reportReasons = {
  user: [
    "Fake profile",
    "Inappropriate behavior",
    "Harassment",
    "Spam",
    "Misleading information",
    "Violation of terms"
  ],
  employer: [
    "Fake job posting",
    "Discrimination",
    "Harassment",
    "Misleading job description",
    "Non-payment",
    "Violation of terms"
  ],
  job: [
    "Misleading description",
    "Spam",
    "Duplicate posting",
    "Inappropriate content",
    "Expired job",
    "Violation of terms"
  ]
};

export function ReportDialog({ reportedType, reportedId, trigger }: ReportDialogProps) {
  const [open, setOpen] = useState(false);
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const reasons = reportReasons[reportedType];

  const handleReasonChange = (reason: string, checked: boolean) => {
    if (checked) {
      if (selectedReasons.length < 3) {
        setSelectedReasons([...selectedReasons, reason]);
      }
    } else {
      setSelectedReasons(selectedReasons.filter(r => r !== reason));
    }
  };

  const handleAllOfTheAbove = () => {
    setSelectedReasons(reasons);
  };

  const handleSubmit = async () => {
    if (selectedReasons.length === 0) {
      toast({
        title: "Select at least one reason",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportedType,
          reportedId,
          reasons: selectedReasons,
          description: description.trim() || undefined,
        }),
      });

      if (!res.ok) throw new Error();

      toast({
        title: "Report submitted",
        description: "Thank you for your report. We will review it shortly.",
      });

      setOpen(false);
      setSelectedReasons([]);
      setDescription("");
    } catch (error) {
      toast({
        title: "Failed to submit report",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Flag className="w-4 h-4 mr-2" />
            Report
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Report {reportedType}</DialogTitle>
          <DialogDescription>
            Please select the reasons for reporting this {reportedType}. You can select up to 3 reasons.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            {reasons.map((reason) => (
              <div key={reason} className="flex items-center space-x-2">
                <Checkbox
                  id={reason}
                  checked={selectedReasons.includes(reason)}
                  onCheckedChange={(checked) => handleReasonChange(reason, checked as boolean)}
                  disabled={!selectedReasons.includes(reason) && selectedReasons.length >= 3}
                />
                <label htmlFor={reason} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  {reason}
                </label>
              </div>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleAllOfTheAbove}
            disabled={selectedReasons.length === reasons.length}
          >
            All of the above
          </Button>
          <Textarea
            placeholder="Additional details (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[80px]"
          />
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleSubmit} disabled={isSubmitting || selectedReasons.length === 0}>
            {isSubmitting ? "Submitting..." : "Submit Report"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}