function getPageSlug(): string {
  const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.content
  if (ogUrl) {
    try {
      const url = new URL(ogUrl)
      let p = url.pathname.replace(/^\/bravo-study-pcpe\/?/, "").replace(/^\/|\/$/g, "")
      if (p && !p.endsWith("/index") && !p.includes(".")) {
        p = `${p}/index`
      }
      return p
    } catch {}
  }
  let path = window.location.pathname.replace(/^\/bravo-study-pcpe\/?/, "").replace(/^\/|\/$/g, "").replace(/\.html$/, "")
  if (path && !path.endsWith("/index") && !path.includes(".")) {
    path = `${path}/index`
  }
  return path
}

function initializeEdict() {
  const summary = document.querySelector<HTMLElement>("[data-edital-total]")
  const editalSections = Array.from(document.querySelectorAll<HTMLElement>("[data-edital-slug]"))

  // Caso 1: Página "Meu edital" consolidada
  if (summary && editalSections.length > 0) {
    if (summary.dataset.ready) return
    const meter = summary.querySelector("progress")!
    const output = summary.querySelector("output")!

    const sections = editalSections.map((section) => {
      const slug = section.dataset.editalSlug!
      const tasks = Array.from(
        section.querySelectorAll<HTMLInputElement>("input.checkbox-toggle, input.task-list-item-checkbox"),
        (original, index) => {
          const checkbox = original.cloneNode(true) as HTMLInputElement
          checkbox.classList.remove("checkbox-toggle")
          checkbox.removeAttribute("disabled")
          const key = `${slug}-checkbox-${index}`
          const label = original.parentElement?.textContent?.trim()
          if (label) checkbox.setAttribute("aria-label", label)

          try {
            const saved = localStorage.getItem(key)
            if (saved !== null) checkbox.checked = saved === "true"
          } catch {}

          checkbox.addEventListener("change", () => {
            try {
              localStorage.setItem(key, String(checkbox.checked))
            } catch {}
            updateProgress()
          })
          original.replaceWith(checkbox)
          return checkbox
        },
      )
      return { tasks, count: section.querySelector("[data-edital-count]") }
    })

    function updateProgress() {
      let completed = 0
      let total = 0
      for (const { tasks, count } of sections) {
        const checked = tasks.filter((task) => task.checked).length
        if (count) {
          count.textContent = `${checked} de ${tasks.length} tópicos concluídos (${tasks.length ? Math.round((checked / tasks.length) * 100) : 0}%)`
        }
        completed += checked
        total += tasks.length
      }
      meter.max = total || 1
      meter.value = completed
      output.textContent = `${completed} de ${total} tópicos concluídos (${total ? Math.round((completed / total) * 100) : 0}%)`
    }

    const resetBtn = summary.querySelector<HTMLButtonElement>("[data-edital-reset]")
    if (resetBtn && !resetBtn.dataset.ready) {
      resetBtn.addEventListener("click", () => {
        if (confirm("Deseja realmente limpar todas as marcações do edital?")) {
          for (const section of editalSections) {
            const slug = section.dataset.editalSlug!
            const count = section.querySelectorAll("input[type='checkbox']").length
            for (let i = 0; i < count; i++) {
              try {
                localStorage.removeItem(`${slug}-checkbox-${i}`)
              } catch {}
            }
          }
          for (const { tasks } of sections) {
            for (const task of tasks) {
              task.checked = false
            }
          }
          updateProgress()
        }
      })
      resetBtn.dataset.ready = "true"
    }

    summary.dataset.ready = "true"
    summary.hidden = false
    updateProgress()
    return
  }

  // Caso 2: Páginas de matérias individuais
  const currentSlug = getPageSlug()
  if (!currentSlug) return

  const taskInputs = Array.from(
    document.querySelectorAll<HTMLInputElement>(".contains-task-list input.checkbox-toggle, .contains-task-list input.task-list-item-checkbox")
  )
  if (taskInputs.length === 0) return

  const normalizedSlug = decodeURIComponent(currentSlug).toLowerCase()
  const statusElement = document.querySelector<HTMLElement>("[data-discipline-count], [data-edital-count]")

  const tasks = taskInputs.map((original, index) => {
    const checkbox = original.cloneNode(true) as HTMLInputElement
    checkbox.classList.remove("checkbox-toggle")
    checkbox.removeAttribute("disabled")
    const key = `${normalizedSlug}-checkbox-${index}`
    const label = original.parentElement?.textContent?.trim()
    if (label) checkbox.setAttribute("aria-label", label)

    try {
      const saved = localStorage.getItem(key)
      if (saved !== null) checkbox.checked = saved === "true"
    } catch {}

    checkbox.addEventListener("change", () => {
      try {
        localStorage.setItem(key, String(checkbox.checked))
      } catch {}
      updateDisciplineProgress()
    })
    original.replaceWith(checkbox)
    return checkbox
  })

  function updateDisciplineProgress() {
    const checked = tasks.filter((t) => t.checked).length
    if (statusElement) {
      statusElement.textContent = `${checked} de ${tasks.length} tópicos concluídos (${tasks.length ? Math.round((checked / tasks.length) * 100) : 0}%)`
    }
  }

  updateDisciplineProgress()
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
  initializeQuizzes()
  initializeFlashcards()
}

document.addEventListener("nav", initializeStudyFeatures)
document.addEventListener("render", initializeStudyFeatures)
initializeStudyFeatures()
