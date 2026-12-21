import { useId } from 'react'
import type { FaqItem } from '../../domain/types'
import { ALL_CATEGORIES } from '../../store/scholarshipStore'
import { Dropdown } from '../Dropdown/Dropdown'
import styles from './Faq.module.css'

export interface FaqProps {
  items: FaqItem[]
  categories: string[]
  filter: string
  openId: string | null
  onToggle(id: string): void
  onFilter(category: string): void
}

export function Faq({ items, categories, filter, openId, onToggle, onFilter }: FaqProps) {
  const uid = useId()
  return (
    <section id="faq" className={`container ${styles.faq}`} aria-labelledby={`${uid}-title`}>
      <header className={styles.head}>
        <h2 id={`${uid}-title`} className={styles.heading}>Frequently asked questions</h2>
        <Dropdown
          label="Filter by:"
          value={filter}
          onChange={onFilter}
          options={[{ value: ALL_CATEGORIES, label: 'All' }, ...categories.map((c) => ({ value: c, label: c }))]}
        />
      </header>

      <ul className={styles.list}>
        {items.map((item) => {
          const open = item.id === openId
          const panelId = `${uid}-${item.id}-panel`
          return (
            <li key={item.id} className={styles.item} data-open={open}>
              <h3 className={styles.row}>
                <button
                  type="button"
                  className={styles.trigger}
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => onToggle(item.id)}
                >
                  <span className={styles.category}>{item.category}</span>
                  <span className={styles.question}>{item.question}</span>
                  <span className={styles.toggle} aria-hidden="true" />
                </button>
              </h3>
              <div id={panelId} className={styles.panel} data-open={open} role="region" aria-label={item.question} aria-hidden={!open}>
                <div className={styles.answer}>
                  {item.answer.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      {items.length === 0 && <p className={styles.empty}>No questions in this category yet.</p>}
    </section>
  )
}
