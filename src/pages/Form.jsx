import styles from './WriteArticle.module.css';
import { useForm } from 'react-hook-form';

const API_URL = 'https://realworld.habsida.net/api';
function Form({ title, defaultValues, onSubmit, submitText }) {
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
}
function submit(values) {
  const tags = (values.tags || '')
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}
