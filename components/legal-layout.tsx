import { Breadcrumb } from "@/components/breadcrumb";

export function LegalLayout({ title, subtitle, updated, children }: { title: string; subtitle: string; updated?: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[760px] px-4 pb-20 pt-4 sm:px-6">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: title }]} />
      <h1 className="mt-6 font-head text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-4 text-base leading-7 text-muted">{subtitle}</p>
      {updated && <p className="mt-2 text-sm text-muted">Last updated {updated}</p>}
      <div className="mt-10 space-y-9 text-base leading-7 text-charcoal [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-2 [&_h2]:font-head [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-ink [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
    </div>
  );
}
