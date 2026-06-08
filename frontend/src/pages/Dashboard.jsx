import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Activity, AlertTriangle, CheckCircle, ExternalLink } from 'lucide-react';
import { Skeleton, SkeletonStat } from '../components/Skeleton';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsRes = await api.get('/dashboard');
        setStats(statsRes.data);
      } catch (error) {
        console.error("Error fetching dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div>
      <Skeleton height="32px" width="200px" style={{ marginBottom: '1.5rem' }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <SkeletonStat />
        <SkeletonStat />
        <SkeletonStat />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <Skeleton height="24px" width="180px" style={{ marginBottom: '1rem' }} />
          <Skeleton height="60px" />
          <Skeleton height="60px" style={{ marginTop: '0.5rem' }} />
          <Skeleton height="60px" style={{ marginTop: '0.5rem' }} />
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <Skeleton height="24px" width="180px" style={{ marginBottom: '1rem' }} />
          <Skeleton height="60px" />
          <Skeleton height="60px" style={{ marginTop: '0.5rem' }} />
          <Skeleton height="60px" style={{ marginTop: '0.5rem' }} />
        </div>
      </div>
    </div>
  );
  if (!stats) return <div>Erreur de chargement des données.</div>;

  const latePlans = stats.overdue_plans_list || [];
  const criticalEquipments = stats.critical_equipments_list || [];

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Vue Globale</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center' }}>
          <div style={{ padding: '1rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', marginRight: '1rem' }}>
            <Activity color="var(--danger-color)" size={24} />
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Plans en retard</p>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.overdue_plans}</h2>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center' }}>
          <div style={{ padding: '1rem', backgroundColor: 'rgba(245, 158, 11, 0.1)', borderRadius: '8px', marginRight: '1rem' }}>
            <AlertTriangle color="var(--warning-color)" size={24} />
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Équipements Critiques</p>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.critical_equipments}</h2>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center' }}>
          <div style={{ padding: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: '8px', marginRight: '1rem' }}>
            <CheckCircle color="var(--success-color)" size={24} />
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Taux de conformité</p>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.conformity_rate}%</h2>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        <div className="glass-panel" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontWeight: 'bold', color: 'var(--danger-color)' }}>Plans de contrôle en retard</h3>
            <Link to="/control-plans" style={{ fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              Voir tout <ExternalLink size={14} />
            </Link>
          </div>
          <div style={{ padding: '1rem' }}>
            {latePlans.length > 0 ? (
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {latePlans.slice(0, 5).map(plan => (
                  <li key={plan.id} style={{ marginBottom: '0.75rem', padding: '0.75rem', backgroundColor: 'rgba(239, 68, 68, 0.05)', borderRadius: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span style={{ fontWeight: '500' }}>{plan.equipment?.name || `Équipement #${plan.equipment_id}`}</span>
                      <span className="badge badge-late">En retard</span>
                    </div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      Prévu pour le : {plan.planned_date}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem 0' }}>Aucun plan en retard.</p>
            )}
          </div>
        </div>

        <div className="glass-panel" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontWeight: 'bold', color: 'var(--warning-color)' }}>Équipements à haute criticité</h3>
            <Link to="/equipments" style={{ fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              Voir tout <ExternalLink size={14} />
            </Link>
          </div>
          <div style={{ padding: '1rem' }}>
            {criticalEquipments.length > 0 ? (
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {criticalEquipments.slice(0, 5).map(equip => (
                  <li key={equip.id} style={{ marginBottom: '0.75rem', padding: '0.75rem', backgroundColor: 'rgba(245, 158, 11, 0.05)', borderRadius: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span style={{ fontWeight: '500' }}>{equip.name}</span>
                      <span className="badge badge-late">CRITIQUE</span>
                    </div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      Réf : {equip.reference} | Fréq : {equip.control_frequency} mois
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem 0' }}>Aucun équipement critique.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
