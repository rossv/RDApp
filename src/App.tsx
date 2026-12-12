import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeftRight,
  BookOpen,
  Calculator,
  Check,
  CircleHelp,
  Download,
  Droplets,
  Moon,
  Ruler,
  Scale,
  Settings2,
  Star,
  Sun,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react'
import { Brand } from './components/Brand'
import { Converter } from './components/Converter'
import { Dialog } from './components/Dialog'
import { FeedingPlanner } from './components/FeedingPlanner'
import { Formulary } from './components/Formulary'
import { usePlatform } from './hooks/usePlatform'
import { conversions } from './lib/conversions'
import type { Category } from './lib/conversions'
import { loadPreferences, savePreferences } from './lib/preferences'
import type { Preferences } from './lib/preferences'

const categories: Category[] = ['weight', 'height', 'volume']
const toolIcons = { weight: Scale, height: Ruler, volume: Droplets }
type View = 'planner' | 'formulary' | 'converters'
type Modal = 'preferences' | 'install' | 'help' | null

export function App() {
  const [preferences, setPreferences] = useState(loadPreferences)
  const [view, setView] = useState<View>('planner')
  const [formulaId, setFormulaId] = useState('')
  const [category, setCategory] = useState<Category>('weight')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [modal, setModal] = useState<Modal>(null)
  const [notice, setNotice] = useState('')
  const converterRef = useRef<HTMLDivElement>(null)
  const platform = usePlatform()
  const tools = categories.filter((item) => !favoritesOnly || preferences.favorites.includes(item))

  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', preferences.theme === 'dark' ? '#0d141b' : '#f5f7f8')
    if (!savePreferences(preferences))
      setNotice('Preferences could not be saved. Changes apply to this session.')
  }, [preferences])

  function navigate(next: View) {
    setView(next)
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'instant' })
      document.getElementById('workspace')?.focus({ preventScroll: true })
    })
  }
  function changePreference<Key extends keyof Preferences>(key: Key, value: Preferences[Key]) {
    setPreferences((previous) => ({ ...previous, [key]: value }))
  }
  function toggleFavorite(item: Category) {
    setPreferences((previous) => ({
      ...previous,
      favorites: previous.favorites.includes(item)
        ? previous.favorites.filter((value) => value !== item)
        : [...previous.favorites, item],
    }))
  }
  function selectTool(item: Category) {
    setCategory(item)
    requestAnimationFrame(() => {
      converterRef.current?.scrollIntoView({ behavior: 'instant', block: 'nearest' })
      converterRef.current?.querySelector('input')?.focus({ preventScroll: true })
    })
  }
  async function install() {
    if (!platform.canInstall) {
      setModal('install')
      return
    }
    try {
      if (await platform.install()) {
        setModal(null)
        setNotice('App installed.')
      }
    } catch {
      setModal('install')
      setNotice('Use your browser menu to install the app.')
    }
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#workspace">
        Skip to calculator
      </a>
      <header className="app-header">
        <div className="header-inner">
          <Brand />
          <div className="header-actions">
            <span
              className={`connection-status ${!platform.online ? 'offline' : ''}`}
              title={
                platform.offlineReady
                  ? 'Application files are cached for offline use.'
                  : 'Connected to the internet.'
              }
            >
              {platform.online ? <Wifi size={14} /> : <WifiOff size={14} />}
              <span>
                {!platform.online ? 'Offline' : platform.offlineReady ? 'Offline ready' : 'Online'}
              </span>
            </span>
            <button
              type="button"
              className="icon-button install-shortcut"
              aria-label={platform.installed ? 'App installed' : 'Install app'}
              title="Install app"
              disabled={platform.installed}
              onClick={() => void install()}
            >
              {platform.installed ? <Check size={18} /> : <Download size={18} />}
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label={`Switch to ${preferences.theme === 'dark' ? 'light' : 'dark'} theme`}
              title="Change theme"
              onClick={() =>
                changePreference('theme', preferences.theme === 'dark' ? 'light' : 'dark')
              }
            >
              {preferences.theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label="Preferences"
              title="Preferences"
              onClick={() => setModal('preferences')}
            >
              <Settings2 size={19} />
            </button>
            <button
              type="button"
              className="icon-button help-shortcut"
              aria-label="Help"
              title="Help"
              onClick={() => setModal('help')}
            >
              <CircleHelp size={19} />
            </button>
          </div>
        </div>
        <nav className="app-nav" aria-label="Main navigation">
          {(
            [
              { id: 'planner', label: 'Feeding calculator', icon: Calculator },
              { id: 'formulary', label: 'Formulary', icon: BookOpen },
              { id: 'converters', label: 'Unit converters', icon: ArrowLeftRight },
            ] as const
          ).map((item) => (
            <button
              type="button"
              key={item.id}
              className={`nav-tab ${view === item.id ? 'active' : ''}`}
              aria-current={view === item.id ? 'page' : undefined}
              onClick={() => navigate(item.id)}
            >
              <item.icon size={17} />
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main id="workspace" className="workspace" tabIndex={-1}>
        <section hidden={view !== 'planner'} aria-label="Enteral feeding calculator">
          <FeedingPlanner
            active={view === 'planner'}
            formulaId={formulaId}
            onFormulaChange={setFormulaId}
            autoAdvance={preferences.autoAdvance}
            onAutoAdvanceChange={(value) => changePreference('autoAdvance', value)}
          />
        </section>
        {view === 'formulary' && (
          <Formulary
            onSelect={(id) => {
              setFormulaId(id)
              navigate('planner')
            }}
          />
        )}
        {view === 'converters' && (
          <section aria-labelledby="converters-title">
            <div className="page-intro">
              <h1 id="converters-title">Unit converters</h1>
              <label className="checkbox-control">
                <input
                  type="checkbox"
                  checked={favoritesOnly}
                  onChange={(event) => setFavoritesOnly(event.target.checked)}
                />
                <Star size={15} />
                Favorites only
              </label>
            </div>
            {tools.length ? (
              <div className="tool-grid">
                {tools.map((item) => {
                  const Icon = toolIcons[item]
                  const favorite = preferences.favorites.includes(item)
                  return (
                    <article
                      key={item}
                      className={`tool-card ${category === item ? 'selected' : ''}`}
                    >
                      <button
                        type="button"
                        className="tool-card-main"
                        aria-pressed={category === item}
                        onClick={() => selectTool(item)}
                      >
                        <span className={`tool-icon ${item}`}>
                          <Icon size={22} />
                        </span>
                        <span>
                          <strong>{conversions[item].title}</strong>
                          <span>{conversions[item].description}</span>
                        </span>
                      </button>
                      <button
                        type="button"
                        className={`favorite-button ${favorite ? 'is-favorite' : ''}`}
                        aria-label={`${favorite ? 'Remove' : 'Add'} ${item} ${favorite ? 'from' : 'to'} favorites`}
                        aria-pressed={favorite}
                        onClick={() => toggleFavorite(item)}
                      >
                        <Star size={17} fill={favorite ? 'currentColor' : 'none'} />
                      </button>
                    </article>
                  )
                })}
              </div>
            ) : (
              <div className="panel favorites-empty">
                <p>No favorites selected.</p>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setFavoritesOnly(false)}
                >
                  Show all converters
                </button>
              </div>
            )}
            <div ref={converterRef} className="converter-anchor">
              <Converter key={category} category={category} decimals={preferences.decimals} />
            </div>
          </section>
        )}
      </main>

      {platform.needRefresh && (
        <div className="update-banner" role="status">
          <div>
            <strong>Update available</strong>
            <span>Updating clears the current calculation.</span>
          </div>
          <button
            className="primary-button"
            type="button"
            onClick={() =>
              void platform
                .update()
                .catch(() => setNotice('Update failed. Reconnect and try again.'))
            }
          >
            Update
          </button>
          <button
            className="icon-button"
            type="button"
            onClick={platform.dismissUpdate}
            aria-label="Dismiss update"
          >
            <X size={18} />
          </button>
        </div>
      )}
      {notice && (
        <div className="notice" role="status">
          <span>{notice}</span>
          <button
            type="button"
            className="icon-button"
            aria-label="Dismiss notification"
            onClick={() => setNotice('')}
          >
            <X size={17} />
          </button>
        </div>
      )}

      <Dialog
        open={modal !== null}
        title={
          modal === 'preferences'
            ? 'Preferences'
            : modal === 'install'
              ? 'Install RD Studio'
              : 'Help'
        }
        onClose={() => setModal(null)}
      >
        {modal === 'preferences' && (
          <>
            <fieldset className="preference-group">
              <legend>Input navigation</legend>
              <label className="checkbox-control">
                <input
                  type="checkbox"
                  checked={preferences.autoAdvance}
                  onChange={(event) => changePreference('autoAdvance', event.target.checked)}
                />
                Auto-advance after 1 second
              </label>
              <p>
                After a valid value, focus moves to the next field. Enter advances immediately;
                Shift+Enter goes back. Tab works normally.
              </p>
            </fieldset>
            <fieldset className="preference-group">
              <legend>Appearance</legend>
              <div className="segmented-control">
                {(['light', 'dark'] as const).map((theme) => (
                  <button
                    type="button"
                    key={theme}
                    aria-pressed={preferences.theme === theme}
                    className={preferences.theme === theme ? 'active' : ''}
                    onClick={() => changePreference('theme', theme)}
                  >
                    {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
                    {theme === 'dark' ? 'Dark' : 'Light'}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="preference-group">
              <legend>Converter decimal places</legend>
              <div className="segmented-control">
                {([2, 3, 4] as const).map((decimals) => (
                  <button
                    type="button"
                    key={decimals}
                    aria-pressed={preferences.decimals === decimals}
                    className={preferences.decimals === decimals ? 'active' : ''}
                    onClick={() => changePreference('decimals', decimals)}
                  >
                    {decimals}
                  </button>
                ))}
              </div>
            </fieldset>
            <p className="dialog-footnote">
              Only display and navigation preferences are saved. Calculation inputs clear on reload.
            </p>
            <div className="dialog-links">
              <button
                type="button"
                className="text-button"
                disabled={platform.installed}
                onClick={() => void install()}
              >
                <Download size={16} />
                {platform.installed ? 'App installed' : 'Install app'}
              </button>
              <button type="button" className="text-button" onClick={() => setModal('help')}>
                <CircleHelp size={16} />
                Help
              </button>
            </div>
            <button
              type="button"
              className="primary-button dialog-done"
              onClick={() => setModal(null)}
            >
              Done
            </button>
          </>
        )}
        {modal === 'install' && (
          <>
            <p className="dialog-intro">Install the app for standalone and offline use.</p>
            {platform.canInstall && (
              <button type="button" className="primary-button" onClick={() => void install()}>
                <Download size={16} />
                Install app
              </button>
            )}
            <div className="install-instructions">
              <h3>Computer or Android</h3>
              <p>
                Open in Chrome or Edge and select <strong>Install app</strong> from the address bar
                or browser menu.
              </p>
              <h3>iPhone or iPad</h3>
              <p>
                Open in Safari. Tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>
                . Enable <strong>Open as Web App</strong> if offered.
              </p>
            </div>
            <p className="dialog-footnote">
              {platform.offlineReady
                ? 'App files are cached for offline use.'
                : platform.registrationError
                  ? 'Offline setup failed. Reconnect and reload.'
                  : 'Offline use is available after the published app finishes caching.'}
            </p>
          </>
        )}
        {modal === 'help' && (
          <div className="help-content">
            <h3>Two calculation modes</h3>
            <p>
              Use <strong>Meet targets</strong> to suggest a rate and packet count from calorie and
              protein ranges. Use <strong>Calculate provision</strong> to enter a formula, rate,
              hours, and Prosource packets and see daily totals without targets.
            </p>
            <p>
              Formula and hours carry between tabs. Your targets and manual entries stay in memory
              when switching. The first switch to Calculate provision copies a completed regimen so
              you can adjust it.
            </p>
            <h3>Fast entry</h3>
            <p>
              Type a value and pause for one second to advance. Enter advances immediately;
              Shift+Enter moves back. Turn off auto-advance in Preferences or above the inputs.
            </p>
            <p>
              Paste a complete range such as <strong>2000–2200</strong> or <strong>80–120 g</strong>{' '}
              into a minimum field to fill both ends and move to the next range.
            </p>
            <h3>Automatic matching</h3>
            <p>
              The calculator finds a rate in 5 mL/hr steps and the fewest whole Prosource packets
              that meet both target ranges. Custom mode allows manual comparison.
            </p>
            <h3>Calculation data</h3>
            <p>
              Manufacturer references are linked in Formulary. Prosource NoCarb adds 60 kcal and 15
              g protein per packet. Free water is formula-only; supplement water and flushes are
              excluded.
            </p>
            <h3>Precision</h3>
            <p>
              Range checks use unrounded values. Documentation summaries round to whole numbers.
              Unit converters use decimal feet and US fluid ounces.
            </p>
          </div>
        )}
      </Dialog>
    </div>
  )
}
