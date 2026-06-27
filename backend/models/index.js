const sequelize = require('../config/database');
const Organization = require('./Organization');
const User = require('./User');
const FeatureFlag = require('./FeatureFlag');

// Associations
Organization.hasMany(User, { foreignKey: 'organizationId', as: 'users' });
User.belongsTo(Organization, { foreignKey: 'organizationId', as: 'organization' });

Organization.hasMany(FeatureFlag, { foreignKey: 'organizationId', as: 'featureFlags' });
FeatureFlag.belongsTo(Organization, { foreignKey: 'organizationId', as: 'organization' });

User.hasMany(FeatureFlag, { foreignKey: 'createdBy', as: 'createdFlags' });
FeatureFlag.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

const syncDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ MySQL connection established.');
    await sequelize.sync({ alter: true });
    console.log('✅ All models synced.');
  } catch (error) {
    console.error('❌ Database sync failed:', error);
    throw error;
  }
};

module.exports = { sequelize, Organization, User, FeatureFlag, syncDatabase };
