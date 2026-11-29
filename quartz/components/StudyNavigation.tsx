import type { QuartzComponent } from "./types"
import { type FullSlug, resolveRelative } from "../util/path"
import studyScript from "./scripts/study.inline"

const pages: Array<{ slug: FullSlug; title: string }> = [
  { slug: "index" as FullSlug, title: "Biblioteca" },
  { slug: "meu-edital" as FullSlug, title: "Meu edital" },
  { slug: "flashcards" as FullSlug, title: "Flashcards" },
  { slug: "caderno-de-erros" as FullSlug, title: "Caderno de erros" },
  { slug: "catalogo" as FullSlug, title: "Catálogo" },
  { slug: "revisao" as FullSlug, title: "Revisão" },
]

const StudyNavigation: QuartzComponent = ({ fileData }) => (
  <nav class="study-navigation" aria-label="Navegação de estudos">
    {pages.map(({ slug, title }) => (
      <a
        key={slug}
        class="internal"
        href={resolveRelative(fileData.slug!, slug)}
        aria-current={fileData.slug === slug ? "page" : undefined}
      >
        {title}
      </a>
    ))}
  </nav>
)

StudyNavigation.afterDOMLoaded = studyScript
export default StudyNavigation
