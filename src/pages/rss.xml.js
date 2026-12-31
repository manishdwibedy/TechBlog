import rss from "@astrojs/rss";
import { getCollection } from "astro:content";

export async function GET(context) {
  const posts = await getCollection("blog", ({ data }) => !data.draft);
  return rss({
    title: "Manish | Engineering Notes",
    description: "Practical notes and experiments on software engineering, AI and distributed systems.",
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/TechBlog/blog/${post.id.replace(/\.(md|mdx)$/, "")}/`
    }))
  });
}
