"use client"

import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { PlusCircle, Trash2 } from "lucide-react";
import { mockJobTypes } from "@/lib/mock-data";
import { useState } from "react";

const jobPostingSchema = z.object({
  title: z.string().min(5),
  company: z.string().min(2),
  location: z.string().min(2),
  workMode: z.enum(["Remote", "On-site", "Hybrid"]),
  salaryRange: z.string().min(3),
  type: z.string().min(1),
  industry: z.string().min(2),
  companyUrl: z.string().optional(),
  description: z.string().min(50),
  requirements: z.array(
    z.object({ value: z.string().min(1) })
  ),
});

type JobPostingFormValues = z.infer<typeof jobPostingSchema>;

export function JobPostingForm() {
  const router = useRouter();
  const [imageFile, setImageFile] = useState<File | null>(null);

  const form = useForm<JobPostingFormValues>({
    resolver: zodResolver(jobPostingSchema),
    defaultValues: {
      title: "",
      company: "",
      location: "",
      workMode: "On-site",
      salaryRange: "",
      type: "Full-time",
      industry: "",
      companyUrl: "",
      description: "",
      requirements: [{ value: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "requirements",
  });

  function convertToBase64(file: File) {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
    });
  }

  async function uploadImage(file: File) {
    const base64 = await convertToBase64(file);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: JSON.stringify({ file: base64 }),
    });

    const data = await res.json();
    return data.url;
  }

  async function onSubmit(data: JobPostingFormValues) {
    try {
      const employerId = typeof window !== "undefined" ? localStorage.getItem("employerId") : null;
      if (!employerId) {
        toast({
          title: "Session expired",
          description: "Please log in as an employer again.",
          variant: "destructive",
        });
        return;
      }

      let imageUrl = "";

      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }

      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          image: imageUrl,
          employerId,
        }),
      });

      if (!res.ok) throw new Error();

      toast({
        title: "Job Posted Successfully!",
        description: `The "${data.title}" position is now live.`,
      });

      router.push("/employer/dashboard");

    } catch (error) {
      console.error(error);

      toast({
        title: "Error",
        description: "Something went wrong while posting the job.",
        variant: "destructive",
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* TITLE */}
          <FormField control={form.control} name="title" render={({ field }) => (
            <FormItem>
              <FormLabel>Job Title</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Senior Frontend Developer" {...field} />
              </FormControl>
            </FormItem>
          )} />

          {/* COMPANY */}
          <FormField control={form.control} name="company" render={({ field }) => (
            <FormItem>
              <FormLabel>Company Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Innovate Inc." {...field} />
              </FormControl>
            </FormItem>
          )} />

          {/* 🔥 IMAGE FIELD (NOW VISIBLE HERE) */}
          <div>
            <Label>Job Image</Label>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            />
          </div>

          {/* LOCATION */}
          <FormField control={form.control} name="location" render={({ field }) => (
            <FormItem>
              <FormLabel>Location</FormLabel>
              <FormControl>
                <Input placeholder="e.g. San Francisco, CA" {...field} />
              </FormControl>
            </FormItem>
          )} />

          {/* REST SAME */}
          <FormField control={form.control} name="salaryRange" render={({ field }) => (
            <FormItem>
              <FormLabel>Salary Range</FormLabel>
              <FormControl>
                <Input placeholder="e.g. $120k - $150k" {...field} />
              </FormControl>
            </FormItem>
          )} />

          <FormField control={form.control} name="workMode" render={({ field }) => (
            <FormItem>
              <FormLabel>Work Mode</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select work mode" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="On-site">On-site</SelectItem>
                  <SelectItem value="Remote">Remote</SelectItem>
                  <SelectItem value="Hybrid">Hybrid</SelectItem>
                </SelectContent>
              </Select>
            </FormItem>
          )} />

          <FormField control={form.control} name="type" render={({ field }) => (
            <FormItem>
              <FormLabel>Job Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select job type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {mockJobTypes.map((jobType) => (
                    <SelectItem key={jobType.id} value={jobType.name}>
                      {jobType.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormItem>
          )} />

          <FormField control={form.control} name="industry" render={({ field }) => (
            <FormItem>
              <FormLabel>Industry</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Technology" {...field} />
              </FormControl>
            </FormItem>
          )} />

          <FormField control={form.control} name="companyUrl" render={({ field }) => (
            <FormItem>
              <FormLabel>Company Website</FormLabel>
              <FormControl>
                <Input placeholder="https://company.com" {...field} />
              </FormControl>
            </FormItem>
          )} />

        </div>

        {/* REST SAME BELOW */}
        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem>
            <FormLabel>Job Description</FormLabel>
            <FormControl>
              <Textarea className="min-h-[150px]" {...field} />
            </FormControl>
          </FormItem>
        )} />

        <div>
          <Label className="mb-4 block">Requirements</Label>

          {fields.map((field, index) => (
            <FormField key={field.id} control={form.control} name={`requirements.${index}.value`} render={({ field }) => (
              <FormItem>
                <div className="flex gap-2">
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  {fields.length > 1 && (
                    <Button type="button" onClick={() => remove(index)}>
                      <Trash2 />
                    </Button>
                  )}
                </div>
              </FormItem>
            )} />
          ))}

          <Button type="button" onClick={() => append({ value: "" })}>
            <PlusCircle className="mr-2" />
            Add Requirement
          </Button>
        </div>

        <Button type="submit">
          {form.formState.isSubmitting ? "Posting..." : "Post Job"}
        </Button>

      </form>
    </Form>
  );
}