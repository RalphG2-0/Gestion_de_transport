import Layout from '../components/Layout'
import Eleves from './Eleves'
import MesPaiements from './MesPaiements'

export default function ParentDashboard() {
  return (
    <Layout titre="Espace parent">
      <Eleves />
      <MesPaiements />
    </Layout>
  )
}
