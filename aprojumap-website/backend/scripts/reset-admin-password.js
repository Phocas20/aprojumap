// Emergency reset straight in the database (no e-mail needed).
// Usage:  npm run reset-admin-password -- admin@aprojumap.org "NewPassword123"
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { pool } from '../src/config/db.js';
import { passwordProblem } from '../src/utils/password.js';

const [email, password] = process.argv.slice(2);
if (!email || !password) {
  console.error('Usage: npm run reset-admin-password -- <admin-email> "<new-password>"');
  process.exit(1);
}
const problem = passwordProblem(password);
if (problem) { console.error(problem); process.exit(1); }

try {
  const hash = await bcrypt.hash(password, 12);
  const [result] = await pool.execute('UPDATE admins SET password_hash = ? WHERE email = ?', [hash, email.trim().toLowerCase()]);
  if (!result.affectedRows) {
    console.error(`No administrator found with the e-mail ${email}.`);
    process.exitCode = 1;
  } else {
    await pool.execute(
      'UPDATE password_resets SET used_at = NOW() WHERE used_at IS NULL AND admin_id = (SELECT id FROM admins WHERE email = ?)',
      [email.trim().toLowerCase()]
    ).catch(() => {});
    console.log('Password updated. You can now sign in.');
  }
} catch (error) {
  console.error('Could not update the password. Check MySQL and backend/.env.', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
