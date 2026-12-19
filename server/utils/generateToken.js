import jwt from 'jsonwebtoken';

const generateToken = (id, role = 'customer') => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || 'shopez_dev_jwt_secret_key_2026', {
    expiresIn: '30d'
  });
};

export default generateToken;
