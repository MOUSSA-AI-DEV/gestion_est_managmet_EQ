import React, { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { CalendarClock, CheckCircle, RefreshCw, Plus, X } from 'lucide-react';
import { SkeletonCard } from '../components/Skeleton';
import { useToast } from '../components/Toast';

const ControlPlans = () => {
  const { hasRole } = useContext(AuthContext);
  const { showToast } = useToast();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [equipments, setEquipments] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [newPlan, setNewPlan] = useState({ equipment_id: '', planned_date: '', priority: 'medium', technician_id: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const isTechnician = hasRole('technician');

  const fetchPlans = async (pageNumber = 1) => {
    setLoading(true);
    try {
      const baseUrl = isTechnician ? '/control-plans?technician_id=me' : '/control-plans';
      const url = `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}page=${pageNumber}`;
      const response = await api.get(url);
      console.log('Control plans response:', response.data);
      if (response.data && response.data.data) {
        setPlans(response.data.data || []);
        setTotalPages(response.data.last_page || 1);
        setPage(response.data.current_page || 1);
      } else {
        setPlans(response.data || []);
        setTotalPages(1);
        setPage(1);
      }
    } catch (error) {
      console.error("Error fetching control plans", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans(1);
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const response = await api.post('/control-plans/generate');
      showToast(`${response.data.generated} plans générés avec succès.`, 'success');
      fetchPlans(1);
    } catch (error) {
      console.error("Error generating plans", error);
      showToast("Erreur lors de la génération.", 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleOpenModal = async () => {
    setShowModal(true);
    try {
      if (equipments.length === 0) {
        const response = await api.get('/equipments');
        setEquipments(response.data.data || response.data || []);
      }
      if (technicians.length === 0) {
        const response = await api.get('/technicians');
        setTechnicians(response.data || []);
      }
    } catch (error) {
      console.error("Error loading modal data", error);
    }
  };

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = { ...newPlan };
      if (!payload.technician_id) {
        delete payload.technician_id;
      }
      await api.post('/control-plans', payload);
      showToast('Plan créé avec succès.', 'success');
      setShowModal(false);
    } catch (error) {
      console.error("Error creating plan", error);
      showToast("Erreur lors de la création.", 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartInspection = async (planId) => {
    try {
      await api.put(`/control-plans/${planId}`, { status: 'in_progress' });
      setPlans(prev => prev.map(p => p.id === planId ? { ...p, status: 'in_progress' } : p));
      showToast("Inspection démarrée ! Saisissez le rapport dans l'onglet Inspections.", 'success');
    } catch (error) {
      console.error("Error starting inspection", error);
      showToast("Erreur lors du démarrage de l'inspection.", 'error');
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'pending': return <span className="badge badge-pending">En attente</span>;
      case 'in_progress': return <span className="badge badge-in_progress">En cours</span>;
      case 'done': return <span className="badge badge-done">Terminé</span>;
      case 'late': return <span className="badge badge-late">En retard</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  const getPriorityBadge = (priority) => {
    switch(priority) {
      case 'high': return <span style={{color: 'var(--danger-color)', fontWeight: 'bold'}}>Haute</span>;
      case 'medium': return <span style={{color: 'var(--warning-color)', fontWeight: 'bold'}}>Moyenne</span>;
      case 'low': return <span style={{color: 'var(--success-color)', fontWeight: 'bold'}}>Faible</span>;
      default: return <span>{priority}</span>;
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Plans de Contrôle</h1>
        {(hasRole('admin') || hasRole('planner')) && (
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn btn-secondary" onClick={handleOpenModal}>
              <Plus size={16} style={{ marginRight: '0.5rem' }} />
              Créer Manuellement
            </button>
            <button className="btn btn-primary" onClick={handleGenerate} disabled={generating}>
              <RefreshCw size={16} style={{ marginRight: '0.5rem' }} /> 
              {generating ? 'Génération...' : 'Générer Auto'}
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <SkeletonCard count={6} />
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
            {plans.map((plan) => (
              <div key={plan.id} className="glass-panel" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 style={{ fontWeight: 'bold' }}>{plan.equipment?.name || `Equip ID: ${plan.equipment_id}`}</h3>
                  {getStatusBadge(plan.status)}
                </div>
                
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                  <p><strong>Date prévue :</strong> {plan.planned_date}</p>
                  <p><strong>Priorité :</strong> {getPriorityBadge(plan.priority)}</p>
                  {!isTechnician && <p><strong>Technicien :</strong> {plan.technician?.name || 'Non assigné'}</p>}
                </div>

                 {isTechnician && (plan.status === 'pending' || plan.status === 'late') && (
                  <button 
                    className="btn btn-primary" 
                    style={{ width: '100%' }}
                    onClick={() => handleStartInspection(plan.id)}
                  >
                    <CheckCircle size={16} style={{ marginRight: '0.5rem' }} />
                    Commencer l'inspection
                  </button>
                )}
              </div>
            ))}

            {plans.length === 0 && (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                Aucun plan de contrôle trouvé.
              </div>
            )}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2rem' }}>
              <button 
                className="btn btn-secondary" 
                disabled={page === 1} 
                onClick={() => fetchPlans(page - 1)}
              >
                Précédent
              </button>
              <span style={{ color: 'var(--text-secondary)' }}>Page {page} sur {totalPages}</span>
              <button 
                className="btn btn-secondary" 
                disabled={page === totalPages} 
                onClick={() => fetchPlans(page + 1)}
              >
                Suivant
              </button>
            </div>
          )}
        </>
      )}

      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-panel" style={{ padding: '2rem', width: '90%', maxWidth: '500px', position: 'relative' }}>
            <button onClick={() => setShowModal(false)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
              <X size={24} />
            </button>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Créer un Plan Manuellement</h2>
            
            <form onSubmit={handleCreatePlan}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Équipement</label>
                <select 
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-primary)' }}
                  value={newPlan.equipment_id}
                  onChange={(e) => setNewPlan({...newPlan, equipment_id: e.target.value})}
                  required
                >
                  <option value="">Sélectionnez un équipement</option>
                  {equipments.map(eq => (
                    <option key={eq.id} value={eq.id}>{eq.name} ({eq.reference})</option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Date Prévue</label>
                <input 
                  type="date"
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-primary)' }}
                  value={newPlan.planned_date}
                  onChange={(e) => setNewPlan({...newPlan, planned_date: e.target.value})}
                  required
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Priorité</label>
                <select 
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-primary)' }}
                  value={newPlan.priority}
                  onChange={(e) => setNewPlan({...newPlan, priority: e.target.value})}
                  required
                >
                  <option value="low">Faible</option>
                  <option value="medium">Moyenne</option>
                  <option value="high">Haute</option>
                </select>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Technicien assigné</label>
                <select 
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-primary)' }}
                  value={newPlan.technician_id}
                  onChange={(e) => setNewPlan({...newPlan, technician_id: e.target.value})}
                >
                  <option value="">Sélectionnez un technicien (Optionnel)</option>
                  {technicians.map(tech => (
                    <option key={tech.id} value={tech.id}>{tech.name}</option>
                  ))}
                </select>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
                {submitting && <span className="spinner" />}
                {submitting ? 'Création...' : 'Créer le Plan'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ControlPlans;
