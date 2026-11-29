import type { QuartzComponent } from "./types"
// @ts-expect-error Quartz bundles .inline scripts as strings.
import studyScript from "./scripts/study.inline"

const StudyFeatures: QuartzComponent = () => null
StudyFeatures.afterDOMLoaded = studyScript

export default StudyFeatures
