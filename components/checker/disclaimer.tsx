import { Info, ShieldCheck } from 'lucide-react'

export function Disclaimer() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 md:px-6">
        <div className="flex items-start gap-3 rounded-xl border border-primary/15 bg-accent/50 p-4 text-sm leading-relaxed text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-pretty">
            <span className="font-semibold text-foreground">Disclaimer:</span> This tool checks the format of
            identifiers only. It does not verify that a company or LLP is actually registered with the Ministry
            of Corporate Affairs (MCA). Confirm registration and current status on the official MCA portal.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
          <span className="font-medium text-foreground">CINsight</span>
          <span aria-hidden="true">·</span>
          <span>Format validation for CIN and LLPIN</span>
        </div>
      </div>
    </footer>
  )
}
