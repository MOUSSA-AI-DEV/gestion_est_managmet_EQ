import React, { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { SkeletonTable } from '../components/Skeleton';
import { useToast } from '../components/Toast';

const FREQUENCY_OPTIONS = [
  { value: 1,  label: '1 mois'  },
  { value: 2,  label: '2 mois'  },
  { value: 3,  label: '3 mois'  },
  { value: 6,  label: '6 mois'  },
  { value: 12, label: '12 mois (1 an)' },
  { value: 18, label: '18 mois' },
];

const freqLabel = (months) => {
  const opt = FREQUENCY_OPTIONS.find(o => o.value === Number(months));
  return opt ? opt.label : `${months} mois`;
};

const Equipments = () => {
  const { hasRole } = useContext(AuthContext);
  const { showToast } = useToast();
  const [equipments, setEquipments] = useState([]);
  const [families, setFamilies] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentEquip, setCurrentEquip] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  // Form states
  const [formData, setFormData] = useState({
    reference: '',
    name: '',
    family_id: '',
    criticality: 'medium',
    control_frequency: 6
  });

  const fetchEquipments = async () => {
    setLoading(true);
    try {
      const response = await api.get('/equipments');
      setEquipments(response.data.data || response.data);
    } catch (error) {
      console.error("Error fetching equipments", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFamilies = async () => {
    try {
      const response = await api.get('/families');
      setFamilies(response.data || []);
    } catch (error) {
      console.error("Error fetching families", error);
    }
  };

  useEffect(() => {
    fetchEquipments();
    fetchFamilies();
  }, []);

  const handleOpenModal = (equip = null) => {
    if (equip) {
      setCurrentEquip(equip);
      setFormData({
        reference: equip.reference,
        name: equip.name,
        family_id: equip.family_id,
        criticality: equip.criticality,
        control_frequency: equip.control_frequency
      });
    } else {
      setCurrentEquip(null);
      setFormData({
        reference: '',
        name: '',
        family_id: '',
        criticality: 'medium',
        control_frequency: 6
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => setIsModalOpen(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (currentEquip) {
        await api.put(`/equipments/${currentEquip.id}`, formData);
      } else {
        await api.post('/equipments', formData);
      }
      handleCloseModal();
      fetchEquipments();
      showToast(currentEquip ? 'Équipement mis à jour.' : 'Équipement créé.', 'success');
    } catch (error) {
      console.error("Error saving equipment", error);
      showToast("Erreur lors de l'enregistrement.", 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet équipement ?")) return;
    try {
      await api.delete(`/equipments/${id}`);
      fetchEquipments();
    } catch (error) {
      console.error("Error deleting equipment", error);
    }
  };

  const canEdit = hasRole('admin') || hasRole('planner');

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Gestion des Équipements</h1>
        {canEdit && (
          <button className="btn btn-primary" onClick={() => handleOpenModal()}>
            <Plus size={16} style={{ marginRight: '0.5rem' }} /> Ajouter
          </button>
        )}
      </div>

      {loading ? (
        <div className="glass-panel" style={{ overflow: 'hidden' }}>
          <SkeletonTable rows={8} cols={4} />
        </div>
      ) : (
        <div className="glass-panel" style={{ overflow: 'hidden' }}>
          <div className="table-responsive">
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Référence</th>
                  <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Nom</th>
                  <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Criticité</th>
                  <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Fréquence (mois)</th>
                  {canEdit && <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {equipments.map((equip) => (
                  <tr key={equip.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem' }}>{equip.reference}</td>
                    <td style={{ padding: '1rem' }}>{equip.name}</td>
                    <td style={{ padding: '1rem' }}>
                      <span className={`badge badge-${equip.criticality === 'high' ? 'late' : equip.criticality === 'medium' ? 'pending' : 'done'}`}>
                        {equip.criticality.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>{freqLabel(equip.control_frequency)}</td>
                    {canEdit && (
                      <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                        <button className="btn" style={{ padding: '0.25rem', color: 'var(--primary-color)' }} onClick={() => handleOpenModal(equip)}>
                          <Edit2 size={16} />
                        </button>
                        <button className="btn" style={{ padding: '0.25rem', color: 'var(--danger-color)' }} onClick={() => handleDelete(equip.id)}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
                {equipments.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                      Aucun équipement trouvé.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 50
        }}>
          <div className="glass-panel" style={{ width: '90%', maxWidth: '400px', padding: '2rem', backgroundColor: 'var(--surface-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                {currentEquip ? "Modifier l'équipement" : "Nouvel équipement"}
              </h2>
              <button onClick={handleCloseModal} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Référence</label>
                <input required type="text" className="form-input" value={formData.reference} onChange={(e) => setFormData({...formData, reference: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Nom</label>
                <input required type="text" className="form-input" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Famille</label>
                <select required className="form-input" value={formData.family_id} onChange={(e) => setFormData({...formData, family_id: parseInt(e.target.value)})}>
                  <option value="">Sélectionnez une famille...</option>
                  {families.map(f => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Criticité</label>
                <select className="form-input" value={formData.criticality} onChange={(e) => setFormData({...formData, criticality: e.target.value})}>
                  <option value="low">Faible</option>
                  <option value="medium">Moyenne</option>
                  <option value="high">Haute</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Fréquence de maintenance</label>
                <select
                  className="form-input"
                  value={formData.control_frequency}
                  onChange={(e) => setFormData({ ...formData, control_frequency: parseInt(e.target.value) })}
                >
                  {FREQUENCY_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
                {submitting && <span className="spinner" />}
                {submitting ? (currentEquip ? 'Mise à jour...' : 'Création...') : (currentEquip ? 'Mettre à jour' : 'Créer')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Equipments;
