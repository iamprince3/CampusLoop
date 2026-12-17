import Link from "next/link";
import EventEditor from "@/app/components/EventEditor";
export default function NewEventPage() { return <main className="min-h-screen bg-[#050816] px-4 py-10 text-slate-100"><section className="mx-auto max-w-3xl"><Link href="/admin/events" className="text-sm font-bold text-blue-300">← Event console</Link><h1 className="mt-8 text-4xl font-bold">Create event</h1><p className="mt-3 text-sm text-slate-400">Only authorized event managers can submit this form. New events are drafts until published.</p><div className="mt-8"><EventEditor /></div></section></main>; }
