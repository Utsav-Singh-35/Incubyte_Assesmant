const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../../src/models/User');

/**
 * Creates a user in MongoDB and returns the user document + signed JWT.
 */
async function createUserWithToken({
  name = 'Test User',
  email = 'user@example.com',
  password = 'password123',
  role = 'user'
} = {}) {
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role
  });

  const token = jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      email: user.email
    },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

  return { user, token };
}

module.exports = { createUserWithToken };
