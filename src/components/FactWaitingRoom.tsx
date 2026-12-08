import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Loader2 } from "lucide-react";

const STEPS = [
  { at: 0, label: "Reading what schools taught in {year}…", icon: "🔍" },
  { at: 8, label: "Matching it against today's science…", icon: "📚" },
  { at: 20, label: "Picking the 8 most surprising myths…", icon: "🔬" },
  { at: 34, label: "Checking every source — almost done!", icon: "✨" },
];

const QUIZ = [
  { q: "Glass is a slow-moving liquid.", truth: false, a: "Glass is an amorphous solid. Old windows are thicker at the bottom because of how they were made." },
  { q: "Pluto is the ninth planet.", truth: false, a: "Since 2006 Pluto has been classified as a dwarf planet." },
  { q: "Cleopatra lived closer to the iPhone than to the building of the Great Pyramid.", truth: true, a: "About 2,500 years separate her from the pyramid, but only about 2,040 from the iPhone." },
  { q: "Your tongue has separate zones for sweet, sour, salty and bitter.", truth: false, a: "The 'tongue map' is a myth. All taste qualities are sensed across the whole tongue." },
  { q: "Vikings wore horned helmets.", truth: false, a: "No horned Viking battle helmet has ever been found. The look comes from 19th-century opera costumes." },
  { q: "Humans share roughly 60% of their genes with bananas.", truth: true, a: "Many basic cell genes are shared, though the overall DNA match is much lower." },
  { q: "The Great Wall of China is visible from space with the naked eye.", truth: false, a: "Astronauts report it is too narrow to see unaided from orbit." },
  { q: "Bats are blind.", truth: false, a: "All bats can see, and many see quite well. Echolocation is an extra sense." },
];

export const FactWaitingRoom = ({ year }: { year: string }) => {
  const [seconds, setSeconds] = useState(0);
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * QUIZ.length));
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const step = STEPS.reduce((cur, s, i) => (seconds >= s.at ? i : cur), 0);
  // Eases toward 95% so the bar never claims to be done before the facts arrive.
  const progress = useMemo(() => Math.min(95, Math.round(95 * (1 - Math.exp(-seconds / 22)))), [seconds]);
  const item = QUIZ[idx];

  const pick = (v: boolean) => {
    if (answer !== null) return;
    setAnswer(v);
    setScore((s) => ({ right: s.right + (v === item.truth ? 1 : 0), total: s.total + 1 }));
  };
  const next = () => { setAnswer(null); setIdx((i) => (i + 1) % QUIZ.length); };

  return (
    <div className="space-y-4 animate-fade-in">
      <Card className="p-5 sm:p-6 bg-card/80 backdrop-blur border-primary/20">
        <div className="h-2 w-full rounded-full bg-muted overflow-hidden" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Research progress">
          <div className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-1000" style={{ width: `${progress}%` }} />
        </div>
        <ol className="mt-4 space-y-2">
          {STEPS.map((s, i) => (
            <li key={i} className={`flex items-center gap-3 text-sm transition-opacity ${i > step ? "opacity-40" : "opacity-100"}`}>
              <span className="w-5 flex justify-center">
                {i < step ? <Check className="h-4 w-4 text-primary" /> : i === step ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : <span>{s.icon}</span>}
              </span>
              <span className={i === step ? "font-medium text-foreground" : "text-muted-foreground"}>{s.label.replace("{year}", year)}</span>
            </li>
          ))}
        </ol>
      </Card>

      <Card className="p-5 sm:p-6 bg-gradient-to-br from-primary/10 via-card to-accent/10 border-primary/20">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">While you wait: still true?</p>
          {score.total > 0 && <span className="text-xs text-muted-foreground">{score.right}/{score.total} right</span>}
        </div>
        <p className="text-lg sm:text-xl font-semibold text-foreground leading-snug">{item.q}</p>
        {answer === null ? (
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button variant="outline" onClick={() => pick(true)}>Still true</Button>
            <Button variant="outline" onClick={() => pick(false)}>Debunked</Button>
          </div>
        ) : (
          <div className="mt-4 space-y-3 animate-fade-in">
            <p className={`font-semibold ${answer === item.truth ? "text-primary" : "text-destructive"}`}>
              {answer === item.truth ? "Correct!" : "Not quite!"} {item.truth ? "It's true." : "It's a myth."}
            </p>
            <p className="text-sm text-muted-foreground">{item.a}</p>
            <Button size="sm" onClick={next}>Next question</Button>
          </div>
        )}
      </Card>
    </div>
  );
};
