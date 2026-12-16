import { useState } from 'react'
import Layout from '../components/Layout'
import Paiements from './Paiements'
import Eleves from './Eleves'
import Trajets from './Trajets'
import Vehicules from './Vehicules'
import Chauffeurs from './Chauffeurs'
import Abonnements from './Abonnements'

export default function AdminDashboard() {
  const [section, setSection] = useState('eleves')
  return (
    <Layout titre="Administration">
      <nav className="onglets">
        <button className={section === 'eleves' ? 'actif' : ''} onClick={() => setSection('eleves')}>Élèves</button>
        <button className={section === 'trajets' ? 'actif' : ''} onClick={() => setSection('trajets')}>Trajets</button>
        <button className={section === 'vehicules' ? 'actif' : ''} onClick={() => setSection('vehicules')}>Véhicules</button>
        <button className={section === 'chauffeurs' ? 'actif' : ''} onClick={() => setSection('chauffeurs')}>Chauffeurs</button>
        <button className={section === 'abonnements' ? 'actif' : ''} onClick={() => setSection('abonnements')}>Abonnements</button>
        <button className={section === 'paiements' ? 'actif' : ''} onClick={() => setSection('paiements')}>Paiements</button>
      </nav>
      {section === 'eleves' && <Eleves />}
      {section === 'trajets' && <Trajets />}
      {section === 'vehicules' && <Vehicules />}
      {section === 'chauffeurs' && <Chauffeurs />}
      {section === 'abonnements' && <Abonnements />}
      {section === 'paiements' && <Paiements />}
    </Layout>
  )
}