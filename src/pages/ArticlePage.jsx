import { useState, useEffect, } from 'react';
import { useAuth } from '../components/authentification/AuthContext.jsx';
import Markdown from 'react-markdown';
import { useNavigate, useParams } from 'react-router-dom';
import UserInfo from '../components/UserInfo/UserInfo';
import DeleteModal from '../components/modal/DeleteModals.jsx';
import loadingImage from '../assets/images/loading.svg';
import refresh from '../assets/images/refresh.svg';
import styles from './ArticlePage.module.css';
import Tags from '../components/tags/Tags.jsx';
import Button from '../components/buttons/Buttons.jsx';
const API_URL = 'https://realworld.habsida.net/api';

function ArticlePage() {
  const [isOpen, setIsOpen] = useState(false)
  const { slug } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();
  const token = localStorage.getItem('token')

 
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const isAuthor = Boolean(
    user && article && user.username === article.author.username,
  );

  useEffect(() => {
    const controller = new AbortController();
    fetch(`https://realworld.habsida.net/api/articles/${slug}`, {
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
  }, [slug]);
  async function handleDelete() {
    setDeleting(true)
   
    

  try {
      setDeleteError('')
      const result = await fetch(`${API_URL}/articles/${slug}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Token ${token}`,
   
      },
      });
      if (!result.ok) throw new Error('Не получилось удалить статью.Попробуйте еще раз.');
      setIsOpen(false);
      navigate('/');
      
    } catch (error) {
      setDeleteError(error.message);
      
    }
    finally {
      setDeleting(false)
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
            <h1 className={styles.article}>{article.title}</h1>
            <div className={styles.author}>
              <UserInfo
                author={article.author}
                image={article.author.image}
                date={article.createdAt}
              />
            </div>
          </article>

          <div className={styles.body}>
            <Markdown>
              {article.body.replace(/(^|\n\n)[ \t]+/g, '$1')}
            </Markdown>
          </div>
       

          <div className={styles.userinfo}>
            <UserInfo
              author={article.author}
              image={article.author.image}
              date={article.createdAt}
            />
            {isAuthor && (
              <div className={styles.actions}>
                <Button
                  type="button"
                  variant="filled"
                  className={styles.edit}
                  onClick={() => navigate(`/articles/${article.slug}/edit`)}
                >
                  Edit
                </Button>
       
                <Button
                  className={styles.delete}
                  type='button'
                  variant='liked'
                  onClick={() => setIsOpen(true)}
                >
                  Delete
                </Button>
              </div>
            )}
            <DeleteModal
              deleting={deleting}
              deleteError={deleteError}
              isOpen={isOpen}
              onClose={() => setIsOpen(false)}
              onConfirm={handleDelete}
            />
          </div>
          <Tags tags={article.tagList} />
        </>
      )}
    </>
  );
}

export default ArticlePage;
