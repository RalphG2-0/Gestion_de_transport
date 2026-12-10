module.exports = (res, err) => {
  if (err.name === 'CastError')
    return res.status(400).json({ message: 'Identifiant invalide' })
  if (err.name === 'ValidationError')
    return res.status(400).json({ message: err.message })
  if (err.code === 11000)
    return res.status(409).json({ message: 'Cette valeur existe déjà' })
  console.error(err)
  res.status(500).json({ message: 'Erreur serveur' })
}