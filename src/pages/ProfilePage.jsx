import { useEffect, useState } from 'react';
import Pagination from '../components/pagination/Pagination.jsx';
import styles from './ProfilePage.module.css';
import fallbackAvatar from '../assets/images/Icon.svg';
import loadingImage from '../assets/images/loading.svg';
import refresh from '../assets/images/refresh.svg';
import Tags from '../components/tags/Tags.jsx';
import ArticleCard from '../components/articles/ArticleCard.jsx';

const API_URL = 'https://realworld.habsida.net/api';
const ARTICLES_PER_PAGE = 3;

function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState(null);
  const [articleResponse, setArticleResponse] = useState(null);
  const [activeTab, setActiveTab] = useState('my-articles');
  const [page, setPage] = useState(1);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_URL}/user`, {
      headers: { Authorization: `Token ${localStorage.getItem('token')}` },
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok)
          throw new Error(`Failed to load profile (${response.status})`);
        return response.json();
      })
      .then((data) => setProfile(data.user))
      .catch((error) => {
        if (error.name !== 'AbortError') setProfileError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setProfileLoading(false);
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!profile) return undefined;

    const controller = new AbortController();
    const requestKey = `${profile.username}:${activeTab}:${page}`;
    const filter =
      activeTab === 'favorited'
        ? `favorited=${encodeURIComponent(profile.username)}`
        : `author=${encodeURIComponent(profile.username)}`;

    fetch(
      `${API_URL}/articles?${filter}&limit=${ARTICLES_PER_PAGE}&offset=${(page - 1) * ARTICLES_PER_PAGE}`,
      {
        headers: {
          Authorization: `Token ${localStorage.getItem('token')}`,
        },
        signal: controller.signal,
      },
    )
      .then((response) => {
        if (!response.ok)
          throw new Error(`Failed to load articles (${response.status})`);
        return response.json();
      })
      .then((data) => {
        setArticleResponse({
          key: requestKey,
          articles: data.articles,
          articlesCount: data.articlesCount,
        });
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setArticleResponse({ key: requestKey, error: error.message });
        }
      });

    return () => controller.abort();
  }, [activeTab, page, profile]);

  function changeTab(tab) {
    setActiveTab(tab);
    setPage(1);
  }

  if (profileLoading) {
    return (
      <p className="loadingIndicator" role="status">
        <img className="loadingSpinner" src={refresh} alt="" />
        <img src={loadingImage} alt="Loading profile" />
      </p>
    );
  }

  if (profileError) {
    return (
      <p className={styles.status} role="alert">
        Could not load profile: {profileError}
      </p>
    );
  }

  if (!profile) return null;

  const requestKey = `${profile.username}:${activeTab}:${page}`;
  const currentResponse =
    articleResponse?.key === requestKey ? articleResponse : null;
  const articles = currentResponse?.articles || [];
  const articlesCount = currentResponse?.articlesCount || 0;
  const articlesLoading = !currentResponse;
  const articlesError = currentResponse?.error;
  const totalPages = Math.ceil(articlesCount / ARTICLES_PER_PAGE);

  return (
    <main className={styles.page}>
      <section className={styles.profileBanner} aria-label="Profile">
        <img
          className={styles.avatar}
          src={profile.image && !avatarError ? profile.image : fallbackAvatar}
          alt=""
          onError={() => setAvatarError(true)}
        />
        <h1>{profile.username}</h1>
      </section>

      <div className={styles.content}>
        <div
          className={styles.tabs}
          role="tablist"
          aria-label="Profile articles"
        >
          <button
            className={activeTab === 'my-articles' ? styles.activeTab : ''}
            type="button"
            role="tab"
            aria-selected={activeTab === 'my-articles'}
            onClick={() => changeTab('my-articles')}
          >
            Your Feed
          </button>
          <button
            className={activeTab === 'favorited' ? styles.activeTab : ''}
            type="button"
            role="tab"
            aria-selected={activeTab === 'favorited'}
            onClick={() => changeTab('favorited')}
          >
            Your Feed
          </button>
        </div>

        <section className={styles.article} aria-label="Popular tags">
          <h2 className={styles.popular}>Popular tags</h2>
          <Tags
            className=""
            tags={['one', 'something', 'chinese', 'english', 'french']}
            compact
          />
        </section>

        {articlesLoading && (
          <p className="loadingIndicator" role="status">
            <img className="loadingSpinner" src={refresh} alt="" />
            <img src={loadingImage} alt="Loading articles" />
          </p>
        )}
        {articlesError && (
          <p className={styles.status} role="alert">
            Could not load articles: {articlesError}
          </p>
        )}
        {!articlesLoading && !articlesError && articles.length === 0 && (
          <p className={styles.status}>Статей пока нет.</p>
        )}

        {!articlesLoading && !articlesError && articles.length > 0 && (
          <div className={styles.articleList}>
            {articles.map((article) => (
              <>
                <ArticleCard
                  key={article.slug}
                  article={article}
                  author={article.author || profile}
                  onFavoriteChange={(updatedArticle) => {
                    if (
                      activeTab !== 'favorited' ||
                      updatedArticle.favorited
                    ) {
                      return;
                    }

                    setArticleResponse((current) => {
                      if (current?.key !== requestKey) return current;
                      return {
                        ...current,
                        articles: current.articles.filter(
                          (item) => item.slug !== updatedArticle.slug,
                        ),
                        articlesCount: Math.max(
                          0,
                          current.articlesCount - 1,
                        ),
                      };
                    });

                    const nextCount = Math.max(0, articlesCount - 1);
                    if (page > 1 && (page - 1) * ARTICLES_PER_PAGE >= nextCount) {
                      setPage(page - 1);
                    }
                  }}
                />
              </>
            ))}
          </div>
        )}

        {totalPages > 1 && !articlesError && (
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        )}
      </div>
    </main>
  );
}

export default ProfilePage;
