import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { validPost } from "@/lib/validation";
const limit = 4 * 1024 * 1024;
export async function POST(request: Request) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
        secret = process.env.SUPABASE_SECRET_KEY;
    if (!url || !secret)
        return NextResponse.json(
            { error: "Posting is temporarily unavailable." },
            { status: 503 },
        );
    const admin = createClient(url, secret, {
        auth: { persistSession: false },
    });
    try {
        const length = Number(request.headers.get("content-length") || 0);
        if (length > limit + 65536)
            return NextResponse.json(
                { error: "Photo must be 4 MB or smaller." },
                { status: 413 },
            );
        const form = await request.formData();
        const name = String(form.get("name") || "").trim(),
            body = String(form.get("body") || "").trim();
        const submission = String(form.get("submission") || "");
        if (
            !validPost(name, body) ||
            !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
                submission,
            )
        )
            return NextResponse.json(
                {
                    error: "Please enter a name and a message of up to 280 characters.",
                },
                { status: 400 },
            );
        const { data: existing } = await admin
            .from("posts")
            .select("id,author_name,body,image_path,created_at")
            .eq("submission_id", submission)
            .maybeSingle();
        if (existing) return NextResponse.json({ post: existing });
        const ip =
            request.headers.get("x-real-ip") ||
            request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
            "unknown";
        const visitor = createHash("sha256").update(ip).digest("hex");
        const { data: allowed, error: rateError } = await admin.rpc(
            "wall_rate_limit",
            { visitor },
        );
        if (rateError) throw rateError;
        if (!allowed)
            return NextResponse.json(
                { error: "Please wait a moment before posting again." },
                { status: 429 },
            );
        const file = form.get("photo");
        let path: string | null = null;
        if (file instanceof File && file.size) {
            if (
                file.size > limit ||
                !["image/jpeg", "image/png", "image/webp"].includes(file.type)
            )
                return NextResponse.json(
                    { error: "Choose a JPEG, PNG, or WebP photo under 4 MB." },
                    { status: 400 },
                );
            let image: Buffer;
            try {
                const input = Buffer.from(await file.arrayBuffer());
                const meta = await sharp(input, {
                    limitInputPixels: 40000000,
                }).metadata();
                if (!["jpeg", "png", "webp"].includes(meta.format || ""))
                    throw Error("invalid image");
                image = await sharp(input, { limitInputPixels: 40000000 })
                    .rotate()
                    .resize({
                        width: 2000,
                        height: 2000,
                        fit: "inside",
                        withoutEnlargement: true,
                    })
                    .webp({ quality: 82 })
                    .toBuffer();
            } catch {
                return NextResponse.json(
                    {
                        error: "That photo could not be read. Try another image.",
                    },
                    { status: 400 },
                );
            }
            path = submission + ".webp";
            const { error } = await admin.storage
                .from("wall-post-images")
                .upload(path, image, {
                    contentType: "image/webp",
                    upsert: false,
                });
            if (error && !/already exists|duplicate/i.test(error.message))
                throw error;
        }
        const { data, error } = await admin
            .from("posts")
            .insert({
                submission_id: submission,
                author_name: name,
                body,
                image_path: path,
            })
            .select("id,author_name,body,image_path,created_at")
            .single();
        if (error) {
            if (error.code === "23505") {
                const { data: prior } = await admin
                    .from("posts")
                    .select("id,author_name,body,image_path,created_at")
                    .eq("submission_id", submission)
                    .single();
                if (prior) return NextResponse.json({ post: prior });
            }
            if (path)
                await admin.storage.from("wall-post-images").remove([path]);
            throw error;
        }
        return NextResponse.json({ post: data });
    } catch {
        return NextResponse.json(
            { error: "Could not share your post. Please try again." },
            { status: 500 },
        );
    }
}
