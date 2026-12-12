import { createClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const supabase = url && key ? createClient(url, key) : null;
export const bucket = "wall-post-images";
export type Post = {
    id: string;
    author_name: string;
    body: string;
    image_path: string | null;
    created_at: string;
};
