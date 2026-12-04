import { Route, Routes } from 'react-router-dom';
import { LoginPage } from '../../features/auth/pages/LoginPage';
import { RegisterPage } from '../../features/auth/pages/RegisterPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { InstitutionalPage } from '../../features/institutional/pages/InstitutionalPage';
import { MainLayout } from '../layout/MainLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { BookDetailsPage } from '@/features/book-details/pages/BooksDetailsPage';
import { GalleryPage } from '../pages/GalleryPage';
import LoansPage from '@/features/librarian/loans/pages/LoanPage';
import ReadersPage from '@/features/librarian/readers/pages/ReadersPage';
import ReturnsPage from '@/features/librarian/returns/pages/ReturnsPage';
import ReaderLoansPage from '@/features/reader/reader-loans/pages/ReaderLoansPage';
import { CatalogPage } from '@/features/reader/catalog/pages/CatalogPage';
import BookCollectionPage from '@/features/librarian/book-collection/pages/BookCollectionPage';
import CollaboratorsPage from '@/features/admin/collaborators/pages/CollaboratorsPage';
import CoursesPage from '@/features/admin/courses/pages/CoursesPage';
import { useAuth } from '../providers/auth/useAuth';

function BookDetailsLayout() {
  const { session } = useAuth();
  const profile =
    session?.user.profile === 'LIBRARIAN'
      ? 'librarian'
      : session?.user.profile === 'ADMINISTRATOR'
        ? 'admin'
        : 'reader';

  return <MainLayout profile={profile} />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout profile="public" />}>
        <Route path="/" element={<InstitutionalPage />} />
      </Route>

      <Route path="/entrar" element={<LoginPage />} />
      <Route path="/cadastro" element={<RegisterPage />} />
      <Route path="/galeria" element={<GalleryPage />} />

      <Route element={<ProtectedRoute allowedProfiles={['READER']} />}>
        <Route element={<MainLayout profile="reader" />}>
          <Route path="/acervo" element={<CatalogPage />} />
          <Route path="/emprestimos" element={<ReaderLoansPage />} />
        </Route>
      </Route>

      <Route
        element={
          <ProtectedRoute
            allowedProfiles={['READER', 'LIBRARIAN', 'ADMINISTRATOR']}
          />
        }
      >
        <Route element={<BookDetailsLayout />}>
          <Route path="/livros/:id" element={<BookDetailsPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedProfiles={['LIBRARIAN']} />}>
        <Route element={<MainLayout profile="librarian" />}>
          <Route
            path="/gerenciamento/acervo"
            element={<BookCollectionPage />}
          />
          <Route path="/gerenciamento/emprestimos" element={<LoansPage />} />
          <Route path="/gerenciamento/devolucoes" element={<ReturnsPage />} />
          <Route path="/gerenciamento/leitores" element={<ReadersPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedProfiles={['ADMINISTRATOR']} />}>
        <Route element={<MainLayout profile="admin" />}>
          <Route path="/administracao/leitores" element={<ReadersPage />} />
          <Route
            path="/administracao/colaboradores"
            element={<CollaboratorsPage />}
          />
          <Route path="/administracao/cursos" element={<CoursesPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
