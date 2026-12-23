import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, Tag } from "lucide-react";
import { getAllBlogPosts, getBlogPost } from "@/constants/blog-posts";
import Image from "next/image";
import { safeJsonLd } from "@/lib/safe-json-ld";
import { getBlogPostSchema, getBreadcrumbSchema } from "@/lib/schemas";
import { AuthorBio } from "@/components/shared/AuthorBio";
import { BlogCta } from "@/components/shared/BlogCta";
import { BlogMarkdown } from "@/components/shared/BlogMarkdown";
import { CityCoverageGrid } from "@/components/shared/CityCoverageGrid";
import { getAuthor } from "@/constants/authors";
import { siteConfig } from "@/config/site";

export const revalidate = 3600; // revalidate every hour

export function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};

  // Dynamic OG image generated per-post via /og route
  const ogImageUrl = `${siteConfig.url}/og?title=${encodeURIComponent(post.title)}&date=${encodeURIComponent(post.date)}`;

  return {
    // Layout template appends "| IPTV Canada" — page title should NOT include it
    title: post.title,
    description: post.excerpt,
    robots: { index: true, follow: true },
    keywords: [
      post.category.toLowerCase(),
      "IPTV Canada",
      "IPTV guide",
      ...post.title.toLowerCase().split(" ").filter((w) => w.length > 3),
    ],
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: `${siteConfig.url}/blog/${slug}`,
      type: "article",
      publishedTime: post.date,
      siteName: "IPTV Canada",
      authors: [getAuthor(post.authorId).name],
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [ogImageUrl],
    },
    alternates: {
      canonical: `${siteConfig.url}/blog/${slug}`,
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) {
    notFound();
  }

  // BlogPosting JSON-LD schema — named human author for E-E-A-T
  const author = getAuthor(post.authorId);
  const articleSchema = getBlogPostSchema({
    title: post.title,
    description: post.excerpt,
    url: `${siteConfig.url}/blog/${slug}`,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    authorName: author.name,
    authorRole: author.role,
    authorBio: author.bio,
    authorUrl: `${siteConfig.url}${author.url}`,
    image: `${siteConfig.url}/og?title=${encodeURIComponent(post.title)}&date=${encodeURIComponent(post.date)}`
  });

  // BreadcrumbList schema
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: siteConfig.url },
    { name: "Blog", url: `${siteConfig.url}/blog` },
    { name: post.title, url: `${siteConfig.url}/blog/${slug}` }
  ]);



  // Get related posts (same category, excluding current)
  const relatedPosts = getAllBlogPosts()
    .filter((p) => p.slug !== slug)
    .slice(0, 3);

  return (
    <main className="min-h-screen bg-white">
      {/* JSON-LD Schemas */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }}
      />

      {/* Header */}
      <header className="bg-brand-dark pt-32 pb-16 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-125 h-125 bg-brand-blue/5 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex items-center gap-2 text-xs font-bold text-slate-500">
              <li><Link href="/" className="hover:text-brand-blue transition-colors">Home</Link></li>
              <li>/</li>
              <li><Link href="/blog" className="hover:text-brand-blue transition-colors">Blog</Link></li>
              <li>/</li>
              <li className="text-slate-400 truncate max-w-50">{post.title}</li>
            </ol>
          </nav>

          <div className="flex items-center gap-3 mb-6">
            <span className="flex items-center gap-1.5 bg-brand-blue/20 text-brand-blue text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
              <Tag size={10} />
              {post.category}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tighter leading-tight mb-6">
            {post.title}
          </h1>

          <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-6 max-w-3xl">
            {post.excerpt}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-slate-400 text-xs font-semibold">
            <Link href={author.url} className="flex items-center gap-2 hover:text-white transition-colors">
              <div className="w-6 h-6 rounded-full overflow-hidden">
                <Image src={author.avatar} alt={author.name} width={24} height={24} className="object-cover" />
              </div>
              <span className="text-brand-blue">{author.name}</span>
            </Link>
            <span className="hidden sm:inline">•</span>
            <span className="flex items-center gap-1.5">
              <Clock size={14} />
              {post.readTime}
            </span>
            <span className="hidden sm:inline">•</span>
            <time dateTime={post.date}>
              Published: {new Date(post.date).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" })}
            </time>
            {post.updated && post.updated !== post.date && (
              <>
                <span className="hidden sm:inline">•</span>
                <time dateTime={post.updated}>
                  Updated: {new Date(post.updated).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" })}
                </time>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Article Content */}
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-16">
          <BlogMarkdown content={post.content} />
        </div>

        {/* BlogCta — internal linking to /pricing and /free-trial */}
        <BlogCta headline="Ready to Try IPTV Canada?" />

        {/* Author Bio — E-E-A-T signal */}
        <AuthorBio author={author} />

        {/* Internal Links: Related Articles */}
        {relatedPosts.length > 0 && (
          <nav aria-label="Related articles" className="mt-16 pt-8 border-t border-slate-100">
            <h2 className="text-xl font-black text-brand-dark tracking-tighter mb-6">
              Related Articles
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              {relatedPosts.map((rp) => (
                <Link
                  key={rp.slug}
                  href={`/blog/${rp.slug}`}
                  className="bg-slate-50 border border-slate-100 rounded-xl p-5 hover:shadow-md hover:border-slate-200 transition-all group flex flex-col h-full"
                >
                  <span className="text-[10px] font-black uppercase tracking-widest text-brand-blue">{rp.category}</span>
                  <h3 className="text-sm font-black text-brand-dark tracking-tight mt-2 mb-3 leading-snug group-hover:text-brand-blue transition-colors">
                    {rp.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-auto line-clamp-2 leading-relaxed">
                    {rp.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </nav>
        )}

        {/* Canadian Regional Coverage — internal linking to city landing hubs */}
        <CityCoverageGrid />
      </article>
    </main>
  );
}
