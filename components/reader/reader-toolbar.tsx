"use client";

import {
  ALargeSmall,
  Bookmark,
  BookOpenText,
  Focus,
  Keyboard,
  ListTree,
  RotateCcw,
} from "lucide-react";

import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { useReadingPrefs, useReaderModes } from "@/hooks/use-reading-prefs";
import { cn } from "@/lib/utils";

const SHORTCUTS: [string, string][] = [
  ["⌘/Ctrl K", "Search"],
  ["[", "Previous chapter"],
  ["]", "Next chapter"],
  ["b", "Bookmark chapter"],
  ["t", "Table of contents"],
  ["f", "Focus mode"],
  ["r", "Reading mode"],
  ["?", "This help"],
];

interface ReaderToolbarProps {
  progressPct: number;
  bookmarked: boolean;
  onToggleBookmark: () => void;
  prefs: ReturnType<typeof useReadingPrefs>;
  modes: ReturnType<typeof useReaderModes>;
  onOpenToc: () => void;
  helpOpen: boolean;
  onHelpOpenChange: (open: boolean) => void;
}

export function ReaderToolbar({
  progressPct,
  bookmarked,
  onToggleBookmark,
  prefs,
  modes,
  onOpenToc,
  helpOpen,
  onHelpOpenChange,
}: ReaderToolbarProps) {
  return (
    // Below `sm` the header carries a second row (search + language), so it is
    // ~106px tall there and only 56px once that row collapses.
    <div className="bg-background/85 sticky top-[105px] z-30 -mx-4 mb-6 border-b px-4 py-2 backdrop-blur sm:top-14">
      {/* Full-width rule along the bottom edge: stays legible when the row below
          is too narrow to spare any horizontal space for it. */}
      <Progress
        value={progressPct}
        aria-label={`Reading progress ${progressPct}%`}
        className="absolute inset-x-0 bottom-0 h-1 rounded-none"
      />
      <div className="flex items-center justify-end gap-1">
        <span className="text-muted-foreground me-auto hidden font-mono text-xs sm:inline">
          {progressPct}%
        </span>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onToggleBookmark}
              aria-pressed={bookmarked}
              aria-label={bookmarked ? "Remove bookmark" : "Bookmark chapter"}
            >
              <Bookmark
                className={cn(
                  "size-4",
                  bookmarked && "fill-primary text-primary",
                )}
              />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Bookmark (b)</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="xl:hidden"
              onClick={onOpenToc}
              aria-label="Table of contents"
            >
              <ListTree className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Contents (t)</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => modes.toggle("reading")}
              aria-pressed={modes.modes.reading}
              aria-label="Toggle reading mode (serif)"
            >
              <BookOpenText
                className={cn("size-4", modes.modes.reading && "text-primary")}
              />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Reading mode (r)</TooltipContent>
        </Tooltip>

        <LanguageSwitcher className="mx-1" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => modes.toggle("focus")}
              aria-pressed={modes.modes.focus}
              aria-label="Toggle focus mode"
            >
              <Focus
                className={cn("size-4", modes.modes.focus && "text-primary")}
              />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Focus mode (f)</TooltipContent>
        </Tooltip>

        <Popover>
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Reading preferences"
                >
                  <ALargeSmall className="size-4" />
                </Button>
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent>Text settings</TooltipContent>
          </Tooltip>
          <PopoverContent align="end" className="w-72">
            <div className="grid grid-cols-1 gap-5">
              <div className="grid grid-cols-1 gap-2">
                <div className="flex justify-between">
                  <Label htmlFor="pref-font-size">Font size</Label>
                  <span className="text-muted-foreground font-mono text-xs">
                    {Math.round(prefs.prefs.fontSize * 100)}%
                  </span>
                </div>
                <Slider
                  id="pref-font-size"
                  min={0.85}
                  max={1.35}
                  step={0.05}
                  value={[prefs.prefs.fontSize]}
                  onValueChange={([v]) =>
                    prefs.setPrefs({ ...prefs.prefs, fontSize: v })
                  }
                />
              </div>
              <div className="grid grid-cols-1 gap-2">
                <div className="flex justify-between">
                  <Label htmlFor="pref-line-height">Line height</Label>
                  <span className="text-muted-foreground font-mono text-xs">
                    {prefs.prefs.lineHeight.toFixed(2)}
                  </span>
                </div>
                <Slider
                  id="pref-line-height"
                  min={1.4}
                  max={2.2}
                  step={0.05}
                  value={[prefs.prefs.lineHeight]}
                  onValueChange={([v]) =>
                    prefs.setPrefs({ ...prefs.prefs, lineHeight: v })
                  }
                />
              </div>
              <div className="grid grid-cols-1 gap-2">
                <div className="flex justify-between">
                  <Label htmlFor="pref-measure">Content width</Label>
                  <span className="text-muted-foreground font-mono text-xs">
                    {prefs.prefs.measure}rem
                  </span>
                </div>
                <Slider
                  id="pref-measure"
                  min={30}
                  max={60}
                  step={2}
                  value={[prefs.prefs.measure]}
                  onValueChange={([v]) =>
                    prefs.setPrefs({ ...prefs.prefs, measure: v })
                  }
                />
              </div>
              <Button variant="outline" size="sm" onClick={prefs.reset}>
                <RotateCcw className="size-3.5" /> Reset to defaults
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        <Dialog open={helpOpen} onOpenChange={onHelpOpenChange}>
          <Tooltip>
            <TooltipTrigger asChild>
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Keyboard shortcuts"
                >
                  <Keyboard className="size-4" />
                </Button>
              </DialogTrigger>
            </TooltipTrigger>
            <TooltipContent>Shortcuts (?)</TooltipContent>
          </Tooltip>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Keyboard shortcuts</DialogTitle>
              <DialogDescription>
                Available while reading a chapter.
              </DialogDescription>
            </DialogHeader>
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
              {SHORTCUTS.map(([key, action]) => (
                <div key={key} className="contents">
                  <dt>
                    <kbd className="bg-muted rounded border px-1.5 py-0.5 font-mono text-xs">
                      {key}
                    </kbd>
                  </dt>
                  <dd className="text-muted-foreground">{action}</dd>
                </div>
              ))}
            </dl>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
