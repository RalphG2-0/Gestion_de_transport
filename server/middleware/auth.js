const jwt = require('jsonwebtoken')

// Checks the token: Authorization: Bearer <token>
const auth = (req, res, next) => {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ message: 'Connexion requise' })

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET)  // { id, role }
    next()
  } catch {
    res.status(401).json({ message: 'Token invalide ou expiré' })
  }
}

// Restricts a route to some roles: roles('admin', 'chauffeur')
const roles = (...autorises) => (req, res, next) => {
  if (!autorises.includes(req.user.role))
    return res.status(403).json({ message: 'Accès refusé' })
  next()
}

module.exports = { auth, roles }