/**
 * Policy Mappings
 * (sails.config.policies)
 *
 * Policies are simple functions which run **before** your actions.
 *
 * For more information on configuring policies, check out:
 * https://sailsjs.com/docs/concepts/policies
 */

module.exports.policies = {

  /***************************************************************************
   *                                                                          *
   * Default policy for all controllers and actions, unless overridden.       *
   * (`true` allows public access)                                            *
   *                                                                          *
   ***************************************************************************/

  'auth/*': true,
  'users/*': ['is-authenticated', 'has-permission'],
  'users/find-by-id': ['is-authenticated', 'has-permission', 'is-self'],
  'users/update-user': ['is-authenticated', 'has-permission', 'is-self'],
  'users/delete-user': ['is-authenticated', 'has-permission', 'is-self'],
  'users/update-user-password': ['is-authenticated', 'has-permission', 'is-self'],
};
