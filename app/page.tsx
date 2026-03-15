import Link from "next/link";

async function getPosts(page: number) {
  const pageSize = 2;

  const res = await fetch(
    `http://localhost:1337/api/posts?pagination[page]=${page}&pagination[pageSize]=${pageSize}&sort[0]=createdAt:desc`
  );
  {
    next: { revalidate: 60 };
  }

  if (!res.ok) {
    throw new Error("No se pudieron obtener los posts");
  }

  const data = await res.json();

  return {
    posts: data.data,
    pagination: data.meta.pagination,
  };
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

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const currentPage = Number(params.page || "1");

  const { posts, pagination } = await getPosts(currentPage);

  return (
    <main
      style={{
        maxWidth: "800px",
        margin: "0 auto",
        padding: "40px",
        fontFamily: "Arial",
      }}
    >
      <h1 style={{ fontSize: "36px", marginBottom: "10px" }}>Mi blog</h1>
      <p style={{ marginBottom: "30px" }}>Posts cargados desde Strapi</p>

      {posts.map((post: any) => (
        <article
          key={post.id}
          style={{
            border: "1px solid #444",
            borderRadius: "12px",
            padding: "20px",
            marginBottom: "20px",
          }}
        >
          <h2 style={{ fontSize: "28px", marginBottom: "10px" }}>{post.title}</h2>
          <p style={{ opacity: 0.7, marginBottom: "10px" }}>Slug: {post.slug}</p>
          <p style={{ marginBottom: "15px" }}>
            {extractTextFromContent(post.content)}
          </p>

          <Link href={`/posts/${post.slug}`} style={{ color: "#4ea1ff" }}>
            Ver detalle
          </Link>
        </article>
      ))}

      <div style={{ display: "flex", gap: "12px", marginTop: "30px" }}>
        {currentPage > 1 && (
          <Link
            href={`/?page=${currentPage - 1}`}
            style={{
              border: "1px solid #444",
              padding: "10px 14px",
              borderRadius: "8px",
              color: "#4ea1ff",
            }}
          >
            ← Anterior
          </Link>
        )}

        <span
          style={{
            border: "1px solid #444",
            padding: "10px 14px",
            borderRadius: "8px",
          }}
        >
          Página {pagination.page} de {pagination.pageCount}
        </span>

        {currentPage < pagination.pageCount && (
          <Link
            href={`/?page=${currentPage + 1}`}
            style={{
              border: "1px solid #444",
              padding: "10px 14px",
              borderRadius: "8px",
              color: "#4ea1ff",
            }}
          >
            Siguiente →
          </Link>
        )}
      </div>
    </main>
  );
}