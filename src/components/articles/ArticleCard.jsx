import styles from './articleCard.module.css';
import { useState } from 'react';
import UserInfo from '../UserInfo/UserInfo.jsx';
import { Link } from 'react-router-dom';
import Tags from '../tags/Tags.jsx';
import Button from '../buttons/Buttons.jsx';
import image from '../../assets/images/heart.svg';
function ArticleCard({ article, author = article.author }) {
  const [count, setCount] = useState(article.favoritesCount || 0)

  function handleClick() {
    setCount(count + 1)
  }
  return (
    <div className={styles.articleCard}>
      <div className={styles.user}>
        <UserInfo
          author={author}
          image={article.image}
          date={article.createdAt}
        />
        <Button
          onClick ={handleClick}
          type="button"
          variant="outline"
        ><img className={styles.heart} src={image} alt='heart' />{count}</Button>
      </div>

      <h2 className={styles.title}>
        <Link className={styles.link} to={`/articles/${article.slug}`}>
          {article.title}
        </Link>
      </h2>

      <p className={styles.description}>{article.description}</p>
      <Tags tags={article.tagList} />
    </div>
  );
}
export default ArticleCard;
