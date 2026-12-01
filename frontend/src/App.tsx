import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, ReactNode } from 'react'
import { parseCsv } from './csv'
import type { Dataset } from './csv'

const pages = [
  { id: 'accueil', label: 'Vue d’ensemble', icon: 'home' },
  { id: 'donnees', label: 'Jeux de données', icon: 'data' },
  { id: 'analyse', label: 'Exploration', icon: 'chart' },
] as const

type Page = typeof pages[number]['id']
type IconName = typeof pages[number]['icon'] | 'logo' | 'upload' | 'rows' | 'columns' | 'missing' | 'menu' | 'close' | 'info'

const paths: Record<IconName, ReactNode> = {
  home: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  data: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0" /></>,
  chart: <path d="M4 4v16h16M8 15l4-5 4 2 4-6" />,
  logo: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5M7.5 11l2-2 2 2 2-3" /></>,
  upload: <path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4" />,
  rows: <path d="M4 5h16v14H4zM4 10h16M4 15h16" />,
  columns: <path d="M4 5h16v14H4zM9 5v14m6-14v14" />,
  missing: <><circle cx="12" cy="12" r="9" /><path d="M12 7v6m0 3h.01" /></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6m0-9h.01" /></>,
}

function Icon({ name }: { name: IconName }) {
  return <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

function currentPage(): Page {
  return pages.find(page => `#/${page.id}` === window.location.hash)?.id ?? 'accueil'
}

const number = new Intl.NumberFormat('fr-FR')
const previewSize = 25

export default function App() {
  const [page, setPage] = useState(currentPage)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dataset, setDataset] = useState<Dataset | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [offset, setOffset] = useState(0)
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    function onNavigate() {
      setPage(currentPage())
      setMenuOpen(false)
    }
    window.addEventListener('hashchange', onNavigate)
    return () => window.removeEventListener('hashchange', onNavigate)
  }, [])

  const profiles = useMemo(() => dataset?.columns.map((column, index) => ({
    column,
    missing: dataset.rows.reduce((count, row) => count + Number(row[index].trim() === ''), 0),
  })) ?? [], [dataset])
  const missing = profiles.reduce((count, profile) => count + profile.missing, 0)
  const activePage = pages.find(item => item.id === page)

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError('')
    setLoading(true)
    try {
      if (!file.name.toLowerCase().endsWith('.csv')) throw new Error('Sélectionnez un fichier au format CSV.')
      if (file.size > 5 * 1024 * 1024) throw new Error('Sélectionnez un fichier de 5 Mo maximum.')
      setDataset(parseCsv(file.name, await file.text()))
      setOffset(0)
      window.location.hash = '/donnees'
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Impossible de lire ce fichier.')
    } finally {
      setLoading(false)
    }
  }

  const importButton = (label = 'Importer un CSV', className = 'button primary') => (
    <button className={className} onClick={() => fileInput.current?.click()} disabled={loading}>
      <Icon name="upload" />{loading ? 'Lecture en cours…' : label}
    </button>
  )

  return (
    <div className="app">
      <a className="skip" href="#contenu" onClick={event => {
        event.preventDefault()
        document.getElementById('contenu')?.focus()
      }}>Aller au contenu</a>
      <aside className="sidebar">
        <div className="sidebar-top">
          <a className="brand" href="#/accueil"><span className="brand-icon"><Icon name="logo" /></span>DataSherlock</a>
          <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={menuOpen} aria-controls="navigation" onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? 'close' : 'menu'} /></button>
        </div>
        <nav id="navigation" className={menuOpen ? 'navigation open' : 'navigation'} aria-label="Navigation principale">
          <p>Espace de travail</p>
          {pages.map(item => <a key={item.id} href={`#/${item.id}`} aria-current={page === item.id ? 'page' : undefined} onClick={() => setMenuOpen(false)}><Icon name={item.icon} />{item.label}</a>)}
        </nav>
        <div className="sidebar-note"><Icon name="info" /><div><strong>Mode local</strong><p>Les fichiers restent dans cet onglet.</p></div></div>
      </aside>

      <div className="workspace">
        <header className="topbar"><span>{activePage?.label}</span>{importButton()}</header>
        <main id="contenu" tabIndex={-1}>
          <input ref={fileInput} onChange={importFile} type="file" accept=".csv,text/csv" hidden />
          {error && <div className="error" role="alert"><span>{error}</span><button className="icon-button" onClick={() => setError('')} aria-label="Fermer le message"><Icon name="close" /></button></div>}

          <div className="view" key={page}>
            {page === 'accueil' && <>
              <section className="hero">
                <div className="hero-art" aria-hidden="true"><div className="scan-ring" /><div className="signal"><i /><i /><i /><i /><i /><i /><i /></div></div>
                <div className="hero-text">
                  <h1>Explorez vos données.</h1>
                  <p>Importez un fichier CSV, parcourez ses lignes et repérez les valeurs manquantes dans chaque colonne.</p>
                  {dataset ? <a className="button accent" href="#/donnees"><Icon name="data" />Voir le jeu de données</a> : importButton('Importer un CSV', 'button accent')}
                </div>
              </section>
              <section className="dashboard-section" aria-labelledby="metrics-title">
                <div className="section-heading"><h2 id="metrics-title">Aperçu des données</h2><span>{dataset?.name ?? 'Aucun CSV importé'}</span></div>
                <div className="metrics">
                  <Metric icon="rows" label="Lignes" value={dataset ? number.format(dataset.rows.length) : '—'} />
                  <Metric icon="columns" label="Colonnes" value={dataset ? number.format(dataset.columns.length) : '—'} />
                  <Metric icon="missing" label="Valeurs manquantes" value={dataset ? number.format(missing) : '—'} />
                </div>
              </section>
              <section className="dashboard-section" aria-labelledby="tools-title">
                <div className="section-heading"><h2 id="tools-title">Outils d’investigation</h2></div>
                <div className="tools">
                  <a className="tool" href="#/donnees"><span className="tile-icon"><Icon name="data" /></span><div><h3>Jeux de données</h3><p>Importez un CSV et affichez ses lignes dans un tableau.</p></div></a>
                  <a className="tool" href="#/analyse"><span className="tile-icon purple"><Icon name="chart" /></span><div><h3>Exploration</h3><p>Comparez le nombre de valeurs renseignées par colonne.</p></div></a>
                </div>
              </section>
            </>}

            {page === 'donnees' && <>
              <div className="page-heading"><h1>Jeux de données</h1><p>Importez un CSV de 5 Mo maximum. La première ligne doit contenir les noms des colonnes.</p></div>
              {dataset ? <section className="panel" aria-labelledby="file-title">
                <div className="panel-heading"><div><h2 id="file-title">{dataset.name}</h2><p>{number.format(dataset.rows.length)} ligne(s) · {number.format(dataset.columns.length)} colonne(s)</p></div><a href="#/analyse" className="button secondary"><Icon name="chart" />Explorer les colonnes</a></div>
                {dataset.rows.length ? <>
                  <div className="table-scroll" role="region" aria-label="Aperçu des lignes du fichier" tabIndex={0}>
                    <table><thead><tr><th scope="col">Ligne</th>{dataset.columns.map((column, index) => <th key={index} scope="col">{column}</th>)}</tr></thead>
                    <tbody>{dataset.rows.slice(offset, offset + previewSize).map((row, index) => <tr key={offset + index}><th scope="row">{number.format(offset + index + 1)}</th>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell.trim() ? cell : <span className="muted" aria-label="Valeur manquante">—</span>}</td>)}</tr>)}</tbody></table>
                  </div>
                  <div className="pagination"><span aria-live="polite">Lignes {number.format(offset + 1)} à {number.format(Math.min(offset + previewSize, dataset.rows.length))} sur {number.format(dataset.rows.length)}</span><div><button className="button secondary" disabled={offset === 0} onClick={() => setOffset(offset - previewSize)}>Précédent</button><button className="button secondary" disabled={offset + previewSize >= dataset.rows.length} onClick={() => setOffset(offset + previewSize)}>Suivant</button></div></div>
                </> : <p className="panel-message">Le fichier contient un en-tête et aucune ligne de données.</p>}
              </section> : <EmptyState icon="data" title="Aucun fichier chargé" description="Sélectionnez un fichier CSV pour afficher son contenu.">{importButton()}</EmptyState>}
            </>}

            {page === 'analyse' && <>
              <div className="page-heading"><h1>Exploration</h1><p>Vérifiez la complétude de chaque colonne. Les cellules vides ou composées d’espaces comptent comme manquantes.</p></div>
              {dataset ? <section className="panel" aria-labelledby="profile-title">
                <div className="panel-heading"><div><h2 id="profile-title">Complétude par colonne</h2><p>{dataset.name}</p></div><a className="button secondary" href="#/donnees">Voir les données</a></div>
                {dataset.rows.length ? <ul className="profiles">{profiles.map((profile, index) => {
                  const filled = dataset.rows.length - profile.missing
                  const percent = filled / dataset.rows.length * 100
                  return <li key={index}><div><strong>{profile.column}</strong><span>{number.format(filled)} sur {number.format(dataset.rows.length)} renseignées · {number.format(profile.missing)} manquante(s)</span></div><progress value={percent} max={100} aria-label={`Complétude de ${profile.column}`} /></li>
                })}</ul> : <p className="panel-message">Aucune ligne à analyser dans ce fichier.</p>}
              </section> : <EmptyState icon="chart" title="Aucune donnée à explorer" description="Importez un fichier CSV pour mesurer la complétude de ses colonnes.">{importButton()}</EmptyState>}
            </>}
          </div>
        </main>
      </div>
    </div>
  )
}

function Metric({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return <div className="metric"><span className="tile-icon"><Icon name={icon} /></span><div><p>{label}</p><strong>{value}</strong></div></div>
}

function EmptyState({ icon, title, description, children }: { icon: IconName; title: string; description: string; children: ReactNode }) {
  return <div className="empty panel"><span className="tile-icon"><Icon name={icon} /></span><h2>{title}</h2><p>{description}</p>{children}</div>
}
