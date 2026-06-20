import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ResearchPostLayout } from "@/components/research/research-post-layout";
import { getAllResearchPosts, getResearchPostBySlug } from "@/lib/research";

type ResearchPostPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateStaticParams() {
  return getAllResearchPosts().map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: ResearchPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getResearchPostBySlug(slug);

  if (!post) {
    return {
      title: "Research note not found",
    };
  }

  return {
    title: post.title,
    description: post.summary,
  };
}

export default async function ResearchPostPage({ params }: ResearchPostPageProps) {
  const { slug } = await params;
  const post = getResearchPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return <ResearchPostLayout post={post} />;
}
