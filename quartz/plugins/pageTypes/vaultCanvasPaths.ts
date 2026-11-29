import type { Root } from "hast"
import type { VFile } from "vfile"
import { SKIP, visit } from "unist-util-visit"
import type { PageGenerator, PageTypePluginEntry, QuartzTransformerPluginInstance } from "../types"

type CanvasNode = {
  type: string
  file?: string
}

export function useContentRelativeCanvasPaths(pageTypes: PageTypePluginEntry[], contentFolder: string) {
  const canvas = pageTypes.find((pageType) => pageType.name === "CanvasPage")
  const generate = canvas?.generate as PageGenerator | undefined
  if (!canvas || !generate) return

  // Obsidian stores vault-relative paths. Quartz publishes only the contents of this folder.
  const prefix = `${contentFolder}/`
  canvas.generate = async (args: Parameters<PageGenerator>[0]) => {
    const pages = await generate.call(canvas, args)
    for (const page of pages) {
      const data = page.data.canvasData as { nodes?: CanvasNode[] } | undefined
      for (const node of data?.nodes ?? []) {
        if (node.type === "file" && node.file?.startsWith(prefix)) {
          node.file = node.file.slice(prefix.length)
        }
      }
    }
    return pages
  }
}


// A note shown on a canvas card can itself embed that canvas. Keep the
// rest of the note on the card without rendering the canvas inside itself.
export const excludeCanvasSelfEmbeds: QuartzTransformerPluginInstance = {
  name: "ExcludeCanvasSelfEmbeds",
  virtualPageHtmlPlugins: () => [
    () => (tree: Root, file: VFile) => {
      if (!file.data.slug?.endsWith(".canvas")) return

      visit(tree, "element", (node, index, parent) => {
        const classes = node.properties.className
        if (!parent || index === undefined || !Array.isArray(classes) || !classes.includes("transclude")) {
          return
        }
        const link = node.children[0]
        if (link?.type === "element" && link.properties.dataSlug === file.data.slug) {
          parent.children.splice(index, 1)
          return [SKIP, index]
        }
      })
    },
  ],
}
