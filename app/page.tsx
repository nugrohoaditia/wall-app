"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import {
    ArrowUpRight,
    ImagePlus,
    MessageCircle,
    Sparkles,
    X,
} from "lucide-react";
import { supabase, bucket, type Post } from "@/lib/supabase";
import { WallSkeleton } from "@/app/wall-skeleton";
const pageSize = 20;
const merge = (old: Post[], incoming: Post[]) =>
    Array.from(
        new Map([...old, ...incoming].map((p) => [p.id, p])).values(),
    ).sort(
        (a, b) =>
            b.created_at.localeCompare(a.created_at) ||
            b.id.localeCompare(a.id),
    );
export default function Home() {
    const [posts, setPosts] = useState<Post[]>([]),
        [name, setName] = useState(""),
        [body, setBody] = useState(""),
        [file, setFile] = useState<File | null>(null),
        [preview, setPreview] = useState(""),
        [error, setError] = useState(""),
        [loading, setLoading] = useState(true),
        [sending, setSending] = useState(false),
        [connected, setConnected] = useState(false),
        [more, setMore] = useState(false);
    const input = useRef<HTMLInputElement>(null),
        requestId = useRef<string | null>(null),
        posting = useRef(false);
    useEffect(
        () => () => {
            if (preview) URL.revokeObjectURL(preview);
        },
        [preview],
    );
    useEffect(() => {
        if (!supabase) {
            setTimeout(() => {
                setError("The wall is not configured yet.");
                setLoading(false);
            }, 0);
            return;
        }
        const client = supabase;
        let active = true;
        async function fetchPosts() {
            const { data, error: e } = await client
                .from("posts")
                .select("id,author_name,body,image_path,created_at")
                .order("created_at", { ascending: false })
                .order("id", { ascending: false })
                .limit(pageSize);
            if (!active) return;
            if (e)
                setError(
                    "Could not load the wall. Please refresh to try again.",
                );
            else {
                setPosts((prev) => merge(prev, (data || []) as Post[]));
                setMore((data || []).length === pageSize);
            }
            setLoading(false);
        }
        const channel = client
            .channel("wall-posts")
            .on(
                "postgres_changes",
                { event: "INSERT", schema: "public", table: "posts" },
                (event) => setPosts((prev) => merge(prev, [event.new as Post])),
            )
            .subscribe((status) => {
                if (!active) return;
                setConnected(status === "SUBSCRIBED");
                if (status === "SUBSCRIBED") void fetchPosts();
            });
        void fetchPosts();
        return () => {
            active = false;
            void client.removeChannel(channel);
        };
    }, []);
    const count = [...body].length;
    async function older() {
        if (!supabase || !posts.length) return;
        const last = posts[posts.length - 1];
        const { data, error: e } = await supabase
            .from("posts")
            .select("id,author_name,body,image_path,created_at")
            .or(
                `created_at.lt.${last.created_at},and(created_at.eq.${last.created_at},id.lt.${last.id})`,
            )
            .order("created_at", { ascending: false })
            .order("id", { ascending: false })
            .limit(pageSize);
        if (e) setError("Could not load older posts.");
        else {
            setPosts((prev) => merge(prev, (data || []) as Post[]));
            setMore((data || []).length === pageSize);
        }
    }
    function photo(e: React.ChangeEvent<HTMLInputElement>) {
        const f = e.target.files?.[0];
        if (!f) return;
        if (
            !["image/jpeg", "image/png", "image/webp"].includes(f.type) ||
            f.size > 4 * 1024 * 1024
        ) {
            setError("Choose a JPEG, PNG, or WebP photo under 4 MB.");
            e.target.value = "";
            return;
        }
        setError("");
        setFile(f);
        setPreview(URL.createObjectURL(f));
        requestId.current = null;
    }
    async function submit(e: FormEvent) {
        e.preventDefault();
        if (posting.current) return;
        if (
            !name.trim() ||
            [...name.trim()].length > 50 ||
            !body.trim() ||
            count > 280
        ) {
            setError("Add your name and a message of up to 280 characters.");
            return;
        }
        posting.current = true;
        setSending(true);
        setError("");
        requestId.current ||= crypto.randomUUID();
        const form = new FormData();
        form.set("name", name);
        form.set("body", body);
        form.set("submission", requestId.current);
        if (file) form.set("photo", file);
        try {
            const r = await fetch("/api/posts", { method: "POST", body: form });
            const result = await r.json();
            if (!r.ok)
                throw Error(result.error || "Could not share your post.");
            setPosts((prev) => merge(prev, [result.post]));
            setBody("");
            setFile(null);
            setPreview("");
            if (input.current) input.current.value = "";
            requestId.current = null;
        } catch (e) {
            setError(
                e instanceof Error ? e.message : "Could not share your post.",
            );
        } finally {
            posting.current = false;
            setSending(false);
        }
    }
    if (loading) return <WallSkeleton />;
    return (
        <main className="page">
            <header className="topbar">
                <Link className="wordmark" href="/" aria-label="Wall home">
                    <span className="wordmark-icon">
                        <MessageCircle size={21} />
                    </span>
                    wall<span>.</span>
                </Link>
                <span className="top-note">A little space to connect</span>
                <span className="top-right">
                    Made for good conversations <Sparkles size={15} />
                </span>
            </header>
            <section className="welcome">
                <div>
                    <h1>
                        Good to see you <span>here.</span>
                    </h1>
                    <p>
                        Leave a note, share a moment, make someone&apos;s day.
                    </p>
                </div>
                <div className="welcome-art" aria-hidden="true">
                    <MessageCircle size={34} />
                    <span>hello!</span>
                </div>
            </section>
            <div className="layout">
                <aside className="sidebar">
                    <div className="profile card">
                        <div className="cover">
                            <div className="cover-circle" />
                        </div>
                        <div className="profile-inner">
                            <div className="avatar" aria-hidden="true">
                                G<span>.</span>
                            </div>
                            <h2>Greg Wientjes</h2>
                            <p>
                                A little corner for notes, memories, and the
                                people who make life brighter.
                            </p>
                            <div className="profile-divider" />
                            <div className="profile-about">
                                <span>About this space</span>
                                <strong>Good company, always.</strong>
                            </div>
                        </div>
                    </div>
                    <div className="sidebar-note">
                        <span className="mini-icon">
                            <Sparkles size={18} />
                        </span>
                        <p>
                            <strong>A little reminder</strong>
                            <br />
                            Kind words make the best kind of wall.
                        </p>
                    </div>
                </aside>
                <section className="wall" aria-label="Wall feed">
                    <div className="wall-title">
                        <div>
                            <h2>The wall</h2>
                            <p>Notes worth sharing, moments worth keeping.</p>
                        </div>
                        <div className="live">
                            {connected ? "Live updates" : "Connecting"}
                        </div>
                    </div>
                    <form className="composer card" onSubmit={submit}>
                        <div className="composer-head">
                            <div className="composer-symbol">
                                <MessageCircle size={20} />
                            </div>
                            <div>
                                <h3>Leave a little note</h3>
                                <p>
                                    Say hello or share what&apos;s on your mind.
                                </p>
                            </div>
                        </div>
                        <label htmlFor="name">Your name</label>
                        <input
                            id="name"
                            placeholder="What should we call you?"
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                requestId.current = null;
                            }}
                            maxLength={100}
                            autoComplete="name"
                            required
                        />
                        <div className="photo-row">
                            <button
                                type="button"
                                className="photo-button"
                                onClick={() => input.current?.click()}
                            >
                                <ImagePlus size={18} /> Add a photo{" "}
                                <span>optional</span>
                            </button>
                            <input
                                ref={input}
                                type="file"
                                tabIndex={-1}
                                accept="image/jpeg,image/png,image/webp"
                                onChange={photo}
                                className="sr-only"
                                aria-label="Choose a photo"
                            />
                        </div>
                        {preview && (
                            <div className="preview">
                                <Image
                                    src={preview}
                                    alt="Selected photo preview"
                                    width={120}
                                    height={90}
                                    unoptimized
                                />
                                <button
                                    type="button"
                                    onClick={() => {
                                        setFile(null);
                                        setPreview("");
                                        requestId.current = null;
                                        if (input.current)
                                            input.current.value = "";
                                    }}
                                    aria-label="Remove photo"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        )}
                        <div className="label-row">
                            <label htmlFor="message">Your message</label>
                            <span className={count > 280 ? "over" : ""}>
                                {count} / 280
                            </span>
                        </div>
                        <textarea
                            id="message"
                            placeholder="Write something nice..."
                            value={body}
                            onChange={(e) => {
                                setBody(e.target.value);
                                requestId.current = null;
                            }}
                            rows={3}
                            required
                            aria-describedby="message-count"
                        />
                        <span id="message-count" className="sr-only">
                            {280 - count} characters remaining
                        </span>
                        {error && (
                            <p className="error" role="alert">
                                {error}
                            </p>
                        )}
                        <div className="composer-bottom">
                            <span>Be kind. Be you.</span>
                            <button
                                className="share"
                                type="submit"
                                disabled={sending || count > 280}
                            >
                                <span>
                                    {sending ? "Sharing…" : "Share your note"}
                                </span>
                                <ArrowUpRight size={18} />
                            </button>
                        </div>
                    </form>
                    <div className="feed-heading">
                        <div>
                            <h3>Recent notes</h3>
                            <p>A little love from around here.</p>
                        </div>
                        <MessageCircle size={19} />
                    </div>
                    <div className="feed" aria-live="polite">
                        {loading ? (
                            <div className="empty card">
                                Gathering the latest notes…
                            </div>
                        ) : posts.length === 0 ? (
                            <div className="empty card">
                                <div className="empty-icon">
                                    <MessageCircle size={24} />
                                </div>
                                <h3>It&apos;s a little quiet here.</h3>
                                <p>Be the first to leave a note on the wall.</p>
                            </div>
                        ) : (
                            posts.map((post) => (
                                <article className="post card" key={post.id}>
                                    <div className="post-top">
                                        <span className="post-avatar">
                                            {Array.from(
                                                post.author_name,
                                            )[0]?.toUpperCase()}
                                        </span>
                                        <div>
                                            <h3>{post.author_name}</h3>
                                            <time dateTime={post.created_at}>
                                                {new Intl.DateTimeFormat("en", {
                                                    dateStyle: "medium",
                                                    timeStyle: "short",
                                                }).format(
                                                    new Date(post.created_at),
                                                )}
                                            </time>
                                        </div>
                                    </div>
                                    <p className="post-body">{post.body}</p>
                                    {post.image_path && supabase && (
                                        <Image
                                            className="post-image"
                                            src={
                                                supabase.storage
                                                    .from(bucket)
                                                    .getPublicUrl(
                                                        post.image_path,
                                                    ).data.publicUrl
                                            }
                                            alt={`Photo attached to a post by ${post.author_name}`}
                                            width={1200}
                                            height={800}
                                            unoptimized
                                        />
                                    )}
                                </article>
                            ))
                        )}
                    </div>
                    {more && (
                        <button className="load-more" onClick={older}>
                            Load older notes
                        </button>
                    )}
                </section>
            </div>
            <footer>
                <span>
                    wall<span>.</span>
                </span>
                <p>A small space for good things.</p>
                <span>Made for connection</span>
            </footer>
        </main>
    );
}
