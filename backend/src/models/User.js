const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { isDbConnected } = require('../config/mongo');
const UserModel = require('./schemas/UserModel');

class User {
  static async create({ name, email, password, phone = '', address = {} }) {
    const normalizedEmail = email.toLowerCase().trim();

    if (isDbConnected()) {
      const existing = await UserModel.findOne({ email: normalizedEmail });
      if (existing) {
        throw new Error('User already exists with this email address');
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const doc = await UserModel.create({
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        phone,
        address: {
          street: address.street || '',
          city: address.city || '',
          pincode: address.pincode || ''
        },
        lastLoginAt: new Date()
      });

      return doc.toSafeObject();
    }

    const existing = db.users.find(u => u.email.toLowerCase() === normalizedEmail);
    if (existing) {
      throw new Error('User already exists with this email address');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      address: {
        street: address.street || '',
        city: address.city || '',
        pincode: address.pincode || ''
      },
      role: 'customer',
      welcomeEmailSent: false,
      welcomeEmailSentAt: null,
      welcomeEmailError: null,
      lastLoginAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    return {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      address: newUser.address,
      role: newUser.role
    };
  }

  static async verifyCredentials(email, password) {
    const normalizedEmail = email.toLowerCase().trim();

    if (isDbConnected()) {
      const doc = await UserModel.findOne({ email: normalizedEmail });
      if (!doc) return null;

      // Support both hashed and legacy plain passwords gracefully
      let isValid = false;
      if (doc.password.startsWith('$2')) {
        isValid = await bcrypt.compare(password, doc.password);
      } else {
        isValid = doc.password === password;
      }

      if (!isValid) return null;

      doc.lastLoginAt = new Date();
      await doc.save();
      return doc.toSafeObject();
    }

    const user = db.users.find(u => u.email.toLowerCase() === normalizedEmail);
    if (!user) return null;

    let isValid = false;
    if (user.password.startsWith('$2')) {
      isValid = await bcrypt.compare(password, user.password);
    } else {
      isValid = user.password === password;
    }

    if (!isValid) return null;
    user.lastLoginAt = new Date().toISOString();
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      address: user.address || { street: '', city: '', pincode: '' },
      role: user.role || 'customer'
    };
  }

  static async findByEmail(email) {
    const normalizedEmail = email.toLowerCase().trim();
    if (isDbConnected()) {
      const doc = await UserModel.findOne({ email: normalizedEmail });
      return doc ? doc.toSafeObject() : null;
    }
    const user = db.users.find(u => u.email.toLowerCase() === normalizedEmail);
    if (!user) return null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      address: user.address || { street: '', city: '', pincode: '' },
      role: user.role || 'customer',
      createdAt: user.createdAt
    };
  }

  static async findById(id) {
    if (!id) return null;
    if (isDbConnected()) {
      try {
        const doc = await UserModel.findById(id);
        return doc ? doc.toSafeObject() : null;
      } catch {
        return null;
      }
    }
    const user = db.users.find(u => u.id === id);
    if (!user) return null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      address: user.address || { street: '', city: '', pincode: '' },
      role: user.role || 'customer',
      createdAt: user.createdAt
    };
  }

  static async updateProfile(id, updates = {}) {
    if (!id) return null;
    if (isDbConnected()) {
      const setPayload = {};
      if (updates.name) setPayload.name = updates.name.trim();
      if (updates.phone !== undefined) setPayload.phone = updates.phone;
      if (updates.address) {
        if (updates.address.street !== undefined) setPayload['address.street'] = updates.address.street;
        if (updates.address.city !== undefined) setPayload['address.city'] = updates.address.city;
        if (updates.address.pincode !== undefined) setPayload['address.pincode'] = updates.address.pincode;
      }
      const doc = await UserModel.findByIdAndUpdate(
        id,
        { $set: setPayload },
        { returnDocument: 'after' }
      );
      return doc ? doc.toSafeObject() : null;
    }

    const user = db.users.find(u => u.id === id);
    if (!user) return null;
    if (updates.name) user.name = updates.name.trim();
    if (updates.phone !== undefined) user.phone = updates.phone;
    if (updates.address) {
      user.address = { ...(user.address || {}), ...updates.address };
    }
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      address: user.address || { street: '', city: '', pincode: '' },
      role: user.role || 'customer',
      createdAt: user.createdAt
    };
  }

  static async claimWelcomeEmail(id) {
    if (!id) return false;
    if (isDbConnected()) {
      try {
        const claimed = await UserModel.findOneAndUpdate(
          { _id: id, welcomeEmailSent: { $ne: true } },
          { $set: { welcomeEmailSent: true, welcomeEmailSentAt: new Date(), welcomeEmailError: null } },
          { returnDocument: 'after' }
        );
        return Boolean(claimed);
      } catch {
        return false;
      }
    }

    const user = db.users.find(u => u.id === id);
    if (!user || user.welcomeEmailSent) return false;
    user.welcomeEmailSent = true;
    user.welcomeEmailSentAt = new Date().toISOString();
    user.welcomeEmailError = null;
    return true;
  }

  static async recordWelcomeEmailResult(id, { sent, error = null }) {
    if (!id) return;
    if (isDbConnected()) {
      try {
        await UserModel.findByIdAndUpdate(id, {
          $set: {
            welcomeEmailSent: Boolean(sent) || true,
            welcomeEmailSentAt: sent ? new Date() : null,
            welcomeEmailError: error ? String(error) : null
          }
        });
      } catch {
        // non-fatal
      }
      return;
    }

    const user = db.users.find(u => u.id === id);
    if (user) {
      user.welcomeEmailError = error ? String(error) : null;
      if (sent) user.welcomeEmailSentAt = new Date().toISOString();
    }
  }
}

module.exports = User;
