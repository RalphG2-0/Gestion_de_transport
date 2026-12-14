import Layout from '../components/Layout'
import Paiements from './Paiements'
import Eleves from './Eleves'
import Trajets from './Trajets'
import Register from './Register'

export default function AdminDashboard() {
  return (
    <Layout titre="Administration">
      <p>Bienvenue. La gestion des élèves, trajets et paiements apparaîtra ici.</p>
    </Layout>
  )
}
