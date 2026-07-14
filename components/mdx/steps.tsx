/** Numbered procedure. Use only for genuine sequences (algorithms, config flows). */
export function Steps({ children }: { children: React.ReactNode }) {
  return (
    <div className="steps my-6 [counter-reset:step] [&>h3]:relative [&>h3]:mt-8 [&>h3]:pl-11 [&>h3]:[counter-increment:step] [&>h3]:before:absolute [&>h3]:before:left-0 [&>h3]:before:top-1/2 [&>h3]:before:size-8 [&>h3]:before:-translate-y-1/2 [&>h3]:before:rounded-full [&>h3]:before:border [&>h3]:before:border-primary/40 [&>h3]:before:bg-primary/5 [&>h3]:before:text-center [&>h3]:before:font-mono [&>h3]:before:text-sm [&>h3]:before:leading-8 [&>h3]:before:text-primary [&>h3]:before:content-[counter(step)] [&>*:not(h3)]:ml-11">
      {children}
    </div>
  );
}
