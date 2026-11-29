function describeCoverage(tasks: NodeListOf<HTMLInputElement>) {
  const total = tasks.length
  const published = Array.from(tasks).filter((task) => task.checked).length
  const percent = total ? Math.round((published / total) * 100) : 0
  return { total, published, text: `${published} de ${total} tópicos com material publicado (${percent}%)` }
}

function initializeEdict() {
  const summary = document.querySelector<HTMLElement>("[data-edital-total]")
  if (summary) {
    const tasks = document.querySelectorAll<HTMLInputElement>("[data-edital-slug] input[type=checkbox]")
    const coverage = describeCoverage(tasks)
    summary.querySelector("progress")!.max = coverage.total || 1
    summary.querySelector("progress")!.value = coverage.published
    summary.querySelector("output")!.textContent = coverage.text
    summary.hidden = false
  }

  for (const status of document.querySelectorAll("[data-edital-count], [data-discipline-count]")) {
    const list = status.nextElementSibling
    if (list?.matches(".contains-task-list")) {
      status.textContent = describeCoverage(list.querySelectorAll("input[type=checkbox]")).text
    }
  }
}

function translateStudyInterface() {
  const labels = [
    [".note-properties-title", "Properties", "Propriedades"],
    [".backlinks h3", "Backlinks", "Links de referência"],
  ]
  for (const [selector, original, translated] of labels) {
    for (const label of document.querySelectorAll(selector)) {
      if (label.textContent?.trim() === original) label.textContent = translated
    }
  }
  for (const button of document.querySelectorAll('[aria-label="Global Graph"]')) {
    button.setAttribute("aria-label", "Gráfico global")
  }
  for (const label of document.querySelectorAll(".bases-view-meta")) {
    const match = label.textContent?.match(/^Showing (\d+) of (\d+) entr(?:y|ies)$/)
    if (match) label.textContent = `Exibindo ${match[1]} de ${match[2]} registros`
  }
}

function initializeQuizzes() {
  for (const question of document.querySelectorAll<HTMLFieldSetElement>("[data-study-answer]")) {
    if (question.dataset.ready) continue
    const button = question.querySelector("button")!
    const output = question.querySelector("output")!
    const explanation = question.querySelector("details")!

    button.hidden = false
    button.addEventListener("click", () => {
      const answer = question.querySelector<HTMLInputElement>("input:checked")
      if (!answer) {
        output.textContent = "Escolha uma alternativa antes de conferir."
        output.setAttribute("data-status", "warning")
        return
      }
      const correct = question.dataset.studyAnswer
      if (answer.value === correct) {
        output.textContent = "Resposta correta! Parabéns."
        output.setAttribute("data-status", "correct")
      } else {
        output.textContent = `Resposta incorreta. A alternativa correta é ${correct}.`
        output.setAttribute("data-status", "incorrect")
      }
      explanation.open = true
    })

    question.addEventListener("change", () => {
      output.textContent = ""
      output.removeAttribute("data-status")
      explanation.open = false
    })
    question.dataset.ready = "true"
  }
}

function initializeFlashcards() {
  const expandAllBtn = document.querySelector<HTMLButtonElement>("[data-flashcards-expand]")
  const collapseAllBtn = document.querySelector<HTMLButtonElement>("[data-flashcards-collapse]")
  if (!expandAllBtn && !collapseAllBtn) return

  const cards = Array.from(document.querySelectorAll<HTMLDetailsElement>("details.study-flashcard, details.callout[data-callout='question']"))

  if (expandAllBtn && !expandAllBtn.dataset.ready) {
    expandAllBtn.addEventListener("click", () => {
      for (const card of cards) card.open = true
    })
    expandAllBtn.dataset.ready = "true"
  }

  if (collapseAllBtn && !collapseAllBtn.dataset.ready) {
    collapseAllBtn.addEventListener("click", () => {
      for (const card of cards) card.open = false
    })
    collapseAllBtn.dataset.ready = "true"
  }
}

function initializeStudyFeatures() {
  initializeEdict()
  translateStudyInterface()
  initializeQuizzes()
  initializeFlashcards()
}

document.addEventListener("nav", initializeStudyFeatures)
document.addEventListener("render", initializeStudyFeatures)
initializeStudyFeatures()
