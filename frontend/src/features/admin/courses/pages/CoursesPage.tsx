import { useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { ApiError } from '../../../../shared/api/api-error';
import { Button } from '../../../../shared/components/ui/Button';
import { EmptyState } from '../../../../shared/components/ui/EmptyState';
import { FeedbackToast } from '../../../../shared/components/ui/FeedbackToast';
import { Loader } from '../../../../shared/components/ui/loader/Loader';
import Modal from '../../../../shared/components/ui/Modal';
import { PageHeader } from '../../../../shared/components/ui/PageHeader';
import SearchFilterBar from '../../../../shared/components/ui/SearchFilterBar';
import { CourseCard } from '../components/CourseCard';
import CreateCourseForm from '../components/CreateCourseForm';
import {
  createCourse,
  deleteCourse,
  listCourses,
} from '../services/courses.service';
import type { Course, CourseFormValues } from '../types/course.model';

async function fetchCourses(): Promise<Course[]> {
  const data = await listCourses();
  return data.map((course) => ({
    id: String(course.id),
    name: course.name,
  }));
}

function getLoadErrorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : 'Não foi possível carregar os cursos.';
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function loadCourses() {
    setIsLoading(true);
    setPageError(null);

    try {
      setCourses(await fetchCourses());
    } catch (error) {
      setPageError(getLoadErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function loadInitialCourses() {
      try {
        const data = await fetchCourses();
        if (active) setCourses(data);
      } catch (error) {
        if (active) setPageError(getLoadErrorMessage(error));
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadInitialCourses();
    return () => {
      active = false;
    };
  }, []);

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return courses;
    return courses.filter((course) =>
      course.name.toLowerCase().includes(query),
    );
  }, [courses, search]);

  const handleOpenCreateModal = () => {
    setActionError(null);
    setSuccessMessage(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSaveCourse = async (values: CourseFormValues) => {
    setPageError(null);
    setActionError(null);
    setSuccessMessage(null);

    const created = await createCourse({ name: values.name.trim() });
    const newCourse: Course = {
      id: String(created.id),
      name: created.name,
    };
    setCourses((prev) => [newCourse, ...prev]);
    setSuccessMessage(`Curso "${created.name}" cadastrado com sucesso.`);
  };

  const handleRequestDeleteCourse = (target: Course) => {
    setPageError(null);
    setActionError(null);
    setSuccessMessage(null);
    setCourseToDelete(target);
  };

  const handleCancelDelete = () => {
    if (isDeleting) return;
    setCourseToDelete(null);
  };

  const handleConfirmDeleteCourse = async () => {
    if (!courseToDelete) return;

    setPageError(null);
    setActionError(null);
    setSuccessMessage(null);
    setIsDeleting(true);

    try {
      await deleteCourse(courseToDelete.id);
      setCourses((prev) =>
        prev.filter((course) => course.id !== courseToDelete.id),
      );
      setCourseToDelete(null);
      setSuccessMessage('Curso excluído com sucesso.');
    } catch (error) {
      setActionError(
        error instanceof ApiError
          ? error.message
          : 'Não foi possível excluir o curso.',
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8">
      <PageHeader
        title="Cursos"
        subtitle="Gerencie os cursos disponíveis para vínculo de leitores."
        action={
          <Button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 self-start"
          >
            <Plus size={18} />
            Cadastrar curso
          </Button>
        }
      />

      <SearchFilterBar
        placeholder="Buscar curso..."
        value={search}
        onChange={setSearch}
      />

      {pageError && (
        <div
          role="alert"
          className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          <span>{pageError}</span>
          <Button
            type="button"
            variant="outline"
            onClick={() => void loadCourses()}
          >
            Tentar novamente
          </Button>
        </div>
      )}

      {actionError && (
        <p className="type-small text-danger" role="alert">
          {actionError}
        </p>
      )}

      <FeedbackToast
        message={successMessage}
        onDismiss={() => setSuccessMessage(null)}
      />

      {isLoading ? (
        <div
          className="flex min-h-48 items-center justify-center"
          role="status"
          aria-label="Carregando cursos"
        >
          <Loader />
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface">
          <EmptyState title="Nenhum curso encontrado." />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onDelete={handleRequestDeleteCourse}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title="Cadastrar curso"
      >
        <CreateCourseForm
          onCancel={handleCloseModal}
          onSubmit={handleSaveCourse}
        />
      </Modal>

      <Modal
        isOpen={Boolean(courseToDelete)}
        onClose={handleCancelDelete}
        title="Confirmar exclusão"
      >
        {courseToDelete && (
          <>
            <p className="text-sm text-muted">
              Tem certeza que deseja excluir o curso{' '}
              <strong className="text-fg">{courseToDelete.name}</strong>? Essa
              ação não poderá ser desfeita.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancelDelete}
                disabled={isDeleting}
              >
                Cancelar
              </Button>
              <Button
                type="button"
                onClick={handleConfirmDeleteCourse}
                disabled={isDeleting}
                className="bg-danger text-white hover:bg-danger/90"
              >
                {isDeleting ? 'Excluindo...' : 'Excluir'}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </section>
  );
}
