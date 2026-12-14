import Layout from '../components/Layout'
import { useState } from 'react'
import Paiements from './Paiements'
import Eleves from './Eleves'

export default function ParentDashboard() {
  return (
    <Layout titre="Espace parent">
      <p>Bienvenue. Vos enfants, abonnements et paiements apparaîtront ici.</p>
      <Paiements />
      <Eleves />
    </Layout>
  )
}
