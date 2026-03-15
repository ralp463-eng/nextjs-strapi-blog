export const revalidate = 60;
import Link from "next/link";
import { notFound } from "next/navigation";

async function getPostBySlug(slug: string) {
    const res = await fetch(
        `http://localhost:1337/api/posts?filters[slug][$eq]=${slug}`
    );

    if (!res.ok) {
        throw new Error("No se pudo obtener el post");
    }

    const data = await res.json();
    return data.data[0];
}

function extractTextFromContent(content: any) {
    if (!Array.isArray(content)) return "";

    return content
        .map((block: any) => {
            if (!block.children) return "";
            return block.children.map((child: any) => child.text || "").join("");
        })
        .join(" ");
}

export default async function PostDetail({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const post = await getPostBySlug(slug);

    if (!post) {
        notFound();
    }

    return (
        <main
            style={{
                maxWidth: "800px",
                margin: "0 auto",
                padding: "40px",
                fontFamily: "Arial",
            }}
        >
            <Link href="/" style={{ color: "#4ea1ff" }}>
                ← Volver al inicio
            </Link>

            <article
                style={{
                    border: "1px solid #444",
                    borderRadius: "12px",
                    padding: "24px",
                    marginTop: "20px",
                }}
            >
                <h1 style={{ fontSize: "36px", marginBottom: "10px" }}>{post.title}</h1>
                <p style={{ opacity: 0.7, marginBottom: "20px" }}>Slug: {post.slug}</p>
                <div style={{ lineHeight: "1.8" }}>
                    {extractTextFromContent(post.content)}
                </div>
            </article>
        </main>
    );
}