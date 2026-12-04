import type { QuartzComponent } from "./types"
import { resolveRelative } from "../util/path"

const formatDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "medium",
  timeZone: "America/Recife",
})

const BlogFeed: QuartzComponent = ({ fileData, allFiles }) => {
  if (fileData.slug !== "index") return null

  const posts = allFiles
    .flatMap((file) => {
      const metadata = file.frontmatter
      if (
        !file.slug ||
        file.unlisted ||
        !metadata ||
        (metadata.tipo !== "resumo" && metadata.tipo !== "artigo")
      ) {
        return []
      }
      const noteDate = metadata.criado_em
      const date =
        typeof noteDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(noteDate)
          ? new Date(`${noteDate}T12:00:00Z`)
          : (file.dates?.created ?? new Date(0))
      return [{ slug: file.slug, metadata, date, description: file.description }]
    })
    .sort((a, b) => b.date.getTime() - a.date.getTime() || a.slug.localeCompare(b.slug))
    .slice(0, 5)

  if (!posts.length) return null

  return (
    <section class="blog-feed" aria-labelledby="publicacoes-recentes">
      <h2 id="publicacoes-recentes">Últimas publicações</h2>
      <ul>
        {posts.map(({ slug, metadata, date, description }) => (
          <li key={slug}>
            <div class="blog-feed-meta">
              {date.getTime() > 0 && (
                <time datetime={date.toISOString()}>{formatDate.format(date)}</time>
              )}
              {typeof metadata.disciplina === "string" && <span>{metadata.disciplina}</span>}
            </div>
            <h3>
              <a class="internal" href={resolveRelative(fileData.slug!, slug)}>
                {metadata.title}
              </a>
            </h3>
            {description && <p>{description}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default BlogFeed
