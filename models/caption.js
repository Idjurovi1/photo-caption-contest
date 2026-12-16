'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Caption extends Model {
    static associate(models) {
      Caption.belongsTo(models.Image, { foreignKey: 'imageId', as: 'image' });
      Caption.belongsTo(models.User, { foreignKey: 'userId', as: 'author' });
    }
  }
  Caption.init({
    text: { type: DataTypes.TEXT, allowNull: false, validate: { len: [1, 280] } },
    imageId: { type: DataTypes.INTEGER, allowNull: false },
    userId: { type: DataTypes.INTEGER, allowNull: false },
  }, { sequelize, modelName: 'Caption' });
  return Caption;
};
