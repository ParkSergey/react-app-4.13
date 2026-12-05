import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../components/authentification/AuthContext.jsx';
import loadingImage from '../../assets/images/loading.svg';
import refresh from '../../assets/images/refresh.svg';
import Form from './Form.jsx';

const API_URL = 'https://realworld.habsida.net/api';

function EditPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loadResult, setLoadResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_URL}/articles/${encodeURIComponent(slug)}`, {
      headers: { Authorization: `Token ${user.token}` },
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(
            data?.message ||
              `Не удалось загрузить статью (HTTP ${response.status}).`,
          );
        }
        if (!data?.article) {
          throw new Error(
            'Сервер вернул некорректный ответ при загрузке статьи.',
          );
        }
        setLoadResult({ slug, article: data.article });
      })
      .catch((fetchError) => {
        if (fetchError.name !== 'AbortError') {
          setLoadResult({ slug, error: fetchError.message });
        }
      });

    return () => controller.abort();
  }, [slug, user.token]);

  const currentLoad = loadResult?.slug === slug ? loadResult : null;

  async function updateArticle(values) {
    const response = await fetch(
      `${API_URL}/articles/${encodeURIComponent(slug)}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${user.token}`,
        },
        body: JSON.stringify({
          article: {
            title: values.title,
            description: values.description,
            body: values.body,
            tagList: values.tags,
          },
        }),
      },
    );
    const responseText = await response.text();
    let data;

    try {
      data = responseText ? JSON.parse(responseText) : null;
    } catch {
      data = null;
    }

    if (!response.ok) {
      const errors = data?.errors
        ? Object.entries(data.errors)
            .map(
              ([field, messages]) =>
                `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`,
            )
            .join('; ')
        : data?.message;

      throw new Error(
        errors || `Не удалось сохранить статью (HTTP ${response.status}).`,
      );
    }

    if (!data?.article?.slug) {
      throw new Error(
        'Сервер вернул некорректный ответ при сохранении статьи.',
      );
    }

    navigate(`/articles/${data.article.slug}`);
  }

  if (!currentLoad) {
    return (
      <p className="loadingIndicator" role="status">
        <img className="loadingSpinner" src={refresh} alt="" />
        <img src={loadingImage} alt="Loading article" />
      </p>
    );
  }

  if (currentLoad.error) {
    return (
      <p role="alert">
        Не удалось открыть статью для редактирования: {currentLoad.error}
      </p>
    );
  }

  const { article } = currentLoad;

  if (article.author?.username !== user.username) {
    return <p role="alert">Редактировать статью может только её автор.</p>;
  }

  return (
    <>
      <Form
        title="Edit article"
        submitText="Update Article"
        defaultValues={{
          title: article.title,
          description: article.description,
          body: article.body,
          tags: (article.tagList || []).join(', '),
        }}
        onSubmit={updateArticle}
      />
    </>
  );
}

export default EditPage;
