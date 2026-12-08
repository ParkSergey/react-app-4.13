import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../components/authentification/AuthContext.jsx';
import Form from './Form.jsx';

const API_URL = 'https://realworld.habsida.net/api';
const POPULAR_TAGS = ['one', 'something', 'chinese', 'english', 'french'];

function NewArticlePage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  async function createArticle(article) {
    const response = await fetch(`${API_URL}/articles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Token ${user.token}`,
      },
      body: JSON.stringify({
        article: {
          title: article.title,
          description: article.description,
          body: article.body,
          tagList: article.tags,
        },
      }),
    });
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
        : data?.message || responseText;

      if (/UNIQUE constraint failed:\s*articles\.slug\b/i.test(errors || '')) {
        throw new Error(
          'Статья с таким заголовком уже существует. Измените заголовок.',
        );
      }

      throw new Error(
        errors || `Не удалось опубликовать статью (HTTP ${response.status}).`,
      );
    }

    if (!data?.article?.slug) {
      throw new Error(
        'Сервер вернул некорректный ответ при публикации статьи.',
      );
    }

    navigate(`/articles/${data.article.slug}`);
  }

  return (
    <Form
      title="Create new article"
      submitText="Publish Article"
      showTags={false}
      tagOptions={POPULAR_TAGS}
      onSubmit={createArticle}
    />
  );
}

export default NewArticlePage;
