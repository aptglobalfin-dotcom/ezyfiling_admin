export const hasPermission = (userPermissions, requiredPermission) => {
  return userPermissions.some(
    (permission) => permission.toLowerCase() === requiredPermission.toLowerCase()
  );
};
