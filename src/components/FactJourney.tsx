import { useState } from "react";
import { Bookmark, ChevronDown, Compass, ExternalLink, Loader2, Shuffle, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Progress } from "@/components/ui/progress";
import type { SavedFact } from "@/types/facts";

interface FactJourneyProps {
  savedFacts: SavedFact[];
  isExploring: boolean;
  onExploreAnotherYear: () => void;
  onRemoveFact: (id: string) => void;
}

const COLLECTION_GOAL = 8;

export const FactJourney = ({
  savedFacts,
  isExploring,
  onExploreAnotherYear,
  onRemoveFact,
}: FactJourneyProps) => {
  const [collectionOpen, setCollectionOpen] = useState(false);
  const progress = Math.min((savedFacts.length / COLLECTION_GOAL) * 100, 100);

  return (
    <Card className="mt-8 border-primary/20 shadow-glow">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Compass className="h-5 w-5 text-primary" />
              Your curiosity trail
            </CardTitle>
            <CardDescription className="mt-2">
              Save your favorite discoveries, then jump to another year for eight new facts.
            </CardDescription>
          </div>
          <Badge variant="secondary" className="w-fit gap-1">
            <Bookmark className="h-3 w-3" />
            {savedFacts.length} saved
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <div className="flex justify-between gap-4 text-sm">
            <span className="font-medium">Collection progress</span>
            <span className="text-muted-foreground">{Math.min(savedFacts.length, COLLECTION_GOAL)} / {COLLECTION_GOAL}</span>
          </div>
          <Progress value={progress} aria-label="Saved fact collection progress" />
          <p className="text-xs text-muted-foreground">
            {savedFacts.length >= COLLECTION_GOAL
              ? "Collection complete — keep exploring to make it even bigger."
              : `Save ${COLLECTION_GOAL - savedFacts.length} more ${COLLECTION_GOAL - savedFacts.length === 1 ? "fact" : "facts"} to complete your first collection.`}
            {" "}Saved on this device.
          </p>
        </div>

        <Button onClick={onExploreAnotherYear} disabled={isExploring} className="w-full gap-2">
          {isExploring ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shuffle className="h-4 w-4" />}
          Explore another year
        </Button>

        {savedFacts.length > 0 && (
          <Collapsible open={collectionOpen} onOpenChange={setCollectionOpen}>
            <CollapsibleTrigger asChild>
              <Button variant="outline" className="w-full justify-between">
                <span>Open my saved facts</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${collectionOpen ? "rotate-180" : ""}`} />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-3 space-y-3">
              {savedFacts.map((fact) => (
                <article key={fact.id} className="rounded-lg border bg-muted/30 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Badge variant="outline" className="mb-2">{fact.category}</Badge>
                      <h3 className="text-sm font-semibold leading-relaxed">{fact.fact}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {fact.country} • Graduated {fact.graduationYear}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onRemoveFact(fact.id)}
                      aria-label={`Remove saved fact: ${fact.fact}`}
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  {fact.sourceUrl && (
                    <a
                      href={fact.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                    >
                      {fact.sourceName || "View source"}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </article>
              ))}
            </CollapsibleContent>
          </Collapsible>
        )}
      </CardContent>
    </Card>
  );
};
