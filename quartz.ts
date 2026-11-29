import StudyFeatures from "./quartz/components/StudyFeatures"
import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import {
  excludeCanvasSelfEmbeds,
  useContentRelativeCanvasPaths,
} from "./quartz/plugins/pageTypes/vaultCanvasPaths"

const config = await loadQuartzConfig()
useContentRelativeCanvasPaths(config.plugins.pageTypes ?? [], "Estudos")
config.plugins.transformers.push(excludeCanvasSelfEmbeds)
export default config
export const layout = await loadQuartzLayout({ defaults: { header: [StudyFeatures] } })
