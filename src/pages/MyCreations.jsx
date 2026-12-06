import { useCallback, useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { FolderOpen, Home, LayoutTemplate, Plus, RefreshCw, Trash2 } from 'lucide-react'
import {
  deleteProject as dbDeleteProject,
  duplicateProject,
  listProjects,
  updateProject,
} from '../lib/db'
import ProjectCard from '../components/creations/ProjectCard'
import EmptyState from '../components/ui/EmptyState'
import Button, { buttonClasses } from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import Spinner from '../components/ui/Spinner'
import { toast } from '../store/toast'

export default function MyCreations() {
  const navigate = useNavigate()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [renameTarget, setRenameTarget] = useState(null)
  const [renameValue, setRenameValue] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [filter, setFilter] = useState('all')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const list = await listProjects()
      setProjects(list)
    } catch {
      toast.error('Could not load creations', 'Your saved projects may be unavailable in this browser.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleOpen = (project) => navigate(`/editor/${project.id}`)

  const handleDuplicate = async (project) => {
    try {
      const copy = await duplicateProject(project.id)
      if (copy) {
        toast.success('Project duplicated', `“${copy.name}” is ready to edit.`)
        load()
      }
    } catch {
      toast.error('Could not duplicate project')
    }
  }

  const handleFavorite = async (project) => {
    try {
      const updated = await updateProject(project.id, { favorite: !project.favorite })
      if (updated) {
        setProjects((prev) => prev.map((p) => (p.id === updated.id ? { ...p, favorite: updated.favorite } : p)))
      }
    } catch {
      toast.error('Could not update favorite')
    }
  }

  const openRename = (project) => {
    setRenameTarget(project)
    setRenameValue(project.name)
  }

  const submitRename = async () => {
    if (!renameTarget) return
    const name = renameValue.trim() || renameTarget.name
    try {
      const updated = await updateProject(renameTarget.id, { name })
      if (updated) {
        setProjects((prev) => prev.map((p) => (p.id === updated.id ? { ...p, name: updated.name } : p)))
        toast.success('Project renamed')
      }
    } catch {
      toast.error('Could not rename project')
    } finally {
      setRenameTarget(null)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await dbDeleteProject(deleteTarget.id)
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id))
      toast.success('Project deleted')
    } catch {
      toast.error('Could not delete project')
    } finally {
      setDeleteTarget(null)
    }
  }

  const visible = projects.filter((p) => {
    if (filter === 'favorites') return p.favorite
    return true
  })

  return (
    <div className="container-page py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label">My Creations</p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-dark sm:text-4xl">
            Your saved memories
          </h1>
          <p className="mt-2 text-sm text-brown">
            Projects are stored privately in this browser. Clearing site data will remove them.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={load}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-beige bg-warmwhite px-3 text-sm text-brown transition hover:bg-cream"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
          <Link to="/editor" className={buttonClasses({ size: 'md' })}>
            <Plus className="h-4 w-4" /> New Project
          </Link>
        </div>
      </div>

      {!loading && projects.length ? (
        <div className="mt-6 flex gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${filter === 'all' ? 'bg-dark text-warmwhite' : 'bg-warmwhite text-brown border border-beige'}`}
          >
            All ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('favorites')}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${filter === 'favorites' ? 'bg-dark text-warmwhite' : 'bg-warmwhite text-brown border border-beige'}`}
          >
            Favorites ({projects.filter((p) => p.favorite).length})
          </button>
        </div>
      ) : null}

      {loading ? (
        <Spinner label="Loading your creations…" className="py-20" />
      ) : projects.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={FolderOpen}
            title="No creations yet"
            description="Every memory starts with a single photo. Open the studio or pick a template to begin."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Link to="/editor" className={buttonClasses({ size: 'md' })}>
                  <Plus className="h-4 w-4" /> Start Creating
                </Link>
                <Link to="/templates" className={buttonClasses({ variant: 'outline', size: 'md' })}>
                  <LayoutTemplate className="h-4 w-4" /> Browse Templates
                </Link>
              </div>
            }
          />
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={Home}
            title="No favorite projects"
            description="Tap the heart on a project to keep it close."
            action={
              <Button variant="outline" onClick={() => setFilter('all')}>
                Show all projects
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpen={handleOpen}
              onDuplicate={handleDuplicate}
              onDelete={setDeleteTarget}
              onRename={openRename}
              onFavorite={handleFavorite}
            />
          ))}
        </div>
      )}

      <Modal
        open={!!renameTarget}
        onClose={() => setRenameTarget(null)}
        title="Rename project"
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button onClick={submitRename}>Save name</Button>
          </div>
        }
      >
        <label className="block">
          <span className="label">Project name</span>
          <input
            className="input-base mt-2"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitRename()
            }}
            autoFocus
            maxLength={80}
          />
        </label>
      </Modal>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete this project?"
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Keep it
            </Button>
            <Button variant="danger" icon={Trash2} onClick={confirmDelete}>
              Delete project
            </Button>
          </div>
        }
      >
        <p className="text-sm leading-relaxed text-brown">
          “{deleteTarget?.name}” will be permanently removed from this browser. This cannot be undone.
        </p>
      </Modal>
    </div>
  )
}
