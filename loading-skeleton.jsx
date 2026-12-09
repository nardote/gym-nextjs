import styles from './loading-skeleton.module.css'

export function LoadingSkeleton({ label, layout = 'list' }) {
  return <div role="status">
    <span className={styles.status}>{label}</span>
    <div className={styles[layout]} aria-hidden="true">
      {(layout === 'form' || layout === 'profile') ? <div className="card">
        {layout === 'profile' && <div className={styles.avatar} />}
        <div className={styles.title} />
        {[1, 2, 3].map(field => <div key={field} className={styles.field}>
          <div className={styles.line} />
          <div className={styles.input} />
        </div>)}
        <div className={styles.button} />
      </div> : layout === 'calendar' ? <div className="card">
        <div className={styles.title} />
        <div className={styles.days}>
          {[1, 2, 3, 4, 5, 6, 7].map(day => <div key={day} className={styles.input} />)}
        </div>
        <div className={styles.input} />
      </div> : <>
        {layout === 'catalog' && <div className={styles.search} />}
        <div className={styles.items}>
          {[1, 2, 3].map(item => <div key={item} className="card">
            <div className={styles.title} />
            {layout === 'catalog' && <div className={styles.image} />}
            <div className={styles.line} />
          </div>)}
        </div>
      </>}
    </div>
  </div>
}
