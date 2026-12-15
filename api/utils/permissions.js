// The catalog of every permission in the stack, as <system>.<object>.<action>.
// The other services check these exact strings.
const ACTIONS = ['create', 'read', 'update', 'delete'];

const OBJECTS = {
  auth: ['user', 'role'],
  sales: ['client', 'delivery_address', 'sale', 'product', 'merchandise'],
  procurement: ['supplier', 'purchase'],
  storage: ['storage', 'item', 'measure_unit', 'stock'],
  finance: ['account', 'budget_group', 'budget_category', 'payment_type', 'entry', 'schedule', 'transfer'],
};

const of = (system, object) => ACTIONS.map((action) => `${system}.${object}.${action}`);
const allOf = (system) => OBJECTS[system].flatMap((object) => of(system, object));

// everyone may see and change their own record
const OWN_PROFILE = ['auth.user.read', 'auth.user.update'];

const ROLES = {
  'Guest': OWN_PROFILE,
  'Financial Manager': [...OWN_PROFILE, ...allOf('finance')],
  'Storage Manager': [...OWN_PROFILE, ...allOf('storage')],
  // both sides of the sales service work with the product catalog
  'Procurement Manager': [...OWN_PROFILE, ...allOf('procurement'), ...of('sales', 'product'), ...of('sales', 'merchandise')],
  'Sales Manager': [...OWN_PROFILE, ...allOf('sales')],
  'System Admin': Object.keys(OBJECTS).flatMap(allOf),
};

const permissionsFor = (role) => ROLES[role] || ROLES.Guest;

module.exports = {
  ROLE_NAMES: Object.keys(ROLES),
  permissionsFor,
  can: (user, permission) => permissionsFor(user.role).includes(permission),
};
