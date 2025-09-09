// IVAN TEW - SISTEMA COMPLETO DE 5 PÁGINAS WEB FUTURISTAS
// JavaScript principal para todas las funcionalidades

// ==================== VARIABLES GLOBALES ====================
let fileStorage = JSON.parse(localStorage.getItem("tewFiles")) || []
const installerStorage = JSON.parse(localStorage.getItem("tewInstallers")) || []
const projectStorage = JSON.parse(localStorage.getItem("tewProjects")) || []
const videoStorage = JSON.parse(localStorage.getItem("tewVideos")) || []
let currentFilter = "all"
const selectedFiles = new Set()
const bootstrap = window.bootstrap // Declare the bootstrap variable

// ==================== CURSOR PERSONALIZADO ====================
document.addEventListener("DOMContentLoaded", () => {
  // Crear elementos del cursor
  const cursor = document.querySelector(".custom-cursor")
  const cursorTrail = document.querySelector(".cursor-trail")

  if (cursor && cursorTrail) {
    // Seguimiento del mouse
    document.addEventListener("mousemove", (e) => {
      cursor.style.left = e.clientX - 10 + "px"
      cursor.style.top = e.clientY - 10 + "px"

      setTimeout(() => {
        cursorTrail.style.left = e.clientX - 20 + "px"
        cursorTrail.style.top = e.clientY - 20 + "px"
      }, 50)
    })

    // Efectos hover
    document.addEventListener("mouseenter", (e) => {
      if (e.target.matches("a, button, .clickable")) {
        cursor.style.transform = "scale(1.5)"
        cursorTrail.style.transform = "scale(1.2)"
      }
    })

    document.addEventListener("mouseleave", (e) => {
      if (e.target.matches("a, button, .clickable")) {
        cursor.style.transform = "scale(1)"
        cursorTrail.style.transform = "scale(1)"
      }
    })
  }

  // Inicializar funcionalidades según la página
  initializePage()
})

// ==================== INICIALIZACIÓN DE PÁGINAS ====================
function initializePage() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html"

  switch (currentPage) {
    case "index.html":
    case "":
      initMainPage()
      break
    case "laboratorios.html":
      initLaboratoriosPage()
      break
    case "instaladores.html":
      initInstallersPage()
      break
    case "proyectos.html":
      initProjectsPage()
      break
    case "videos.html":
      initVideosPage()
      break
  }

  // Funcionalidades comunes
  initCommonFeatures()
}

// ==================== PÁGINA PRINCIPAL ====================
function initMainPage() {
  console.log("Inicializando página principal...")

  // Animaciones de entrada
  const elements = document.querySelectorAll(".fade-in, .fade-in-delay, .fade-in-delay-2, .fade-in-delay-3")
  elements.forEach((el, index) => {
    setTimeout(() => {
      el.style.opacity = "1"
      el.style.transform = "translateY(0)"
    }, index * 200)
  })

  // Efectos hover en cards
  const cards = document.querySelectorAll(".cyber-card, .service-card")
  cards.forEach((card) => {
    card.addEventListener("mouseenter", () => {
      card.style.transform = "translateY(-10px) scale(1.02)"
    })

    card.addEventListener("mouseleave", () => {
      card.style.transform = "translateY(0) scale(1)"
    })
  })
}

// ==================== LABORATORIOS - GESTIÓN DE ARCHIVOS ====================
function initLaboratoriosPage() {
  console.log("Inicializando Laboratorios TEW...")

  // Configurar drag & drop
  setupDragAndDrop()

  // Cargar archivos existentes
  loadFiles()

  // Actualizar estadísticas
  updateStats()

  // Event listeners
  document.getElementById("fileInput")?.addEventListener("change", handleFileSelect)
  document.getElementById("searchInput")?.addEventListener("input", searchFiles)
}

function setupDragAndDrop() {
  const dropZone = document.getElementById("dropZone")
  if (!dropZone) return
  ;["dragenter", "dragover", "dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, preventDefaults, false)
    document.body.addEventListener(eventName, preventDefaults, false)
  })
  ;["dragenter", "dragover"].forEach((eventName) => {
    dropZone.addEventListener(eventName, highlight, false)
  })
  ;["dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, unhighlight, false)
  })

  dropZone.addEventListener("drop", handleDrop, false)
}

function preventDefaults(e) {
  e.preventDefault()
  e.stopPropagation()
}

function highlight(e) {
  document.getElementById("dropZone").classList.add("drag-over")
}

function unhighlight(e) {
  document.getElementById("dropZone").classList.remove("drag-over")
}

function handleDrop(e) {
  const dt = e.dataTransfer
  const files = dt.files
  handleFiles(files)
}

function addFile() {
  document.getElementById("fileInput").click()
}

function handleFileSelect(e) {
  handleFiles(e.target.files)
}

function handleFiles(files) {
  ;[...files].forEach(uploadFile)
}

function uploadFile(file) {
  const fileData = {
    id: Date.now() + Math.random(),
    name: file.name,
    size: file.size,
    type: file.type,
    lastModified: file.lastModified,
    data: null,
    originalFile: file, // Guardar referencia al archivo original
  }

  // Leer archivo como base64 para almacenamiento
  const reader = new FileReader()
  reader.onload = (e) => {
    fileData.data = e.target.result
    fileStorage.push(fileData)
    localStorage.setItem("tewFiles", JSON.stringify(fileStorage.map((f) => ({ ...f, originalFile: null })))) // No guardar el archivo original en localStorage
    loadFiles()
    updateStats()
    showNotification(`Archivo "${file.name}" subido correctamente`, "success")
  }
  reader.readAsDataURL(file)
}

function loadFiles() {
  const fileGrid = document.getElementById("fileGrid")
  if (!fileGrid) return

  fileGrid.innerHTML = ""

  const filteredFiles = fileStorage.filter((file) => {
    if (currentFilter === "all") return true
    if (currentFilter === "image") return file.type.startsWith("image/")
    if (currentFilter === "document")
      return (
        file.type.includes("pdf") ||
        file.type.includes("doc") ||
        file.type.includes("text") ||
        file.type.includes("application")
      )
    if (currentFilter === "video") return file.type.startsWith("video/")
    if (currentFilter === "audio") return file.type.startsWith("audio/")
    if (currentFilter === "code") return isCodeFile(file.name)
    return true
  })

  filteredFiles.forEach((file) => {
    const fileElement = createFileElement(file)
    fileGrid.appendChild(fileElement)
  })

  if (filteredFiles.length === 0) {
    fileGrid.innerHTML = '<div class="col-12 text-center"><p class="cyber-text">No hay archivos para mostrar</p></div>'
  }
}

function isCodeFile(fileName) {
  const codeExtensions = [".html", ".css", ".js", ".java", ".cs", ".cpp", ".c", ".py", ".php", ".xml", ".json", ".sql"]
  return codeExtensions.some((ext) => fileName.toLowerCase().endsWith(ext))
}

function createFileElement(file) {
  const fileDiv = document.createElement("div")
  fileDiv.className = "col-lg-3 col-md-4 col-sm-6 mb-4"
  fileDiv.dataset.fileId = file.id

  const icon = getFileIcon(file.type, file.name)
  const size = formatFileSize(file.size)
  const date = new Date(file.lastModified).toLocaleDateString()

  // Truncar nombre si es muy largo
  const displayName = file.name.length > 20 ? file.name.substring(0, 17) + "..." : file.name

  fileDiv.innerHTML = `
        <div class="cyber-card file-item h-100" data-file-id="${file.id}">
            <div class="card-body text-center">
                <div class="file-icon mb-3">
                    <i class="${icon}" style="font-size: 3rem; color: var(--lab-primary);"></i>
                </div>
                <h6 class="file-name cyber-title" title="${file.name}">${displayName}</h6>
                <p class="file-size cyber-text mb-1">${size}</p>
                <p class="file-date cyber-text mb-3" style="font-size: 0.8rem;">${date}</p>
                <div class="file-actions">
                    <button class="btn cyber-btn-sm cyber-btn-primary me-2" onclick="downloadFile('${file.id}')" title="Descargar">
                        <i class="fas fa-download"></i>
                    </button>
                    <button class="btn cyber-btn-sm cyber-btn-outline me-2" onclick="viewFile('${file.id}')" title="Ver">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn cyber-btn-sm" style="background: #ff4444; border: none; color: white;" onclick="deleteFile('${file.id}')" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `

  return fileDiv
}

function getFileIcon(type, name) {
  if (type.startsWith("image/")) return "fas fa-image"
  if (type.startsWith("video/")) return "fas fa-video"
  if (type.startsWith("audio/")) return "fas fa-music"
  if (type.includes("pdf")) return "fas fa-file-pdf"
  if (type.includes("doc")) return "fas fa-file-word"
  if (type.includes("xls")) return "fas fa-file-excel"
  if (type.includes("ppt")) return "fas fa-file-powerpoint"
  if (type.includes("zip") || type.includes("rar")) return "fas fa-file-archive"

  // Archivos de código
  if (name.endsWith(".html")) return "fab fa-html5"
  if (name.endsWith(".css")) return "fab fa-css3-alt"
  if (name.endsWith(".js")) return "fab fa-js-square"
  if (name.endsWith(".java")) return "fab fa-java"
  if (name.endsWith(".cs")) return "fas fa-code"
  if (name.endsWith(".cpp") || name.endsWith(".c")) return "fas fa-code"
  if (name.endsWith(".py")) return "fab fa-python"
  if (name.endsWith(".php")) return "fab fa-php"

  return "fas fa-file"
}

function formatFileSize(bytes) {
  if (bytes === 0) return "0 Bytes"
  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
}

// FUNCIÓN DE DESCARGA REAL
function downloadFile(fileId) {
  const file = fileStorage.find((f) => f.id == fileId)
  if (!file) {
    showNotification("Archivo no encontrado", "error")
    return
  }

  try {
    // Crear blob desde los datos base64
    const byteCharacters = atob(file.data.split(",")[1])
    const byteNumbers = new Array(byteCharacters.length)
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i)
    }
    const byteArray = new Uint8Array(byteNumbers)
    const blob = new Blob([byteArray], { type: file.type })

    // Crear enlace de descarga
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = file.name
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    showNotification(`Descargando "${file.name}"...`, "success")
  } catch (error) {
    console.error("Error al descargar archivo:", error)
    showNotification("Error al descargar el archivo", "error")
  }
}

function viewFile(fileId) {
  const file = fileStorage.find((f) => f.id == fileId)
  if (!file) return

  const modal = new bootstrap.Modal(document.getElementById("fileModal"))
  const modalTitle = document.getElementById("fileModalTitle")
  const modalBody = document.getElementById("fileModalBody")

  modalTitle.textContent = file.name

  if (file.type.startsWith("image/")) {
    modalBody.innerHTML = `<img src="${file.data}" class="img-fluid" alt="${file.name}">`
  } else if (file.type.startsWith("video/")) {
    modalBody.innerHTML = `<video controls class="w-100"><source src="${file.data}" type="${file.type}"></video>`
  } else if (file.type.startsWith("audio/")) {
    modalBody.innerHTML = `<audio controls class="w-100"><source src="${file.data}" type="${file.type}"></audio>`
  } else if (file.type === "text/plain" || isCodeFile(file.name)) {
    // Para archivos de texto y código
    fetch(file.data)
      .then((response) => response.text())
      .then((text) => {
        modalBody.innerHTML = `<pre class="code-preview"><code>${escapeHtml(text)}</code></pre>`
      })
      .catch(() => {
        modalBody.innerHTML = `<p class="cyber-text">No se puede mostrar el contenido del archivo</p>`
      })
  } else {
    modalBody.innerHTML = `
            <div class="text-center">
                <i class="${getFileIcon(file.type, file.name)}" style="font-size: 4rem; color: var(--lab-primary);"></i>
                <h4 class="cyber-title mt-3">${file.name}</h4>
                <p class="cyber-text">Tamaño: ${formatFileSize(file.size)}</p>
                <p class="cyber-text">Tipo: ${file.type}</p>
                <button class="btn cyber-btn-primary mt-3" onclick="downloadFile('${file.id}')">
                    <i class="fas fa-download me-2"></i>Descargar Archivo
                </button>
            </div>
        `
  }

  modal.show()
}

function deleteFile(fileId) {
  if (confirm("¿Estás seguro de eliminar este archivo?")) {
    fileStorage = fileStorage.filter((file) => file.id != fileId)
    localStorage.setItem("tewFiles", JSON.stringify(fileStorage))
    loadFiles()
    updateStats()
    showNotification("Archivo eliminado correctamente", "success")
  }
}

function escapeHtml(text) {
  const div = document.createElement("div")
  div.textContent = text
  return div.innerHTML
}

function filterFiles(filter) {
  currentFilter = filter

  // Actualizar botones activos
  document.querySelectorAll(".filter-buttons .cyber-btn-sm").forEach((btn) => {
    btn.classList.remove("active")
  })
  event.target.classList.add("active")

  loadFiles()
}

function searchFiles() {
  const searchTerm = document.getElementById("searchInput").value.toLowerCase()
  const fileItems = document.querySelectorAll("[data-file-id]")

  fileItems.forEach((item) => {
    const fileName = item.querySelector(".file-name").textContent.toLowerCase()
    const fileCard = item.closest(".col-lg-3")
    if (fileName.includes(searchTerm)) {
      fileCard.style.display = "block"
    } else {
      fileCard.style.display = "none"
    }
  })
}

function updateStats() {
  const totalFiles = fileStorage.length
  const totalSize = fileStorage.reduce((sum, file) => sum + file.size, 0)

  const totalFilesElement = document.getElementById("totalFiles")
  const totalSizeElement = document.getElementById("totalSize")

  if (totalFilesElement) totalFilesElement.textContent = totalFiles
  if (totalSizeElement) totalSizeElement.textContent = formatFileSize(totalSize)
}

function clearAllFiles() {
  if (confirm("¿Estás seguro de eliminar TODOS los archivos?")) {
    fileStorage = []
    localStorage.setItem("tewFiles", JSON.stringify(fileStorage))
    selectedFiles.clear()
    loadFiles()
    updateStats()
    showNotification("Todos los archivos han sido eliminados", "success")
  }
}

// ==================== INSTALADORES DE SOFTWARE ====================
function initInstallersPage() {
  console.log("Inicializando Instaladores de Software...")

  // Cargar instaladores del usuario
  loadInstallers()

  // Configurar drag & drop para instaladores
  setupInstallerDragDrop()

  // Event listeners
  document.getElementById("installerInput")?.addEventListener("change", handleInstallerSelect)
}

function setupInstallerDragDrop() {
  const dropZone = document.getElementById("installerDropZone")
  if (!dropZone) return
  ;["dragenter", "dragover", "dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, preventDefaults, false)
  })
  ;["dragenter", "dragover"].forEach((eventName) => {
    dropZone.addEventListener(eventName, () => dropZone.classList.add("drag-over"), false)
  })
  ;["dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, () => dropZone.classList.remove("drag-over"), false)
  })

  dropZone.addEventListener("drop", handleInstallerDrop, false)
}

function handleInstallerDrop(e) {
  const dt = e.dataTransfer
  const files = dt.files
  handleInstallerFiles(files)
}

function addInstaller() {
  document.getElementById("installerInput").click()
}

function handleInstallerSelect(e) {
  handleInstallerFiles(e.target.files)
}

function handleInstallerFiles(files) {
  ;[...files].forEach(uploadInstaller)
}

function uploadInstaller(file) {
  // Validar que sea un archivo ejecutable
  const validExtensions = [".exe", ".msi", ".dmg", ".deb", ".rpm", ".pkg", ".zip", ".rar"]
  const isValidInstaller = validExtensions.some((ext) => file.name.toLowerCase().endsWith(ext))

  if (!isValidInstaller) {
    showNotification(
      "Solo se permiten archivos de instalación (.exe, .msi, .dmg, .deb, .rpm, .pkg, .zip, .rar)",
      "error",
    )
    return
  }

  const installerData = {
    id: Date.now() + Math.random(),
    name: file.name.replace(/\.[^/.]+$/, ""), // Nombre sin extensión
    fileName: file.name,
    size: file.size,
    type: file.type,
    lastModified: file.lastModified,
    data: null,
    description: "", // El usuario puede editarlo después
    version: "1.0",
    category: "general",
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    installerData.data = e.target.result
    installerStorage.push(installerData)
    localStorage.setItem("tewInstallers", JSON.stringify(installerStorage))
    loadInstallers()
    showNotification(`Instalador "${installerData.name}" subido correctamente`, "success")
  }
  reader.readAsDataURL(file)
}

function loadInstallers() {
  const installerGrid = document.getElementById("installerGrid")
  if (!installerGrid) return

  installerGrid.innerHTML = ""

  if (installerStorage.length === 0) {
    installerGrid.innerHTML = `
            <div class="col-12 text-center">
                <div class="cyber-card p-5">
                    <i class="fas fa-download" style="font-size: 4rem; color: var(--installer-primary); opacity: 0.5;"></i>
                    <h4 class="cyber-title mt-3">No hay instaladores disponibles</h4>
                    <p class="cyber-text">Sube tus instaladores para que tus clientes puedan descargarlos</p>
                    <button class="btn cyber-btn-primary mt-3" onclick="addInstaller()">
                        <i class="fas fa-plus me-2"></i>Subir Instalador
                    </button>
                </div>
            </div>
        `
    return
  }

  installerStorage.forEach((installer) => {
    const installerElement = createInstallerElement(installer)
    installerGrid.appendChild(installerElement)
  })
}

function createInstallerElement(installer) {
  const installerDiv = document.createElement("div")
  installerDiv.className = "col-lg-4 col-md-6 mb-4"

  const icon = getInstallerIcon(installer.fileName)
  const size = formatFileSize(installer.size)

  installerDiv.innerHTML = `
        <div class="cyber-card software-card h-100">
            <div class="card-body">
                <div class="text-center mb-3">
                    <i class="${icon}" style="font-size: 3rem; color: var(--installer-primary);"></i>
                </div>
                <h5 class="software-title cyber-title">${installer.name}</h5>
                <p class="software-description cyber-text">${installer.description || "Software profesional"}</p>
                <div class="software-meta">
                    <span class="badge bg-primary me-2">v${installer.version}</span>
                    <span class="cyber-text">${size}</span>
                </div>
                <div class="mt-3">
                    <button class="btn cyber-btn-primary w-100 mb-2" onclick="downloadInstaller('${installer.id}')">
                        <i class="fas fa-download me-2"></i>Descargar
                    </button>
                    <button class="btn cyber-btn-outline w-100" onclick="editInstaller('${installer.id}')">
                        <i class="fas fa-edit me-2"></i>Editar
                    </button>
                </div>
            </div>
        </div>
    `

  return installerDiv
}

function getInstallerIcon(fileName) {
  if (fileName.endsWith(".exe") || fileName.endsWith(".msi")) return "fab fa-windows"
  if (fileName.endsWith(".dmg") || fileName.endsWith(".pkg")) return "fab fa-apple"
  if (fileName.endsWith(".deb") || fileName.endsWith(".rpm")) return "fab fa-linux"
  if (fileName.endsWith(".zip") || fileName.endsWith(".rar")) return "fas fa-file-archive"
  return "fas fa-download"
}

function downloadInstaller(installerId) {
  const installer = installerStorage.find((i) => i.id == installerId)
  if (!installer) {
    showNotification("Instalador no encontrado", "error")
    return
  }

  try {
    const byteCharacters = atob(installer.data.split(",")[1])
    const byteNumbers = new Array(byteCharacters.length)
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i)
    }
    const byteArray = new Uint8Array(byteNumbers)
    const blob = new Blob([byteArray], { type: installer.type })

    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = installer.fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    showNotification(`Descargando "${installer.name}"...`, "success")
  } catch (error) {
    console.error("Error al descargar instalador:", error)
    showNotification("Error al descargar el instalador", "error")
  }
}

function editInstaller(installerId) {
  const installer = installerStorage.find((i) => i.id == installerId)
  if (!installer) return

  const modal = new bootstrap.Modal(document.getElementById("editInstallerModal"))
  document.getElementById("editInstallerName").value = installer.name
  document.getElementById("editInstallerDescription").value = installer.description
  document.getElementById("editInstallerVersion").value = installer.version
  document.getElementById("editInstallerCategory").value = installer.category

  // Guardar ID para actualizar
  document.getElementById("editInstallerModal").dataset.installerId = installerId

  modal.show()
}

function saveInstallerChanges() {
  const installerId = document.getElementById("editInstallerModal").dataset.installerId
  const installer = installerStorage.find((i) => i.id == installerId)

  if (installer) {
    installer.name = document.getElementById("editInstallerName").value
    installer.description = document.getElementById("editInstallerDescription").value
    installer.version = document.getElementById("editInstallerVersion").value
    installer.category = document.getElementById("editInstallerCategory").value

    localStorage.setItem("tewInstallers", JSON.stringify(installerStorage))
    loadInstallers()

    const modal = bootstrap.Modal.getInstance(document.getElementById("editInstallerModal"))
    modal.hide()

    showNotification("Instalador actualizado correctamente", "success")
  }
}

// ==================== MIS PROYECTOS ====================
function initProjectsPage() {
  console.log("Inicializando Mis Proyectos...")

  // Cargar proyectos del usuario
  loadProjects()

  // Configurar drag & drop para proyectos
  setupProjectDragDrop()

  // Event listeners
  document.getElementById("projectInput")?.addEventListener("change", handleProjectSelect)
}

function setupProjectDragDrop() {
  const dropZone = document.getElementById("projectDropZone")
  if (!dropZone) return
  ;["dragenter", "dragover", "dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, preventDefaults, false)
  })
  ;["dragenter", "dragover"].forEach((eventName) => {
    dropZone.addEventListener(eventName, () => dropZone.classList.add("drag-over"), false)
  })
  ;["dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, () => dropZone.classList.remove("drag-over"), false)
  })

  dropZone.addEventListener("drop", handleProjectDrop, false)
}

function handleProjectDrop(e) {
  const dt = e.dataTransfer
  const files = dt.files
  handleProjectFiles(files)
}

function addProject() {
  document.getElementById("projectInput").click()
}

function handleProjectSelect(e) {
  handleProjectFiles(e.target.files)
}

function handleProjectFiles(files) {
  ;[...files].forEach(uploadProject)
}

function uploadProject(file) {
  const projectData = {
    id: Date.now() + Math.random(),
    name: file.name.replace(/\.[^/.]+$/, ""),
    fileName: file.name,
    size: file.size,
    type: file.type,
    lastModified: file.lastModified,
    data: null,
    description: "",
    category: getProjectCategory(file.name),
    technologies: [],
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    projectData.data = e.target.result
    projectStorage.push(projectData)
    localStorage.setItem("tewProjects", JSON.stringify(projectStorage))
    loadProjects()
    showNotification(`Proyecto "${projectData.name}" subido correctamente`, "success")
  }
  reader.readAsDataURL(file)
}

function getProjectCategory(fileName) {
  if (fileName.match(/\.(java|jar)$/i)) return "android"
  if (fileName.match(/\.(cs|sln|csproj)$/i)) return "desktop"
  if (fileName.match(/\.(html|css|js)$/i)) return "web"
  if (fileName.match(/\.(ino|cpp|c)$/i)) return "embedded"
  if (fileName.match(/\.(dwg|pdf|png|jpg)$/i)) return "circuit"
  return "other"
}

function loadProjects() {
  const projectGrid = document.getElementById("projectGrid")
  if (!projectGrid) return

  projectGrid.innerHTML = ""

  if (projectStorage.length === 0) {
    projectGrid.innerHTML = `
            <div class="col-12 text-center">
                <div class="cyber-card p-5">
                    <i class="fas fa-code" style="font-size: 4rem; color: var(--project-primary); opacity: 0.5;"></i>
                    <h4 class="cyber-title mt-3">No hay proyectos disponibles</h4>
                    <p class="cyber-text">Sube tus códigos y diagramas para mostrar tu trabajo</p>
                    <button class="btn cyber-btn-primary mt-3" onclick="addProject()">
                        <i class="fas fa-plus me-2"></i>Subir Proyecto
                    </button>
                </div>
            </div>
        `
    return
  }

  projectStorage.forEach((project) => {
    const projectElement = createProjectElement(project)
    projectGrid.appendChild(projectElement)
  })
}

function createProjectElement(project) {
  const projectDiv = document.createElement("div")
  projectDiv.className = "col-lg-4 col-md-6 mb-4"

  const icon = getProjectIcon(project.category, project.fileName)
  const size = formatFileSize(project.size)

  projectDiv.innerHTML = `
        <div class="cyber-card project-card h-100" data-category="${project.category}">
            <div class="card-body">
                <div class="text-center mb-3">
                    <i class="${icon}" style="font-size: 3rem; color: var(--project-primary);"></i>
                </div>
                <h5 class="project-title cyber-title">${project.name}</h5>
                <p class="project-description cyber-text">${project.description || "Proyecto de desarrollo"}</p>
                <div class="project-meta mb-3">
                    <span class="badge bg-secondary me-2">${project.category}</span>
                    <span class="cyber-text">${size}</span>
                </div>
                <div class="mt-3">
                    <button class="btn cyber-btn-primary w-100 mb-2" onclick="downloadProject('${project.id}')">
                        <i class="fas fa-download me-2"></i>Descargar
                    </button>
                    <button class="btn cyber-btn-outline w-100" onclick="editProject('${project.id}')">
                        <i class="fas fa-edit me-2"></i>Editar
                    </button>
                </div>
            </div>
        </div>
    `

  return projectDiv
}

function getProjectIcon(category, fileName) {
  switch (category) {
    case "android":
      return "fab fa-android"
    case "desktop":
      return "fas fa-desktop"
    case "web":
      return "fas fa-globe"
    case "embedded":
      return "fas fa-microchip"
    case "circuit":
      return "fas fa-project-diagram"
    default:
      return "fas fa-code"
  }
}

function downloadProject(projectId) {
  const project = projectStorage.find((p) => p.id == projectId)
  if (!project) {
    showNotification("Proyecto no encontrado", "error")
    return
  }

  try {
    const byteCharacters = atob(project.data.split(",")[1])
    const byteNumbers = new Array(byteCharacters.length)
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i)
    }
    const byteArray = new Uint8Array(byteNumbers)
    const blob = new Blob([byteArray], { type: project.type })

    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = project.fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    showNotification(`Descargando "${project.name}"...`, "success")
  } catch (error) {
    console.error("Error al descargar proyecto:", error)
    showNotification("Error al descargar el proyecto", "error")
  }
}

// ==================== VIDEOS PUBLICADOS ====================
function initVideosPage() {
  console.log("Inicializando Videos Publicados...")

  // Cargar videos del usuario
  loadVideos()

  // Configurar drag & drop para videos
  setupVideoDragDrop()

  // Event listeners
  document.getElementById("videoInput")?.addEventListener("change", handleVideoSelect)
}

function setupVideoDragDrop() {
  const dropZone = document.getElementById("videoDropZone")
  if (!dropZone) return
  ;["dragenter", "dragover", "dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, preventDefaults, false)
  })
  ;["dragenter", "dragover"].forEach((eventName) => {
    dropZone.addEventListener(eventName, () => dropZone.classList.add("drag-over"), false)
  })
  ;["dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, () => dropZone.classList.remove("drag-over"), false)
  })

  dropZone.addEventListener("drop", handleVideoDrop, false)
}

function handleVideoDrop(e) {
  const dt = e.dataTransfer
  const files = dt.files
  handleVideoFiles(files)
}

function addVideo() {
  document.getElementById("videoInput").click()
}

function handleVideoSelect(e) {
  handleVideoFiles(e.target.files)
}

function handleVideoFiles(files) {
  ;[...files].forEach(uploadVideo)
}

function uploadVideo(file) {
  // Validar que sea un archivo de video
  if (!file.type.startsWith("video/")) {
    showNotification("Solo se permiten archivos de video", "error")
    return
  }

  const videoData = {
    id: Date.now() + Math.random(),
    name: file.name.replace(/\.[^/.]+$/, ""), // Nombre sin extensión
    fileName: file.name,
    size: file.size,
    type: file.type,
    lastModified: file.lastModified,
    data: null,
    description: "",
    category: "tutorial",
    duration: "00:00",
    thumbnail: null,
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    videoData.data = e.target.result

    // Generar thumbnail
    generateVideoThumbnail(file, (thumbnail) => {
      videoData.thumbnail = thumbnail
      videoStorage.push(videoData)
      localStorage.setItem("tewVideos", JSON.stringify(videoStorage))
      loadVideos()
      showNotification(`Video "${videoData.name}" subido correctamente`, "success")
    })
  }
  reader.readAsDataURL(file)
}

function generateVideoThumbnail(file, callback) {
  const video = document.createElement("video")
  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d")

  video.addEventListener("loadedmetadata", () => {
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    video.currentTime = 1 // Capturar frame en el segundo 1
  })

  video.addEventListener("seeked", () => {
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const thumbnail = canvas.toDataURL("image/jpeg", 0.8)
    callback(thumbnail)
  })

  video.src = URL.createObjectURL(file)
}

function loadVideos() {
  const videoGrid = document.getElementById("videoGrid")
  if (!videoGrid) return

  videoGrid.innerHTML = ""

  if (videoStorage.length === 0) {
    videoGrid.innerHTML = `
            <div class="col-12 text-center">
                <div class="cyber-card p-5">
                    <i class="fas fa-video" style="font-size: 4rem; color: var(--video-primary); opacity: 0.5;"></i>
                    <h4 class="cyber-title mt-3">No hay videos disponibles</h4>
                    <p class="cyber-text">Sube tus videos tutoriales para compartir conocimiento</p>
                    <button class="btn cyber-btn-primary mt-3" onclick="addVideo()">
                        <i class="fas fa-plus me-2"></i>Subir Video
                    </button>
                </div>
            </div>
        `
    return
  }

  videoStorage.forEach((video) => {
    const videoElement = createVideoElement(video)
    videoGrid.appendChild(videoElement)
  })
}

function createVideoElement(video) {
  const videoDiv = document.createElement("div")
  videoDiv.className = "col-lg-4 col-md-6 mb-4"

  const size = formatFileSize(video.size)
  const thumbnail = video.thumbnail || "/placeholder.svg?height=200&width=300&text=Video"

  videoDiv.innerHTML = `
        <div class="cyber-card video-card h-100" data-category="${video.category}">
            <div class="video-thumbnail">
                <img src="${thumbnail}" alt="${video.name}">
                <div class="play-overlay">
                    <button class="play-btn" onclick="playVideo('${video.id}')">
                        <i class="fas fa-play"></i>
                    </button>
                </div>
                <div class="video-duration">${video.duration}</div>
            </div>
            <div class="video-info">
                <h5 class="video-title">${video.name}</h5>
                <p class="video-description">${video.description || "Video tutorial"}</p>
                <div class="video-meta">
                    <span><i class="fas fa-eye me-1"></i>0 vistas</span>
                    <span><i class="fas fa-download me-1"></i>${size}</span>
                </div>
                <div class="mt-3">
                    <button class="btn cyber-btn-primary w-100 mb-2" onclick="downloadVideo('${video.id}')">
                        <i class="fas fa-download me-2"></i>Descargar
                    </button>
                    <button class="btn cyber-btn-outline w-100" onclick="editVideo('${video.id}')">
                        <i class="fas fa-edit me-2"></i>Editar
                    </button>
                </div>
            </div>
        </div>
    `

  return videoDiv
}

function playVideo(videoId) {
  const video = videoStorage.find((v) => v.id == videoId)
  if (!video) return

  const modal = new bootstrap.Modal(document.getElementById("videoModal"))
  const modalTitle = document.getElementById("videoModalTitle")
  const modalBody = document.getElementById("videoModalBody")

  modalTitle.textContent = video.name
  modalBody.innerHTML = `
        <div class="video-player">
            <video controls class="w-100" style="max-height: 400px;">
                <source src="${video.data}" type="${video.type}">
                Tu navegador no soporta el elemento video.
            </video>
            <div class="video-description mt-3">
                <h5 class="cyber-subtitle">Descripción</h5>
                <p class="cyber-text">${video.description || "Sin descripción disponible"}</p>
            </div>
        </div>
    `

  modal.show()
}

function downloadVideo(videoId) {
  const video = videoStorage.find((v) => v.id == videoId)
  if (!video) {
    showNotification("Video no encontrado", "error")
    return
  }

  try {
    const byteCharacters = atob(video.data.split(",")[1])
    const byteNumbers = new Array(byteCharacters.length)
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i)
    }
    const byteArray = new Uint8Array(byteNumbers)
    const blob = new Blob([byteArray], { type: video.type })

    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = video.fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    showNotification(`Descargando "${video.name}"...`, "success")
  } catch (error) {
    console.error("Error al descargar video:", error)
    showNotification("Error al descargar el video", "error")
  }
}

// ==================== FUNCIONALIDADES COMUNES ====================
function initCommonFeatures() {
  // Smooth scrolling para enlaces internos
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault()
      const target = document.querySelector(this.getAttribute("href"))
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        })
      }
    })
  })

  // Efectos de hover para botones
  document.querySelectorAll(".cyber-btn-primary, .cyber-btn-outline").forEach((btn) => {
    btn.addEventListener("mouseenter", function () {
      this.style.transform = "translateY(-3px) scale(1.05)"
    })

    btn.addEventListener("mouseleave", function () {
      this.style.transform = "translateY(0) scale(1)"
    })
  })

  // Animaciones de scroll
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1"
        entry.target.style.transform = "translateY(0)"
      }
    })
  }, observerOptions)

  // Observar elementos para animaciones
  document.querySelectorAll(".cyber-card, .service-card, .software-card, .project-card, .video-card").forEach((el) => {
    el.style.opacity = "0"
    el.style.transform = "translateY(30px)"
    el.style.transition = "all 0.6s ease"
    observer.observe(el)
  })
}

// ==================== SISTEMA DE NOTIFICACIONES ====================
function showNotification(message, type = "info") {
  const notification = document.createElement("div")
  notification.className = `notification notification-${type}`
  notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: rgba(0, 0, 0, 0.9);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        border-left: 4px solid var(--primary-color);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        transform: translateX(400px);
        transition: transform 0.3s ease;
        max-width: 300px;
        word-wrap: break-word;
    `

  // Colores según el tipo
  const colors = {
    success: "#00ff41",
    error: "#ff4100",
    warning: "#ff9d00",
    info: "#00ffff",
  }

  notification.style.borderLeftColor = colors[type] || colors.info

  const icon = document.createElement("i")
  const icons = {
    success: "fas fa-check-circle",
    error: "fas fa-exclamation-circle",
    warning: "fas fa-exclamation-triangle",
    info: "fas fa-info-circle",
  }

  icon.className = icons[type] || icons.info
  icon.style.marginRight = "0.5rem"
  icon.style.color = colors[type] || colors.info

  notification.appendChild(icon)
  notification.appendChild(document.createTextNode(message))

  document.body.appendChild(notification)

  // Animar entrada
  setTimeout(() => {
    notification.style.transform = "translateX(0)"
  }, 100)

  // Auto-remove después de 4 segundos
  setTimeout(() => {
    notification.style.transform = "translateX(400px)"
    setTimeout(() => {
      notification.remove()
    }, 300)
  }, 4000)

  // Click para cerrar
  notification.addEventListener("click", () => {
    notification.style.transform = "translateX(400px)"
    setTimeout(() => {
      notification.remove()
    }, 300)
  })
}

// ==================== INICIALIZACIÓN FINAL ====================
console.log("🚀 Sistema Ivan TEW inicializado correctamente")
console.log("📱 5 páginas web futuristas cargadas")
console.log("⚡ Todas las funcionalidades activas")

// Mensaje de bienvenida
setTimeout(() => {
  showNotification("¡Sistema Ivan TEW listo para usar!", "success")
}, 1000)
