/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './store/AuthContext';
import { DatabaseProvider, useDatabase } from './store/DatabaseContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { GradeCurriculumPage } from './pages/GradeCurriculumPage';
import { TopicDetailPage, TopicTabKey } from './pages/TopicDetailPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { ResourceHubPage } from './pages/ResourceHubPage';
import { ClassroomToolsPage } from './pages/ClassroomToolsPage';
import { GamesPage } from './pages/GamesPage';
import { CompetitionsPage } from './pages/CompetitionsPage';
import { CustomPageView } from './pages/CustomPageView';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminPanelPage } from './pages/AdminPanelPage';
import { AuthPage } from './pages/AuthPage';
import { MessagesPage } from './pages/MessagesPage';
import { AssignmentsPage } from './pages/AssignmentsPage';

interface ParsedRoute {
  path: string;
  query: URLSearchParams;
}

function parseHashRoute(): ParsedRoute {
  const rawHash = window.location.hash.replace(/^#/, '');
  if (!rawHash || rawHash === '/') {
    return { path: '/', query: new URLSearchParams() };
  }
  const normalized = rawHash.startsWith('/') ? rawHash : `/${rawHash}`;
  const [pathPart, queryPart] = normalized.split('?');
  return {
    path: pathPart || '/',
    query: new URLSearchParams(queryPart || ''),
  };
}

const VALID_TABS: TopicTabKey[] = ['plan', 'konu', 'notlar', 'etkinlik', 'degerlendirme'];

const AppRouter: React.FC = () => {
  const { isAdmin } = useDatabase();
  const { logPageView } = useAuth();
  const [route, setRoute] = useState<ParsedRoute>(() => parseHashRoute());

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const cleanPath = route.path || '/';
    logPageView(cleanPath, `Sayfa açıldı: ${cleanPath}`);
  }, [route.path, logPageView]);

  const navigate = useCallback((target: string) => {
    const cleanTarget = target.startsWith('/') ? target : `/${target}`;
    const nextHash = `#${cleanTarget}`;
    if (window.location.hash === nextHash) {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = nextHash;
    }
  }, []);

  const renderPage = () => {
    const { path, query } = route;

    if (path === '/' || path === '') {
      return <HomePage onNavigate={navigate} />;
    }

    if (path === '/ders-anlatimi/5') {
      return <GradeCurriculumPage gradeId="grade-5" onNavigate={navigate} />;
    }

    if (path === '/ders-anlatimi/6') {
      return <GradeCurriculumPage gradeId="grade-6" onNavigate={navigate} />;
    }

    if (path.startsWith('/konu/')) {
      const topicId = decodeURIComponent(path.replace('/konu/', '').trim());
      const rawTab = query.get('tab') as TopicTabKey | null;
      const initialTab: TopicTabKey =
        rawTab && VALID_TABS.includes(rawTab) ? rawTab : 'plan';
      return (
        <TopicDetailPage
          topicId={topicId}
          initialTab={initialTab}
          onNavigate={navigate}
        />
      );
    }

    if (path === '/evraklar') {
      return <DocumentsPage />;
    }

    if (path === '/kodlama') {
      return <ResourceHubPage hubCategory="kodlama" onNavigate={navigate} />;
    }

    if (path === '/3d-tasarim') {
      return <ResourceHubPage hubCategory="3d-tasarim" onNavigate={navigate} />;
    }

    if (path === '/yapay-zeka') {
      return <ResourceHubPage hubCategory="yapay-zeka" onNavigate={navigate} />;
    }

    if (path === '/sinif-yonetimi') {
      return <ClassroomToolsPage />;
    }

    if (path === '/oyunlar') {
      const gameKey = query.get('oyun') || undefined;
      return <GamesPage initialGameKey={gameKey} />;
    }

    if (path === '/yarismalar') {
      return <CompetitionsPage />;
    }

    if (path === '/giris') {
      return <AuthPage initialMode="login" onNavigate={navigate} />;
    }

    if (path === '/kayit') {
      return <AuthPage initialMode="register" onNavigate={navigate} />;
    }

    if (path === '/mesajlar') {
      return <MessagesPage onNavigate={navigate} />;
    }

    if (path === '/odevler') {
      return <AssignmentsPage onNavigate={navigate} />;
    }

    if (path === '/yonetim') {
      return isAdmin ? (
        <AdminPanelPage onNavigate={navigate} />
      ) : (
        <AdminLoginPage onNavigate={navigate} />
      );
    }

    if (path.startsWith('/sayfa/')) {
      const menuId = decodeURIComponent(path.replace('/sayfa/', '').trim());
      return <CustomPageView menuId={menuId} onNavigate={navigate} />;
    }

    // Fallback to HomePage to prevent any 404 or white screen on GitHub Pages
    return <HomePage onNavigate={navigate} />;
  };

  return (
    <Layout currentPath={route.path} onNavigate={navigate}>
      {renderPage()}
    </Layout>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <DatabaseProvider>
        <AppRouter />
      </DatabaseProvider>
    </AuthProvider>
  );
}
