import React, { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { ClipboardCheck, Check, X } from 'lucide-react';
import { SkeletonTable } from '../components/Skeleton';
import { useToast } from '../components/Toast';

const Controls = () => {
  const { hasRole, user } = useContext(AuthContext);
  const { showToast } = useToast();
  const [controls, setControls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [myPlans, setMyPlans] = useState([]);

  // Modal for new report
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    control_plan_id: '',
    report: '',
    status: 'conforme'
  });

  const fetchControls = async () => {
    setLoading(true);
    try {
      const response = await api.get('/controls');
      console.log('Controls response:', response.data);
      setControls(response.data.data || response.data);
    } catch (error) {
      console.error("Error fetching controls:", error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyPlans = async () => {
    try {
      const response = await api.get('/control-plans?technician_id=me&status=pending,in_progress');
      setMyPlans(response.data.data || response.data || []);
    } catch (error) {
      console.error("Error fetching technician control plans", error);
    }
  };

  useEffect(() => {
    fetchControls();
  }, []);

  const handleOpenModal = () => {
    fetchMyPlans();
    setFormData({ control_plan_id: '', report: '', status: 'conforme' });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/controls', formData);
      setIsModalOpen(false);
      await fetchControls();
      showToast('Rapport soumis avec succès !', 'success');
    } catch (error) {
      console.error("Error saving control", error);
      showToast('Erreur lors de la soumission du rapport.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleValidate = async (id) => {
    try {
      await api.post(`/controls/${id}/validate`);
      fetchControls();
    } catch (error) {
      console.error("Error validating control", error);
    }
  };

  const isTechnician = hasRole('technician');
  const canValidate = hasRole('planner') || hasRole('admin');

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Rapports d'Inspection</h1>
        {isTechnician && (
          <button className="btn btn-primary" onClick={handleOpenModal}>
            <ClipboardCheck size={16} style={{ marginRight: '0.5rem' }} /> Saisir un rapport
          </button>
        )}
      </div>

      {loading ? (
        <div className="glass-panel" style={{ overflow: 'hidden' }}>
          <SkeletonTable rows={6} cols={5} />
        </div>
      ) : (
        <div className="glass-panel" style={{ overflow: 'hidden' }}>
          <div className="table-responsive">
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>ID</th>
                  <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Date</th>
                  <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Équipement</th>
                  <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Résultat</th>
                  <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Validation</th>
                  {canValidate && <th style={{ padding: '1rem', color: 'var(--text-secondary)' }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {controls.map((ctrl) => (
                  <tr key={ctrl.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem' }}>#{ctrl.id}</td>
                    <td style={{ padding: '1rem' }}>{ctrl.date}</td>
                    <td style={{ padding: '1rem' }}>{ctrl.equipment?.name || ctrl.equipment_id}</td>
                    <td style={{ padding: '1rem' }}>
                      <span className={`badge badge-${ctrl.status === 'conforme' ? 'done' : 'late'}`}>
                        {ctrl.status === 'conforme' ? 'Conforme' : 'Non Conforme'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      {ctrl.validated_by ? (
                        <span style={{ color: 'var(--success-color)', display: 'flex', alignItems: 'center' }}>
                          <Check size={16} style={{ marginRight: '0.25rem' }} /> Validé
                        </span>
                      ) : (
                        <span style={{ color: 'var(--warning-color)' }}>En attente</span>
                      )}
                    </td>
                    {canValidate && (
                      <td style={{ padding: '1rem' }}>
                        {!ctrl.validated_by && (
                          <button className="btn btn-primary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleValidate(ctrl.id)}>
                            Valider
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
                {controls.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                      Aucun rapport trouvé.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal for new report */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 50
        }}>
          <div className="glass-panel" style={{ width: '90%', maxWidth: '500px', padding: '2rem', backgroundColor: 'var(--surface-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Nouveau Rapport</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Plan de Contrôle à inspecter</label>
                <select 
                  required 
                  className="form-input" 
                  value={formData.control_plan_id} 
                  onChange={(e) => setFormData({...formData, control_plan_id: e.target.value})}
                >
                  <option value="">Sélectionnez un plan de contrôle...</option>
                  {myPlans.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      #{plan.id} - {plan.equipment?.name || `Équipement #${plan.equipment_id}`} ({plan.planned_date})
                    </option>
                  ))}
                </select>
                {myPlans.length === 0 && (
                  <p style={{ fontSize: '0.8rem', color: 'var(--warning-color)', marginTop: '0.25rem' }}>
                    Aucun plan disponible. Vérifiez vos plans dans l'onglet "Plans de Contrôle".
                  </p>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Statut</label>
                <select className="form-input" value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}>
                  <option value="conforme">Conforme</option>
                  <option value="non_conforme">Non Conforme</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Rapport détaillé</label>
                <textarea required className="form-input" rows="4" value={formData.report} onChange={(e) => setFormData({...formData, report: e.target.value})}></textarea>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
                {submitting && <span className="spinner" />}
                {submitting ? 'Soumission...' : 'Soumettre'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Controls;
