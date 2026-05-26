import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { askExpert, countMyPending, getMyExpertQueries, ExpertQuery } from "@/services/expertQueryService";
import { UserCheck, Loader2, Sparkles, CheckCircle2, Clock } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface Props {
  question: string;
  aiAnswer: string;
  conversationId?: string | null;
}

const ExpertResponseWidget = ({ question, aiAnswer, conversationId }: Props) => {
  const { toast } = useToast();
  const [myQueries, setMyQueries] = useState<ExpertQuery[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const refresh = async () => {
    try {
      const [all, c] = await Promise.all([getMyExpertQueries(), countMyPending()]);
      setMyQueries(all);
      setPendingCount(c);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  // Find any expert query that was forwarded for this same question
  const existing = myQueries.find((q) => q.question === question);

  const handleAsk = async () => {
    if (pendingCount >= 5) {
      toast({
        title: "Limit reached",
        description: "You can have at most 5 pending expert questions. Please wait for responses.",
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);
    try {
      await askExpert({ question, aiAnswer, conversationId });
      toast({ title: "Sent to expert", description: "An expert will respond soon." });
      await refresh();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return null;

  // Already answered by expert
  if (existing?.status === "answered" && existing.expert_answer) {
    return (
      <Card className="mt-2 border-primary/40 bg-primary/5">
        <CardContent className="p-3 space-y-1.5">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-primary" />
            <span className="text-xs font-semibold text-primary">Expert Response</span>
            <Badge variant="default" className="text-[10px]">
              <CheckCircle2 className="h-2.5 w-2.5 mr-0.5" /> answered
            </Badge>
          </div>
          <div className="text-sm prose prose-sm dark:prose-invert max-w-none">
            <ReactMarkdown>{existing.expert_answer}</ReactMarkdown>
          </div>
          {existing.answered_at && (
            <p className="text-[10px] text-muted-foreground">
              {new Date(existing.answered_at).toLocaleString()}
            </p>
          )}
        </CardContent>
      </Card>
    );
  }

  // Already sent, waiting
  if (existing?.status === "pending") {
    return (
      <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground px-1">
        <Clock className="h-3 w-3" />
        <span>Sent to expert — awaiting response.</span>
      </div>
    );
  }

  // Not yet sent → show button
  const reached = pendingCount >= 5;
  return (
    <div className="mt-2">
      <Button
        variant="outline"
        size="sm"
        className="h-7 text-xs"
        onClick={handleAsk}
        disabled={submitting || reached}
        title={reached ? "You already have 5 pending expert questions." : undefined}
      >
        {submitting ? (
          <Loader2 className="h-3 w-3 mr-1 animate-spin" />
        ) : (
          <Sparkles className="h-3 w-3 mr-1" />
        )}
        Ask an Expert {reached ? "(limit 5 reached)" : `(${5 - pendingCount} left)`}
      </Button>
    </div>
  );
};

export default ExpertResponseWidget;
