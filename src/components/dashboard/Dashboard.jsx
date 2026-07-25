import React from 'react';
import { 
  Inbox, 
  Send, 
  FolderOpen, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Hourglass, 
  AlertTriangle, 
  ChevronRight, 
  Download,
  PieChart as PieIcon,
  BarChart3,
  Building,
  CheckSquare,
  BarChart2
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Pie, Doughnut } from 'react-chartjs-2';
import { useMail } from '../../context/MailContext';
import { exportFullZIPBackup } from '../../services/exportService';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function Dashboard() {
  const { courriers, getOverdueItems, setCurrentView, seuilAlerte, showToast } = useMail();

  const overdueList = getOverdueItems();
  const arrivees = courriers.filter(c => c.type === 'arrivee' && !c.archived);
  const departs = courriers.filter(c => c.type === 'depart' && !c.archived);
  const totalCount = arrivees.length + departs.length;
  const traites = courriers.filter(c => !c.archived && c.traitement === 'Oui');
  const urgents = courriers.filter(c => !c.archived && c.statut === 'Urgent');
  const nonTraites = courriers.filter(c => !c.archived && c.traitement === 'Non');
  const enCours = courriers.filter(c => !c.archived && c.traitement === 'En cours');

  // Compute Average Processing Time
  let delais = [];
  courriers.forEach(c => {
    if (!c.archived && c.traitement === 'Oui' && c.createdAt && c.updatedAt) {
      const d1 = new Date(c.createdAt);
      const d2 = new Date(c.updatedAt);
      const diffJours = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
      if (diffJours >= 0) delais.push(diffJours);
    }
  });
  const delaiMoyen = delais.length ? Math.round(delais.reduce((a, b) => a + b, 0) / delais.length) : 0;

  // 1. Chart Statut (Pie)
  const statutCounts = {
    Normal: courriers.filter(c => !c.archived && (c.statut === 'Normal' || !c.statut)).length,
    Urgent: urgents.length,
    Traité: traites.length
  };
  const statutChartData = {
    labels: Object.keys(statutCounts),
    datasets: [{
      data: Object.values(statutCounts),
      backgroundColor: ['#e0e7ff', '#fee2e2', '#dcfce7']
    }]
  };

  // 2. Chart Courriers par Mois (Bar)
  const moisCount = {};
  courriers.filter(c => !c.archived).forEach(item => {
    if (item.date) {
      const mois = new Date(item.date).toLocaleString('fr-FR', { month: 'short', year: 'numeric' });
      moisCount[mois] = (moisCount[mois] || 0) + 1;
    }
  });
  const moisChartData = {
    labels: Object.keys(moisCount).length > 0 ? Object.keys(moisCount) : ['Aucun'],
    datasets: [{
      label: 'Courriers',
      data: Object.keys(moisCount).length > 0 ? Object.values(moisCount) : [0],
      backgroundColor: '#714B67'
    }]
  };

  // 3. Chart Affectation (Doughnut)
  const affectationCount = {};
  arrivees.filter(c => c.affectation).forEach(item => {
    affectationCount[item.affectation] = (affectationCount[item.affectation] || 0) + 1;
  });
  const affectationChartData = {
    labels: Object.keys(affectationCount).length > 0 ? Object.keys(affectationCount) : ['Non spécifié'],
    datasets: [{
      data: Object.keys(affectationCount).length > 0 ? Object.values(affectationCount) : [1],
      backgroundColor: ['#dbeafe', '#fce7f3', '#d1fae5', '#ffedd5', '#f3e8ff', '#fef3c7']
    }]
  };

  // 4. Chart Taux de Traitement (Bar)
  const traitementChartData = {
    labels: ['Traité', 'En cours', 'Non traité'],
    datasets: [{
      label: 'Nombre',
      data: [traites.length, enCours.length, nonTraites.length],
      backgroundColor: ['#dcfce7', '#fef3c7', '#fee2e2']
    }]
  };

  // 5. Comparatif Mensuel Arrivées / Départs (Full Width Bar)
  const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'];
  const arriveesPerMonth = new Array(12).fill(0);
  const departsPerMonth = new Array(12).fill(0);

  courriers.filter(c => !c.archived).forEach(c => {
    if (c.date) {
      const m = new Date(c.date).getMonth();
      if (m >= 0 && m < 12) {
        if (c.type === 'arrivee') arriveesPerMonth[m]++;
        else departsPerMonth[m]++;
      }
    }
  });

  const comparatifChartData = {
    labels: months,
    datasets: [
      {
        label: 'Courriers Arrivés',
        data: arriveesPerMonth,
        backgroundColor: '#714B67'
      },
      {
        label: 'Courriers Départs',
        data: departsPerMonth,
        backgroundColor: '#3b82f6'
      }
    ]
  };

  const handleManualBackup = async () => {
    await exportFullZIPBackup();
    showToast('Sauvegarde effectuée avec succès !', 'success');
  };

  return (
    <div className="dashboard-container">
      {/* Alert Banner */}
      {overdueList.length > 0 && (
        <div 
          style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            borderLeft: '4px solid #dc2626',
            borderRadius: '6px',
            padding: '14px 18px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            flexWrap: 'wrap',
            cursor: 'pointer'
          }}
          onClick={() => setCurrentView('alertes')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <AlertTriangle size={22} style={{ color: '#dc2626' }} />
            <div>
              <strong style={{ color: '#991b1b' }}>
                {overdueList.length} courrier(s) en attente de traitement depuis plus de {seuilAlerte} jour(s)
              </strong>
              <div style={{ fontSize: '0.82rem', color: '#7f1d1d' }}>
                Cliquez pour consulter la liste des échéances.
              </div>
            </div>
          </div>
          <ChevronRight size={18} style={{ color: '#dc2626' }} />
        </div>
      )}

      {/* Backup Status Bar */}
      <div className="backup-status">
        <div className="backup-info">
          <div className="backup-indicator"></div>
          <div>
            <strong>Sauvegarde automatique</strong>
            <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
              Dernière sauvegarde: <span>{new Date().toLocaleString('fr-FR')}</span> | Prochaine dans: <span>24h</span>
            </div>
          </div>
        </div>
        <button className="btn btn-sm btn-success" onClick={handleManualBackup}>
          <Download size={14} /> Sauvegarder maintenant
        </button>
      </div>

      {/* Stats Grid (7 Cards in exact order from GEST_COU_DROP.html) */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple"><Inbox size={24} /></div>
          <div className="stat-info">
            <h4>{arrivees.length}</h4>
            <p>Courriers Arrivés</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue"><Send size={24} /></div>
          <div className="stat-info">
            <h4>{departs.length}</h4>
            <p>Courriers Départs</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green"><FolderOpen size={24} /></div>
          <div className="stat-info">
            <h4>{totalCount}</h4>
            <p>Total Courriers</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange"><CheckCircle size={24} /></div>
          <div className="stat-info">
            <h4>{traites.length}</h4>
            <p>Courriers Traités</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon red"><AlertCircle size={24} /></div>
          <div className="stat-info">
            <h4>{urgents.length}</h4>
            <p>Dossiers Urgents</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple"><Clock size={24} /></div>
          <div className="stat-info">
            <h4>{nonTraites.length}</h4>
            <p>À Traiter</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue"><Hourglass size={24} /></div>
          <div className="stat-info">
            <h4>{delaiMoyen} j</h4>
            <p>Délai Moyen de Traitement</p>
          </div>
        </div>
      </div>

      {/* Charts Grid (5 Cards in exact layout from GEST_COU_DROP.html) */}
      <div className="charts-grid">
        <div className="chart-card">
          <h4><PieIcon size={18} style={{ color: 'var(--odoo-purple)' }} /> Répartition par Statut</h4>
          <div className="chart-wrapper">
            <Pie data={statutChartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }} />
          </div>
        </div>

        <div className="chart-card">
          <h4><BarChart3 size={18} style={{ color: 'var(--odoo-purple)' }} /> Courriers par Mois</h4>
          <div className="chart-wrapper">
            <Bar data={moisChartData} options={{ responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } }} />
          </div>
        </div>

        <div className="chart-card">
          <h4><Building size={18} style={{ color: 'var(--odoo-purple)' }} /> Répartition par Affectation</h4>
          <div className="chart-wrapper">
            <Doughnut data={affectationChartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }} />
          </div>
        </div>

        <div className="chart-card">
          <h4><CheckSquare size={18} style={{ color: 'var(--odoo-purple)' }} /> Taux de Traitement</h4>
          <div className="chart-wrapper">
            <Bar data={traitementChartData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>

        {/* Full width Comparatif Chart */}
        <div className="chart-card" style={{ gridColumn: '1 / -1' }}>
          <h4><BarChart2 size={18} style={{ color: 'var(--odoo-purple)' }} /> Comparatif Mensuel Arrivées / Départs (12 derniers mois)</h4>
          <div className="chart-wrapper">
            <Bar data={comparatifChartData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>
      </div>
    </div>
  );
}
