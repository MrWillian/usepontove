const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Next refuses to optimize images served from private addresses. Only the
// local e2e fake (127.0.0.1) is one; the hosted Supabase project is public.
// SPEC_DEVIATION: dangerouslyAllowLocalIP is enabled only for a loopback Supabase URL.
const loopbackSupabase = /^https?:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/.test(
  supabaseUrl ?? "",
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    dangerouslyAllowLocalIP: loopbackSupabase,
    remotePatterns: supabaseUrl
      ? [new URL(`${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/pecas/**`)]
      : [],
  },
};

export default nextConfig;
