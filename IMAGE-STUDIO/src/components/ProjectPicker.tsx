import { useState } from 'react';
import { useStudio } from '../store/studio';

export function ProjectPicker() {
  const { projects, activeProjectId, setActiveProject, createProject, notify } = useStudio();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const active = projects.find((p) => p.id === activeProjectId);

  const submit = async () => {
    if (!name.trim()) { setCreating(false); return; }
    await createProject(name);
    notify(`Project “${name.trim()}” created`);
    setName('');
    setCreating(false);
  };

  if (creating) {
    return (
      <div className="row">
        <input
          className="input"
          style={{ width: 220 }}
          autoFocus
          placeholder="Project name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') void submit(); if (e.key === 'Escape') setCreating(false); }}
        />
        <button className="btn small primary" onClick={() => void submit()}>Create</button>
        <button className="btn small ghost" onClick={() => setCreating(false)}>Cancel</button>
      </div>
    );
  }

  return (
    <div className="row" style={{ gap: 8 }}>
      <span className="section-label">Project</span>
      <select
        className="select"
        style={{ width: 'auto', minWidth: 190 }}
        value={activeProjectId ?? ''}
        onChange={(e) => setActiveProject(e.target.value || null)}
        aria-label="Active project"
      >
        {projects.length === 0 && <option value="">No projects yet</option>}
        {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <button className="btn small" onClick={() => setCreating(true)}>+ New</button>
      {active && <span className="chip mono" title="Folder name used for exports">projects/{active.slug}/</span>}
    </div>
  );
}
