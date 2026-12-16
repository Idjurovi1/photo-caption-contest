'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.hasMany(models.Caption, { foreignKey: 'userId', as: 'captions' });
    }

    // Nikad ne šalji hash lozinke klijentu.
    toJSON() {
      const { passwordHash, ...rest } = this.get();
      return rest;
    }
  }
  User.init({
    username: { type: DataTypes.STRING, allowNull: false, unique: true, validate: { len: [3, 30] } },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
  }, { sequelize, modelName: 'User' });
  return User;
};
