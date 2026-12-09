import { useState, useEffect } from 'react';
import { useAuth } from '../components/authentification/AuthContext.jsx';
import Markdown from 'react-markdown';
import { useParams, useNavigate } from 'react-router-dom';
import UserInfo from '../components/UserInfo/UserInfo.jsx';
import loadingImage from '../assets/images/loading.svg';
import refresh from '../assets/images/refresh.svg';
import styles from './ArticlePage.module.css';
import Tags from '../components/tags/Tags.jsx';
import Button from '../components/buttons/Buttons.jsx';
import DeleteModal from '../components/modal/DeleteModals.jsx';

const API_URL = 'https://realworld.habsida.net/api';

function ArticlePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [favoriting, setFavoriting] = useState(false);
  const [actionError, setActionError] = useState('');
  const isAuthor = Boolean(
    user && article && user.username === article.author.username,
  );

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/articles/${slug}`, {
      headers: user?.token
        ? { Authorization: `Token ${user.token}` }
        : {},
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error('mistake ' + res.status);
        return res.json();
      })
      .then((data) => {
        setArticle(data.article);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [slug, user?.token, user?.username]);

  async function handleDelete() {
    setDeleting(true);
    setActionError('');
    try {
      const response = await fetch(`${API_URL}/articles/${slug}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Token ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) {
        throw new Error(`Не удалось удалить статью (${response.status}).`);
      }
      navigate('/articles');
    } catch (err) {
      setActionError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  async function handleFavorite() {
    setFavoriting(true);
    setActionError('');
    try {
      const response = await fetch(
        `${API_URL}/articles/${slug}/favorite`,
        {
          method: 'POST',
          headers: {
            Authorization: `Token ${user.token}`,
          },
        },
      );
      if (!response.ok) {
        throw new Error(`Не удалось добавить в избранное (${response.status}).`);
      }
      const data = await response.json();
      setArticle(data.article);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setFavoriting(false);
    }
  }

  return (
    <>
      {loading && (
        <p className="loadingIndicator" role="status">
          <img className="loadingSpinner" src={refresh} alt="" />
          <img src={loadingImage} alt="Loading article" />
        </p>
      )}
      {error && <p>error: {error}</p>}

      {article && !loading && !error && (
        <>
          <article className={styles.title}>
            <div
              className={`${styles.alignedContent} ${
                user ? styles.authenticatedContent : styles.guestContent
              }`}
            >
              <h1 className={styles.article}>
                {article.title || article.slug}
              </h1>
              <div className={styles.author}>
                <UserInfo
                  author={article.author}
                  image={article.author.image}
                  date={article.createdAt}
                />
              </div>
            </div>
          </article>

          {actionError && (
            <p className={styles.error} role="alert">
              {actionError}
            </p>
          )}

          <div
            className={`${styles.alignedContent} ${
              user ? styles.authenticatedContent : styles.guestContent
            }`}
          >
            <div className={styles.body}>
              <Markdown>
                {article.body.replace(/(^|\n\n)[ \t]+/g, '$1')}
              </Markdown>
            </div>
          </div>

          <Tags tags={article.tagList} className={styles.articleTags} />

          <div className={styles.userinfo}>
            <UserInfo
              author={article.author}
              image={article.author.image}
              date={article.createdAt}
            />
            
            {isAuthor && (
              <div className={styles.actions}>
                <Button
                  variant="filled"
                  onClick={() => navigate(`/articles/${slug}/edit`)}
                >
                  Edit
                </Button>
                <Button
                  variant="liked"
                  onClick={() => setConfirmOpen(true)}
                >
                  Delete
                </Button>
              </div>
            )}

            {!isAuthor && (
              <Button
                onClick={handleFavorite}
                disabled={!user || favoriting || article.favorited}
                aria-pressed={Boolean(article.favorited)}
              >
                Favorite article
              </Button>
            )}
          </div>

          {confirmOpen && (
            <DeleteModal
              isOpen={confirmOpen}
              onClose={() => setConfirmOpen(false)}
              onConfirm={handleDelete}
              deleting={deleting}
              deleteError={actionError}
            />
          )}
        </>
      )}
    </>
  );
}

export default ArticlePage;
