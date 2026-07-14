"use client";

import * as React from "react";
import { Maximize2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ZoomableProps {
  label: string;
  children: React.ReactNode;
}

/** Wraps any diagram/image with a fullscreen zoom dialog. */
export function Zoomable({ label, children }: ZoomableProps) {
  return (
    <Dialog>
      <div className="group relative">
        {children}
        <DialogTrigger
          className="bg-background/80 text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute top-2 right-2 rounded-md border p-1.5 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2"
          aria-label={`View ${label} fullscreen`}
        >
          <Maximize2 className="size-4" aria-hidden />
        </DialogTrigger>
      </div>
      <DialogContent className="max-h-[92dvh] w-[min(96vw,80rem)] max-w-none overflow-auto sm:max-w-none">
        <DialogTitle className="sr-only">{label}</DialogTitle>
        <DialogDescription className="sr-only">
          Fullscreen view of {label}
        </DialogDescription>
        <div className="[&_svg]:h-auto [&_svg]:w-full">{children}</div>
      </DialogContent>
    </Dialog>
  );
}
