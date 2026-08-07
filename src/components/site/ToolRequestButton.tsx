import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { submitToolRequest } from "@/lib/tool-request.functions";
import { FEATURES } from "@/lib/feature-flags";

export function ToolRequestButton() {
  const [open, setOpen] = useState(false);
  const [toolName, setToolName] = useState("");
  const [details, setDetails] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = useServerFn(submitToolRequest);

  if (!FEATURES.toolRequests) return null;

  const resetForm = () => {
    setToolName("");
    setDetails("");
    setEmail("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (toolName.trim().length < 2) {
      toast.error("Tell us the name of the tool you'd like.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await submit({ data: { toolName, details, email } });
      if (!result.ok) {
        toast.error("Too many requests from this device recently. Please try again later.");
        return;
      }
      toast.success("Thanks! Your request has been sent.");
      resetForm();
      setOpen(false);
    } catch {
      toast.error("Could not send your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button
        onClick={() => setOpen(true)}
        size="icon"
        className="fixed bottom-4 right-4 z-40 size-12 rounded-full shadow-lg min-[480px]:bottom-6 min-[480px]:right-6 min-[480px]:size-14"
        aria-label="Request a tool"
        title="Request a tool"
      >
        <Plus className="size-6" />
      </Button>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Request a tool</DialogTitle>
          <DialogDescription>Tell us what tool you'd like to see on a2zutil.dev.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tool-request-name">Tool name</Label>
            <Input
              id="tool-request-name"
              value={toolName}
              onChange={(e) => setToolName(e.target.value)}
              placeholder="e.g. YAML formatter"
              maxLength={200}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tool-request-details">Details (optional)</Label>
            <Textarea
              id="tool-request-details"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="What should it do?"
              maxLength={2000}
              rows={4}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tool-request-email">Email (optional)</Label>
            <Input
              id="tool-request-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Only if you'd like to hear back"
              maxLength={320}
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
              Send request
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
