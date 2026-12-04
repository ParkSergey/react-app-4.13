import './App.css';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import {} from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import Article from './pages/ArticlePage.jsx';
import SignInPage from './pages/SignInPage.jsx';
import SignUpPage from './pages/SignUpPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import NewArticlePage from './pages/NewArticlePage.jsx';
import EditPage from './pages/EditPage.jsx';

function App() {
  function PrivateRoute() {
    const isAuthenticated = localStorage.getItem('token');
    return isAuthenticated ? <Outlet /> : <Navigate to="/sign-in" replace />;
  }
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route element={<PrivateRoute />}>
          <Route path="/new-article" element={<NewArticlePage />} />
          <Route path="/articles/:slug/edit" element={<EditPage />} />
          <Route path="/profile" element={<ProfilePage />} />

          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        <Route path="/" element={<HomePage />} />
        <Route path="/articles" element={<HomePage />} />

        <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/sign-up" element={<SignUpPage />} />
        <Route path="/articles/:slug" element={<Article />} />
      </Route>
    </Routes>
  );
}

export default App;
