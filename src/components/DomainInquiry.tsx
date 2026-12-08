import { useState } from "react";
import { CheckCircle, Globe, Loader2, Mail, Send } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const inquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100, "Please use at most 100 characters."),
  email: z.string().trim().email("Please enter a valid email address.").max(255, "Please use at most 255 characters."),
  message: z.string().trim().min(10, "Please write at least 10 characters.").max(2000, "Please use at most 2,000 characters."),
  website: z.string().max(0),
});

type InquiryFields = z.infer<typeof inquirySchema>;
type InquiryErrors = Partial<Record<keyof InquiryFields, string>>;

const EMPTY_FIELDS: InquiryFields = { name: "", email: "", message: "", website: "" };

export const DomainInquiry = () => {
  const [open, setOpen] = useState(false);
  const [fields, setFields] = useState<InquiryFields>(EMPTY_FIELDS);
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const { toast } = useToast();

  const updateField = (field: keyof InquiryFields, value: string) => {
    setFields((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = inquirySchema.safeParse(fields);

    if (!parsed.success) {
      const flattened = parsed.error.flatten().fieldErrors;
      setErrors({
        name: flattened.name?.[0],
        email: flattened.email?.[0],
        message: flattened.message?.[0],
      });
      return;
    }

    setStatus("submitting");
    try {
      const { error } = await supabase.functions.invoke("domain-inquiry", { body: parsed.data });
      if (error) throw error;
      setStatus("success");
      setFields(EMPTY_FIELDS);
    } catch {
      setStatus("idle");
      toast({
        title: "Inquiry not sent",
        description: "Please try again or email info@ahansdampf.de directly.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Globe className="h-4 w-4" />
          Buy this domain
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>Make a domain inquiry</DialogTitle>
          <DialogDescription>
            Interested in purchasing isthatstilltrue.com? Send a message to the domain owner.
          </DialogDescription>
        </DialogHeader>

        {status === "success" ? (
          <div className="space-y-4 py-4 text-center">
            <CheckCircle className="mx-auto h-10 w-10 text-primary" />
            <div>
              <h3 className="font-semibold">Inquiry received</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Your message has been saved for the domain owner.
              </p>
            </div>
            <Button asChild variant="outline" className="gap-2">
              <a href="mailto:info@ahansdampf.de?subject=Domain%20inquiry%20for%20isthatstilltrue.com">
                <Mail className="h-4 w-4" />
                Email the owner directly
              </a>
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="domain-inquiry-name">Name</Label>
              <Input
                id="domain-inquiry-name"
                value={fields.name}
                onChange={(event) => updateField("name", event.target.value)}
                maxLength={100}
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "domain-inquiry-name-error" : undefined}
              />
              {errors.name && <p id="domain-inquiry-name-error" className="text-sm text-destructive">{errors.name}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="domain-inquiry-email">Email</Label>
              <Input
                id="domain-inquiry-email"
                type="email"
                value={fields.email}
                onChange={(event) => updateField("email", event.target.value)}
                maxLength={255}
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "domain-inquiry-email-error" : undefined}
              />
              {errors.email && <p id="domain-inquiry-email-error" className="text-sm text-destructive">{errors.email}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="domain-inquiry-message">Your offer or question</Label>
              <Textarea
                id="domain-inquiry-message"
                value={fields.message}
                onChange={(event) => updateField("message", event.target.value)}
                maxLength={2000}
                rows={5}
                placeholder="Tell the owner what you would like to know or offer."
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "domain-inquiry-message-error" : undefined}
              />
              <div className="flex justify-between gap-3">
                {errors.message ? <p id="domain-inquiry-message-error" className="text-sm text-destructive">{errors.message}</p> : <span />}
                <span className="text-xs text-muted-foreground">{fields.message.length}/2000</span>
              </div>
            </div>
            <div className="absolute -left-[9999px]" aria-hidden="true">
              <Label htmlFor="domain-inquiry-website">Website</Label>
              <Input
                id="domain-inquiry-website"
                value={fields.website}
                onChange={(event) => updateField("website", event.target.value)}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>
            <Button type="submit" disabled={status === "submitting"} className="w-full gap-2">
              {status === "submitting" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {status === "submitting" ? "Sending inquiry…" : "Send inquiry"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
