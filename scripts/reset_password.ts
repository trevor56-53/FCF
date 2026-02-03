import bcrypt from 'bcryptjs';
const hash = await bcrypt.hash('Trevor2025!', 10);
console.log(hash);
