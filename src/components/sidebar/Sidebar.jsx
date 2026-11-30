import styles from './Sidebar.module.css'
import Tags from '../tags/Tags.jsx';

function Sidebar() {
  return (
    <section className={styles.article} aria-label="Popular tags">
      <h2 className={styles.popular}>Popular tags</h2>
      <Tags
        tagList={['one', 'something', 'chinese', 'english', 'french']}
        compact
      />
    </section>
  )
}

export default Sidebar;