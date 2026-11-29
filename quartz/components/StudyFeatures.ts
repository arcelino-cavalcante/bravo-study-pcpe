import type { QuartzComponent } from "./types"
import studyScript from "./scripts/study.inline"

const StudyFeatures: QuartzComponent = () => null
StudyFeatures.afterDOMLoaded = studyScript

export default StudyFeatures
