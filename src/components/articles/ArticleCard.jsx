import styles from './articleCard.module.css';
import { useState } from 'react';
import UserInfo from '../UserInfo/UserInfo.jsx';
import { Link } from 'react-router-dom';
import Tags from '../tags/Tags.jsx';
import Button from '../buttons/Buttons.jsx';
import { useAuth } from '../authentification/AuthContext.jsx';
import image from '../../assets/images/heart.svg';

const API_URL = 'https://realworld.habsida.net/api';

function ArticleCard({
  article,
  author = article.author,
  onFavoriteChange,
}) {
  const { user } = useAuth();
  const [currentArticle, setCurrentArticle] = useState(article);
  const [favoriting, setFavoriting] = useState(false);
  const [error, setError] = useState('');

  async function handleFavorite() {
    if (!user || favoriting) return;

    setFavoriting(true);
    setError('');
    try {
      const response = await fetch(
        `${API_URL}/articles/${encodeURIComponent(article.slug)}/favorite`,
        {
          method: currentArticle.favorited ? 'DELETE' : 'POST',
          headers: {
            Authorization: `Token ${user.token}`,
          },
        },
      );
      if (!response.ok) {
        throw new Error(`Не удалось изменить лайк (${response.status}).`);
      }

      const data = await response.json();
      setCurrentArticle(data.article);
      onFavoriteChange?.(data.article);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setFavoriting(false);
    }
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
          onClick={handleFavorite}
          type="button"
          variant="outline"
          disabled={!user || favoriting}
          aria-pressed={Boolean(currentArticle.favorited)}
        >
          <img className={styles.heart} src={image} alt="" />
          {currentArticle.favoritesCount || 0}
        </Button>
      </div>
      {error && <p role="alert">{error}</p>}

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
