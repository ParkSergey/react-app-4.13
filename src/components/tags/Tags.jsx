import styles from './Tags.module.css';

function Tags({ tags = [], className = '' }) {
  if (tags.length === 0) {
    return null;
  }
  const classes = [styles.tags, className].filter(Boolean).join(' ');

  return (
    <ul className={classes}>
      {tags.map((tag, i) => (
        <li key={i} className={styles.tag}>
          {tag}
        </li>
      ))}
    </ul>
  );
}

export default Tags;
