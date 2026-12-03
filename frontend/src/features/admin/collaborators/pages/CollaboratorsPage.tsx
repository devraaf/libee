import { PageHeader } from '@/shared/components/ui/PageHeader';
import SearchFilterBar from '@/shared/components/ui/SearchFilterBar';
import { Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ApiError } from '../../../../shared/api/api-error';
import { Button } from '../../../../shared/components/ui/Button';
import { EmptyState } from '../../../../shared/components/ui/EmptyState';
import { Loader } from '../../../../shared/components/ui/loader/Loader';
import Modal from '../../../../shared/components/ui/Modal';
import { maskPhone } from '@/shared/utils/format-phone';
import { FeedbackToast } from '@/shared/components/ui/FeedbackToast';
import { CollaboratorCard } from '../components/CollaboratorCard';
import CreateCollaboratorForm, {
  type CollaboratorSubmitValues,
} from '../components/CreateCollaboratorForm';
import {
  createCollaborator,
  deleteCollaborator,
  listCollaborators,
  updateCollaborator,
  type AffiliationType,
} from '../service/collaborators.service';
import {
  type Collaborator,
  type CollaboratorRole,
} from '../types/collaborator.model';

function mapProfileToRole(profile?: string): CollaboratorRole {
  return profile === 'ADMINISTRATOR' ? 'admin' : 'librarian';
}

function mapRoleToProfile(
  role: CollaboratorRole,
): 'ADMINISTRATOR' | 'LIBRARIAN' {
  return role === 'admin' ? 'ADMINISTRATOR' : 'LIBRARIAN';
}

export default function CollaboratorsPage() {
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCollaborator, setEditingCollaborator] =
    useState<Collaborator | null>(null);
  const [collaboratorToDelete, setCollaboratorToDelete] =
    useState<Collaborator | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadCollaborators() {
      try {
        const data = await listCollaborators();
        if (!active) return;

        const mapped: Collaborator[] = data.map((item) => ({
          id: String(item.id),
          name: item.name,
          email: item.email,
          phone: item.phone ? maskPhone(item.phone) : '',
          role: mapProfileToRole(item.profile),
        }));

        setCollaborators(mapped);
      } catch (error) {
        if (!active) return;
        setPageError(
          error instanceof ApiError
            ? error.message
            : 'Não foi possível carregar os colaboradores.',
        );
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadCollaborators();
    return () => {
      active = false;
    };
  }, []);

  const filteredCollaborators = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return collaborators;
    return collaborators.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.email.toLowerCase().includes(query),
    );
  }, [collaborators, search]);

  const handleOpenCreateModal = () => {
    setActionError(null);
    setSuccessMessage(null);
    setEditingCollaborator(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (collaborator: Collaborator) => {
    setPageError(null);
    setActionError(null);
    setSuccessMessage(null);
    setEditingCollaborator(collaborator);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCollaborator(null);
  };

  const handleSaveCollaborator = async (values: CollaboratorSubmitValues) => {
    setPageError(null);
    setActionError(null);
    setSuccessMessage(null);

    const payload = values as CollaboratorSubmitValues & {
      affiliationType?: AffiliationType;
    };

    if (editingCollaborator) {
      const updated = await updateCollaborator(editingCollaborator.id, {
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        profile: mapRoleToProfile(payload.role),
        affiliationType: payload.affiliationType ?? 'EMPLOYEE',
      });

      const updatedItem: Collaborator = {
        id: String(updated.id ?? editingCollaborator.id),
        name: updated.name ?? payload.name,
        email: updated.email ?? payload.email,
        phone: updated.phone
          ? maskPhone(updated.phone)
          : maskPhone(payload.phone),
        role: updated.profile
          ? mapProfileToRole(updated.profile)
          : payload.role,
        avatarUrl: editingCollaborator.avatarUrl,
      };

      setCollaborators((prev) =>
        prev.map((c) => (c.id === editingCollaborator.id ? updatedItem : c)),
      );
      setSuccessMessage(
        `Colaborador "${updated.name}" atualizado com sucesso.`,
      );
      return;
    }

    const created = await createCollaborator({
      name: payload.name,
      email: payload.email,
      password: payload.password,
      phone: payload.phone,
      profile: mapRoleToProfile(payload.role),
      affiliationType: payload.affiliationType ?? 'EMPLOYEE',
    });

    const newItem: Collaborator = {
      id: String(created.id),
      name: created.name,
      email: created.email,
      phone: created.phone ? maskPhone(created.phone) : values.phone,
      role: created.profile ? mapProfileToRole(created.profile) : values.role,
    };

    setCollaborators((prev) => [newItem, ...prev]);
    setSuccessMessage(`Colaborador "${created.name}" cadastrado com sucesso.`);
  };

  const handleRequestDeleteCollaborator = (target: Collaborator) => {
    setPageError(null);
    setActionError(null);
    setSuccessMessage(null);
    setCollaboratorToDelete(target);
  };

  const handleCancelDelete = () => {
    if (isDeleting) return;
    setCollaboratorToDelete(null);
  };

  const handleConfirmDeleteCollaborator = async () => {
    if (!collaboratorToDelete) return;

    setPageError(null);
    setActionError(null);
    setSuccessMessage(null);
    setIsDeleting(true);

    try {
      await deleteCollaborator(collaboratorToDelete.id);
      setCollaborators((prev) =>
        prev.filter((c) => c.id !== collaboratorToDelete.id),
      );
      setCollaboratorToDelete(null);
      setSuccessMessage('Colaborador removido com sucesso.');
    } catch (error) {
      setActionError(
        error instanceof ApiError
          ? error.message
          : 'Não foi possível excluir o colaborador.',
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const isEditing = Boolean(editingCollaborator);

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8">
      <PageHeader
        title="Colaboradores"
        subtitle="Gerencie administradores e bibliotecários com acesso ao sistema."
        action={
          <Button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 self-start"
          >
            <Plus size={18} />
            Cadastrar colaborador
          </Button>
        }
      />
      <SearchFilterBar
        placeholder="Buscar por nome..."
        value={search}
        onChange={setSearch}
      />

      {pageError && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          {pageError}
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          {actionError}
        </div>
      )}

      <FeedbackToast
        message={successMessage}
        onDismiss={() => setSuccessMessage(null)}
      />

      {isLoading ? (
        <div
          className="flex min-h-48 items-center justify-center"
          role="status"
          aria-label="Carregando colaboradores"
        >
          <Loader />
        </div>
      ) : filteredCollaborators.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface">
          <EmptyState title="Nenhum colaborador encontrado." />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredCollaborators.map((collaborator) => (
            <CollaboratorCard
              key={collaborator.id}
              collaborator={collaborator}
              onEdit={handleOpenEditModal}
              onDelete={handleRequestDeleteCollaborator}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={isEditing ? 'Editar colaborador' : 'Cadastrar colaborador'}
      >
        <CreateCollaboratorForm
          key={
            editingCollaborator ? `edit-${editingCollaborator.id}` : 'create'
          }
          initialData={
            editingCollaborator
              ? {
                  name: editingCollaborator.name,
                  email: editingCollaborator.email,
                  phone: editingCollaborator.phone,
                  role: editingCollaborator.role,
                }
              : undefined
          }
          submitLabel={isEditing ? 'Salvar alterações' : 'Confirmar'}
          submittingLabel={isEditing ? 'Salvando...' : 'Cadastrando...'}
          onCancel={handleCloseModal}
          onSubmit={handleSaveCollaborator}
        />
      </Modal>

      <Modal
        isOpen={Boolean(collaboratorToDelete)}
        onClose={handleCancelDelete}
        title="Confirmar exclusão"
      >
        {collaboratorToDelete && (
          <>
            <p className="text-sm text-muted">
              Tem certeza que deseja excluir{' '}
              <strong className="text-fg">{collaboratorToDelete.name}</strong>?
              Essa ação removerá o acesso do colaborador ao sistema.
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
                onClick={handleConfirmDeleteCollaborator}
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
