import React, { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { SkeletonTable } from '../components/Skeleton';
import { useToast } from '../components/Toast';

const Users = () => {
  const { user: currentUser } = useContext(AuthContext);
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [currentUserEdit, setCurrentUserEdit] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role_id: '',
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/users');
      setUsers(response.data.data || response.data);
    } catch (error) {
      console.error("Error fetching users", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const response = await api.get('/users-roles');
      setRoles(response.data || []);
    } catch (error) {
      console.error("Error fetching roles", error);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  const handleOpenModal = (user = null) => {
    if (user) {
      setCurrentUserEdit(user);
      setFormData({
        name: user.name,
        email: user.email,
        password: '',
        role_id: user.role_id,
      });
    } else {
      setCurrentUserEdit(null);
      setFormData({ name: '', email: '', password: '', role_id: '' });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => setIsModalOpen(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (currentUserEdit) {
        const payload = { name: formData.name, email: formData.email, role_id: formData.role_id };
        if (formData.password) payload.password = formData.password;
        await api.put(`/users/${currentUserEdit.id}`, payload);
      } else {
        await api.post('/users', formData);
      }
      handleCloseModal();
      fetchUsers();
      showToast(currentUserEdit ? 'Utilisateur mis à jour.' : 'Utilisateur créé.', 'success');
    } catch (error) {
      console.error("Error saving user", error);
      showToast("Une erreur est survenue.", 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) return;
    try {
      await api.delete(`/users/${id}`);
      fetchUsers();
      showToast('Utilisateur supprimé.', 'success');
    } catch (error) {
      console.error("Error deleting user", error);
      showToast("Erreur lors de la suppression.", 'error');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Gestion des Utilisateurs</h1>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          <Plus size={16} style={{ marginRight: '0.5rem' }} /> Ajouter
        </button>
      </div>

      {loading ? (
        <div className="glass-panel" style={{ overflow: 'hidden' }}>
          <SkeletonTable rows={8} cols={5} />
        </div>
      ) : (
        <div className="glass-panel" style={{ overflow: 'hidden' }}>
          <div className="table-responsive">
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Nom</th>
                  <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Email</th>
                  <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Rôle</th>
                  <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{
                        width: '32px', height: '32px', borderRadius: '50%',
                        backgroundColor: 'var(--primary-color)', display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                      }}>
                        <span style={{ color: 'white', fontSize: '0.75rem', fontWeight: 'bold' }}>
                          {u.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      {u.name} {u.id === currentUser?.id && <span style={{ fontSize: '0.75rem', color: 'var(--primary-color)' }}>(vous)</span>}
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{u.email}</td>
                    <td style={{ padding: '1rem' }}>
                      <span className={`badge badge-${u.role?.name === 'Admin' ? 'in_progress' : u.role?.name === 'Planificateur' ? 'pending' : 'done'}`}>
                        {u.role?.name}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                      <button className="btn" style={{ padding: '0.25rem', color: 'var(--primary-color)' }} onClick={() => handleOpenModal(u)}>
                        <Edit2 size={16} />
                      </button>
                      <button className="btn" style={{ padding: '0.25rem', color: 'var(--danger-color)' }} onClick={() => handleDelete(u.id)}>
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                      Aucun utilisateur trouvé.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 50
        }}>
          <div className="glass-panel" style={{ width: '90%', maxWidth: '400px', padding: '2rem', backgroundColor: 'var(--surface-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                {currentUserEdit ? "Modifier l'utilisateur" : "Nouvel utilisateur"}
              </h2>
              <button onClick={handleCloseModal} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Nom</label>
                <input required type="text" className="form-input" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input required type="email" className="form-input" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Mot de passe {currentUserEdit && "(laisser vide pour garder)"}</label>
                <input type="password" className="form-input" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required={!currentUserEdit} />
              </div>
              <div className="form-group">
                <label className="form-label">Rôle</label>
                <select required className="form-input" value={formData.role_id} onChange={(e) => setFormData({...formData, role_id: parseInt(e.target.value)})}>
                  <option value="">Sélectionnez un rôle...</option>
                  {roles.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
                {submitting && <span className="spinner" />}
                {submitting ? (currentUserEdit ? 'Mise à jour...' : 'Création...') : (currentUserEdit ? 'Mettre à jour' : 'Créer')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
