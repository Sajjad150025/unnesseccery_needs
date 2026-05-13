exports.login = async (req, res) => {
  const { password } = req.body;
  
  const providedPassword = (password || '').toString().trim();
  const storedPassword = (process.env.ADMIN_PASSWORD || '').toString().trim();

  console.log('--- Auth Debug ---');
  console.log('Provided (trimmed):', providedPassword);
  console.log('Stored (trimmed):', storedPassword);
  console.log('Match:', providedPassword === storedPassword);
  console.log('------------------');

  if (providedPassword && storedPassword && providedPassword === storedPassword) {
    res.status(200).json({ success: true, message: 'Authenticated successfully' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid password' });
  }
};
