import { useState } from 'react';
import { useForm } from 'react-hook-form';
import Input from '../../components/input/Input.jsx';
import Button from '../../components/buttons/Buttons.jsx';
import Tags from '../../components/tags/Tags.jsx';
import styles from './Form.module.css';

function Form({
  title,
  defaultValues,
  onSubmit,
  submitText,
  showTags = true,
  tagOptions = [],
}) {
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: 'onTouched',
    defaultValues: {
      title: '',
      description: '',
      body: '',
      tags: '',
      ...defaultValues,
    },
  });

  async function submit(values) {
    setServerError('');
    const tags = (values.tags || '')
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);

    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
        body: values.body,
        tags,
      });
    } catch (err) {
      setServerError(
        err.message || 'Не удалось сохранить статью. Попробуйте еще раз.',
      );
    }
  }

  return (
    <main className={styles.main}>
      <section className={styles.card}>
        <h1 className={styles.title}>{title}</h1>
        <form
          className={styles.form}
          onSubmit={handleSubmit(submit)}
          aria-busy={isSubmitting}
          noValidate
        >
          <Input
            name="title"
            register={register}
            errors={errors}
            placeholder="Title"
            rules={{ required: 'Введите заголовок статьи' }}
          />
          <Input
            name="description"
            register={register}
            errors={errors}
            placeholder="Short description"
            rules={{ required: 'Введите описание статьи' }}
          />
          <Input
            className={styles.body}
            name="body"
            register={register}
            errors={errors}
            placeholder="Input your text"
            rules={{ required: 'Введите текст статьи' }}
          />
          {showTags && (
            <Input
              name="tags"
              register={register}
              errors={errors}
              placeholder="Tags (comma separated)"
            />
          )}
          {!showTags && (
            <Tags
              className={styles.tagOptions}
              tags={tagOptions}
            />
          )}
          {serverError && (
            <p className={styles.error} role="alert">
              {serverError}
            </p>
          )}
          <div className={styles.actions}>
            <Button
              className={styles.submit}
              type="submit"
              size="large"
              variant="filled"
              disabled={isSubmitting}
            >
              {submitText || 'Publish Article'}
            </Button>
          </div>
        </form>
      </section>
    </main>
  );
}

export default Form;
