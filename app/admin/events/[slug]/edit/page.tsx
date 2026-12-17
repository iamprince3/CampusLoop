"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import EventEditor from "@/app/components/EventEditor";
import { supabase } from "@/lib/supabase";
type Event = { title: string; description: string | null; institution: string; venue: string; event_date: string; start_time: string | null; end_time: string | null; capacity: number | null; registration_open: boolean; is_published: boolean };
export default function EditEventPage() { const { slug } = useParams<{ slug: string }>(); const [event, setEvent] = useState<Event | null>(null); useEffect(() => { void supabase.from("events").select("title,description,institution,venue,event_date,start_time,end_time,capacity,registration_open,is_published").eq("slug", slug).maybeSingle().then(({ data }) => setEvent(data as Event | null)); }, [slug]); return <main className="min-h-screen bg-[#050816] px-4 py-10 text-slate-100"><section className="mx-auto max-w-3xl"><Link href="/admin/events" className="text-sm font-bold text-blue-300">← Event console</Link><h1 className="mt-8 text-4xl font-bold">Edit event</h1><div className="mt-8">{event ? <EventEditor initial={event} slug={slug} /> : <p className="text-slate-400">Loading event…</p>}</div></section></main>; }
